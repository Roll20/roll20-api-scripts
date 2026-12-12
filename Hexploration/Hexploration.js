/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: Hexploration
 * Script: Hexploration.js
 * Version: 2.1.0
 * Built: 2026-12-12T06:38:09.684Z
 */
const HexplorationMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'Hexploration';
  const SCRIPT_VERSION = '2.1.0';
  const SCRIPT_LAST_UPDATED = '2026-12-12T06:38:09.684Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'Hexploration';
  const SCHEMA_VERSION = 2;
  const COMMAND = '!hexploration';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  // v1 commands, kept so existing macros and the Hexploration_menu macro still work.
  const LEGACY_COMMANDS = {
    '!hexploration_fillPoly': 'fill',
    '!hexploration_fillInversePoly': 'fillInverse',
    '!hexploration_showMenuMain': 'menu',
    '!hexploration_configModifyProperty': 'legacyConfig',
    '!hexploration_hexModifyProperty': 'legacyHex',
  };

  // Separator v1 used between the arguments of its config and hex commands.
  const LEGACY_ARG_SEPARATOR = '&&';

  const HANDOUT_HELP_NAME = 'Hexploration - Help';
  // The deck's name is not translated, so it always matches the handout's name.
  const HANDOUT_DECK_NAME = 'Hexploration - Command Deck';
  // Journal icon (the handouts' avatar): the plain Hexploration icon in Roll20's
  // file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
  // on its image path. Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/506991610/wA01u-0IKz95GyhucoVyhg/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    original: {
      name: 'Ada Lindberg',
      profile: 'https://app.roll20.net/users/46544/ada-l',
      marketplace: 'https://marketplace.roll20.net/browse/publisher/165/ada-lindberg',
    },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  const DEMO_GIF_URL =
    'https://raw.githubusercontent.com/Roll20/roll20-api-scripts/master/Hexploration/Hexploration.gif';

  // Roll20 layer identifiers.
  const LAYER_TOKEN = 'objects';
  const LAYER_GM = 'gmlayer';
  const LAYER_FOREGROUND = 'foreground';
  const LAYER_MAP = 'map';

  // Layers a hidden location token can be taken from and is put back on when found.
  const ICON_RETURN_LAYERS = [LAYER_TOKEN, LAYER_MAP, LAYER_FOREGROUND];

  // Layers an explorer token reveals from. A house or ship token may sit on the map layer.
  const EXPLORER_LAYERS = [LAYER_TOKEN, LAYER_MAP];

  // Roll20 object types for locations: tokens and map pins.
  const OBJECT_GRAPHIC = 'graphic';
  const OBJECT_PIN = 'pin';

  // A pin's visibleTo value for "everyone". An empty value shows it to the GM only.
  const PIN_VISIBLE_ALL = 'all';

  // Place reticles: a ring with four ticks, drawn on the GM layer.
  const RETICLE_COLOR = '#ff4d4d';
  const RETICLE_FOUND_COLOR = '#9a9a9a';
  const RETICLE_STROKE_WIDTH = 3;
  // Diameter as a fraction of the hex spacing, the ticks' inner end as a
  // fraction of the radius, and the number of points on the ring (a multiple of 4).
  const RETICLE_SIZE = 0.8;
  const RETICLE_INNER = 0.55;
  const RETICLE_POINTS = 24;

  // Roll20 object types for drawn shapes. Jumpgate draws pathv2; Legacy draws path.
  const PATH_TYPE_LEGACY = 'path';
  const PATH_TYPE_V2 = 'pathv2';
  const PATH_TYPES = [PATH_TYPE_V2, PATH_TYPE_LEGACY];

  // Font for hex name labels. Jumpgate cannot draw a text without a font.
  const LABEL_FONT_FAMILY = 'Arial';
  const LABEL_FONT_SIZE = 16;

  // Status marker v1 used to flag location tokens. Still honoured as a fallback.
  const LOCATION_MARKER = 'white-tower';

  // Option lists for settings.
  const HEX_LAYER_OPTIONS = ['auto', 'foreground', 'objects'];
  const REVEAL_BY_OPTIONS = ['players', 'characters', 'all'];
  const REVEAL_MODE_OPTIONS = ['clear', 'glimpse'];
  const ANNOUNCE_OPTIONS = ['all', 'gm', 'off'];

  // Default configuration for new installs. Migrated v1 games keep their own values.
  const DEFAULT_CONFIG = {
    language: DEFAULT_LOCALE$1,
    hexLayer: 'auto',
    fillColor: '#222222',
    strokeColor: '#444444',
    labelColor: '#FFFFFF',
    glimpseColor: 'rgba(34,34,34,0.5)',
    strokeWidth: 1,
    revealDistance: 1,
    maxDistance: null,
    lineOfSight: true,
    revealPath: true,
    revealBy: 'players',
    revealMode: 'clear',
    announce: 'all',
    pingDiscoveries: false,
    hideCoveredTokens: true,
    showReadyMessage: false,
  };

  // Player-visible token properties switched off while a token is under a
  // covered hex, because Roll20 draws nameplates, bars and auras above the
  // foreground layer. Saved values are restored when the token is uncovered.
  const COVERED_TOKEN_PROPS = [
    'showplayers_name',
    'showplayers_bar1',
    'showplayers_bar2',
    'showplayers_bar3',
    'showplayers_aura1',
    'showplayers_aura2',
  ];

  // Settings that can be overridden for a single page.
  const PAGE_SETTING_KEYS = [
    'revealDistance',
    'lineOfSight',
    'revealPath',
    'revealBy',
    'revealMode',
    'announce',
    'pingDiscoveries',
  ];

  // Limits that keep a single command from creating an unreasonable number of objects.
  const MAX_REVEAL_DISTANCE = 20;
  const MAX_STROKE_WIDTH = 20;
  const MAX_FILL_HEXES = 20000;
  const MAX_NAME_LENGTH = 100;

  // Hexes are created and removed in batches so large fills do not trip the
  // API's long-running script watchdog.
  const BATCH_SIZE = 100;

  // How close (as a fraction of the column step) a path's centre must be to a
  // hex centre for Rescan to adopt it as a hex.
  const RESCAN_CENTRE_TOLERANCE = 0.2;

  // How close (in pixels) a text label must be to a hex centre to be adopted as its name.
  const RESCAN_LABEL_TOLERANCE = 6;

  // Colour palette for chat cards and handouts: the house layout shared by
  // MidNiteShadow7's Mods, with Hexploration's own gold accent.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#d9a441';
  const COLOR_BUTTON_BG = '#b5832a';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  const TRANSLATION$m = {
    welcome: {
      body: '**Hexploration {version}** is gereed. Teken vorms oor die gebied wat jy wil versteek, kies hulle en klik op Vul. Die "{deck}"-uitdeelstuk het \'n knoppie vir elke opdrag.',
    },
    ready: {
      body: '**Hexploration {version}** is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandput begin \'n kort gereed-kaart te sien.',
    },
    titles: {
      ready: 'Hexploration is gereed.',
      settings: 'Hexploration-instellings',
      languages: "Kies 'n taal",
      pageSettings: 'Bladsyinstellings: {page}',
      status: 'Hexploration-status: {page}',
      help: 'Hexploration-opdragte',
      confirm: 'Bevestig asseblief',
    },
    discovery: {
      title: 'Ligging ontdek',
    },
    menu: {
      draw: 'Teken',
      reveal: 'Onthul en versteek',
      locations: 'Liggings',
      tools: 'Gereedskap',
      layerInUse: 'Nuwe seshoeke word op die {layer} geteken.',
      pageSettingsHelp:
        'Hierdie instellings geld slegs vir hierdie bladsy. Instellings gemerk met ★ oorskryf die globale instellings.',
    },
    buttons: {
      fill: 'Vul',
      fillInverse: 'Omgekeerde vulling',
      undo: 'Ontdoen vulling',
      reveal: 'Onthul',
      conceal: 'Versteek',
      explore: 'Verken',
      revealPage: 'Onthul bladsy',
      resetPage: 'Stel bladsy terug',
      mark: 'Merk ligging',
      unmark: 'Ontmerk',
      name: 'Benoem seshoek',
      place: 'Versteekte plek',
      explorer: 'Verkenner',
      explorerOff: "Nie 'n verkenner nie",
      settings: 'Instellings',
      pageSettings: 'Bladsy-instellings',
      status: 'Status',
      rescan: 'Skandeer weer',
      calibrate: 'Kalibreer',
      calibrateReset: 'Stel kalibrasie terug',
      help: 'Hulp',
      menu: 'Kieslys',
      clearOverrides: 'Vee oorskrywings uit',
      confirmReset: 'Ja, verwyder alle seshoeke',
      hideReady: 'Versteek by laai',
      deck: 'Opdragdek',
    },
    prompts: {
      name: 'Liggingnaam (laat leeg om skoon te maak)',
      place: 'Pleknaam (laat leeg om die plek te verwyder)',
    },
    values: {
      on: 'Aan',
      off: 'Af',
      none: 'Geen',
      hexLayer: {
        auto: 'Outo (voorgrond indien beskikbaar)',
        foreground: 'voorgrondlaag',
        objects: 'tokenlaag',
      },
      revealBy: {
        players: 'Speler-tokens',
        characters: 'Karaktertokens',
        all: 'Alle tokens',
      },
      revealMode: {
        clear: 'Verwyder',
        glimpse: 'Glimp',
      },
      announce: {
        all: 'Almal',
        gm: 'Slegs SL',
        off: 'Af',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Vul',
        fillInverse: 'Omgekeerde vulling',
        conceal: 'Versteek',
      },
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal vir kieslyste, boodskappe en uitdeelstukke.',
      },
      hexLayer: {
        label: 'Seshoeklaag',
        desc: 'Waar nuwe seshoeke geteken word. Outo probeer die voorgrondlaag (bo tokens) en val terug na die tokenlaag as die speletjie dit nie ondersteun nie.',
      },
      fillColor: {
        label: 'Vulkleur',
        desc: 'Kleur van nuwe seshoeke. Gebruik rgba() vir deursigtige seshoeke, byvoorbeeld rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Randkleur',
        desc: 'Kleur van die buitelyn van nuwe seshoeke.',
      },
      labelColor: {
        label: 'Etiketkleur',
        desc: 'Kleur van die naametikette wat net die SL sien, op benoemde seshoeke.',
      },
      glimpseColor: {
        label: 'Glimpkleur',
        desc: "Kleur waarna seshoeke verander wanneer hulle deurskynend word (Glimp-onthullingsmodus). Gebruik 'n deurskynende rgba()-kleur.",
      },
      strokeWidth: {
        label: 'Randdikte',
        desc: 'Dikte van die buitelyn van nuwe seshoeke, in pieksels (0 tot 20).',
      },
      maxDistance: {
        label: 'Seshoek-onthullingsafstand',
        desc: "Word op seshoeke gestoor wanneer hulle gevul word, so stel dit in voordat jy vul: om dit later te verander, raak nie seshoeke wat reeds op die kaart is nie. 'n Token moet binne soveel seshoeke wees om hulle te onthul, hoe ver dit ook al kan sien; met 0 word hulle slegs onthul deur hulle binne te gaan. Gebruik dit vir berge of woude. Laat leeg vir geen beperking nie.",
      },
      revealDistance: {
        label: 'Sigafstand',
        desc: "Hoeveel seshoeke rondom 'n bewegende token onthul word (0 tot 20). 0 onthul slegs die seshoeke waardeur die token beweeg.",
      },
      lineOfSight: {
        label: 'Siglyn',
        desc: "Wanneer dit aan is, versteek seshoeke wat bedek bly, soos berge wat met 'n Seshoek-onthullingsafstand gevul is, die seshoeke agter hulle. Dit maak slegs 'n verskil met 'n Sigafstand van 2 of meer.",
      },
      revealPath: {
        label: 'Onthul langs pad',
        desc: "Wanneer dit aan is, word elke seshoek waardeur 'n token beweeg terwyl dit gesleep word (insluitend tussenpunte), onthul, nie net waar dit stop nie.",
      },
      revealBy: {
        label: 'Tokens wat onthul',
        desc: "Watter tokens op die tokenlaag seshoeke onthul: tokens wat deur 'n speler beheer word, tokens wat enige karakter verteenwoordig, of elke token.",
      },
      revealMode: {
        label: 'Onthullingsmodus',
        desc: "Met Verwyder word seshoeke binne sig verwyder. Met Glimp word hulle eerder deurskynend; hulle word verwyder wanneer 'n token hulle binnegaan.",
      },
      announce: {
        label: 'Kondig ontdekkings aan',
        desc: "Wie sien die kletsboodskap wanneer 'n benoemde ligging ontdek word.",
      },
      pingDiscoveries: {
        label: 'Ping ontdekkings',
        desc: "Wanneer aan, word spelers na 'n benoemde ligging geping wanneer dit ontdek word.",
      },
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: "Fluister die SL 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandput begin.",
      },
      hideCoveredTokens: {
        label: 'Versteek bedekte tokens',
        desc: "Roll20 teken name, balke en auras bo seshoeke. Wanneer dit aan is, word die naam, balke en auras wat spelers kan sien, afgeskakel vir tokens onder 'n bedekte seshoek, en weer aangeskakel wanneer hulle ontbloot word.",
      },
    },
    status: {
      engine: 'Spelenjin',
      grid: 'Rooster',
      layer: 'Seshoeklaag',
      hexes: 'Seshoeke',
      named: 'Benoemde seshoeke',
      icons: 'Liggingtokens',
      areas: 'Gebiedliggings',
      places: 'Versteekte plekke',
      foundPlaces: 'Gevonde plekke',
      explorers: 'Verkennertokens',
      glimpsed: 'Deurskynende seshoeke',
      pending: "Liggings wat op 'n vulling wag",
      calibrated: 'Gekalibreer',
      overrides: 'Bladsy-oorskrywings',
      undo: 'Ontdoen beskikbaar',
    },
    messages: {
      filled:
        'Vulling voltooi. Seshoeke geteken: {created}. Herstileer: {restyled}. Liggings versteek: {icons}.',
      revealed: 'Seshoeke onthul: {count}.',
      revealedPage: 'Elke seshoek op die bladsy is onthul ({count}).',
      confirmReset:
        'Verwyder elke seshoek van "{page}" ({count})? Versteekte liggings keer terug na hul eie laag. Ontdoen vulling kan dit nie omkeer nie.',
      resetPage: 'Seshoeke van die bladsy verwyder: {count}.',
      undone:
        'Laaste vulling ontdoen. Seshoeke verwyder: {removed}. Herstileerde seshoeke herstel: {restored}.',
      named: 'Seshoeke benoem as "{name}": {count}.',
      unnamed: 'Name skoongemaak: {count}.',
      marked:
        'Liggings versteek in bestaande seshoeke: {attached}. Wag vir die volgende vulling wat hulle bedek: {pending}.',
      unmarked: 'Tokens wat nie meer liggings is nie: {count}.',
      placed: 'Versteekte plekke benoem as "{name}": {count}. Hulle visiere is op die SL-laag.',
      placesRemoved: 'Versteekte plekke verwyder: {count}.',
      explorersSet: 'Verkennertokens: {count}. Seshoeke onthul: {revealed}.',
      explorersCleared: 'Tokens wat nie meer verkenners is nie: {count}.',
      settingChanged: '{setting} gestel na {value}.',
      rescanned:
        'Herskandering voltooi. Gehou: {kept}. Aangeneem: {adopted}. Herliasseer: {moved}. Ontbreek en uitgevee: {dropped}. Etikette herskakel: {labels}. Liggingtokens herskakel: {icons}.',
      calibrated:
        'Rooster gekalibreer (kolomstap {colStep}px, rystap {rowStep}px). Herskandering: {kept} behou, {moved} herliasseer, {adopted} aangeneem.',
      calibrationReset:
        'Kalibrasie verwyder. Herskandering: {kept} behou, {moved} herliasseer, {adopted} aangeneem.',
      journalRebuilt: 'Die "{help}" en "{deck}"-uitdeelstukke is herbou.',
      migrated:
        "Jou Hexploration 1.x-seshoekkaarte is opgegradeer. As hierdie speletjie uit 'n Legacy-speletjie gekopieer is, gebruik Skandeer weer op elke seshoekkaartbladsy.",
      pruned:
        'Gestoorde seshoeke wat nie meer bestaan nie en uitgevee is: {dropped}. As hierdie speletjie of bladsy gekopieer is, gebruik Skandeer weer op die bladsy om sy seshoeke weer op te tel.',
    },
    warnings: {
      foregroundUnavailable:
        'Hierdie speletjie ondersteun nie teken op die voorgrondlaag nie, dus is die seshoeke op die tokenlaag geteken.',
      someFailed:
        'Seshoeke wat nie geteken kon word nie: {count}. Kyk in die API-konsole vir besonderhede.',
    },
    errors: {
      noPage: 'Kon nie die bladsy vind om aan te werk nie.',
      notHex: "Hierdie bladsy gebruik nie 'n seshoekrooster nie.",
      noPolygons: 'Kies een of meer getekende vorms om te vul.',
      emptyArea: 'Die geselekteerde gebied bevat geen seshoekmiddelpunte nie.',
      tooMany: 'Dit sal te veel seshoeke op een slag skep ({count}).',
      nothingToConceal: 'Kies getekende vorms of tokens om te versteek.',
      nothingToReveal: 'Kies seshoeke, getekende vorms of tokens om te onthul.',
      noTokens: 'Kies eers een of meer tokens.',
      noLocations: 'Kies eers een of meer tokens of kaartspelde.',
      noHexes: 'Kies eers een of meer seshoeke (of tokens wat op seshoeke staan).',
      nothingToUndo: 'Daar is geen vulling om te ontdoen nie.',
      unknownCommand: 'Onbekende opdrag: {command}',
      unknownSetting: 'Onbekende instelling: {key}',
      unknownPageSetting: 'Instellings wat per bladsy gestel kan word: {keys}',
      invalidValue: '"{value}" is nie \'n geldige waarde vir {key} nie.',
      calibrateNeedsTokens: 'Kies een of twee tokens wat op seshoekmiddelpunte vasgeklik is.',
      calibrateFailed: 'Daardie tokens kan nie gebruik word om te kalibreer nie.',
      unexpected: 'Iets het verkeerd geloop: {message}',
    },
    hints: {
      noPage: 'Maak die bladsy oop waaraan jy wil werk, of kies iets daarop.',
      notHex: 'Stel die bladsyrooster op Hex (V) of Hex (H) in Bladsy-instellings.',
      noPolygons:
        "Teken 'n veelhoek, reghoek, ellips of vryhandvorm om die gebied, kies dit en probeer dan weer.",
      emptyArea: "Teken 'n groter vorm, of gaan die bladsyroosterinstellings na.",
      tooMany: "Vul 'n kleiner gebied, of verdeel die gebied in verskeie vorms.",
      noHexes:
        'Seshoeke is op die voorgrond- of tokenlaag; skakel oor na daardie laag om hulle te kies.',
      unknownCommand: 'Tik !hexploration help om die opdragte te lys.',
      unknownSetting: 'Tik !hexploration set om elke instelling te sien.',
      calibrateNeedsTokens:
        "Klik 'n token vas in die middel van 'n seshoek en kies dit. Kies 'n tweede token wat op 'n naburige seshoek in dieselfde ry (Hex V) of kolom (Hex H) vasgeklik is om ook die seshoekgrootte reg te stel.",
      calibrateFailed:
        'Die twee tokens moet in dieselfde ry (Hex V) of dieselfde kolom (Hex H) wees, minstens een seshoek uitmekaar.',
      unexpected: 'Besonderhede is in die API-konsole-logboek.',
    },
    help: {
      menu: 'Wys die kieslys.',
      fill: 'Bedek die geselekteerde getekende vorms met seshoeke.',
      fillInverse: 'Bedek die hele bladsy behalwe binne die geselekteerde vorms.',
      undo: 'Ontdoen die laaste vulling, omgekeerde vulling of versteek, en herstel die vorms wat dit gebruik het.',
      reveal:
        'Onthul die geselekteerde seshoeke, en die seshoeke onder die geselekteerde vorms en tokens.',
      revealPage: 'Onthul elke seshoek op die bladsy sonder aankondigings.',
      conceal: 'Bedek die gebied onder die geselekteerde vorms en tokens weer met seshoeke.',
      explore: 'Onthul rondom die geselekteerde tokens asof hulle pas daarheen beweeg het.',
      resetPage: 'Verwyder elke seshoek op die bladsy (vra eers).',
      name: 'Benoem die geselekteerde seshoeke, of die seshoeke onder die geselekteerde tokens. Laat die naam leeg om dit uit te vee.',
      mark: 'Verander die geselekteerde tokens in versteekte liggings.',
      unmark: 'Die geselekteerde tokens is nie meer versteekte liggings nie.',
      place:
        "Maak die geselekteerde seshoeke (of die seshoeke onder die geselekteerde tokens of spelde) versteekte plekke, gemerk met 'n visier op die SL-laag. Laat die naam leeg om hulle te verwyder.",
      explorer:
        "Laat die geselekteerde tokens seshoeke onthul, wat hulle ook al voorstel, soos 'n huis, wa, skip of groepmerker.",
      explorerOff: 'Die geselekteerde tokens is nie meer verkenners nie.',
      set: "Verander 'n instelling, of wys alle instellings.",
      pageSet: "Oorskryf 'n onthullingsinstelling slegs op die huidige bladsy.",
      pageClear: 'Verwyder die huidige bladsy se oorskrywings.',
      rescan:
        "Herbou die bladsy se seshoeklys, byvoorbeeld nadat jy 'n bladsy of speletjie gekopieer het.",
      calibrate:
        'Belyn die seshoekrooster met een of twee geselekteerde tokens wat op seshoekmiddelpunte vasgeklik is.',
      calibrateReset: 'Verwyder die huidige bladsy se kalibrasie.',
      status: 'Wys wat Hexploration van die huidige bladsy weet.',
      journal: 'Herbou die Hulp- en Opdragdek-uitdeelstukke.',
      help: 'Wys hierdie lys.',
      handout: 'Volledige instruksies is in die "{name}"-uitdeelstuk.',
    },
    deck: {
      drawDesc:
        "Teken vorms om 'n gebied, kies hulle en vul dan. Ontdoen vulling keer die laaste vulling om.",
      revealDesc:
        'Kies seshoeke, vorms of tokens om hulle te onthul of weer te bedek. Verken onthul rondom geselekteerde tokens asof hulle daarheen beweeg het.',
      placesDesc:
        "Kies tokens of spelde om hulle as liggings te versteek; kies seshoeke vir 'n versteekte plek met 'n SL-visier; kies 'n huis- of skiptoken om dit 'n verkenner te maak.",
      toolsDesc:
        'Instellings, bladsy-oorskrywings, status, herskandering van gekopieerde bladsye en kalibrering van die rooster.',
      footer: 'Sien die "{help}"-uitdeelstuk vir volledige instruksies.',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Seshoek-vir-seshoek-verkenning vir Roll20',
      footer: 'Gebruik die "{deck}"-uitdeelstuk vir eenklik-knoppies.',
      overview: {
        heading: 'Oorsig',
        body: "Hexploration bedek 'n seshoekkaart met ondeursigtige seshoeke. Soos die groep beweeg, word die seshoeke waardeur hulle gaan (en, as jy wil, die seshoeke rondom hulle) verwyder, sodat die kaart een seshoek op 'n slag ontbloot word. Versteekte liggings kan onder seshoeke geplaas word en word aangekondig wanneer hulle gevind word. Dit werk in Jumpgate- en Legacy-speletjies, op Hex (V)- en Hex (H)-roosters van enige grootte.",
        demo: "Kyk na 'n kort demonstrasie (vanaf weergawe 1)",
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          "Maak 'n bladsy oop waarvan die rooster op Hex (V) of Hex (H) gestel is.",
          'Teken een of meer vorms (veelhoek, reghoek, ellips of vryhand) om die gebied wat jy wil versteek.',
          'Kies die vorms en klik op Vul in die Opdragdek (of tik !hexploration fill). Die vorms word deur seshoeke vervang.',
          'Opsioneel: kies voor die vulling tokens vir belangrike plekke en klik op Merk ligging. Hulle word onder die seshoeke versteek en aangekondig wanneer hulle ontdek word.',
          "Beweeg 'n speler-token. Elke seshoek waardeur dit beweeg, en die seshoeke binne sy Sigafstand, word onthul.",
        ],
      },
      commands: {
        heading: 'Opdragte',
        intro:
          'Slegs die SL kan hierdie opdragte gebruik. Die meeste werk op die geselekteerde voorwerpe; die res werk op die bladsy wat jy bekyk.',
        mods: 'Ander Mods, soos ScriptCards, kan ook hierdie opdragte stuur. Hulle antwoorde word aan die SL gefluister.',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      revealing: {
        heading: 'Hoe onthulling werk',
        points: [
          'Slegs tokens op die tokenlaag onthul seshoeke. Watter tokens tel, word deur Tokens wat onthul bepaal: by verstek speler-tokens, sodat die SL monsters kan skuif sonder om die kaart te ontbloot.',
          "'n Token onthul elke seshoek wat dit bedek (groot tokens bedek verskeie) en, met Onthul langs pad aan, elke seshoek op die roete waarlangs dit gesleep is, insluitend tussenpunte.",
          "Sigafstand onthul die seshoeke rondom elk van daardie seshoeke, die naaste eerste. Met Siglyn aan word 'n seshoek nie onthul solank 'n bedekte seshoek tussen dit en die token lê nie. Nader seshoeke word gewoonlik eerste onthul, so in oop terrein verander Siglyn niks nie: dit maak slegs saak met 'n Sigafstand van 2 of meer en seshoeke wat bedek bly, soos terrein wat met 'n Seshoek-onthullingsafstand gevul is.",
          "Seshoek-onthullingsafstand word op elke seshoek gestoor wanneer dit gevul word, so stel dit in voordat jy vul; om dit later te verander, raak nie seshoeke wat reeds op die kaart is nie. 'n Token moet binne soveel seshoeke wees om hulle te onthul, hoe ver dit ook al kan sien, en met 0 word hulle slegs onthul deur hulle binne te gaan. Vir 'n bergreeks: stel Seshoek-onthullingsafstand op 0, vul die berge, stel dit terug na geen, en vul dan die land daaragter. Met Sigafstand 3 en Siglyn aan sien die groep die oop grond rondom hulle, maar nie die berge of wat agter hulle lê nie. Elke bergseshoek word onthul wanneer 'n token daarin instap.",
          "In Glimp-modus word seshoeke binne sig deurskynend in plaas daarvan om te verdwyn, en hulle word verwyder wanneer 'n token hulle binnegaan. Deurskynende Glimp-seshoeke blokkeer nie Siglyn nie.",
          "Roll20 teken tokenname, balke en auras bo seshoeke. Met Versteek bedekte tokens aan, word die naam, balke en auras wat spelers kan sien, afgeskakel vir 'n token onder 'n bedekte seshoek totdat dit ontbloot word, sodat versteekte monsters hulself nie verklap nie. As jy een daarvan aanskakel terwyl die token bedek is, bly dit versteek en word dit aangeskakel wanneer die token ontbloot word.",
          'Die API rapporteer nie bewegings wat deur ander Mods gemaak is nie. TokenMod-skuiwe word outomaties opgetel; vir ander Mods, kies die tokens en klik op Verken, of roep Hexploration.revealAround(token) vanuit jou eie Mod aan.',
        ],
      },
      locations: {
        heading: 'Benoemde seshoeke en liggings',
        points: [
          "Merk ligging verander die geselekteerde tokens in versteekte liggings. 'n Token wat reeds onder 'n seshoek is, word dadelik versteek; anders word dit versteek deur die volgende vulling wat dit bedek.",
          'Tokens met die white-tower-statusmerker (wit toring) word ook as liggings hanteer wanneer jy vul, soos in weergawe 1.',
          'Versteekte liggingtokens word na die SL-laag geskuif. Wanneer hul seshoek onthul word, keer hulle terug na hul eie laag (token- of kaartlaag) met hul naam sigbaar, en hul ontdekking word aangekondig.',
          "Benoem seshoek gee 'n seshoek 'n naam sonder 'n token. Die naam word aan die SL gewys as 'n etiket op die SL-laag en aangekondig wanneer die seshoek onthul word. Jumpgate teken die SL-laag onder die voorgrondlaag, dus is die etikette in Jumpgate slegs sigbaar wanneer Seshoeklaag op die tokenlaag gestel is.",
          'Kondig ontdekkings aan bepaal of almal, net die SL, of niemand die aankondiging sien nie. Ping ontdekkings skuif ook die spelers se uitsig na die ligging.',
        ],
      },
      places: {
        heading: 'Spelde, gebiede, versteekte plekke en verkenners',
        points: [
          'Merk ligging werk ook op kaartspelde. Terwyl sy seshoek bedek is, is die speld net vir die SL sigbaar; wanneer die seshoek onthul word, word die speld weer gewys en sy titel aangekondig.',
          "'n Liggingtoken wat verskeie seshoeke bedek, is 'n gebiedligging, soos 'n dorpie of 'n woud. Dit word onder al daardie seshoeke versteek, en as enige een van hulle onthul word, word die hele gebied ontbloot.",
          "Versteekte plek benoem die geselekteerde seshoeke en teken 'n rooi visier oor elkeen op die SL-laag, sodat jy kan sien waar versteekte plekke is. Wanneer 'n plek gevind word, word dit aangekondig, en sy visier word grys en bly vir die SL. Versteekte plek met 'n leë naam verwyder die plekke, gevind of nie. Soos naametikette wys visiere in Jumpgate net oor bedekte seshoeke wanneer Seshoeklaag op die tokenlaag gestel is.",
          "Verkenner laat die geselekteerde tokens seshoeke onthul, wat hulle ook al voorstel en wie hulle ook al beheer, sodat 'n huis, wa, skip of groepmerker in plaas van 'n karaktertoken kan verken. Verkenners kan op die tokenlaag of die kaartlaag wees.",
        ],
      },
      settings: {
        heading: 'Instellings',
        intro:
          'Verander instellings met !hexploration set (of die Instellings-knoppie). Seshoeklaag, Tokens wat onthul en Taal kan ook op die Mod se instellingsbladsy gestel word.',
        colKey: 'Sleutel',
        colName: 'Instelling',
        colDesc: 'Beskrywing',
        perPage: '(Kan per bladsy gestel word.)',
      },
      jumpgate: {
        heading: 'Jumpgate en Legacy',
        points: [
          'Hexploration bepaal watter enjin die speletjie gebruik en teken die ooreenstemmende soort vorm. Vorms wat in enige van die twee redigeerders geteken is, kan gevul word.',
          'Met Seshoeklaag op Outo gestel, word seshoeke op die voorgrondlaag bo tokens geteken, sodat spelers nie kan sien wat daaronder is nie. As die voorgrondlaag nie beskikbaar is nie, word die tokenlaag eerder gebruik.',
          "Jumpgate teken wiskundig reëlmatige seshoeke, wat 'n effens ander vorm as Legacy-seshoeke het. As die seshoeke nie met 'n bladsy se rooster belyn nie, klik 'n token vas op 'n seshoekmiddelpunt, kies dit en klik op Kalibreer. Kies twee tokens in naburige seshoeke van dieselfde ry (Hex V) of kolom (Hex H) om ook die seshoekgrootte reg te stel.",
          "Wanneer 'n bladsy of speletjie gekopieer word, kry sy seshoeke nuwe ID's. Gebruik Skandeer weer op die bladsy om hulle weer op te tel, saam met hul naametikette en liggingtokens.",
        ],
      },
      upgrading: {
        heading: 'Opgradering vanaf weergawe 1',
        points: [
          "Weergawe 2 het nie meer PathMath, MatrixMath, Vector Math of HTML Builder nodig nie. Jy kan hulle verwyder tensy 'n ander Mod hulle gebruik.",
          'Bestaande seshoekkaarte, name, liggingtokens en instellings word met die eerste begin outomaties opgegradeer.',
          'Die weergawe 1-opdragte, insluitend die Hexploration_menu-makro, werk steeds.',
          "Weergawe 1 het enige token wat 'n karakter verteenwoordig, seshoeke laat onthul. Stel Tokens wat onthul op Karaktertokens om daardie gedrag te behou.",
        ],
        colV1: 'Weergawe 1 opdrag',
        colV2: 'Weergawe 2 opdrag',
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          "Niks gebeur wanneer 'n token beweeg nie: maak seker dat die token op die tokenlaag is en by Tokens wat onthul pas, en dat die bladsy seshoeke het (!hexploration status).",
          "Seshoeke is van die rooster af verskuif: gebruik Kalibreer en kyk dan met 'n token op 'n paar seshoeke oor die kaart heen.",
          "Seshoeke word nie meer onthul nadat 'n bladsy of speletjie gekopieer is nie: gebruik Skandeer weer op die bladsy.",
          'Vul sê die gebied het geen seshoekmiddelpunte nie: die vorm moet die middelpunt van ten minste een seshoek bevat.',
          'Vir enigiets anders, gaan die API-konsole-logboek na en sluit sy boodskappe in wanneer jy om hulp vra.',
        ],
      },
      languages: {
        heading: 'Tale',
        body: "Kies 'n taal met !hexploration set language. Beskikbare tale:",
        switch: "Klik op 'n kode om na daardie taal oor te skakel.",
        colLanguage: 'Taal',
        colNative: 'Naam in eie taal',
        colCode: 'Kode',
      },
      credits: {
        heading: 'Erkennings',
        original: 'Oorspronklike Mod deur',
        maintainer: 'Weergawe 2 onderhou deur',
        marketplace: 'Ada se kunspakkies op die Roll20 Marketplace',
        support:
          "As jy 'n fout vind of 'n idee het, plaas 'n boodskap op die Roll20 Mod-forum of open 'n issue op GitHub, en sluit enige boodskappe van die API-konsole-logboek in.",
      },
    },
  };

  const TRANSLATION$l = {
    welcome: {
      body: '**Hexploration {version}** està a punt. Dibuixeu formes sobre la zona que voleu amagar, seleccioneu-les i feu clic a Omple. El document «{deck}» té un botó per a cada ordre.',
    },
    ready: {
      body: '**Hexploration {version}** està a punt.',
      hint: "Per veure una targeta breu de «a punt» cada vegada que s'inicia el sandbox de l'API, activeu «{setting}» a la Configuració.",
    },
    titles: {
      ready: 'Hexploration està a punt.',
      settings: "Configuració d'Hexploration",
      languages: 'Trieu una llengua',
      pageSettings: 'Configuració de la pàgina: {page}',
      status: "Estat d'Hexploration: {page}",
      help: "Ordres d'Hexploration",
      confirm: 'Confirmeu-ho, si us plau',
    },
    discovery: {
      title: 'Indret descobert',
    },
    menu: {
      draw: 'Dibuix',
      reveal: 'Revelar i amagar',
      locations: 'Indrets',
      tools: 'Eines',
      layerInUse: 'Els hexàgons nous es dibuixen a la {layer}.',
      pageSettingsHelp:
        'Aquesta configuració només afecta aquesta pàgina. Els paràmetres marcats amb ★ tenen prioritat sobre la configuració general.',
    },
    buttons: {
      fill: 'Omple',
      fillInverse: 'Omple a la inversa',
      undo: "Desfés l'emplenat",
      reveal: 'Revela',
      conceal: 'Amaga',
      explore: 'Explora',
      revealPage: 'Revela la pàgina',
      resetPage: 'Buida la pàgina',
      mark: 'Marca un indret',
      unmark: 'Desmarca',
      name: "Anomena l'hexàgon",
      place: 'Lloc secret',
      explorer: 'Explorador',
      explorerOff: 'No explorador',
      settings: 'Configuració',
      pageSettings: 'Configuració de la pàgina',
      status: 'Estat',
      rescan: 'Reescaneja',
      calibrate: 'Calibra',
      calibrateReset: 'Treu el calibratge',
      help: 'Ajuda',
      menu: 'Menú',
      clearOverrides: 'Esborra les excepcions',
      confirmReset: 'Sí, elimina tots els hexàgons',
      hideReady: 'Amaga en carregar',
      deck: "Tauler d'ordres",
    },
    prompts: {
      name: "Nom de l'indret (deixeu-lo buit per esborrar-lo)",
      place: 'Nom del lloc (deixeu-lo buit per eliminar el lloc)',
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
      none: 'Cap',
      hexLayer: {
        auto: 'Automàtic (primer pla si està disponible)',
        foreground: 'capa de primer pla',
        objects: 'capa de fitxes',
      },
      revealBy: {
        players: 'Fitxes de jugador',
        characters: 'Fitxes de personatge',
        all: 'Totes les fitxes',
      },
      revealMode: {
        clear: 'Elimina',
        glimpse: 'Entreveure',
      },
      announce: {
        all: 'Tothom',
        gm: 'Només el DJ',
        off: 'Desactivat',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Omple',
        fillInverse: 'Omple a la inversa',
        conceal: 'Amaga',
      },
    },
    settings: {
      language: {
        label: 'Llengua',
        desc: 'Llengua dels menús, missatges i documents.',
      },
      hexLayer: {
        label: 'Capa dels hexàgons',
        desc: "Capa on es dibuixen els hexàgons nous. Automàtic prova la capa de primer pla (per sobre de les fitxes) i, si la partida no l'admet, fa servir la capa de fitxes.",
      },
      fillColor: {
        label: "Color d'emplenat",
        desc: 'Color dels hexàgons nous. Feu servir rgba() per a hexàgons translúcids, per exemple rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Color de la vora',
        desc: 'Color del contorn dels hexàgons nous.',
      },
      labelColor: {
        label: 'Color de les etiquetes',
        desc: 'Color de les etiquetes de nom, visibles només per al DJ, dels hexàgons amb nom.',
      },
      glimpseColor: {
        label: "Color d'entreveure",
        desc: 'Color que prenen els hexàgons en el mode de revelació Entreveure. Feu servir un color rgba() translúcid.',
      },
      strokeWidth: {
        label: 'Gruix de la vora',
        desc: 'Gruix del contorn dels hexàgons nous, en píxels (de 0 a 20).',
      },
      maxDistance: {
        label: 'Distància de revelació',
        desc: "Es desa als hexàgons en omplir-los, així que configureu-la abans d'omplir: canviar-la després no afecta els hexàgons que ja són al mapa. Una fitxa ha de ser com a màxim a aquest nombre d'hexàgons per revelar-los, per lluny que hi vegi; amb 0, només es revelen quan s'hi entra. Útil per a muntanyes o boscos. Deixeu-la buida per no posar cap límit.",
      },
      revealDistance: {
        label: 'Distància de visió',
        desc: "Quants hexàgons es revelen al voltant d'una fitxa que es mou (de 0 a 20). Amb 0 només es revelen els hexàgons per on passa la fitxa.",
      },
      lineOfSight: {
        label: 'Línia de visió',
        desc: 'Si està activada, els hexàgons que continuen coberts (per exemple, muntanyes omplertes amb una Distància de revelació) tapen els hexàgons que tenen al darrere. Només té efecte amb una Distància de visió de 2 o més.',
      },
      revealPath: {
        label: 'Revela el recorregut',
        desc: "Si està activada, es revela cada hexàgon per on passa una fitxa mentre se l'arrossega (punts de pas inclosos), no només el lloc on s'atura.",
      },
      revealBy: {
        label: 'Fitxes que revelen',
        desc: 'Quines fitxes de la capa de fitxes revelen hexàgons: les que controla un jugador, les que representen qualsevol personatge o totes.',
      },
      revealMode: {
        label: 'Mode de revelació',
        desc: "Elimina treu els hexàgons que queden a la vista. Entreveure, en canvi, els fa translúcids; s'eliminen quan una fitxa hi entra.",
      },
      announce: {
        label: 'Anuncia els descobriments',
        desc: 'Qui veu el missatge al xat quan es descobreix un indret amb nom.',
      },
      pingDiscoveries: {
        label: 'Ping als descobriments',
        desc: "Si està activada, la vista dels jugadors es porta amb un ping a l'indret amb nom quan es descobreix.",
      },
      showReadyMessage: {
        label: 'Mostra el missatge de «a punt» en carregar',
        desc: "Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s'inicia el sandbox de l'API.",
      },
      hideCoveredTokens: {
        label: 'Amaga les fitxes cobertes',
        desc: "Roll20 dibuixa els noms, les barres i les aures per sobre dels hexàgons. Si està activada, a les fitxes que queden sota un hexàgon cobert se'ls desactiven el nom visible per als jugadors, les barres i les aures, i es tornen a activar quan queden al descobert.",
      },
    },
    status: {
      engine: 'Motor del joc',
      grid: 'Quadrícula',
      layer: 'Capa dels hexàgons',
      hexes: 'Hexàgons',
      named: 'Hexàgons amb nom',
      icons: "Fitxes d'indret",
      areas: "Indrets d'àrea",
      places: 'Llocs secrets',
      foundPlaces: 'Llocs trobats',
      explorers: 'Fitxes exploradores',
      glimpsed: 'Hexàgons entrevistos',
      pending: "Indrets pendents d'un emplenat",
      calibrated: 'Calibrat',
      overrides: 'Excepcions de la pàgina',
      undo: 'Es pot desfer',
    },
    messages: {
      filled:
        'Emplenat completat. Hexàgons dibuixats: {created}. Amb estil nou: {restyled}. Indrets amagats: {icons}.',
      revealed: 'Hexàgons revelats: {count}.',
      revealedPage: 'Revelats tots els hexàgons de la pàgina ({count}).',
      confirmReset:
        "Voleu eliminar tots els hexàgons de «{page}» ({count})? Els indrets amagats tornen a la seva capa. Desfés l'emplenat no ho pot revertir.",
      resetPage: 'Hexàgons eliminats de la pàgina: {count}.',
      undone:
        "S'ha desfet l'últim emplenat. Hexàgons eliminats: {removed}. Hexàgons amb l'estil anterior restaurat: {restored}.",
      named: 'Hexàgons anomenats «{name}»: {count}.',
      unnamed: 'Noms esborrats: {count}.',
      marked:
        "Indrets amagats en hexàgons existents: {attached}. A l'espera del pròxim emplenat que els cobreixi: {pending}.",
      unmarked: 'Fitxes que ja no són indrets: {count}.',
      placed:
        'Llocs secrets anomenats «{name}»: {count}. Les seves retícules són a la capa del DJ.',
      placesRemoved: 'Llocs secrets eliminats: {count}.',
      explorersSet: 'Fitxes exploradores: {count}. Hexàgons revelats: {revealed}.',
      explorersCleared: 'Fitxes que ja no són exploradores: {count}.',
      settingChanged: '{setting} canviat a {value}.',
      rescanned:
        "Reescaneig completat. Conservats: {kept}. Adoptats: {adopted}. Reubicats: {moved}. Desapareguts i oblidats: {dropped}. Etiquetes tornades a enllaçar: {labels}. Fitxes d'indret tornades a enllaçar: {icons}.",
      calibrated:
        'Quadrícula calibrada (pas de columna {colStep}px, pas de fila {rowStep}px). Reescaneig: conservats {kept}, reubicats {moved}, adoptats {adopted}.',
      calibrationReset:
        'Calibratge eliminat. Reescaneig: conservats {kept}, reubicats {moved}, adoptats {adopted}.',
      journalRebuilt: "S'han tornat a crear els documents «{help}» i «{deck}».",
      migrated:
        "Els vostres mapes d'hexàgons d'Hexploration 1.x s'han actualitzat. Si aquesta partida es va copiar d'una partida Legacy, feu Reescaneja a cada pàgina amb mapa d'hexàgons.",
      pruned:
        "Hexàgons desats que ja no existeixen i s'han oblidat: {dropped}. Si aquesta partida o pàgina s'ha copiat, feu Reescaneja a la pàgina per recuperar-ne els hexàgons.",
    },
    warnings: {
      foregroundUnavailable:
        "Aquesta partida no permet dibuixar a la capa de primer pla, així que els hexàgons s'han dibuixat a la capa de fitxes.",
      someFailed:
        "Hexàgons que no s'han pogut dibuixar: {count}. Trobareu els detalls a la consola de l'API.",
    },
    errors: {
      noPage: "No s'ha trobat la pàgina on treballar.",
      notHex: 'Aquesta pàgina no fa servir una quadrícula hexagonal.',
      noPolygons: 'Seleccioneu una o més formes dibuixades per omplir.',
      emptyArea: "La zona seleccionada no conté cap centre d'hexàgon.",
      tooMany: "Això crearia massa hexàgons d'un sol cop ({count}).",
      nothingToConceal: 'Seleccioneu formes dibuixades o fitxes per amagar.',
      nothingToReveal: 'Seleccioneu hexàgons, formes dibuixades o fitxes per revelar.',
      noTokens: 'Primer seleccioneu una o més fitxes.',
      noLocations: 'Primer seleccioneu una o més fitxes o xinxetes del mapa.',
      noHexes: 'Primer seleccioneu un o més hexàgons (o fitxes que hi siguin a sobre).',
      nothingToUndo: 'No hi ha cap emplenat per desfer.',
      unknownCommand: 'Ordre desconeguda: {command}',
      unknownSetting: 'Paràmetre desconegut: {key}',
      unknownPageSetting: 'Paràmetres que es poden definir per pàgina: {keys}',
      invalidValue: '«{value}» no és un valor vàlid per a {key}.',
      calibrateNeedsTokens: "Seleccioneu una o dues fitxes ajustades al centre d'hexàgons.",
      calibrateFailed: 'Aquestes fitxes no serveixen per calibrar.',
      unexpected: 'Alguna cosa ha fallat: {message}',
    },
    hints: {
      noPage: 'Obriu la pàgina en què voleu treballar o seleccioneu-hi alguna cosa.',
      notHex:
        'Poseu la quadrícula de la pàgina a Hex (V) o Hex (H) a la configuració de la pàgina.',
      noPolygons:
        'Dibuixeu un polígon, un rectangle, una el·lipse o una forma a mà alçada al voltant de la zona, seleccioneu-la i torneu-ho a provar.',
      emptyArea: 'Dibuixeu una forma més gran o reviseu la quadrícula de la pàgina.',
      tooMany: 'Ompliu una zona més petita o dividiu la zona en diverses formes.',
      noHexes:
        'Els hexàgons són a la capa de primer pla o a la de fitxes; canvieu a aquesta capa per seleccionar-los.',
      unknownCommand: "Escriviu !hexploration help per veure la llista d'ordres.",
      unknownSetting: 'Escriviu !hexploration set per veure tots els paràmetres.',
      calibrateNeedsTokens:
        "Ajusteu una fitxa al centre d'un hexàgon i seleccioneu-la. Per corregir també la mida dels hexàgons, seleccioneu una segona fitxa ajustada a un hexàgon veí de la mateixa fila (Hex V) o columna (Hex H).",
      calibrateFailed:
        'Les dues fitxes han de ser a la mateixa fila (Hex V) o a la mateixa columna (Hex H), separades almenys per un hexàgon.',
      unexpected: "Els detalls són al registre de la consola de l'API.",
    },
    help: {
      menu: 'Mostra el menú.',
      fill: "Cobreix d'hexàgons les formes dibuixades seleccionades.",
      fillInverse: "Cobreix tota la pàgina excepte l'interior de les formes seleccionades.",
      undo: "Desfà l'últim emplenat, emplenat a la inversa o ocultació, i restaura les formes que s'hi van fer servir.",
      reveal:
        'Revela els hexàgons seleccionats i els que hi ha sota les formes i fitxes seleccionades.',
      revealPage: 'Revela tots els hexàgons de la pàgina sense anuncis.',
      conceal:
        "Torna a cobrir d'hexàgons la zona que hi ha sota les formes i fitxes seleccionades.",
      explore: "Revela al voltant de les fitxes seleccionades com si hi acabessin d'arribar.",
      resetPage: 'Elimina tots els hexàgons de la pàgina (demana confirmació).',
      name: 'Posa nom als hexàgons seleccionats o als que hi ha sota les fitxes seleccionades. Deixeu el nom buit per esborrar-lo.',
      mark: 'Converteix les fitxes seleccionades en indrets amagats.',
      unmark: 'Fa que les fitxes seleccionades deixin de ser indrets amagats.',
      place:
        'Converteix els hexàgons seleccionats (o els que hi ha sota les fitxes o xinxetes seleccionades) en llocs secrets, marcats amb una retícula a la capa del DJ. Deixeu el nom buit per eliminar-los.',
      explorer:
        'Permet que les fitxes seleccionades revelin hexàgons, representin el que representin: una casa, un carro, un vaixell o un marcador del grup.',
      explorerOff: 'Fa que les fitxes seleccionades deixin de ser exploradores.',
      set: 'Canvia un paràmetre o mostra tots els paràmetres.',
      pageSet: 'Canvia un paràmetre de revelació només a la pàgina actual.',
      pageClear: 'Treu les excepcions de la pàgina actual.',
      rescan:
        "Reconstrueix la llista d'hexàgons de la pàgina, per exemple després de copiar una pàgina o una partida.",
      calibrate:
        "Alinea la quadrícula d'hexàgons amb una o dues fitxes seleccionades ajustades al centre d'hexàgons.",
      calibrateReset: 'Treu el calibratge de la pàgina actual.',
      status: 'Mostra què sap Hexploration de la pàgina actual.',
      journal: "Torna a crear els documents Ajuda i Tauler d'ordres.",
      help: 'Mostra aquesta llista.',
      handout: 'Les instruccions completes són al document «{name}».',
    },
    deck: {
      drawDesc:
        "Dibuixeu formes al voltant d'una zona, seleccioneu-les i ompliu. Desfés l'emplenat anul·la l'últim emplenat.",
      revealDesc:
        "Seleccioneu hexàgons, formes o fitxes per revelar-los o tornar-los a cobrir. Explora revela al voltant de les fitxes seleccionades com si s'haguessin mogut.",
      placesDesc:
        'Seleccioneu fitxes o xinxetes per amagar-les com a indrets; hexàgons per a un lloc secret amb retícula del DJ; o una fitxa de casa o de vaixell per fer-la exploradora.',
      toolsDesc:
        'Configuració, excepcions de la pàgina, estat, reescaneig de pàgines copiades i calibratge de la quadrícula.',
      footer: 'Les instruccions completes són al document «{help}».',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Exploració hexàgon a hexàgon per a Roll20',
      footer: 'Feu servir el document «{deck}» per tenir-ho tot a un clic.',
      overview: {
        heading: 'Visió general',
        body: "Hexploration cobreix un mapa d'hexàgons amb hexàgons opacs. A mesura que el grup avança, els hexàgons per on passa (i, si voleu, els del voltant) desapareixen, i el mapa es va descobrint hexàgon a hexàgon. Podeu amagar indrets sota els hexàgons, que s'anuncien quan algú els troba. Funciona en partides Jumpgate i Legacy, sobre quadrícules Hex (V) i Hex (H) de qualsevol mida.",
        demo: 'Mireu una demostració breu (de la versió 1)',
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Obriu una pàgina amb la quadrícula posada a Hex (V) o Hex (H).',
          'Dibuixeu una o més formes (polígon, rectangle, el·lipse o mà alçada) al voltant de la zona que voleu amagar.',
          "Seleccioneu les formes i feu clic a Omple al Tauler d'ordres (o escriviu !hexploration fill). Les formes se substitueixen per hexàgons.",
          "Opcional: abans d'omplir, seleccioneu les fitxes dels llocs importants i feu clic a Marca un indret. Queden amagades sota els hexàgons i s'anuncien quan es descobreixen.",
          'Moveu una fitxa de jugador. Es revela cada hexàgon per on passa i els hexàgons dins de la seva Distància de visió.',
        ],
      },
      commands: {
        heading: 'Ordres',
        intro:
          'Només el DJ pot fer servir aquestes ordres. La majoria actuen sobre els objectes seleccionats; la resta, sobre la pàgina que esteu mirant.',
        mods: 'Altres mods, com ScriptCards, també poden enviar aquestes ordres. Les respostes es xiuxiuegen al DJ.',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      revealing: {
        heading: 'Com funciona la revelació',
        points: [
          'Només les fitxes de la capa de fitxes revelen hexàgons. Quines compten ho decideix Fitxes que revelen: per defecte, les fitxes de jugador, perquè el DJ pugui moure monstres sense descobrir el mapa.',
          "Una fitxa revela cada hexàgon que ocupa (les fitxes grans n'ocupen diversos) i, amb Revela el recorregut activat, cada hexàgon del camí per on s'ha arrossegat, punts de pas inclosos.",
          "La Distància de visió revela els hexàgons al voltant de cadascun d'aquests hexàgons, començant pels més propers. Amb Línia de visió activada, un hexàgon no es revela mentre hi hagi un hexàgon cobert entre ell i la fitxa. Com que els hexàgons propers acostumen a revelar-se primer, en terreny obert Línia de visió no canvia res: només compta amb una Distància de visió de 2 o més i amb hexàgons que continuen coberts, com un terreny omplert amb una Distància de revelació.",
          "La Distància de revelació es desa a cada hexàgon en omplir-lo, així que configureu-la abans d'omplir; canviar-la després no afecta els hexàgons que ja són al mapa. Una fitxa ha de ser com a màxim a aquest nombre d'hexàgons per revelar-los, per lluny que hi vegi, i amb 0 només es revelen quan s'hi entra. Per a una serralada: poseu la Distància de revelació a 0, ompliu les muntanyes, torneu-la a deixar buida i després ompliu les terres de més enllà. Amb Distància de visió 3 i Línia de visió activada, el grup veu el terreny obert del voltant, però no les muntanyes ni el que hi ha al darrere. Cada hexàgon de muntanya es revela quan una fitxa hi entra.",
          "En el mode Entreveure, els hexàgons a la vista es tornen translúcids en lloc de desaparèixer, i s'eliminen quan una fitxa hi entra. Els hexàgons entrevistos no bloquegen la Línia de visió.",
          "Roll20 dibuixa els noms, les barres i les aures de les fitxes per sobre dels hexàgons. Amb Amaga les fitxes cobertes activat, a una fitxa sota un hexàgon cobert se li desactiven el nom visible per als jugadors, les barres i les aures fins que queda al descobert, perquè els monstres amagats no es delatin. Si n'activeu algun mentre la fitxa és coberta, continua amagat i s'activa quan la fitxa queda al descobert.",
          "L'API no informa dels moviments que fan altres mods. Els de TokenMod es detecten automàticament; per a altres mods, seleccioneu les fitxes i feu clic a Explora, o crideu Hexploration.revealAround(token) des del vostre mod.",
        ],
      },
      locations: {
        heading: 'Hexàgons amb nom i indrets',
        points: [
          "Marca un indret converteix les fitxes seleccionades en indrets amagats. Una fitxa que ja és sota un hexàgon s'amaga de seguida; si no, l'amagarà el pròxim emplenat que la cobreixi.",
          "Les fitxes amb el marcador d'estat de la torre blanca també es tracten com a indrets en omplir, com a la versió 1.",
          "Les fitxes d'indret amagades es mouen a la capa del DJ. Quan es revela el seu hexàgon, tornen a la seva capa (fitxes o mapa) amb el nom visible, i se n'anuncia el descobriment.",
          "Anomena l'hexàgon posa nom a un hexàgon sense necessitat de fitxa. El DJ veu el nom com una etiqueta a la capa del DJ, i s'anuncia quan es revela l'hexàgon. Jumpgate dibuixa la capa del DJ per sota de la de primer pla, així que a Jumpgate les etiquetes només es veuen si Capa dels hexàgons és la capa de fitxes.",
          "Anuncia els descobriments decideix qui veu l'anunci: tothom, només el DJ o ningú. Ping als descobriments, a més, porta la vista dels jugadors a l'indret.",
        ],
      },
      places: {
        heading: 'Xinxetes, àrees, llocs secrets i exploradors',
        points: [
          "Marca un indret també funciona amb les xinxetes del mapa. Mentre el seu hexàgon és cobert, la xinxeta només la veu el DJ; quan es revela l'hexàgon, la xinxeta torna a aparèixer i se n'anuncia el títol.",
          "Una fitxa d'indret que ocupa diversos hexàgons és un indret d'àrea, com un poble o un bosc. Queda amagada sota tots aquests hexàgons, i en revelar-ne qualsevol es descobreix tota l'àrea.",
          "Lloc secret posa nom als hexàgons seleccionats i dibuixa una retícula vermella sobre cadascun a la capa del DJ, perquè vegeu on són els llocs secrets. Quan es troba un lloc, s'anuncia, i la seva retícula es torna grisa i continua visible per al DJ. Lloc secret amb el nom buit elimina els llocs, trobats o no. Com les etiquetes de nom, a Jumpgate les retícules només es veuen sobre hexàgons coberts si Capa dels hexàgons és la capa de fitxes.",
          "Explorador permet que les fitxes seleccionades revelin hexàgons representin el que representin i les controli qui les controli, de manera que una casa, un carro, un vaixell o un marcador del grup pugui explorar en lloc d'una fitxa de personatge. Els exploradors poden ser a la capa de fitxes o a la capa del mapa.",
        ],
      },
      settings: {
        heading: 'Configuració',
        intro:
          'Canvieu els paràmetres amb !hexploration set (o amb el botó Configuració). Capa dels hexàgons, Fitxes que revelen i Llengua també es poden definir a la pàgina de configuració del mod.',
        colKey: 'Clau',
        colName: 'Paràmetre',
        colDesc: 'Descripció',
        perPage: '(Es pot definir per pàgina.)',
      },
      jumpgate: {
        heading: 'Jumpgate i Legacy',
        points: [
          'Hexploration detecta quin motor fa servir la partida i dibuixa el tipus de forma corresponent. Es poden omplir formes dibuixades amb qualsevol dels dos editors.',
          'Amb Capa dels hexàgons a Automàtic, els hexàgons es dibuixen a la capa de primer pla, per sobre de les fitxes, perquè els jugadors no vegin què hi ha a sota. Si la capa de primer pla no està disponible, es fa servir la capa de fitxes.',
          "Jumpgate dibuixa hexàgons matemàticament regulars, amb una forma una mica diferent dels de Legacy. Si els hexàgons no encaixen amb la quadrícula d'una pàgina, ajusteu una fitxa al centre d'un hexàgon, seleccioneu-la i feu clic a Calibra. Seleccioneu dues fitxes en hexàgons veïns de la mateixa fila (Hex V) o columna (Hex H) per corregir també la mida dels hexàgons.",
          "Quan es copia una pàgina o una partida, els seus hexàgons reben identificadors nous. Feu Reescaneja a la pàgina per recuperar-los, juntament amb les etiquetes de nom i les fitxes d'indret.",
        ],
      },
      upgrading: {
        heading: 'Actualitzar des de la versió 1',
        points: [
          'La versió 2 ja no necessita PathMath, MatrixMath, Vector Math ni HTML Builder. Els podeu treure, tret que un altre mod els faci servir.',
          "Els mapes d'hexàgons, noms, fitxes d'indret i paràmetres existents s'actualitzen automàticament en el primer inici.",
          'Les ordres de la versió 1, inclosa la macro Hexploration_menu, continuen funcionant.',
          'A la versió 1, qualsevol fitxa que representés un personatge revelava hexàgons. Poseu Fitxes que revelen a Fitxes de personatge per mantenir aquest comportament.',
        ],
        colV1: 'Ordre de la versió 1',
        colV2: 'Ordre de la versió 2',
      },
      troubleshooting: {
        heading: 'Solució de problemes',
        points: [
          'No passa res quan es mou una fitxa: comproveu que la fitxa és a la capa de fitxes i encaixa amb Fitxes que revelen, i que la pàgina té hexàgons (!hexploration status).',
          'Els hexàgons estan desplaçats respecte de la quadrícula: feu servir Calibra i després comproveu-ho amb una fitxa en uns quants hexàgons repartits pel mapa.',
          'Els hexàgons han deixat de revelar-se després de copiar una pàgina o una partida: feu Reescaneja a la pàgina.',
          "Omple diu que la zona no té centres d'hexàgon: la forma ha de contenir el centre d'almenys un hexàgon.",
          "Per a qualsevol altra cosa, mireu el registre de la consola de l'API i incloeu-ne els missatges quan demaneu ajuda.",
        ],
      },
      languages: {
        heading: 'Llengües',
        body: 'Trieu una llengua amb !hexploration set language. Llengües disponibles:',
        switch: 'Feu clic en un codi per canviar a aquesta llengua.',
        colLanguage: 'Llengua',
        colNative: 'Nom propi',
        colCode: 'Codi',
      },
      credits: {
        heading: 'Crèdits',
        original: 'Mod original de',
        maintainer: 'Versió 2 mantinguda per',
        marketplace: "Els paquets d'art de l'Ada al Marketplace de Roll20",
        support:
          "Si trobeu un error o teniu una idea, publiqueu-ho al fòrum de mods de Roll20 o obriu una incidència a GitHub, i incloeu-hi els missatges del registre de la consola de l'API.",
      },
    },
  };

  const TRANSLATION$k = {
    welcome: {
      body: '**Hexploration {version}** 已就緒。在要隱藏的區域上繪製圖形，選取它們後點選「填充」。「{deck}」講義為每個指令都準備了按鈕。',
    },
    ready: {
      body: '**Hexploration {version}** 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    titles: {
      ready: 'Hexploration 已就緒。',
      settings: 'Hexploration 設定',
      languages: '選擇語言',
      pageSettings: '頁面設定：{page}',
      status: 'Hexploration 狀態：{page}',
      help: 'Hexploration 指令',
      confirm: '請確認',
    },
    discovery: {
      title: '發現地點',
    },
    menu: {
      draw: '繪製',
      reveal: '揭示與隱藏',
      locations: '地點',
      tools: '工具',
      layerInUse: '新的六角格會繪製在{layer}上。',
      pageSettingsHelp: '這些設定僅適用於此頁面。標有 ★ 的設定會覆寫全域設定。',
    },
    buttons: {
      fill: '填充',
      fillInverse: '反向填充',
      undo: '撤銷填充',
      reveal: '揭示',
      conceal: '隱藏',
      explore: '探索',
      revealPage: '揭示整頁',
      resetPage: '重置頁面',
      mark: '標記地點',
      unmark: '取消標記',
      name: '命名六角格',
      place: '隱藏地點',
      explorer: '探索者',
      explorerOff: '取消探索者',
      settings: '設定',
      pageSettings: '頁面設定',
      status: '狀態',
      rescan: '重新掃描',
      calibrate: '校準',
      calibrateReset: '重置校準',
      help: '說明',
      menu: '選單',
      clearOverrides: '清除覆寫',
      confirmReset: '是，移除所有六角格',
      hideReady: '載入時隱藏',
      deck: '指令面板',
    },
    prompts: {
      name: '地點名稱（留空即可清除名稱）',
      place: '地點名稱（留空即可移除隱藏地點）',
    },
    values: {
      on: '開',
      off: '關',
      none: '無',
      hexLayer: {
        auto: '自動（可用時使用前景層）',
        foreground: '前景層',
        objects: '令牌層',
      },
      revealBy: {
        players: '玩家令牌',
        characters: '角色令牌',
        all: '所有令牌',
      },
      revealMode: {
        clear: '清除',
        glimpse: '瞥見',
      },
      announce: {
        all: '所有人',
        gm: '僅限 GM',
        off: '關',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: '填充',
        fillInverse: '反向填充',
        conceal: '隱藏',
      },
    },
    settings: {
      language: {
        label: '語言',
        desc: '選單、訊息和講義的語言。',
      },
      hexLayer: {
        label: '六角格圖層',
        desc: '新六角格繪製在哪個圖層。「自動」會先嘗試前景層（令牌上方），若遊戲不支援，則改用令牌層。',
      },
      fillColor: {
        label: '填充顏色',
        desc: '新六角格的顏色。若要讓六角格半透明，請使用 rgba()，例如 rgba(0,0,0,0.8)。',
      },
      strokeColor: {
        label: '邊框顏色',
        desc: '新六角格輪廓的顏色。',
      },
      labelColor: {
        label: '標籤顏色',
        desc: '已命名六角格上僅限 GM 可見的名稱標籤顏色。',
      },
      glimpseColor: {
        label: '瞥見顏色',
        desc: '六角格被瞥見時變成的顏色（「瞥見」揭示模式）。請使用半透明的 rgba() 顏色。',
      },
      strokeWidth: {
        label: '邊框寬度',
        desc: '新六角格輪廓的寬度，以像素為單位（0 到 20）。',
      },
      maxDistance: {
        label: '六角格揭示距離',
        desc: '六角格在填充時會儲存此值，因此請在填充前設定：之後再更改不會影響地圖上已有的六角格。無論令牌能看多遠，都必須位於這麼多格以內才能揭示它們；設為 0 時，只有進入六角格才會揭示。可用於山脈或森林。留空則無限制。',
      },
      revealDistance: {
        label: '視距',
        desc: '移動中的令牌周圍會揭示多少格六角格（0 到 20）。設為 0 時只揭示令牌經過的六角格。',
      },
      lineOfSight: {
        label: '視線',
        desc: '啟用後，持續被覆蓋的六角格（例如以「六角格揭示距離」填充的山脈）會遮住其後方的六角格。只有在「視距」為 2 或以上時才會有差別。',
      },
      revealPath: {
        label: '沿路徑揭示',
        desc: '啟用後，令牌在拖曳過程中經過的每個六角格（包括路徑點）都會被揭示，而不只是其停下的位置。',
      },
      revealBy: {
        label: '可揭示的令牌',
        desc: '令牌層上哪些令牌會揭示六角格：由玩家控制的令牌、代表任何角色的令牌，或所有令牌。',
      },
      revealMode: {
        label: '揭示模式',
        desc: '「清除」會移除視野內的六角格。「瞥見」則改為讓六角格變得半透明，令牌進入時才將其移除。',
      },
      announce: {
        label: '公告發現',
        desc: '已命名的地點被發現時，誰會看到聊天室中的公告。',
      },
      pingDiscoveries: {
        label: 'Ping 發現地點',
        desc: '啟用後，已命名的地點被發現時，會把玩家的視野 ping 到該地點。',
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和設定按鈕的簡短卡片。',
      },
      hideCoveredTokens: {
        label: '隱藏被覆蓋的令牌',
        desc: 'Roll20 會在六角格上方繪製名稱、條和光環。啟用後，位於被覆蓋六角格下的令牌，其玩家可見的名稱、條和光環會關閉，並在揭開後重新開啟。',
      },
    },
    status: {
      engine: '遊戲引擎',
      grid: '網格',
      layer: '六角格圖層',
      hexes: '六角格',
      named: '已命名的六角格',
      icons: '地點令牌',
      areas: '區域地點',
      places: '隱藏地點',
      foundPlaces: '已發現的地點',
      explorers: '探索者令牌',
      glimpsed: '被瞥見的六角格',
      pending: '等待填充的地點',
      calibrated: '已校準',
      overrides: '頁面覆寫',
      undo: '可撤銷',
    },
    messages: {
      filled: '填充完成。繪製的六角格：{created}。重新套用樣式：{restyled}。隱藏的地點：{icons}。',
      revealed: '已揭示的六角格：{count}。',
      revealedPage: '已揭示頁面上的所有六角格（{count}）。',
      confirmReset:
        '要移除「{page}」上的所有六角格（{count}）嗎？隱藏地點會回到原本的圖層。此操作無法以撤銷復原。',
      resetPage: '已從頁面移除的六角格：{count}。',
      undone: '上次填充已撤銷。已移除的六角格：{removed}。已恢復原樣式的六角格：{restored}。',
      named: '名為「{name}」的六角格：{count}。',
      unnamed: '已清除的名稱：{count}。',
      marked: '隱藏在現有六角格中的地點：{attached}。等待下一次填充覆蓋的地點：{pending}。',
      unmarked: '不再是地點的令牌：{count}。',
      placed: '名為「{name}」的隱藏地點：{count}。其準星位於 GM 圖層。',
      placesRemoved: '已移除的隱藏地點：{count}。',
      explorersSet: '探索者令牌：{count}。已揭示的六角格：{revealed}。',
      explorersCleared: '不再是探索者的令牌：{count}。',
      settingChanged: '{setting} 已設為 {value}。',
      rescanned:
        '重新掃描完成。保留：{kept}。新納入：{adopted}。重新歸檔：{moved}。遺失並移除紀錄：{dropped}。重新連結的標籤：{labels}。重新連結的地點令牌：{icons}。',
      calibrated:
        '網格已校準（行步長 {colStep}px，列步長 {rowStep}px）。重新掃描：保留 {kept}，重新歸檔 {moved}，新納入 {adopted}。',
      calibrationReset: '已移除校準。重新掃描：保留 {kept}，重新歸檔 {moved}，新納入 {adopted}。',
      journalRebuilt: '「{help}」和「{deck}」講義已重建。',
      migrated:
        '你的 Hexploration 1.x 六角格地圖已升級。如果此遊戲是從 Legacy 遊戲複製而來，請在每個六角格地圖頁面上執行「重新掃描」。',
      pruned:
        '已不存在而移除紀錄的六角格：{dropped}。如果此遊戲或頁面是複製而來，請在該頁面上執行「重新掃描」，以重新取回其六角格。',
    },
    warnings: {
      foregroundUnavailable: '此遊戲不支援在前景層上繪製，因此六角格改為繪製在令牌層上。',
      someFailed: '無法繪製的六角格：{count}。詳細資訊請查看 API 主控台。',
    },
    errors: {
      noPage: '找不到要處理的頁面。',
      notHex: '此頁面不使用六角網格。',
      noPolygons: '請選取一個或多個要填充的形狀。',
      emptyArea: '所選區域不包含任何六角格中心。',
      tooMany: '一次要建立的六角格太多（{count}）。',
      nothingToConceal: '請選取要隱藏的形狀或令牌。',
      nothingToReveal: '請選取要揭示的六角格、形狀或令牌。',
      noTokens: '請先選取一個或多個令牌。',
      noLocations: '請先選取一個或多個令牌或地圖圖釘。',
      noHexes: '請先選取一個或多個六角格（或站在六角格上的令牌）。',
      nothingToUndo: '沒有可撤銷的填充。',
      unknownCommand: '未知指令：{command}',
      unknownSetting: '未知設定：{key}',
      unknownPageSetting: '可按頁面設定的項目：{keys}',
      invalidValue: '「{value}」不是 {key} 的有效值。',
      calibrateNeedsTokens: '請選取一或兩個吸附在六角格中心的令牌。',
      calibrateFailed: '這些令牌不能用於校準。',
      unexpected: '發生錯誤：{message}',
    },
    hints: {
      noPage: '開啟你要處理的頁面，或選取該頁面上的任一物件。',
      notHex: '請在頁面設定中將頁面網格設為 Hex (V) 或 Hex (H)。',
      noPolygons: '在區域周圍繪製多邊形、矩形、橢圓形或手繪形狀，選取它後再試一次。',
      emptyArea: '繪製更大的形狀，或檢查頁面網格設定。',
      tooMany: '填充較小的區域，或將區域分割成多個形狀。',
      noHexes: '六角格位於前景層或令牌層；切換到該層以選取它們。',
      unknownCommand: '輸入 !hexploration help 以列出指令。',
      unknownSetting: '輸入 !hexploration set 以查看所有設定。',
      calibrateNeedsTokens:
        '將令牌吸附到六角格的中心並選取它。若再選取一個吸附在同一列 (Hex V) 或同一行 (Hex H) 相鄰六角格中的令牌，也可以修正六角格大小。',
      calibrateFailed: '兩個令牌必須位於同一列 (Hex V) 或同一行 (Hex H)，且至少相隔一個六角格。',
      unexpected: '詳細資訊請查看 API 主控台日誌。',
    },
    help: {
      menu: '顯示選單。',
      fill: '用六角格覆蓋選取的形狀。',
      fillInverse: '用六角格覆蓋整個頁面，但不包括所選形狀的內部。',
      undo: '撤銷上次填充、反向填充或隱藏，並恢復其使用的形狀。',
      reveal: '揭示選取的六角格，以及選取的形狀和令牌下方的六角格。',
      revealPage: '揭示頁面上的所有六角格，不發出公告。',
      conceal: '再次用六角格覆蓋所選形狀和令牌下方的區域。',
      explore: '揭示所選令牌的周圍，就像它們剛移動到那裡一樣。',
      resetPage: '移除頁面上的所有六角格（會先確認）。',
      name: '為選取的六角格或選取令牌下的六角格命名。將名稱留空即可清除。',
      mark: '將選取的令牌變成隱藏地點。',
      unmark: '讓選取的令牌不再是隱藏地點。',
      place:
        '將選取的六角格（或選取的令牌或圖釘下的六角格）設為隱藏地點，並在 GM 圖層上以準星標示。將名稱留空即可移除。',
      explorer: '讓選取的令牌揭示六角格，不論它代表什麼：房屋、馬車、船隻或隊伍標記。',
      explorerOff: '讓選取的令牌不再是探索者。',
      set: '更改設定或顯示所有設定。',
      pageSet: '僅在目前頁面覆寫某項揭示設定。',
      pageClear: '移除目前頁面的覆寫。',
      rescan: '重建頁面的六角格清單，例如在複製頁面或遊戲之後。',
      calibrate: '將六角格網格與一或兩個吸附到六角格中心的選取令牌對齊。',
      calibrateReset: '移除目前頁面的校準。',
      status: '顯示 Hexploration 所掌握的目前頁面資訊。',
      journal: '重建「說明」與「指令面板」講義。',
      help: '顯示此清單。',
      handout: '完整說明位於「{name}」講義。',
    },
    deck: {
      drawDesc: '在區域周圍繪製形狀，選取後填充。「撤銷填充」會還原上一次填充。',
      revealDesc:
        '選取六角格、形狀或令牌以揭示或再次覆蓋它們。「探索」會揭示所選令牌的周圍，就像它們已移動過去一樣。',
      placesDesc:
        '選取令牌或圖釘，將其作為地點隱藏；選取六角格，建立帶有 GM 準星的隱藏地點；選取房屋或船隻令牌，使其成為探索者。',
      toolsDesc: '設定、頁面覆寫、狀態、重新掃描複製的頁面，以及校準網格。',
      footer: '完整說明請參閱「{help}」講義。',
    },
    handout: {
      versionLabel: '版本',
      subtitle: 'Roll20 的逐格六角格探索',
      footer: '使用「{deck}」講義即可一鍵操作。',
      overview: {
        heading: '概述',
        body: 'Hexploration 以不透明的六角格覆蓋六角格地圖。隊伍移動時，他們經過的六角格（若你願意，也包括周圍的六角格）會被移除，讓地圖一格一格地揭開。隱藏地點可以放在六角格下方，被找到時會發出公告。它適用於 Jumpgate 和 Legacy 遊戲，以及任何大小的 Hex (V) 和 Hex (H) 網格。',
        demo: '觀看簡短示範（版本 1 的影片）',
      },
      quickStart: {
        heading: '快速入門',
        steps: [
          '開啟網格設為 Hex (V) 或 Hex (H) 的頁面。',
          '在要隱藏的區域周圍繪製一個或多個形狀（多邊形、矩形、橢圓形或手繪）。',
          '選取形狀，然後在指令面板中點選「填充」（或輸入 !hexploration fill）。形狀會被六角格取代。',
          '可選：填充前，選取重要地點的令牌並點選「標記地點」。它們會隱藏在六角格下，被發現時發出公告。',
          '移動玩家令牌。它經過的每個六角格以及其視距內的六角格都會被揭示。',
        ],
      },
      commands: {
        heading: '指令',
        intro: '只有 GM 可以使用這些指令。大多數作用於選取的物件，其餘則作用於你正在檢視的頁面。',
        mods: '其他 Mod（例如 ScriptCards）也可以發送這些指令。它們的回覆會以密語傳給 GM。',
        colCommand: '指令',
        colDesc: '作用',
      },
      revealing: {
        heading: '揭示的運作方式',
        points: [
          '只有令牌層上的令牌才會揭示六角格。哪些令牌有效由「可揭示的令牌」決定：預設為玩家令牌，因此 GM 可以移動怪物而不揭開地圖。',
          '令牌會揭示它覆蓋的每個六角格（大型令牌會覆蓋數個），若啟用「沿路徑揭示」，還會揭示它被拖曳經過的路線上的每個六角格，包括路徑點。',
          '「視距」會由近而遠揭示這些六角格周圍的六角格。啟用「視線」時，只要六角格與令牌之間有被覆蓋的六角格，該六角格就不會被揭示。較近的六角格通常會先被揭示，因此在開闊地區「視線」不會帶來任何改變：只有在「視距」為 2 或以上，且有持續被覆蓋的六角格（例如以「六角格揭示距離」填充的地形）時才有作用。',
          '「六角格揭示距離」會在六角格填充時儲存在每個六角格上，因此請在填充前設定；之後再更改不會影響地圖上已有的六角格。無論令牌能看多遠，都必須位於該格數以內才能揭示它們；設為 0 時，只有進入六角格才會揭示。以山脈為例：將「六角格揭示距離」設為 0，填充山脈，再將其設回無，然後填充山脈後方的土地。在「視距」為 3 且啟用「視線」時，隊伍能看到周圍的開闊地，但看不到山脈或山後的事物。每個山脈六角格會在令牌走進時被揭示。',
          '在「瞥見」模式中，視野內的六角格會變為半透明而非消失，並在令牌進入時被移除。處於瞥見狀態的六角格不會阻擋「視線」。',
          'Roll20 會把令牌的名稱、條和光環繪製在六角格上方。啟用「隱藏被覆蓋的令牌」後，位於被覆蓋六角格下的令牌，其玩家可見的名稱、條和光環會關閉，直到被揭開為止，讓隱藏的怪物不會暴露行蹤。若在令牌仍被覆蓋時開啟其中任何一項，它會保持隱藏，並在令牌被揭開時開啟。',
          'API 不會回報其他 Mod 造成的移動。TokenMod 的移動會自動偵測；若是其他 Mod，請選取令牌並點選「探索」，或從你自己的 Mod 呼叫 Hexploration.revealAround(token)。',
        ],
      },
      locations: {
        heading: '命名六角格和地點',
        points: [
          '「標記地點」會將選取的令牌變成隱藏地點。已在六角格下的令牌會立即隱藏；否則會在下一次覆蓋它的填充時隱藏。',
          '與版本 1 一樣，帶有白塔（white-tower）狀態標記的令牌在填充時也會被視為地點。',
          '隱藏的地點令牌會移到 GM 圖層。當其所在的六角格被揭示時，它們會回到原本的圖層（令牌層或地圖層）並顯示名稱，同時發出發現公告。',
          '「命名六角格」可在沒有令牌的情況下為六角格命名。名稱會以標籤形式顯示在 GM 圖層上供 GM 查看，並在該六角格被揭示時發出公告。Jumpgate 會把 GM 圖層繪製在前景層之下，因此在 Jumpgate 中，只有當「六角格圖層」設為令牌層時才會顯示標籤。',
          '「公告發現」決定公告給所有人看、只給 GM 看，或不給任何人看。「Ping 發現地點」還會把玩家的視野移到該地點。',
        ],
      },
      places: {
        heading: '圖釘、區域、隱藏地點與探索者',
        points: [
          '「標記地點」也適用於地圖圖釘。在其六角格被覆蓋時，圖釘只有 GM 看得到；六角格被揭示時，圖釘會再次顯示並公告其標題。',
          '覆蓋多個六角格的地點令牌是區域地點，例如村莊或森林。它會隱藏在所有這些六角格下，揭示其中任何一格就會揭開整個區域。',
          '「隱藏地點」會為選取的六角格命名，並在 GM 圖層上於每格上方畫出紅色準星，讓你看到隱藏地點的位置。地點被發現時會發出公告，其準星會變成灰色並保留給 GM。名稱留空的「隱藏地點」會移除地點，不論是否已被發現。與名稱標籤一樣，在 Jumpgate 中只有當「六角格圖層」設為令牌層時，準星才會顯示在被覆蓋的六角格上方。',
          '「探索者」讓選取的令牌揭示六角格，不論它代表什麼、由誰控制，因此房屋、馬車、船隻或隊伍標記都能代替角色令牌進行探索。探索者可以位於令牌層或地圖層。',
        ],
      },
      settings: {
        heading: '設定',
        intro:
          '使用 !hexploration set（或「設定」按鈕）變更設定。「六角格圖層」、「可揭示的令牌」與「語言」也可以在 Mod 的設定頁面上設定。',
        colKey: '鍵名',
        colName: '設定',
        colDesc: '說明',
        perPage: '（可按頁面設定。）',
      },
      jumpgate: {
        heading: 'Jumpgate 與 Legacy',
        points: [
          'Hexploration 會判斷遊戲使用哪種引擎，並繪製相應類型的形狀。在任一編輯器中繪製的形狀都可以填充。',
          '將「六角格圖層」設為「自動」時，六角格會繪製在令牌上方的前景層，因此玩家看不到下方的內容。如果前景層無法使用，則改用令牌層。',
          'Jumpgate 繪製的是數學上規則的六角格，形狀與 Legacy 六角格略有不同。如果六角格與頁面網格沒有對齊，請將一個令牌吸附到六角格中心，選取它並點選「校準」。若在同一列 (Hex V) 或同一行 (Hex H) 的相鄰六角格中選取兩個令牌，還能一併修正六角格大小。',
          '複製頁面或遊戲時，其中的六角格會得到新的 ID。在該頁面上執行「重新掃描」，即可重新納入這些六角格及其名稱標籤和地點令牌。',
        ],
      },
      upgrading: {
        heading: '從版本 1 升級',
        points: [
          '版本 2 不再需要 PathMath、MatrixMath、Vector Math 或 HTML Builder。除非有其他 Mod 用到它們，否則可以移除。',
          '現有的六角格地圖、名稱、地點令牌與設定會在首次啟動時自動升級。',
          '版本 1 的指令（包括 Hexploration_menu 巨集）仍然有效。',
          '版本 1 允許任何代表角色的令牌揭示六角格。若要保留此行為，請將「可揭示的令牌」設為「角色令牌」。',
        ],
        colV1: '版本 1 指令',
        colV2: '版本 2 指令',
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          '令牌移動時沒有任何反應：檢查令牌是否在令牌層上且符合「可揭示的令牌」，以及頁面上是否有六角格（!hexploration status）。',
          '六角格偏離網格：使用「校準」，然後在地圖各處的幾個六角格上放置令牌進行檢查。',
          '複製頁面或遊戲後六角格不再揭示：請在該頁面上執行「重新掃描」。',
          '「填充」提示該區域沒有六角格中心：形狀必須包含至少一個六角格的中心。',
          '遇到其他問題時，請查看 API 主控台日誌，並在尋求協助時附上其中的訊息。',
        ],
      },
      languages: {
        heading: '語言',
        body: '使用 !hexploration set language 選擇語言。可用語言：',
        switch: '點選代碼即可切換到該語言。',
        colLanguage: '語言',
        colNative: '原文名稱',
        colCode: '代碼',
      },
      credits: {
        heading: '致謝',
        original: '原始 Mod 作者',
        maintainer: '版本 2 維護者',
        marketplace: 'Roll20 Marketplace 上 Ada 的美術素材包',
        support:
          '如果你發現錯誤或有想法，請在 Roll20 Mod 論壇發文，或在 GitHub 上提出 issue，並附上 API 主控台日誌中的訊息。',
      },
    },
  };

  const TRANSLATION$j = {
    welcome: {
      body: '**Hexploration {version}** je připraven. Nakreslete tvary přes oblast, kterou chcete skrýt, vyberte je a klikněte na „Vyplnit“. Leták „{deck}“ má tlačítko pro každý příkaz.',
    },
    ready: {
      body: '**Hexploration {version}** je připraven.',
      hint: 'Chcete-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v nastavení „{setting}“.',
    },
    titles: {
      ready: 'Hexploration je připraven.',
      settings: 'Nastavení Hexploration',
      languages: 'Vyberte jazyk',
      pageSettings: 'Nastavení stránky: {page}',
      status: 'Stav Hexploration: {page}',
      help: 'Příkazy Hexploration',
      confirm: 'Potvrďte prosím',
    },
    discovery: {
      title: 'Lokace objevena',
    },
    menu: {
      draw: 'Kreslení',
      reveal: 'Odhalení a zakrytí',
      locations: 'Lokace',
      tools: 'Nástroje',
      layerInUse: 'Vrstva, do které se kreslí nové hexy: {layer}.',
      pageSettingsHelp:
        'Tato nastavení platí jen pro tuto stránku. Nastavení označená ★ přepisují globální nastavení.',
    },
    buttons: {
      fill: 'Vyplnit',
      fillInverse: 'Inverzní výplň',
      undo: 'Vrátit výplň',
      reveal: 'Odhalit',
      conceal: 'Zakrýt',
      explore: 'Prozkoumat',
      revealPage: 'Odhalit stránku',
      resetPage: 'Vyčistit stránku',
      mark: 'Označit lokaci',
      unmark: 'Zrušit označení',
      name: 'Pojmenovat hex',
      place: 'Skryté místo',
      explorer: 'Průzkumník',
      explorerOff: 'Není průzkumník',
      settings: 'Nastavení',
      pageSettings: 'Nastavení stránky',
      status: 'Stav',
      rescan: 'Znovu skenovat',
      calibrate: 'Kalibrovat',
      calibrateReset: 'Zrušit kalibraci',
      help: 'Nápověda',
      menu: 'Menu',
      clearOverrides: 'Zrušit přepsání',
      confirmReset: 'Ano, odebrat všechny hexy',
      hideReady: 'Nezobrazovat při načtení',
      deck: 'Panel příkazů',
    },
    prompts: {
      name: 'Název lokace (ponechte prázdné pro vymazání názvu)',
      place: 'Název místa (ponechte prázdné pro odstranění místa)',
    },
    values: {
      on: 'Zapnuto',
      off: 'Vypnuto',
      none: 'Žádná',
      hexLayer: {
        auto: 'Auto (popředí, pokud je k dispozici)',
        foreground: 'vrstva popředí',
        objects: 'vrstva žetonů',
      },
      revealBy: {
        players: 'Žetony hráčů',
        characters: 'Žetony postav',
        all: 'Všechny žetony',
      },
      revealMode: {
        clear: 'Odstranění',
        glimpse: 'Záblesk',
      },
      announce: {
        all: 'Všichni',
        gm: 'Jen PJ',
        off: 'Vypnuto',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Výplň',
        fillInverse: 'Inverzní výplň',
        conceal: 'Zakrytí',
      },
    },
    settings: {
      language: {
        label: 'Jazyk',
        desc: 'Jazyk nabídek, zpráv a letáků.',
      },
      hexLayer: {
        label: 'Vrstva hexů',
        desc: 'Vrstva, do které se kreslí nové hexy. Auto zkouší vrstvu popředí (nad žetony), a pokud ji hra nepodporuje, použije vrstvu žetonů.',
      },
      fillColor: {
        label: 'Barva výplně',
        desc: 'Barva nových hexů. Pro průsvitné hexy použijte rgba(), například rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Barva okraje',
        desc: 'Barva obrysu nových hexů.',
      },
      labelColor: {
        label: 'Barva popisků',
        desc: 'Barva popisků s názvy na pojmenovaných hexech, které vidí jen PJ.',
      },
      glimpseColor: {
        label: 'Barva záblesku',
        desc: 'Barva, kterou hexy získají při zahlédnutí (režim odhalování „Záblesk“). Použijte průsvitnou barvu rgba().',
      },
      strokeWidth: {
        label: 'Šířka okraje',
        desc: 'Šířka obrysu nových hexů v pixelech (0 až 20).',
      },
      maxDistance: {
        label: 'Vzdálenost odhalení hexů',
        desc: 'Ukládá se do hexů při vyplnění, proto ji nastavte předem: pozdější změna neovlivní hexy, které už na mapě jsou. Aby žeton takové hexy odhalil, musí být nejvýš tolik hexů od nich, ať vidí jakkoli daleko; při 0 se odhalí, jen když do nich vstoupí. Hodí se pro hory nebo lesy. Ponechte prázdné, pokud nechcete omezení.',
      },
      revealDistance: {
        label: 'Dohled',
        desc: 'Kolik hexů kolem pohybujícího se žetonu se odhalí (0 až 20). Při 0 se odhalí jen hexy, kterými žeton projde.',
      },
      lineOfSight: {
        label: 'Přímá viditelnost',
        desc: 'Když je zapnuto, hexy, které zůstávají zakryté (například hory vyplněné s nastavenou „Vzdáleností odhalení hexů“), zakrývají hexy za sebou. Projeví se to jen tehdy, když je „Dohled“ 2 nebo více.',
      },
      revealPath: {
        label: 'Odhalovat po cestě',
        desc: 'Když je zapnuto, odhalí se každý hex, kterým žeton při tažení projde (včetně průchozích bodů), nejen ten, kde se zastaví.',
      },
      revealBy: {
        label: 'Odhalující žetony',
        desc: 'Které žetony na vrstvě žetonů odhalují hexy: žetony ovládané hráčem, žetony představující jakoukoli postavu, nebo všechny žetony.',
      },
      revealMode: {
        label: 'Režim odhalování',
        desc: 'V režimu „Odstranění“ se hexy v dohledu odstraní. V režimu „Záblesk“ se místo toho zprůsvitní a odstraní se, až do nich vstoupí žeton.',
      },
      announce: {
        label: 'Oznamovat objevy',
        desc: 'Kdo uvidí zprávu v chatu, když je objevena pojmenovaná lokace.',
      },
      pingDiscoveries: {
        label: 'Pingnout objevy',
        desc: 'Když je zapnuto, objevení pojmenované lokace přesune pohled hráčů pingem na ni.',
      },
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při načtení',
        desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Menu, Nápověda a Nastavení.',
      },
      hideCoveredTokens: {
        label: 'Skrýt zakryté žetony',
        desc: 'Roll20 kreslí jména, ukazatele a aury nad hexy. Když je zapnuto, žetonům pod zakrytým hexem se vypnou jméno, ukazatele a aury viditelné pro hráče a po odkrytí se zase zapnou.',
      },
    },
    status: {
      engine: 'Herní engine',
      grid: 'Mřížka',
      layer: 'Vrstva hexů',
      hexes: 'Hexy',
      named: 'Pojmenované hexy',
      icons: 'Žetony lokací',
      areas: 'Plošné lokace',
      places: 'Skrytá místa',
      foundPlaces: 'Nalezená místa',
      explorers: 'Žetony průzkumníků',
      glimpsed: 'Zahlédnuté hexy',
      pending: 'Lokace čekající na výplň',
      calibrated: 'Zkalibrováno',
      overrides: 'Přepsání stránky',
      undo: 'Lze vrátit',
    },
    messages: {
      filled:
        'Vyplnění dokončeno. Nakreslené hexy: {created}. Se změněným stylem: {restyled}. Skryté lokace: {icons}.',
      revealed: 'Odhalené hexy: {count}.',
      revealedPage: 'Odhaleny všechny hexy na stránce ({count}).',
      confirmReset:
        'Odebrat všechny hexy ze stránky „{page}“ ({count})? Skryté lokace se vrátí do své vrstvy. „Vrátit výplň“ tento krok nevrátí.',
      resetPage: 'Hexy odebrané ze stránky: {count}.',
      undone:
        'Poslední výplň vrácena. Odstraněné hexy: {removed}. Hexy s obnoveným stylem: {restored}.',
      named: 'Hexy s názvem „{name}“: {count}.',
      unnamed: 'Vymazané názvy: {count}.',
      marked:
        'Lokace skryté ve stávajících hexech: {attached}. Čekají na další výplň, která je pokryje: {pending}.',
      unmarked: 'Žetony, které už nejsou lokacemi: {count}.',
      placed: 'Skrytá místa s názvem „{name}“: {count}. Jejich zaměřovače jsou ve vrstvě PJ.',
      placesRemoved: 'Odstraněná skrytá místa: {count}.',
      explorersSet: 'Žetony průzkumníků: {count}. Odhalené hexy: {revealed}.',
      explorersCleared: 'Žetony, které už nejsou průzkumníky: {count}.',
      settingChanged: '„{setting}“ nastaveno na {value}.',
      rescanned:
        'Opětovné skenování dokončeno. Ponecháno: {kept}. Převzato: {adopted}. Přeřazeno: {moved}. Chybějící a zapomenuté: {dropped}. Znovu propojené popisky: {labels}. Znovu propojené žetony lokací: {icons}.',
      calibrated:
        'Mřížka zkalibrována (krok sloupce {colStep}px, krok řádku {rowStep}px). Opětovné skenování: ponecháno {kept}, přeřazeno {moved}, převzato {adopted}.',
      calibrationReset:
        'Kalibrace odstraněna. Opětovné skenování: ponecháno {kept}, přeřazeno {moved}, převzato {adopted}.',
      journalRebuilt: 'Letáky „{help}“ a „{deck}“ byly znovu vytvořeny.',
      migrated:
        'Vaše hexové mapy z Hexploration 1.x byly aktualizovány. Pokud byla tato hra zkopírována z hry Legacy, spusťte „Znovu skenovat“ na každé stránce s hexovou mapou.',
      pruned:
        'Uložené hexy, které už neexistují a byly zapomenuty: {dropped}. Pokud byla tato hra nebo stránka zkopírována, spusťte na stránce „Znovu skenovat“, aby se její hexy znovu načetly.',
    },
    warnings: {
      foregroundUnavailable:
        'Tato hra nepodporuje kreslení na vrstvu popředí, takže hexy byly nakresleny na vrstvu žetonů.',
      someFailed: 'Hexy, které nebylo možné nakreslit: {count}. Podrobnosti najdete v konzoli API.',
    },
    errors: {
      noPage: 'Nepodařilo se najít stránku, na které se má pracovat.',
      notHex: 'Tato stránka nepoužívá hexovou mřížku.',
      noPolygons: 'Vyberte jeden nebo více nakreslených tvarů, které chcete vyplnit.',
      emptyArea: 'Vybraná oblast neobsahuje žádný střed hexu.',
      tooMany: 'Najednou by vzniklo příliš mnoho hexů ({count}).',
      nothingToConceal: 'Vyberte nakreslené tvary nebo žetony, které chcete zakrýt.',
      nothingToReveal: 'Vyberte hexy, nakreslené tvary nebo žetony, které chcete odhalit.',
      noTokens: 'Nejprve vyberte jeden nebo více žetonů.',
      noLocations: 'Nejprve vyberte jeden nebo více žetonů nebo špendlíků na mapě.',
      noHexes: 'Nejprve vyberte jeden nebo více hexů (nebo žetonů stojících na hexech).',
      nothingToUndo: 'Není žádná výplň, kterou by šlo vrátit.',
      unknownCommand: 'Neznámý příkaz: {command}',
      unknownSetting: 'Neznámé nastavení: {key}',
      unknownPageSetting: 'Nastavení, která lze nastavit pro jednotlivou stránku: {keys}',
      invalidValue: '„{value}“ není platná hodnota pro {key}.',
      calibrateNeedsTokens: 'Vyberte jeden nebo dva žetony přichycené na středy hexů.',
      calibrateFailed: 'Tyto žetony nelze použít ke kalibraci.',
      unexpected: 'Něco se pokazilo: {message}',
    },
    hints: {
      noPage: 'Otevřete stránku, na které chcete pracovat, nebo na ní něco vyberte.',
      notHex: 'V nastavení stránky nastavte mřížku na Hex (V) nebo Hex (H).',
      noPolygons:
        'Nakreslete kolem oblasti mnohoúhelník, obdélník, elipsu nebo tvar od ruky, vyberte jej a zkuste to znovu.',
      emptyArea: 'Nakreslete větší tvar nebo zkontrolujte nastavení mřížky stránky.',
      tooMany: 'Vyplňte menší oblast nebo ji rozdělte do několika tvarů.',
      noHexes:
        'Hexy jsou na vrstvě popředí nebo na vrstvě žetonů; přepněte na tuto vrstvu, abyste je mohli vybrat.',
      unknownCommand: 'Seznam příkazů zobrazíte zadáním !hexploration help.',
      unknownSetting: 'Všechna nastavení zobrazíte zadáním !hexploration set.',
      calibrateNeedsTokens:
        'Přichyťte žeton na střed hexu a vyberte jej. Chcete-li opravit i velikost hexu, vyberte druhý žeton přichycený na sousední hex ve stejném řádku (Hex V) nebo sloupci (Hex H).',
      calibrateFailed:
        'Oba žetony musí být ve stejném řádku (Hex V) nebo ve stejném sloupci (Hex H), alespoň jeden hex od sebe.',
      unexpected: 'Podrobnosti jsou v protokolu konzole API.',
    },
    help: {
      menu: 'Zobrazit menu.',
      fill: 'Zakrýt vybrané nakreslené tvary hexy.',
      fillInverse: 'Zakrýt hexy celou stránku kromě vnitřku vybraných tvarů.',
      undo: 'Vrátit poslední výplň, inverzní výplň nebo zakrytí a obnovit tvary, které použila.',
      reveal: 'Odhalit vybrané hexy a hexy pod vybranými tvary a žetony.',
      revealPage: 'Odhalit všechny hexy na stránce bez oznámení.',
      conceal: 'Znovu zakrýt hexy oblast pod vybranými tvary a žetony.',
      explore: 'Odhalit okolí vybraných žetonů, jako by se tam právě přesunuly.',
      resetPage: 'Odebrat všechny hexy ze stránky (nejprve se zeptá).',
      name: 'Pojmenovat vybrané hexy nebo hexy pod vybranými žetony. Prázdný název název vymaže.',
      mark: 'Udělat z vybraných žetonů skryté lokace.',
      unmark: 'Vybrané žetony přestanou být skrytými lokacemi.',
      place:
        'Udělat z vybraných hexů (nebo hexů pod vybranými žetony či špendlíky) skrytá místa označená zaměřovačem ve vrstvě PJ. Prázdný název je odstraní.',
      explorer:
        'Umožnit vybraným žetonům odhalovat hexy, ať představují cokoli: dům, vůz, loď nebo značku družiny.',
      explorerOff: 'Vybrané žetony přestanou být průzkumníky.',
      set: 'Změnit nastavení nebo zobrazit všechna nastavení.',
      pageSet: 'Přepsat nastavení odhalování jen na aktuální stránce.',
      pageClear: 'Odstranit přepsání aktuální stránky.',
      rescan: 'Znovu sestavit seznam hexů stránky, například po zkopírování stránky nebo hry.',
      calibrate:
        'Srovnat hexovou mřížku podle jednoho nebo dvou vybraných žetonů přichycených na středy hexů.',
      calibrateReset: 'Odstranit kalibraci aktuální stránky.',
      status: 'Zobrazit, co Hexploration ví o aktuální stránce.',
      journal: 'Znovu vytvořit letáky „Nápověda“ a „Panel příkazů“.',
      help: 'Zobrazit tento seznam.',
      handout: 'Úplný návod najdete v letáku „{name}“.',
    },
    deck: {
      drawDesc:
        'Nakreslete kolem oblasti tvary, vyberte je a vyplňte. „Vrátit výplň“ vrátí poslední výplň.',
      revealDesc:
        'Vyberte hexy, tvary nebo žetony a odhalte je nebo je znovu zakryjte. „Prozkoumat“ odhalí okolí vybraných žetonů, jako by se tam přesunuly.',
      placesDesc:
        'Vyberte žetony nebo špendlíky a skryjte je jako lokace; vyberte hexy pro skryté místo se zaměřovačem PJ; vyberte žeton domu nebo lodi a udělejte z něj průzkumníka.',
      toolsDesc:
        'Nastavení, přepsání stránek, stav, opětovné skenování zkopírovaných stránek a kalibrace mřížky.',
      footer: 'Úplný návod najdete v letáku „{help}“.',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Průzkum hex po hexu pro Roll20',
      footer: 'Pro ovládání jedním kliknutím použijte leták „{deck}“.',
      overview: {
        heading: 'Přehled',
        body: 'Hexploration zakryje hexovou mapu neprůhlednými hexy. Jak se družina pohybuje, hexy, kterými prochází (a pokud chcete, i hexy kolem ní), mizí, takže se mapa odkrývá hex po hexu. Pod hexy můžete ukrýt lokace, které se po nalezení oznámí. Mod funguje ve hrách Jumpgate i Legacy, na mřížkách Hex (V) a Hex (H) libovolné velikosti.',
        demo: 'Podívejte se na krátkou ukázku (z verze 1)',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Otevřete stránku, jejíž mřížka je nastavena na Hex (V) nebo Hex (H).',
          'Kolem oblasti, kterou chcete skrýt, nakreslete jeden nebo více tvarů (mnohoúhelník, obdélník, elipsu nebo tvar od ruky).',
          'Vyberte tvary a v „Panelu příkazů“ klikněte na „Vyplnit“ (nebo zadejte !hexploration fill). Tvary se nahradí hexy.',
          'Volitelně: před vyplněním vyberte žetony důležitých míst a klikněte na „Označit lokaci“. Ukryjí se pod hexy a po objevení se oznámí.',
          'Přesuňte žeton hráče. Odhalí se každý hex, kterým projde, i hexy v jeho „Dohledu“.',
        ],
      },
      commands: {
        heading: 'Příkazy',
        intro:
          'Tyto příkazy může používat jen PJ. Většina působí na vybrané objekty, ostatní na stránku, kterou si prohlížíte.',
        mods: 'Tyto příkazy mohou posílat i jiné mody, například ScriptCards. Odpovědi dostane PJ šeptem.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      revealing: {
        heading: 'Jak funguje odhalování',
        points: [
          'Hexy odhalují jen žetony na vrstvě žetonů. Které žetony se počítají, určuje nastavení „Odhalující žetony“: ve výchozím stavu žetony hráčů, takže PJ může hýbat příšerami, aniž by odkrýval mapu.',
          'Žeton odhalí každý hex, který zabírá (velké žetony zabírají několik), a se zapnutým „Odhalovat po cestě“ i každý hex na trase, po které byl tažen, včetně průchozích bodů.',
          '„Dohled“ odhaluje hexy kolem každého z těchto hexů, od nejbližších. Když je zapnutá „Přímá viditelnost“, hex se neodhalí, dokud mezi ním a žetonem leží zakrytý hex. Bližší hexy se obvykle odhalí jako první, takže v otevřené krajině „Přímá viditelnost“ nic nemění: projeví se jen tehdy, když je „Dohled“ 2 nebo více a existují hexy, které zůstávají zakryté, například terén vyplněný s nastavenou „Vzdáleností odhalení hexů“.',
          '„Vzdálenost odhalení hexů“ se ukládá do každého hexu při vyplnění, proto ji nastavte předem; pozdější změna neovlivní hexy, které už na mapě jsou. Aby žeton takové hexy odhalil, musí být nejvýš tolik hexů od nich, ať vidí jakkoli daleko, a při 0 se odhalí, jen když do nich vstoupí. Pohoří: nastavte „Vzdálenost odhalení hexů“ na 0, vyplňte hory, hodnotu zase vymažte (bez omezení) a pak vyplňte krajinu za nimi. S „Dohledem“ 3 a zapnutou „Přímou viditelností“ vidí družina otevřený terén kolem sebe, ale ne hory ani to, co leží za nimi. Každý horský hex se odhalí, když do něj vstoupí žeton.',
          'V režimu „Záblesk“ hexy v dohledu nezmizí, ale zprůsvitní, a odstraní se, až do nich vstoupí žeton. Zahlédnuté hexy „Přímou viditelnost“ neblokují.',
          'Roll20 kreslí jména, ukazatele a aury žetonů nad hexy. Se zapnutým „Skrýt zakryté žetony“ má žeton pod zakrytým hexem vypnuté jméno, ukazatele a aury viditelné pro hráče, dokud není odkryt, takže se skryté příšery neprozradí. Pokud některou z těchto věcí zapnete, zatímco je žeton zakrytý, zůstane skrytá a zapne se, až bude žeton odkryt.',
          'API nehlásí pohyby provedené jinými mody. Pohyby z TokenMod se zachytí automaticky; u ostatních modů vyberte žetony a klikněte na „Prozkoumat“, nebo zavolejte Hexploration.revealAround(token) z vlastního modu.',
        ],
      },
      locations: {
        heading: 'Pojmenované hexy a lokace',
        points: [
          '„Označit lokaci“ udělá z vybraných žetonů skryté lokace. Žeton, který už je pod hexem, se skryje hned; ostatní skryje další výplň, která je pokryje.',
          'Žetony se stavovou značkou bílé věže (white-tower) se při vyplňování také považují za lokace, jako ve verzi 1.',
          'Žetony skrytých lokací se přesunou do vrstvy PJ. Když se jejich hex odhalí, vrátí se do své vrstvy (žetonů nebo mapy) se zobrazeným jménem a jejich objev se oznámí.',
          '„Pojmenovat hex“ dá hexu název bez žetonu. PJ vidí název jako popisek ve vrstvě PJ a po odhalení hexu se název oznámí. Jumpgate vykresluje vrstvu PJ pod vrstvou popředí, takže v Jumpgate jsou popisky vidět jen tehdy, když je „Vrstva hexů“ nastavena na vrstvu žetonů.',
          '„Oznamovat objevy“ určuje, zda oznámení uvidí všichni, jen PJ, nebo nikdo. „Pingnout objevy“ navíc přesune pohled hráčů na lokaci.',
        ],
      },
      places: {
        heading: 'Špendlíky, oblasti, skrytá místa a průzkumníci',
        points: [
          '„Označit lokaci“ funguje i na špendlíky na mapě. Dokud je hex špendlíku zakrytý, vidí špendlík jen PJ; když se hex odhalí, špendlík se znovu zobrazí a jeho název se oznámí.',
          'Žeton lokace, který zabírá několik hexů, je plošná lokace, například vesnice nebo les. Je skrytý pod všemi těmi hexy a odhalení kteréhokoli z nich odkryje celou oblast.',
          '„Skryté místo“ pojmenuje vybrané hexy a nad každým nakreslí ve vrstvě PJ červený zaměřovač, abyste viděli, kde skrytá místa jsou. Když je místo nalezeno, oznámí se a jeho zaměřovač zešedne a zůstane pro PJ. „Skryté místo“ s prázdným názvem místa odstraní, nalezená i nenalezená. Stejně jako popisky jsou zaměřovače v Jumpgate nad zakrytými hexy vidět jen tehdy, když je „Vrstva hexů“ nastavena na vrstvu žetonů.',
          '„Průzkumník“ umožní vybraným žetonům odhalovat hexy bez ohledu na to, co představují a kdo je ovládá, takže místo žetonu postavy může průzkum vést dům, vůz, loď nebo značka družiny. Průzkumníci mohou být ve vrstvě žetonů nebo ve vrstvě mapy.',
        ],
      },
      settings: {
        heading: 'Nastavení',
        intro:
          'Nastavení změníte příkazem !hexploration set (nebo tlačítkem „Nastavení“). „Vrstvu hexů“, „Odhalující žetony“ a „Jazyk“ lze nastavit také na stránce nastavení modu.',
        colKey: 'Klíč',
        colName: 'Nastavení',
        colDesc: 'Popis',
        perPage: '(Lze nastavit pro jednotlivou stránku.)',
      },
      jumpgate: {
        heading: 'Jumpgate a Legacy',
        points: [
          'Hexploration zjistí, který engine hra používá, a kreslí odpovídající druh tvarů. Vyplnit lze tvary nakreslené v kterémkoli z obou editorů.',
          'Když je „Vrstva hexů“ nastavena na Auto, hexy se kreslí na vrstvu popředí nad žetony, takže hráči nevidí, co je pod nimi. Pokud vrstva popředí není k dispozici, použije se vrstva žetonů.',
          'Jumpgate kreslí matematicky pravidelné hexy, které mají trochu jiný tvar než hexy Legacy. Pokud hexy nesedí s mřížkou stránky, přichyťte žeton na střed hexu, vyberte jej a klikněte na „Kalibrovat“. Chcete-li opravit i velikost hexu, vyberte dva žetony na sousedních hexech stejného řádku (Hex V) nebo sloupce (Hex H).',
          'Když se stránka nebo hra zkopíruje, její hexy dostanou nová ID. Spusťte na stránce „Znovu skenovat“, aby se znovu načetly i s popisky a žetony lokací.',
        ],
      },
      upgrading: {
        heading: 'Přechod z verze 1',
        points: [
          'Verze 2 už nepotřebuje PathMath, MatrixMath, Vector Math ani HTML Builder. Můžete je odstranit, pokud je nepoužívá jiný mod.',
          'Stávající hexové mapy, názvy, žetony lokací a nastavení se při prvním spuštění automaticky převedou.',
          'Příkazy verze 1, včetně makra Hexploration_menu, stále fungují.',
          'Ve verzi 1 mohl hexy odhalovat každý žeton, který představoval postavu. Chcete-li toto chování zachovat, nastavte „Odhalující žetony“ na „Žetony postav“.',
        ],
        colV1: 'Příkaz verze 1',
        colV2: 'Příkaz verze 2',
      },
      troubleshooting: {
        heading: 'Řešení problémů',
        points: [
          'Když se žeton pohne, nic se nestane: zkontrolujte, zda je žeton na vrstvě žetonů a odpovídá nastavení „Odhalující žetony“ a zda stránka obsahuje hexy (!hexploration status).',
          'Hexy jsou posunuté vůči mřížce: použijte „Kalibrovat“ a pak to ověřte žetonem na několika hexech v různých částech mapy.',
          'Po zkopírování stránky nebo hry se hexy přestaly odhalovat: spusťte na stránce „Znovu skenovat“.',
          '„Vyplnit“ hlásí, že oblast neobsahuje žádné středy hexů: tvar musí obsahovat střed alespoň jednoho hexu.',
          'V ostatních případech zkontrolujte protokol konzole API a při žádosti o pomoc přiložte jeho zprávy.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Jazyk vyberte příkazem !hexploration set language. Dostupné jazyky:',
        switch: 'Kliknutím na kód přepnete na daný jazyk.',
        colLanguage: 'Jazyk',
        colNative: 'Vlastní název',
        colCode: 'Kód',
      },
      credits: {
        heading: 'Autoři',
        original: 'Autor původního modu:',
        maintainer: 'Verzi 2 spravuje',
        marketplace: 'Adiny grafické balíčky na Roll20 Marketplace',
        support:
          'Pokud najdete chybu nebo máte nápad, napište na fórum Roll20 do sekce Mods nebo založte issue na GitHubu a přiložte všechny zprávy z protokolu konzole API.',
      },
    },
  };

  const TRANSLATION$i = {
    welcome: {
      body: '**Hexploration {version}** er klar. Tegn figurer over det område, der skal skjules, vælg dem og klik på Fyld. Uddelingsarket "{deck}" har en knap til hver kommando.',
    },
    ready: {
      body: '**Hexploration {version}** er klar.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et kort klar-kort, hver gang API-sandkassen starter.',
    },
    titles: {
      ready: 'Hexploration er klar.',
      settings: 'Indstillinger for Hexploration',
      languages: 'Vælg et sprog',
      pageSettings: 'Sideindstillinger: {page}',
      status: 'Hexploration-status: {page}',
      help: 'Hexploration-kommandoer',
      confirm: 'Bekræft venligst',
    },
    discovery: {
      title: 'Sted opdaget',
    },
    menu: {
      draw: 'Tegn',
      reveal: 'Afslør og skjul',
      locations: 'Steder',
      tools: 'Værktøjer',
      layerInUse: 'Nye hexfelter tegnes på {layer}.',
      pageSettingsHelp:
        'Disse indstillinger gælder kun for denne side. Indstillinger markeret med ★ er undtagelser fra de globale indstillinger.',
    },
    buttons: {
      fill: 'Fyld',
      fillInverse: 'Omvendt fyld',
      undo: 'Fortryd fyld',
      reveal: 'Afslør',
      conceal: 'Skjul',
      explore: 'Udforsk',
      revealPage: 'Afslør side',
      resetPage: 'Nulstil side',
      mark: 'Marker sted',
      unmark: 'Fjern markering',
      name: 'Navngiv hexfelt',
      place: 'Skjult sted',
      explorer: 'Udforsker',
      explorerOff: 'Ikke udforsker',
      settings: 'Indstillinger',
      pageSettings: 'Sidens indstillinger',
      status: 'Status',
      rescan: 'Scan igen',
      calibrate: 'Kalibrer',
      calibrateReset: 'Nulstil kalibrering',
      help: 'Hjælp',
      menu: 'Menu',
      clearOverrides: 'Ryd undtagelser',
      confirmReset: 'Ja, fjern alle hexfelter',
      hideReady: 'Skjul ved indlæsning',
      deck: 'Kommandopanel',
    },
    prompts: {
      name: 'Stednavn (lad feltet stå tomt for at rydde navnet)',
      place: 'Stedets navn (lad feltet stå tomt for at fjerne stedet)',
    },
    values: {
      on: 'Til',
      off: 'Fra',
      none: 'Ingen',
      hexLayer: {
        auto: 'Auto (forgrund, hvis tilgængelig)',
        foreground: 'forgrundslaget',
        objects: 'tokenlaget',
      },
      revealBy: {
        players: 'Spillertokens',
        characters: 'Karaktertokens',
        all: 'Alle tokens',
      },
      revealMode: {
        clear: 'Fjern',
        glimpse: 'Glimt',
      },
      announce: {
        all: 'Alle',
        gm: 'Kun SL',
        off: 'Fra',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Fyld',
        fillInverse: 'Omvendt fyld',
        conceal: 'Skjul',
      },
    },
    settings: {
      language: {
        label: 'Sprog',
        desc: 'Sprog til menuer, beskeder og uddelingsark.',
      },
      hexLayer: {
        label: 'Lag for hexfelter',
        desc: 'Hvor nye hexfelter tegnes. Auto prøver forgrundslaget (over tokens) og falder tilbage til tokenlaget, hvis spillet ikke understøtter det.',
      },
      fillColor: {
        label: 'Fyldfarve',
        desc: 'Farve på nye hexfelter. Brug rgba() til gennemsigtige hexfelter, for eksempel rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Kantfarve',
        desc: 'Farve på omridset af nye hexfelter.',
      },
      labelColor: {
        label: 'Etiketfarve',
        desc: 'Farven på navneetiketterne, som kun SL kan se, på navngivne hexfelter.',
      },
      glimpseColor: {
        label: 'Glimtfarve',
        desc: 'Den farve, hexfelter skifter til, når de skimtes (afsløringstilstanden Glimt). Brug en gennemsigtig rgba()-farve.',
      },
      strokeWidth: {
        label: 'Kantbredde',
        desc: 'Bredden af omridset af nye hexfelter, i pixels (0 til 20).',
      },
      maxDistance: {
        label: 'Afsløringsafstand for hexfelter',
        desc: 'Gemmes på hexfelterne, når de udfyldes, så indstil den før udfyldning: Ændres den senere, påvirker det ikke hexfelter, der allerede er på kortet. Et token skal være inden for så mange hexfelter for at afsløre dem, uanset hvor langt det kan se; med 0 afsløres de kun ved at gå ind i dem. Brug den til bjerge eller skove. Lad feltet stå tomt for ingen grænse.',
      },
      revealDistance: {
        label: 'Synsafstand',
        desc: 'Hvor mange hexfelter omkring et token i bevægelse afsløres (0 til 20). 0 afslører kun de hexfelter, som tokenet passerer igennem.',
      },
      lineOfSight: {
        label: 'Synslinje',
        desc: 'Når den er slået til, skjuler hexfelter, der forbliver dækket, såsom bjerge udfyldt med en Afsløringsafstand for hexfelter, hexfelterne bag dem. Den gør kun en forskel med en Synsafstand på 2 eller mere.',
      },
      revealPath: {
        label: 'Afslør langs ruten',
        desc: 'Når den er slået til, afsløres hvert hexfelt, et token passerer igennem, mens det trækkes (inklusive mellempunkter), ikke kun hvor det stopper.',
      },
      revealBy: {
        label: 'Afslørende tokens',
        desc: 'Hvilke tokens på tokenlaget afslører hexfelter: tokens kontrolleret af en spiller, tokens, der repræsenterer en hvilken som helst karakter, eller alle tokens.',
      },
      revealMode: {
        label: 'Afsløringstilstand',
        desc: 'Fjern fjerner hexfelter inden for synsvidde. Glimt gør dem i stedet gennemsigtige; de fjernes, når et token går ind i dem.',
      },
      announce: {
        label: 'Annoncer opdagelser',
        desc: 'Hvem ser chatbeskeden, når et navngivet sted opdages.',
      },
      pingDiscoveries: {
        label: 'Ping opdagelser',
        desc: 'Når den er slået til, bliver spillerne pinget hen til et navngivet sted, når det opdages.',
      },
      showReadyMessage: {
        label: 'Vis klar-beskeden ved indlæsning',
        desc: 'Hvisk et lille kort med knapperne Menu, Hjælp og Indstillinger til SL, hver gang API-sandkassen starter.',
      },
      hideCoveredTokens: {
        label: 'Skjul dækkede tokens',
        desc: 'Roll20 tegner navne, bjælker og auraer over hexfelter. Når den er slået til, får tokens under et dækket hexfelt deres spillersynlige navn, bjælker og auraer slået fra, og de slås til igen, når tokens afdækkes.',
      },
    },
    status: {
      engine: 'Spilmotor',
      grid: 'Gitter',
      layer: 'Lag for hexfelter',
      hexes: 'Hexfelter',
      named: 'Navngivne hexfelter',
      icons: 'Stedtokens',
      areas: 'Områdesteder',
      places: 'Skjulte steder',
      foundPlaces: 'Fundne steder',
      explorers: 'Udforskertokens',
      glimpsed: 'Gennemsigtige hexfelter',
      pending: 'Steder, der venter på udfyldning',
      calibrated: 'Kalibreret',
      overrides: 'Sideundtagelser',
      undo: 'Fortryd tilgængelig',
    },
    messages: {
      filled:
        'Udfyldning færdig. Hexfelter tegnet: {created}. Stil ændret: {restyled}. Steder skjult: {icons}.',
      revealed: 'Hexfelter afsløret: {count}.',
      revealedPage: 'Alle hexfelter på siden afsløret ({count}).',
      confirmReset:
        'Vil du fjerne alle hexfelter fra "{page}" ({count})? Skjulte steder vender tilbage til deres eget lag. Fortryd fyld kan ikke gøre dette om.',
      resetPage: 'Hexfelter fjernet fra siden: {count}.',
      undone:
        'Sidste udfyldning fortrydet. Hexfelter fjernet: {removed}. Hexfelter med ændret stil gendannet: {restored}.',
      named: 'Hexfelter med navnet "{name}": {count}.',
      unnamed: 'Navne ryddet: {count}.',
      marked:
        'Steder skjult i eksisterende hexfelter: {attached}. Venter på den næste udfyldning, der dækker dem: {pending}.',
      unmarked: 'Tokens, der ikke længere er steder: {count}.',
      placed: 'Skjulte steder med navnet "{name}": {count}. Deres sigtekorn er på SL-laget.',
      placesRemoved: 'Skjulte steder fjernet: {count}.',
      explorersSet: 'Udforskertokens: {count}. Afslørede hexfelter: {revealed}.',
      explorersCleared: 'Tokens, der ikke længere er udforskere: {count}.',
      settingChanged: '{setting} indstillet til {value}.',
      rescanned:
        'Scanningen er fuldført. Beholdt: {kept}. Overtaget: {adopted}. Omplaceret: {moved}. Manglende og glemt: {dropped}. Etiketter genlinket: {labels}. Stedtokens genlinket: {icons}.',
      calibrated:
        'Gitter kalibreret (kolonnetrin {colStep}px, rækketrin {rowStep}px). Ny scanning: beholdt {kept}, omplaceret {moved}, overtaget {adopted}.',
      calibrationReset:
        'Kalibrering fjernet. Ny scanning: beholdt {kept}, omplaceret {moved}, overtaget {adopted}.',
      journalRebuilt: 'Uddelingsarkene "{help}" og "{deck}" er blevet genopbygget.',
      migrated:
        'Dine Hexploration 1.x-hexkort er blevet opgraderet. Hvis dette spil blev kopieret fra et Legacy-spil, skal du køre Scan igen på hver side med et hexkort.',
      pruned:
        'Gemte hexfelter, der ikke længere findes og er blevet glemt: {dropped}. Hvis dette spil eller denne side blev kopieret, skal du køre Scan igen på siden for at finde dens hexfelter igen.',
    },
    warnings: {
      foregroundUnavailable:
        'Dette spil understøtter ikke tegning på forgrundslaget, så hexfelterne blev tegnet på tokenlaget.',
      someFailed: 'Hexfelter, der ikke kunne tegnes: {count}. Tjek API-konsollen for detaljer.',
    },
    errors: {
      noPage: 'Kunne ikke finde siden at arbejde på.',
      notHex: 'Denne side bruger ikke et hex-gitter.',
      noPolygons: 'Vælg en eller flere tegnede figurer, der skal udfyldes.',
      emptyArea: 'Det valgte område indeholder ingen hexfeltcentre.',
      tooMany: 'Det ville skabe for mange hexfelter på én gang ({count}).',
      nothingToConceal: 'Vælg tegnede figurer eller tokens, der skal skjules.',
      nothingToReveal: 'Vælg hexfelter, tegnede figurer eller tokens, der skal afsløres.',
      noTokens: 'Vælg først et eller flere tokens.',
      noLocations: 'Vælg først et eller flere tokens eller kortnåle.',
      noHexes: 'Vælg først et eller flere hexfelter (eller tokens, der står på hexfelter).',
      nothingToUndo: 'Der er ingen udfyldning at fortryde.',
      unknownCommand: 'Ukendt kommando: {command}',
      unknownSetting: 'Ukendt indstilling: {key}',
      unknownPageSetting: 'Indstillinger, der kan indstilles pr. side: {keys}',
      invalidValue: '"{value}" er ikke en gyldig værdi for {key}.',
      calibrateNeedsTokens: 'Vælg et eller to tokens fastgjort til hexfeltcentre.',
      calibrateFailed: 'Disse tokens kan ikke bruges til at kalibrere.',
      unexpected: 'Noget gik galt: {message}',
    },
    hints: {
      noPage: 'Åbn den side, du vil arbejde på, eller vælg noget på den.',
      notHex: 'Indstil sidegitteret til Hex (V) eller Hex (H) i Sideindstillinger.',
      noPolygons:
        'Tegn en polygon, et rektangel, en ellipse eller en frihåndsfigur rundt om området, vælg den, og prøv derefter igen.',
      emptyArea: 'Tegn en større figur, eller kontroller indstillingerne for sidegitteret.',
      tooMany: 'Udfyld et mindre område, eller opdel området i flere figurer.',
      noHexes:
        'Hexfelterne ligger på forgrundslaget eller tokenlaget; skift til det lag for at vælge dem.',
      unknownCommand: 'Skriv !hexploration help for at vise kommandoerne.',
      unknownSetting: 'Skriv !hexploration set for at se alle indstillinger.',
      calibrateNeedsTokens:
        'Fastgør et token til midten af et hexfelt, og vælg det. Vælg et andet token, der er fastgjort til et tilstødende hexfelt i samme række (Hex V) eller kolonne (Hex H), for også at rette hexfeltstørrelsen.',
      calibrateFailed:
        'To tokens skal være i samme række (Hex V) eller den samme kolonne (Hex H), mindst ét hexfelt fra hinanden.',
      unexpected: 'Detaljer er i API-konsolloggen.',
    },
    help: {
      menu: 'Vis menuen.',
      fill: 'Dæk de valgte tegnede figurer med hexfelter.',
      fillInverse: 'Dæk hele siden med hexfelter undtagen inden for de valgte figurer.',
      undo: 'Fortryd den sidste udfyldning, omvendte udfyldning eller skjulning, og gendan de figurer, den brugte.',
      reveal: 'Afslør de valgte hexfelter og hexfelterne under de valgte figurer og tokens.',
      revealPage: 'Afslør alle hexfelter på siden uden meddelelser.',
      conceal: 'Dæk området under de valgte figurer og tokens med hexfelter igen.',
      explore: 'Afslør omkring de valgte tokens, som om de lige var flyttet dertil.',
      resetPage: 'Fjern alle hexfelter på siden (spørger først).',
      name: 'Navngiv de valgte hexfelter eller hexfelterne under de valgte tokens. Lad navnet stå tomt for at rydde det.',
      mark: 'Gør de valgte tokens til skjulte steder.',
      unmark: 'De valgte tokens er ikke længere skjulte steder.',
      place:
        'Gør de valgte hexfelter (eller hexfelterne under de valgte tokens eller nåle) til skjulte steder, markeret med et sigtekorn på SL-laget. Lad navnet stå tomt for at fjerne dem.',
      explorer:
        'Lad de valgte tokens afsløre hexfelter, uanset hvad de forestiller, for eksempel et hus, en vogn, et skib eller en gruppemarkør.',
      explorerOff: 'De valgte tokens er ikke længere udforskere.',
      set: 'Skift en indstilling, eller vis alle indstillinger.',
      pageSet: 'Lav en undtagelse for en afsløringsindstilling, kun på den aktuelle side.',
      pageClear: 'Fjern den aktuelle sides undtagelser.',
      rescan:
        'Genopbyg sidens liste over hexfelter, for eksempel efter at have kopieret en side eller et spil.',
      calibrate:
        'Sæt hex-gitteret på linje med et eller to valgte tokens, der er fastgjort til hexfeltcentre.',
      calibrateReset: 'Fjern den aktuelle sides kalibrering.',
      status: 'Vis, hvad Hexploration ved om den aktuelle side.',
      journal: 'Genopbyg uddelingsarkene Hjælp og Kommandopanel.',
      help: 'Vis denne liste.',
      handout: 'Den fulde vejledning findes i uddelingsarket "{name}".',
    },
    deck: {
      drawDesc:
        'Tegn figurer rundt om et område, vælg dem, og fyld derefter. Fortryd fyld annullerer den sidste udfyldning.',
      revealDesc:
        'Vælg hexfelter, figurer eller tokens for at afsløre dem eller dække dem igen. Udforsk afslører omkring valgte tokens, som om de var flyttet.',
      placesDesc:
        'Vælg tokens eller nåle for at skjule dem som steder; vælg hexfelter til et skjult sted med et SL-sigtekorn; vælg et hus- eller skibstoken for at gøre det til udforsker.',
      toolsDesc:
        'Indstillinger, sideundtagelser, status, ny scanning af kopierede sider og kalibrering af gitteret.',
      footer: 'Se uddelingsarket "{help}" for den fulde vejledning.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Udforskning hexfelt for hexfelt i Roll20',
      footer: 'Brug uddelingsarket "{deck}" til knapper med et enkelt klik.',
      overview: {
        heading: 'Oversigt',
        body: 'Hexploration dækker et hexkort med uigennemsigtige hexfelter. Efterhånden som gruppen bevæger sig, fjernes de hexfelter, den passerer igennem (og, hvis du vil, hexfelterne omkring den), så kortet afdækkes ét hexfelt ad gangen. Skjulte steder kan placeres under hexfelter og annonceres, når de findes. Det fungerer i Jumpgate- og Legacy-spil, på Hex (V)- og Hex (H)-gitre af enhver størrelse.',
        demo: 'Se en kort demo (fra version 1)',
      },
      quickStart: {
        heading: 'Hurtig start',
        steps: [
          'Åbn en side, hvis gitter er indstillet til Hex (V) eller Hex (H).',
          'Tegn en eller flere figurer (polygon, rektangel, ellipse eller frihånd) rundt om det område, der skal skjules.',
          'Vælg figurerne, og klik på Fyld i Kommandopanel (eller skriv !hexploration fill). Figurerne erstattes af hexfelter.',
          'Valgfrit: Før du fylder, kan du vælge tokens for vigtige steder og klikke på Marker sted. De skjules under hexfelterne og annonceres, når de opdages.',
          'Flyt et spillertoken. Hvert hexfelt, det passerer igennem, og hexfelterne inden for dets Synsafstand afsløres.',
        ],
      },
      commands: {
        heading: 'Kommandoer',
        intro:
          'Kun SL kan bruge disse kommandoer. De fleste handler på de valgte objekter; resten handler på den side, du ser.',
        mods: 'Andre Mods, såsom ScriptCards, kan også sende disse kommandoer. Deres svar bliver hvisket til SL.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      revealing: {
        heading: 'Sådan fungerer afsløring',
        points: [
          'Kun tokens på tokenlaget afslører hexfelter. Hvilke tokens der tæller, bestemmes af Afslørende tokens: som standard spillertokens, så SL kan flytte monstre uden at afdække kortet.',
          'Et token afslører hvert hexfelt, det dækker (store tokens dækker flere), og med Afslør langs ruten slået til hvert hexfelt på den rute, det blev trukket langs, inklusive mellempunkter.',
          'Synsafstand afslører hexfelterne omkring hvert af disse hexfelter, de nærmeste først. Med Synslinje slået til afsløres et hexfelt ikke, så længe der ligger et dækket hexfelt mellem det og tokenet. Nærmere hexfelter afsløres som regel først, så i åbent terræn ændrer Synslinje intet: Den har kun betydning med en Synsafstand på 2 eller mere og hexfelter, der forbliver dækket, såsom terræn udfyldt med en Afsløringsafstand for hexfelter.',
          'Afsløringsafstand for hexfelter gemmes på hvert hexfelt, når det udfyldes, så indstil den før udfyldning; ændres den senere, påvirker det ikke hexfelter, der allerede er på kortet. Et token skal være inden for så mange hexfelter for at afsløre dem, uanset hvor langt det kan se, og med 0 afsløres de kun ved at gå ind i dem. Til en bjergkæde: Sæt Afsløringsafstand for hexfelter til 0, udfyld bjergene, sæt den tilbage til ingen, og udfyld derefter landet bagved. Med Synsafstand 3 og Synslinje slået til ser gruppen det åbne terræn omkring sig, men ikke bjergene eller det, der ligger bag dem. Hvert bjerghexfelt afsløres, når et token går ind i det.',
          'I tilstanden Glimt bliver hexfelter inden for synsvidde gennemsigtige i stedet for at forsvinde og fjernes, når et token går ind i dem. Gennemsigtige Glimt-hexfelter blokerer ikke Synslinje.',
          'Roll20 tegner tokennavne, bjælker og auraer oven over hexfelterne. Med Skjul dækkede tokens slået til får et token under et dækket hexfelt sit navn, sine bjælker og auraer, som spillerne kan se, slået fra, indtil det afdækkes, så skjulte monstre ikke afslører sig selv. Hvis du slår en af dem til, mens tokenet er dækket, forbliver den skjult og slås til, når tokenet afdækkes.',
          'API’en rapporterer ikke flytninger foretaget af andre Mods. Flytninger med TokenMod opfanges automatisk; for andre Mods skal du vælge tokens og klikke på Udforsk eller kalde Hexploration.revealAround(token) fra din egen Mod.',
        ],
      },
      locations: {
        heading: 'Navngivne hexfelter og steder',
        points: [
          'Marker sted forvandler de valgte tokens til skjulte steder. Et token, der allerede ligger under et hexfelt, skjules med det samme; ellers skjules det af den næste udfyldning, der dækker det.',
          'Tokens med statusmarkøren white-tower (det hvide tårn) behandles også som steder, når du udfylder, som i version 1.',
          'Skjulte stedtokens flyttes til SL-laget. Når deres hexfelt afsløres, vender de tilbage til deres eget lag (tokenlaget eller kortlaget) med deres navn vist, og deres opdagelse annonceres.',
          'Navngiv hexfelt giver et hexfelt et navn uden et token. Navnet vises for SL som en etiket på SL-laget og annonceres, når hexfeltet afsløres. Jumpgate tegner SL-laget under forgrundslaget, så i Jumpgate vises etiketterne kun, når Lag for hexfelter er sat til tokenlaget.',
          'Annoncer opdagelser bestemmer, om alle, kun SL eller ingen ser meddelelsen. Ping opdagelser flytter desuden spillernes visning hen til stedet.',
        ],
      },
      places: {
        heading: 'Nåle, områder, skjulte steder og udforskere',
        points: [
          'Marker sted virker også på kortnåle. Mens dens hexfelt er dækket, er nålen kun synlig for SL; når hexfeltet afsløres, vises nålen igen, og dens titel annonceres.',
          'Et stedtoken, der dækker flere hexfelter, er et områdested, for eksempel en landsby eller en skov. Det skjules under alle disse hexfelter, og når et af dem afsløres, afdækkes hele området.',
          'Skjult sted navngiver de valgte hexfelter og tegner et rødt sigtekorn over hvert af dem på SL-laget, så du kan se, hvor de skjulte steder er. Når et sted findes, annonceres det, og dets sigtekorn bliver gråt og bliver stående for SL. Skjult sted med et tomt navn fjerner stederne, fundne eller ej. Ligesom navneetiketter vises sigtekorn i Jumpgate kun over dækkede hexfelter, når Lag for hexfelter er sat til tokenlaget.',
          'Udforsker lader de valgte tokens afsløre hexfelter, uanset hvad de forestiller, og hvem der styrer dem, så et hus, en vogn, et skib eller en gruppemarkør kan udforske i stedet for et karaktertoken. Udforskere kan ligge på tokenlaget eller kortlaget.',
        ],
      },
      settings: {
        heading: 'Indstillinger',
        intro:
          'Skift indstillinger med !hexploration set (eller knappen Indstillinger). Lag for hexfelter, Afslørende tokens og Sprog kan også indstilles på Mod’ens indstillingsside.',
        colKey: 'Nøgle',
        colName: 'Indstilling',
        colDesc: 'Beskrivelse',
        perPage: '(Kan indstilles pr. side.)',
      },
      jumpgate: {
        heading: 'Jumpgate og Legacy',
        points: [
          'Hexploration finder ud af, hvilken motor spillet bruger, og tegner den tilsvarende type figur. Figurer tegnet i begge editorer kan udfyldes.',
          'Når Lag for hexfelter er sat til Auto, tegnes hexfelter på forgrundslaget over tokens, så spillerne ikke kan se, hvad der er nedenunder. Hvis forgrundslaget ikke er tilgængeligt, bruges tokenlaget i stedet.',
          'Jumpgate tegner matematisk regulære hexfelter, som har en lidt anden form end Legacy-hexfelter. Hvis hexfelterne ikke flugter med en sides gitter, så fastgør et token til midten af et hexfelt, vælg det, og klik på Kalibrer. Vælg to tokens i nabohexfelter i samme række (Hex V) eller kolonne (Hex H) for også at rette hexfeltstørrelsen.',
          'Når en side eller et spil kopieres, får hexfelterne nye id’er. Kør Scan igen på siden for at finde dem igen sammen med deres navneetiketter og stedtokens.',
        ],
      },
      upgrading: {
        heading: 'Opgradering fra version 1',
        points: [
          'Version 2 behøver ikke længere PathMath, MatrixMath, Vector Math eller HTML Builder. Du kan fjerne dem, medmindre en anden Mod bruger dem.',
          'Eksisterende hexkort, navne, stedtokens og indstillinger opgraderes automatisk ved første start.',
          'Version 1-kommandoerne, inklusive makroen Hexploration_menu, virker stadig.',
          'I version 1 kunne ethvert token, der repræsenterede en karakter, afsløre hexfelter. Sæt Afslørende tokens til Karaktertokens for at bevare den adfærd.',
        ],
        colV1: 'Version 1 kommando',
        colV2: 'Version 2 kommando',
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'Der sker ikke noget, når et token flytter sig: Kontroller, at tokenet ligger på tokenlaget og matcher Afslørende tokens, og at siden har hexfelter (!hexploration status).',
          'Hexfelterne er forskudt i forhold til gitteret: Brug Kalibrer, og kontroller derefter med et token på nogle få hexfelter rundt om på kortet.',
          'Hexfelterne holdt op med at blive afsløret efter kopiering af en side eller et spil: Kør Scan igen på siden.',
          'Fyld siger, at området ikke har nogen hexfeltcentre: Figuren skal indeholde midten af mindst ét hexfelt.',
          'For alt andet skal du tjekke API-konsolloggen og inkludere dens meddelelser, når du beder om hjælp.',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Vælg et sprog med !hexploration set language. Tilgængelige sprog:',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colLanguage: 'Sprog',
        colNative: 'Eget navn',
        colCode: 'Kode',
      },
      credits: {
        heading: 'Medvirkende',
        original: 'Original Mod af',
        maintainer: 'Version 2 vedligeholdes af',
        marketplace: 'Adas kunstpakker på Roll20 Marketplace',
        support:
          'Hvis du finder en fejl eller har en idé, skal du skrive i Roll20 Mod-forummet eller oprette et issue på GitHub og inkludere eventuelle meddelelser fra API-konsollens log.',
      },
    },
  };

  const TRANSLATION$h = {
    welcome: {
      body: '**Hexploration {version}** is klaar. Teken vormen over het gebied dat je wilt verbergen, selecteer ze en klik op Vullen. De hand-out ‘{deck}’ heeft een knop voor elke opdracht.',
    },
    ready: {
      body: '**Hexploration {version}** is klaar.',
      hint: 'Wil je bij elke start van de API-sandbox een korte klaar-kaart zien, zet dan ‘{setting}’ aan in de Instellingen.',
    },
    titles: {
      ready: 'Hexploration is klaar.',
      settings: 'Hexploration-instellingen',
      languages: 'Kies een taal',
      pageSettings: 'Pagina-instellingen: {page}',
      status: 'Hexploration-status: {page}',
      help: 'Hexploration-opdrachten',
      confirm: 'Bevestig dit',
    },
    discovery: {
      title: 'Locatie ontdekt',
    },
    menu: {
      draw: 'Tekenen',
      reveal: 'Onthullen en verbergen',
      locations: 'Locaties',
      tools: 'Hulpmiddelen',
      layerInUse: 'Nieuwe hexen worden getekend op de {layer}.',
      pageSettingsHelp:
        'Deze instellingen gelden alleen voor deze pagina. Instellingen met ★ gaan voor de algemene instellingen.',
    },
    buttons: {
      fill: 'Vullen',
      fillInverse: 'Omgekeerd vullen',
      undo: 'Vullen ongedaan maken',
      reveal: 'Onthullen',
      conceal: 'Verbergen',
      explore: 'Verkennen',
      revealPage: 'Pagina onthullen',
      resetPage: 'Pagina leegmaken',
      mark: 'Locatie markeren',
      unmark: 'Markering weghalen',
      name: 'Hex benoemen',
      place: 'Verborgen plek',
      explorer: 'Verkenner',
      explorerOff: 'Geen verkenner',
      settings: 'Instellingen',
      pageSettings: 'Pagina-instellingen',
      status: 'Status',
      rescan: 'Opnieuw scannen',
      calibrate: 'Kalibreren',
      calibrateReset: 'Kalibratie wissen',
      help: 'Help',
      menu: 'Menu',
      clearOverrides: 'Uitzonderingen wissen',
      confirmReset: 'Ja, alle hexen verwijderen',
      hideReady: 'Verbergen bij laden',
      deck: 'Opdrachtendeck',
    },
    prompts: {
      name: 'Naam van de locatie (leeg laten om te wissen)',
      place: 'Naam van de plek (leeg laten om de plek te verwijderen)',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
      none: 'Geen',
      hexLayer: {
        auto: 'Automatisch (voorgrond indien beschikbaar)',
        foreground: 'voorgrondlaag',
        objects: 'tokenlaag',
      },
      revealBy: {
        players: 'Spelertokens',
        characters: 'Personagetokens',
        all: 'Alle tokens',
      },
      revealMode: {
        clear: 'Wissen',
        glimpse: 'Doorkijk',
      },
      announce: {
        all: 'Iedereen',
        gm: 'Alleen spelleider',
        off: 'Uit',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Vullen',
        fillInverse: 'Omgekeerd vullen',
        conceal: 'Verbergen',
      },
    },
    settings: {
      language: {
        label: 'Taal',
        desc: "Taal van menu's, berichten en hand-outs.",
      },
      hexLayer: {
        label: 'Hexlaag',
        desc: 'Op welke laag nieuwe hexen worden getekend. Automatisch probeert de voorgrondlaag (boven de tokens) en valt terug op de tokenlaag als het spel die niet ondersteunt.',
      },
      fillColor: {
        label: 'Vulkleur',
        desc: 'Kleur van nieuwe hexen. Gebruik rgba() voor doorschijnende hexen, bijvoorbeeld rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Randkleur',
        desc: 'Kleur van de omtrek van nieuwe hexen.',
      },
      labelColor: {
        label: 'Labelkleur',
        desc: 'Kleur van de naamlabels op benoemde hexen, die alleen de spelleider ziet.',
      },
      glimpseColor: {
        label: 'Doorkijkkleur',
        desc: 'Kleur die hexen krijgen in de onthulmodus Doorkijk. Gebruik een doorschijnende rgba()-kleur.',
      },
      strokeWidth: {
        label: 'Randdikte',
        desc: 'Dikte van de omtrek van nieuwe hexen, in pixels (0 tot 20).',
      },
      maxDistance: {
        label: 'Onthulafstand',
        desc: 'Wordt bij het vullen in de hexen opgeslagen, dus stel hem in vóór het vullen: later wijzigen heeft geen effect op hexen die al op de kaart liggen. Een token moet binnen dit aantal hexen staan om ze te onthullen, hoe ver hij ook kan kijken; bij 0 worden ze alleen onthuld als je erin stapt. Handig voor bergen of bossen. Laat leeg voor geen limiet.',
      },
      revealDistance: {
        label: 'Zichtafstand',
        desc: 'Hoeveel hexen rond een bewegende token worden onthuld (0 tot 20). Bij 0 worden alleen de hexen onthuld waar de token doorheen gaat.',
      },
      lineOfSight: {
        label: 'Zichtlijn',
        desc: 'Als dit aan staat, blokkeren hexen die bedekt blijven (zoals bergen die met een Onthulafstand zijn gevuld) het zicht op de hexen erachter. Maakt alleen verschil bij een Zichtafstand van 2 of meer.',
      },
      revealPath: {
        label: 'Langs de route onthullen',
        desc: 'Als dit aan staat, wordt elke hex onthuld waar een token tijdens het slepen doorheen gaat (ook via tussenpunten), niet alleen de hex waar hij stopt.',
      },
      revealBy: {
        label: 'Onthullende tokens',
        desc: 'Welke tokens op de tokenlaag hexen onthullen: tokens die een speler bestuurt, tokens die een personage voorstellen, of alle tokens.',
      },
      revealMode: {
        label: 'Onthulmodus',
        desc: 'Wissen verwijdert hexen binnen zicht. Doorkijk maakt ze in plaats daarvan doorschijnend; ze worden verwijderd zodra een token erin stapt.',
      },
      announce: {
        label: 'Ontdekkingen aankondigen',
        desc: 'Wie het chatbericht ziet als een benoemde locatie wordt ontdekt.',
      },
      pingDiscoveries: {
        label: 'Ontdekkingen pingen',
        desc: 'Als dit aan staat, wordt het beeld van de spelers met een ping naar een benoemde locatie gebracht zodra die wordt ontdekt.',
      },
      showReadyMessage: {
        label: 'Klaar-bericht tonen bij laden',
        desc: 'Fluistert de spelleider bij elke start van de API-sandbox een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
      hideCoveredTokens: {
        label: 'Bedekte tokens verbergen',
        desc: 'Roll20 tekent namen, balken en aura’s boven de hexen. Als dit aan staat, worden bij tokens onder een bedekte hex de voor spelers zichtbare naam, balken en aura’s uitgezet, en weer aangezet zodra ze worden onthuld.',
      },
    },
    status: {
      engine: 'Spelengine',
      grid: 'Raster',
      layer: 'Hexlaag',
      hexes: 'Hexen',
      named: 'Benoemde hexen',
      icons: 'Locatietokens',
      areas: 'Gebiedslocaties',
      places: 'Verborgen plekken',
      foundPlaces: 'Gevonden plekken',
      explorers: 'Verkennertokens',
      glimpsed: 'Doorkijkhexen',
      pending: 'Locaties die op een vulling wachten',
      calibrated: 'Gekalibreerd',
      overrides: 'Pagina-uitzonderingen',
      undo: 'Ongedaan maken mogelijk',
    },
    messages: {
      filled:
        'Vullen voltooid. Getekende hexen: {created}. Nieuwe stijl: {restyled}. Verborgen locaties: {icons}.',
      revealed: 'Onthulde hexen: {count}.',
      revealedPage: 'Alle hexen op de pagina onthuld ({count}).',
      confirmReset:
        'Alle hexen van ‘{page}’ verwijderen ({count})? Verborgen locaties gaan terug naar hun eigen laag. Vullen ongedaan maken kan dit niet terugdraaien.',
      resetPage: 'Van de pagina verwijderde hexen: {count}.',
      undone:
        'Laatste vulling ongedaan gemaakt. Verwijderde hexen: {removed}. Hexen met hun oude stijl terug: {restored}.',
      named: 'Hexen met de naam ‘{name}’: {count}.',
      unnamed: 'Gewiste namen: {count}.',
      marked:
        'Locaties verborgen in bestaande hexen: {attached}. Wachtend op de volgende vulling die ze bedekt: {pending}.',
      unmarked: 'Tokens die geen locatie meer zijn: {count}.',
      placed:
        'Verborgen plekken met de naam ‘{name}’: {count}. Hun vizieren staan op de spelleiderslaag.',
      placesRemoved: 'Verwijderde verborgen plekken: {count}.',
      explorersSet: 'Verkennertokens: {count}. Onthulde hexen: {revealed}.',
      explorersCleared: 'Tokens die geen verkenner meer zijn: {count}.',
      settingChanged: '{setting} staat nu op {value}.',
      rescanned:
        'Opnieuw scannen voltooid. Behouden: {kept}. Overgenomen: {adopted}. Opnieuw ingedeeld: {moved}. Ontbrekend en vergeten: {dropped}. Opnieuw gekoppelde labels: {labels}. Opnieuw gekoppelde locatietokens: {icons}.',
      calibrated:
        'Raster gekalibreerd (kolomstap {colStep}px, rijstap {rowStep}px). Opnieuw scannen: behouden {kept}, opnieuw ingedeeld {moved}, overgenomen {adopted}.',
      calibrationReset:
        'Kalibratie verwijderd. Opnieuw scannen: behouden {kept}, opnieuw ingedeeld {moved}, overgenomen {adopted}.',
      journalRebuilt: 'De hand-outs ‘{help}’ en ‘{deck}’ zijn opnieuw gemaakt.',
      migrated:
        'Je hexkaarten uit Hexploration 1.x zijn bijgewerkt. Is dit spel gekopieerd uit een Legacy-spel, gebruik dan Opnieuw scannen op elke pagina met een hexkaart.',
      pruned:
        'Opgeslagen hexen die niet meer bestaan en zijn vergeten: {dropped}. Is dit spel of deze pagina gekopieerd, gebruik dan Opnieuw scannen op de pagina om de hexen weer op te pikken.',
    },
    warnings: {
      foregroundUnavailable:
        'Dit spel ondersteunt tekenen op de voorgrondlaag niet, dus de hexen zijn op de tokenlaag getekend.',
      someFailed:
        'Hexen die niet getekend konden worden: {count}. Details staan in de API-console.',
    },
    errors: {
      noPage: 'De pagina om op te werken is niet gevonden.',
      notHex: 'Deze pagina gebruikt geen hexraster.',
      noPolygons: 'Selecteer een of meer getekende vormen om te vullen.',
      emptyArea: 'Het geselecteerde gebied bevat geen enkel hexmiddelpunt.',
      tooMany: 'Dat zou te veel hexen in één keer maken ({count}).',
      nothingToConceal: 'Selecteer getekende vormen of tokens om te verbergen.',
      nothingToReveal: 'Selecteer hexen, getekende vormen of tokens om te onthullen.',
      noTokens: 'Selecteer eerst een of meer tokens.',
      noLocations: 'Selecteer eerst een of meer tokens of kaartpins.',
      noHexes: 'Selecteer eerst een of meer hexen (of tokens die op hexen staan).',
      nothingToUndo: 'Er is geen vulling om ongedaan te maken.',
      unknownCommand: 'Onbekende opdracht: {command}',
      unknownSetting: 'Onbekende instelling: {key}',
      unknownPageSetting: 'Instellingen die per pagina kunnen worden ingesteld: {keys}',
      invalidValue: '‘{value}’ is geen geldige waarde voor {key}.',
      calibrateNeedsTokens: 'Selecteer een of twee tokens die op hexmiddelpunten zijn uitgelijnd.',
      calibrateFailed: 'Met deze tokens kan niet worden gekalibreerd.',
      unexpected: 'Er ging iets mis: {message}',
    },
    hints: {
      noPage: 'Open de pagina waarop je wilt werken, of selecteer daar iets.',
      notHex: 'Zet het raster van de pagina op Hex (V) of Hex (H) in de pagina-instellingen.',
      noPolygons:
        'Teken een veelhoek, rechthoek, ellips of vrije vorm rond het gebied, selecteer die en probeer het opnieuw.',
      emptyArea: 'Teken een grotere vorm, of controleer het raster van de pagina.',
      tooMany: 'Vul een kleiner gebied, of verdeel het gebied over meerdere vormen.',
      noHexes:
        'Hexen liggen op de voorgrondlaag of de tokenlaag; schakel naar die laag om ze te selecteren.',
      unknownCommand: 'Typ !hexploration help voor een lijst met opdrachten.',
      unknownSetting: 'Typ !hexploration set om alle instellingen te zien.',
      calibrateNeedsTokens:
        'Lijn een token uit op het midden van een hex en selecteer hem. Wil je ook de hexgrootte corrigeren, selecteer dan een tweede token die is uitgelijnd op een aangrenzende hex in dezelfde rij (Hex V) of kolom (Hex H).',
      calibrateFailed:
        'De twee tokens moeten in dezelfde rij (Hex V) of dezelfde kolom (Hex H) staan, minstens één hex uit elkaar.',
      unexpected: 'Details staan in het logboek van de API-console.',
    },
    help: {
      menu: 'Het menu tonen.',
      fill: 'De geselecteerde getekende vormen met hexen bedekken.',
      fillInverse: 'De hele pagina bedekken, behalve de binnenkant van de geselecteerde vormen.',
      undo: 'De laatste vulling, omgekeerde vulling of verberging ongedaan maken en de gebruikte vormen terugzetten.',
      reveal:
        'De geselecteerde hexen onthullen, en de hexen onder de geselecteerde vormen en tokens.',
      revealPage: 'Alle hexen op de pagina onthullen, zonder aankondigingen.',
      conceal: 'Het gebied onder de geselecteerde vormen en tokens opnieuw met hexen bedekken.',
      explore: 'Rond de geselecteerde tokens onthullen alsof ze daar net naartoe zijn bewogen.',
      resetPage: 'Alle hexen van de pagina verwijderen (vraagt eerst om bevestiging).',
      name: 'De geselecteerde hexen of de hexen onder de geselecteerde tokens een naam geven. Laat de naam leeg om hem te wissen.',
      mark: 'Van de geselecteerde tokens verborgen locaties maken.',
      unmark: 'De geselecteerde tokens zijn geen verborgen locaties meer.',
      place:
        'Van de geselecteerde hexen (of de hexen onder de geselecteerde tokens of pins) verborgen plekken maken, gemarkeerd met een vizier op de spelleiderslaag. Laat de naam leeg om ze te verwijderen.',
      explorer:
        'De geselecteerde tokens hexen laten onthullen, wat ze ook voorstellen: een huis, een wagen, een schip of een groepsmarker.',
      explorerOff: 'De geselecteerde tokens zijn geen verkenners meer.',
      set: 'Een instelling wijzigen, of alle instellingen tonen.',
      pageSet: 'Een onthul-instelling alleen voor de huidige pagina aanpassen.',
      pageClear: 'De uitzonderingen van de huidige pagina verwijderen.',
      rescan:
        'De hexlijst van de pagina opnieuw opbouwen, bijvoorbeeld na het kopiëren van een pagina of spel.',
      calibrate:
        'Het hexraster uitlijnen op een of twee geselecteerde tokens die op hexmiddelpunten zijn uitgelijnd.',
      calibrateReset: 'De kalibratie van de huidige pagina verwijderen.',
      status: 'Tonen wat Hexploration over de huidige pagina weet.',
      journal: 'De hand-outs Help en Opdrachtendeck opnieuw maken.',
      help: 'Deze lijst tonen.',
      handout: 'De volledige uitleg staat in de hand-out ‘{name}’.',
    },
    deck: {
      drawDesc:
        'Teken vormen rond een gebied, selecteer ze en vul. Vullen ongedaan maken draait de laatste vulling terug.',
      revealDesc:
        'Selecteer hexen, vormen of tokens om ze te onthullen of weer te bedekken. Verkennen onthult rond de geselecteerde tokens alsof ze bewogen hebben.',
      placesDesc:
        'Selecteer tokens of pins om ze als locatie te verbergen; hexen voor een verborgen plek met een vizier voor de spelleider; of een huis- of scheepstoken om er een verkenner van te maken.',
      toolsDesc:
        'Instellingen, pagina-uitzonderingen, status, opnieuw scannen van gekopieerde pagina’s en het raster kalibreren.',
      footer: 'De volledige uitleg staat in de hand-out ‘{help}’.',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Hex voor hex verkennen in Roll20',
      footer: 'In de hand-out ‘{deck}’ staat alles onder één klik.',
      overview: {
        heading: 'Overzicht',
        body: 'Hexploration bedekt een hexkaart met ondoorzichtige hexen. Terwijl de groep reist, verdwijnen de hexen waar ze doorheen trekt (en desgewenst ook de hexen eromheen), zodat de kaart hex voor hex tevoorschijn komt. Onder de hexen kun je locaties verstoppen, die worden aangekondigd zodra iemand ze vindt. Het werkt in Jumpgate- en Legacy-spellen, op Hex (V)- en Hex (H)-rasters van elk formaat.',
        demo: 'Bekijk een korte demo (van versie 1)',
      },
      quickStart: {
        heading: 'Snel aan de slag',
        steps: [
          'Open een pagina waarvan het raster op Hex (V) of Hex (H) staat.',
          'Teken een of meer vormen (veelhoek, rechthoek, ellips of vrije vorm) rond het gebied dat je wilt verbergen.',
          'Selecteer de vormen en klik op Vullen in het Opdrachtendeck (of typ !hexploration fill). De vormen worden vervangen door hexen.',
          'Optioneel: selecteer vóór het vullen tokens voor belangrijke plaatsen en klik op Locatie markeren. Ze worden onder de hexen verborgen en aangekondigd zodra ze worden ontdekt.',
          'Verplaats een spelertoken. Elke hex waar hij doorheen gaat, en de hexen binnen zijn Zichtafstand, worden onthuld.',
        ],
      },
      commands: {
        heading: 'Opdrachten',
        intro:
          'Alleen de spelleider kan deze opdrachten gebruiken. De meeste werken op de geselecteerde objecten; de rest op de pagina die je bekijkt.',
        mods: 'Andere mods, zoals ScriptCards, kunnen deze opdrachten ook sturen. Hun antwoorden worden naar de spelleider gefluisterd.',
        colCommand: 'Opdracht',
        colDesc: 'Wat het doet',
      },
      revealing: {
        heading: 'Hoe onthullen werkt',
        points: [
          'Alleen tokens op de tokenlaag onthullen hexen. Welke tokens meetellen, bepaal je met Onthullende tokens: standaard spelertokens, zodat de spelleider monsters kan verplaatsen zonder de kaart te onthullen.',
          'Een token onthult elke hex die hij bedekt (grote tokens bedekken er meerdere) en, met Langs de route onthullen aan, elke hex op de route waarlangs hij is gesleept, tussenpunten inbegrepen.',
          'Zichtafstand onthult de hexen rond elk van die hexen, de dichtstbijzijnde eerst. Met Zichtlijn aan wordt een hex niet onthuld zolang er een bedekte hex tussen die hex en de token ligt. Omdat dichterbij gelegen hexen meestal eerst worden onthuld, verandert Zichtlijn in open terrein niets: het telt alleen bij een Zichtafstand van 2 of meer en bij hexen die bedekt blijven, zoals terrein dat met een Onthulafstand is gevuld.',
          'De Onthulafstand wordt bij het vullen in elke hex opgeslagen, dus stel hem in vóór het vullen; later wijzigen heeft geen effect op hexen die al op de kaart liggen. Een token moet binnen dat aantal hexen staan om ze te onthullen, hoe ver hij ook kan kijken, en bij 0 worden ze alleen onthuld als je erin stapt. Voor een bergketen: zet de Onthulafstand op 0, vul de bergen, maak hem weer leeg en vul daarna het land erachter. Met Zichtafstand 3 en Zichtlijn aan ziet de groep het open terrein om zich heen, maar niet de bergen of wat erachter ligt. Elke berghex wordt pas onthuld als een token erin stapt.',
          'In de modus Doorkijk worden hexen binnen zicht doorschijnend in plaats van te verdwijnen, en ze worden verwijderd zodra een token erin stapt. Doorkijkhexen blokkeren de Zichtlijn niet.',
          'Roll20 tekent namen, balken en aura’s van tokens boven de hexen. Met Bedekte tokens verbergen aan worden bij een token onder een bedekte hex de voor spelers zichtbare naam, balken en aura’s uitgezet tot hij wordt onthuld, zodat verborgen monsters zichzelf niet verraden. Zet je er een aan terwijl de token bedekt is, dan blijft die verborgen en gaat hij aan zodra de token wordt onthuld.',
          'De API meldt geen bewegingen die andere mods uitvoeren. Bewegingen van TokenMod worden automatisch opgepikt; bij andere mods selecteer je de tokens en klik je op Verkennen, of roep je Hexploration.revealAround(token) aan vanuit je eigen mod.',
        ],
      },
      locations: {
        heading: 'Benoemde hexen en locaties',
        points: [
          'Locatie markeren maakt van de geselecteerde tokens verborgen locaties. Een token die al onder een hex ligt, wordt meteen verborgen; anders verbergt de volgende vulling die hem bedekt hem.',
          'Tokens met de statusmarker witte toren worden bij het vullen ook als locatie behandeld, zoals in versie 1.',
          'Verborgen locatietokens worden naar de spelleiderslaag verplaatst. Wordt hun hex onthuld, dan gaan ze terug naar hun eigen laag (token- of kaartlaag) met hun naam zichtbaar, en wordt hun ontdekking aangekondigd.',
          'Hex benoemen geeft een hex een naam, zonder token. De spelleider ziet de naam als label op de spelleiderslaag, en de naam wordt aangekondigd zodra de hex wordt onthuld. Jumpgate tekent de spelleiderslaag onder de voorgrondlaag, dus in Jumpgate zijn de labels alleen zichtbaar als Hexlaag op de tokenlaag staat.',
          'Ontdekkingen aankondigen bepaalt of iedereen, alleen de spelleider of niemand de aankondiging ziet. Ontdekkingen pingen brengt bovendien het beeld van de spelers naar de locatie.',
        ],
      },
      places: {
        heading: 'Pins, gebieden, verborgen plekken en verkenners',
        points: [
          'Locatie markeren werkt ook met kaartpins. Zolang de hex bedekt is, ziet alleen de spelleider de pin; wordt de hex onthuld, dan verschijnt de pin weer en wordt de titel aangekondigd.',
          'Een locatietoken die meerdere hexen bedekt, is een gebiedslocatie, zoals een dorp of een bos. Hij wordt onder al die hexen verborgen, en zodra er één wordt onthuld, komt het hele gebied tevoorschijn.',
          'Verborgen plek geeft de geselecteerde hexen een naam en tekent op de spelleiderslaag een rood vizier over elk ervan, zodat je ziet waar verborgen plekken liggen. Wordt een plek gevonden, dan wordt die aangekondigd; het vizier wordt grijs en blijft zichtbaar voor de spelleider. Verborgen plek met een lege naam verwijdert de plekken, gevonden of niet. Net als naamlabels zijn vizieren in Jumpgate boven bedekte hexen alleen zichtbaar als Hexlaag op de tokenlaag staat.',
          'Verkenner laat de geselecteerde tokens hexen onthullen, wat ze ook voorstellen en wie ze ook bestuurt, zodat een huis, wagen, schip of groepsmarker kan verkennen in plaats van een personagetoken. Verkenners mogen op de tokenlaag of de kaartlaag staan.',
        ],
      },
      settings: {
        heading: 'Instellingen',
        intro:
          'Wijzig instellingen met !hexploration set (of met de knop Instellingen). Hexlaag, Onthullende tokens en Taal kun je ook instellen op de instellingenpagina van de mod.',
        colKey: 'Sleutel',
        colName: 'Instelling',
        colDesc: 'Beschrijving',
        perPage: '(Per pagina in te stellen.)',
      },
      jumpgate: {
        heading: 'Jumpgate en Legacy',
        points: [
          'Hexploration herkent welke engine het spel gebruikt en tekent de bijbehorende soort vorm. Vormen uit beide editors kunnen worden gevuld.',
          'Met Hexlaag op Automatisch worden hexen op de voorgrondlaag getekend, boven de tokens, zodat spelers niet zien wat eronder ligt. Is de voorgrondlaag niet beschikbaar, dan wordt de tokenlaag gebruikt.',
          'Jumpgate tekent wiskundig regelmatige hexen, met een iets andere vorm dan Legacy-hexen. Sluiten de hexen niet aan op het raster van een pagina, lijn dan een token uit op het midden van een hex, selecteer hem en klik op Kalibreren. Selecteer twee tokens in aangrenzende hexen van dezelfde rij (Hex V) of kolom (Hex H) om ook de hexgrootte te corrigeren.',
          'Als een pagina of spel wordt gekopieerd, krijgen de hexen nieuwe ID’s. Gebruik Opnieuw scannen op de pagina om ze weer op te pikken, samen met hun naamlabels en locatietokens.',
        ],
      },
      upgrading: {
        heading: 'Overstappen van versie 1',
        points: [
          'Versie 2 heeft PathMath, MatrixMath, Vector Math en HTML Builder niet meer nodig. Je kunt ze verwijderen, tenzij een andere mod ze gebruikt.',
          'Bestaande hexkaarten, namen, locatietokens en instellingen worden bij de eerste start automatisch overgezet.',
          'De opdrachten uit versie 1, ook de macro Hexploration_menu, werken nog steeds.',
          'In versie 1 kon elke token die een personage voorstelde hexen onthullen. Zet Onthullende tokens op Personagetokens om dat gedrag te houden.',
        ],
        colV1: 'Opdracht in versie 1',
        colV2: 'Opdracht in versie 2',
      },
      troubleshooting: {
        heading: 'Problemen oplossen',
        points: [
          'Er gebeurt niets als een token beweegt: controleer of de token op de tokenlaag staat en bij Onthullende tokens past, en of de pagina wel hexen heeft (!hexploration status).',
          'De hexen liggen verschoven ten opzichte van het raster: gebruik Kalibreren en controleer daarna met een token op een paar hexen verspreid over de kaart.',
          'Na het kopiëren van een pagina of spel worden er geen hexen meer onthuld: gebruik Opnieuw scannen op de pagina.',
          'Vullen meldt dat het gebied geen hexmiddelpunten bevat: de vorm moet het middelpunt van minstens één hex bevatten.',
          'Voor al het andere: kijk in het logboek van de API-console en voeg de meldingen toe als je om hulp vraagt.',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Kies een taal met !hexploration set language. Beschikbare talen:',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colLanguage: 'Taal',
        colNative: 'Eigen naam',
        colCode: 'Code',
      },
      credits: {
        heading: 'Credits',
        original: 'Oorspronkelijke mod door',
        maintainer: 'Versie 2 onderhouden door',
        marketplace: 'Ada’s kunstpakketten op de Roll20 Marketplace',
        support:
          'Vind je een bug of heb je een idee, post dan op het Roll20 Mod-forum of open een issue op GitHub, en voeg de meldingen uit het logboek van de API-console toe.',
      },
    },
  };

  var localeEnUS = {
    welcome: {
      body: '**Hexploration {version}** is ready. Draw shapes over the area to hide, select them and click Fill. The "{deck}" handout has a button for every command.',
    },
    ready: {
      body: '**Hexploration {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    titles: {
      ready: 'Hexploration is ready.',
      settings: 'Hexploration Settings',
      languages: 'Choose a Language',
      pageSettings: 'Page Settings: {page}',
      status: 'Hexploration Status: {page}',
      help: 'Hexploration Commands',
      confirm: 'Please Confirm',
    },
    discovery: {
      title: 'Location Discovered',
    },
    menu: {
      draw: 'Draw',
      reveal: 'Reveal and Hide',
      locations: 'Locations',
      tools: 'Tools',
      layerInUse: 'New hexes are being drawn on the {layer}.',
      pageSettingsHelp:
        'These settings apply to this page only. Settings marked ★ override the global settings.',
    },
    buttons: {
      fill: 'Fill',
      fillInverse: 'Inverse Fill',
      undo: 'Undo Fill',
      reveal: 'Reveal',
      conceal: 'Conceal',
      explore: 'Explore',
      revealPage: 'Reveal Page',
      resetPage: 'Reset Page',
      mark: 'Mark Location',
      unmark: 'Unmark',
      name: 'Name Hex',
      place: 'Hidden Place',
      explorer: 'Explorer',
      explorerOff: 'Not an Explorer',
      settings: 'Settings',
      pageSettings: 'Page Settings',
      status: 'Status',
      rescan: 'Rescan',
      calibrate: 'Calibrate',
      calibrateReset: 'Reset Calibration',
      help: 'Help',
      menu: 'Menu',
      clearOverrides: 'Clear Overrides',
      confirmReset: 'Yes, Remove All Hexes',
      hideReady: 'Hide at load',
      deck: 'Command Deck',
    },
    prompts: {
      name: 'Location name (leave empty to clear)',
      place: 'Place name (leave empty to remove the place)',
    },
    values: {
      on: 'On',
      off: 'Off',
      none: 'None',
      hexLayer: {
        auto: 'Auto (foreground if available)',
        foreground: 'foreground layer',
        objects: 'token layer',
      },
      revealBy: {
        players: 'Player tokens',
        characters: 'Character tokens',
        all: 'All tokens',
      },
      revealMode: {
        clear: 'Clear',
        glimpse: 'Glimpse',
      },
      announce: {
        all: 'Everyone',
        gm: 'GM only',
        off: 'Off',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Fill',
        fillInverse: 'Inverse Fill',
        conceal: 'Conceal',
      },
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'Language for menus, messages and handouts.',
      },
      hexLayer: {
        label: 'Hex Layer',
        desc: 'Where new hexes are drawn. Auto tries the foreground layer (above tokens) and falls back to the token layer if the game does not support it.',
      },
      fillColor: {
        label: 'Fill Colour',
        desc: 'Colour of new hexes. Use rgba() for see-through hexes, for example rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Border Colour',
        desc: 'Colour of the outline of new hexes.',
      },
      labelColor: {
        label: 'Label Colour',
        desc: 'Colour of the GM-only name labels on named hexes.',
      },
      glimpseColor: {
        label: 'Glimpse Colour',
        desc: 'Colour hexes change to when glimpsed (Glimpse reveal mode). Use a see-through rgba() colour.',
      },
      strokeWidth: {
        label: 'Border Width',
        desc: 'Width of the outline of new hexes, in pixels (0 to 20).',
      },
      maxDistance: {
        label: 'Hex Reveal Distance',
        desc: 'Stored on hexes when they are filled, so set it before filling: changing it later does not affect hexes already on the map. A token must be within this many hexes to reveal them, however far it can see; with 0 they are only revealed by entering them. Use it for mountains or forests. Leave empty for no limit.',
      },
      revealDistance: {
        label: 'Sight Distance',
        desc: 'How many hexes around a moving token are revealed (0 to 20). 0 reveals only the hexes the token passes through.',
      },
      lineOfSight: {
        label: 'Line of Sight',
        desc: 'When on, hexes that stay covered, such as mountains filled with a Hex Reveal Distance, hide the hexes behind them. It only makes a difference with a Sight Distance of 2 or more.',
      },
      revealPath: {
        label: 'Reveal Along Path',
        desc: 'When on, every hex a token passes through while being dragged (including waypoints) is revealed, not just where it stops.',
      },
      revealBy: {
        label: 'Tokens That Reveal',
        desc: 'Which tokens on the token layer reveal hexes: tokens controlled by a player, tokens that represent any character, or every token.',
      },
      revealMode: {
        label: 'Reveal Mode',
        desc: 'Clear removes hexes within sight. Glimpse makes them see-through instead; they are removed when a token enters them.',
      },
      announce: {
        label: 'Announce Discoveries',
        desc: 'Who sees the chat message when a named location is discovered.',
      },
      pingDiscoveries: {
        label: 'Ping Discoveries',
        desc: 'When on, players are pinged to a named location when it is discovered.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      },
      hideCoveredTokens: {
        label: 'Hide Covered Tokens',
        desc: 'Roll20 draws names, bars and auras above hexes. When on, tokens under a covered hex have their player-visible name, bars and auras switched off, and switched back on when they are uncovered.',
      },
    },
    status: {
      engine: 'Game engine',
      grid: 'Grid',
      layer: 'Hex layer',
      hexes: 'Hexes',
      named: 'Named hexes',
      icons: 'Location tokens',
      areas: 'Area locations',
      places: 'Hidden places',
      foundPlaces: 'Found places',
      explorers: 'Explorer tokens',
      glimpsed: 'Glimpsed hexes',
      pending: 'Locations waiting for a fill',
      calibrated: 'Calibrated',
      overrides: 'Page overrides',
      undo: 'Undo available',
    },
    messages: {
      filled:
        'Fill complete. Hexes drawn: {created}. Restyled: {restyled}. Locations hidden: {icons}.',
      revealed: 'Hexes revealed: {count}.',
      revealedPage: 'Every hex on the page revealed ({count}).',
      confirmReset:
        'Remove every hex from "{page}" ({count})? Hidden locations go back to their own layer. Undo cannot reverse this.',
      resetPage: 'Hexes removed from the page: {count}.',
      undone: 'Last fill undone. Hexes removed: {removed}. Restyled hexes restored: {restored}.',
      named: 'Hexes named "{name}": {count}.',
      unnamed: 'Names cleared: {count}.',
      marked:
        'Locations hidden in existing hexes: {attached}. Waiting for the next fill that covers them: {pending}.',
      unmarked: 'Tokens that are no longer locations: {count}.',
      placed: 'Hidden places named "{name}": {count}. Their reticles are on the GM layer.',
      placesRemoved: 'Hidden places removed: {count}.',
      explorersSet: 'Explorer tokens: {count}. Hexes revealed: {revealed}.',
      explorersCleared: 'Tokens that are no longer explorers: {count}.',
      settingChanged: '{setting} set to {value}.',
      rescanned:
        'Rescan complete. Kept: {kept}. Adopted: {adopted}. Re-filed: {moved}. Missing and forgotten: {dropped}. Labels re-linked: {labels}. Location tokens re-linked: {icons}.',
      calibrated:
        'Grid calibrated (column step {colStep}px, row step {rowStep}px). Rescan: kept {kept}, re-filed {moved}, adopted {adopted}.',
      calibrationReset:
        'Calibration removed. Rescan: kept {kept}, re-filed {moved}, adopted {adopted}.',
      journalRebuilt: 'The "{help}" and "{deck}" handouts have been rebuilt.',
      migrated:
        'Your Hexploration 1.x hex maps have been upgraded. If this game was copied from a Legacy game, run Rescan on each hex map page.',
      pruned:
        'Saved hexes that no longer exist and were forgotten: {dropped}. If this game or page was copied, run Rescan on the page to pick its hexes up again.',
    },
    warnings: {
      foregroundUnavailable:
        'This game does not support drawing on the foreground layer, so hexes were drawn on the token layer.',
      someFailed: 'Hexes that could not be drawn: {count}. Check the API console for details.',
    },
    errors: {
      noPage: 'Could not find the page to work on.',
      notHex: 'This page does not use a hex grid.',
      noPolygons: 'Select one or more drawn shapes to fill.',
      emptyArea: 'The selected area does not contain any hex centres.',
      tooMany: 'That would create too many hexes in one go ({count}).',
      nothingToConceal: 'Select drawn shapes or tokens to conceal.',
      nothingToReveal: 'Select hexes, drawn shapes or tokens to reveal.',
      noTokens: 'Select one or more tokens first.',
      noLocations: 'Select one or more tokens or map pins first.',
      noHexes: 'Select one or more hexes (or tokens standing on hexes) first.',
      nothingToUndo: 'There is no fill to undo.',
      unknownCommand: 'Unknown command: {command}',
      unknownSetting: 'Unknown setting: {key}',
      unknownPageSetting: 'Settings that can be set per page: {keys}',
      invalidValue: '"{value}" is not a valid value for {key}.',
      calibrateNeedsTokens: 'Select one or two tokens snapped to hex centres.',
      calibrateFailed: 'Those tokens cannot be used to calibrate.',
      unexpected: 'Something went wrong: {message}',
    },
    hints: {
      noPage: 'Open the page you want to work on, or select something on it.',
      notHex: 'Set the page grid to Hex (V) or Hex (H) in Page Settings.',
      noPolygons:
        'Draw a polygon, rectangle, ellipse or freehand shape around the area, select it, then try again.',
      emptyArea: 'Draw a larger shape, or check the page grid settings.',
      tooMany: 'Fill a smaller area, or split the area into several shapes.',
      noHexes: 'Hexes are on the foreground or token layer; switch to that layer to select them.',
      unknownCommand: 'Type !hexploration help to list the commands.',
      unknownSetting: 'Type !hexploration set to see every setting.',
      calibrateNeedsTokens:
        'Snap a token to the centre of a hex and select it. Select a second token snapped to a neighbouring hex in the same row (Hex V) or column (Hex H) to correct the hex size too.',
      calibrateFailed:
        'Two tokens must be in the same row (Hex V) or the same column (Hex H), at least one hex apart.',
      unexpected: 'Details are in the API console log.',
    },
    help: {
      menu: 'Show the menu.',
      fill: 'Cover the selected drawn shapes with hexes.',
      fillInverse: 'Cover the whole page except inside the selected shapes.',
      undo: 'Undo the last fill, inverse fill or conceal, and restore the shapes it used.',
      reveal: 'Reveal the selected hexes, and the hexes under the selected shapes and tokens.',
      revealPage: 'Reveal every hex on the page without announcements.',
      conceal: 'Cover the area under the selected shapes and tokens with hexes again.',
      explore: 'Reveal around the selected tokens as if they had just moved there.',
      resetPage: 'Remove every hex on the page (asks first).',
      name: 'Name the selected hexes, or the hexes under the selected tokens. Leave the name empty to clear it.',
      mark: 'Turn the selected tokens into hidden locations.',
      unmark: 'Stop the selected tokens being hidden locations.',
      place:
        'Make the selected hexes (or the hexes under the selected tokens or pins) hidden places, marked by a reticle on the GM layer. Leave the name empty to remove them.',
      explorer:
        'Let the selected tokens reveal hexes whatever they represent, for a house, wagon, ship or party marker.',
      explorerOff: 'Stop the selected tokens being explorers.',
      set: 'Change a setting, or show all settings.',
      pageSet: 'Override a reveal setting on the current page only.',
      pageClear: 'Remove the current page’s overrides.',
      rescan: 'Rebuild the page’s hex list, for example after copying a page or game.',
      calibrate: 'Line the hex grid up with one or two selected tokens snapped to hex centres.',
      calibrateReset: 'Remove the current page’s calibration.',
      status: 'Show what Hexploration knows about the current page.',
      journal: 'Rebuild the Help and Command Deck handouts.',
      help: 'Show this list.',
      handout: 'Full instructions are in the "{name}" handout.',
    },
    deck: {
      drawDesc: 'Draw shapes around an area, select them, then fill. Undo reverses the last fill.',
      revealDesc:
        'Select hexes, shapes or tokens to reveal or cover them again. Explore reveals around selected tokens as if they had moved.',
      placesDesc:
        'Select tokens or pins to hide them as locations; select hexes for a hidden place with a GM reticle; select a house or ship token to make it an explorer.',
      toolsDesc:
        'Settings, page overrides, status, rescanning copied pages and calibrating the grid.',
      footer: 'See the "{help}" handout for full instructions.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hex-by-hex exploration for Roll20',
      footer: 'Use the "{deck}" handout for one-click controls.',
      overview: {
        heading: 'Overview',
        body: 'Hexploration covers a hex map with opaque hexes. As the party moves, the hexes they pass through (and, if you like, the hexes around them) are removed, so the map is uncovered one hex at a time. Hidden locations can be placed under hexes and are announced when found. It works in Jumpgate and Legacy games, on Hex (V) and Hex (H) grids of any size.',
        demo: 'Watch a short demo (from version 1)',
      },
      quickStart: {
        heading: 'Quick Start',
        steps: [
          'Open a page whose grid is set to Hex (V) or Hex (H).',
          'Draw one or more shapes (polygon, rectangle, ellipse or freehand) around the area to hide.',
          'Select the shapes and click Fill in the Command Deck (or type !hexploration fill). The shapes are replaced by hexes.',
          'Optional: before filling, select tokens for important places and click Mark Location. They are hidden under the hexes and announced when discovered.',
          'Move a player token. Every hex it passes through, and the hexes within its Sight Distance, are revealed.',
        ],
      },
      commands: {
        heading: 'Commands',
        intro:
          'Only GMs can use these commands. Most act on the selected objects; the rest act on the page you are viewing.',
        mods: 'Other mods, such as ScriptCards, can send these commands too. Their replies are whispered to the GM.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      revealing: {
        heading: 'How Revealing Works',
        points: [
          'Only tokens on the token layer reveal hexes. Which tokens count is set by Tokens That Reveal: player tokens by default, so the GM can move monsters without uncovering the map.',
          'A token reveals every hex it covers (large tokens cover several) and, with Reveal Along Path on, every hex on the route it was dragged along, including waypoints.',
          'Sight Distance reveals the hexes around each of those hexes, nearest first. With Line of Sight on, a hex is not revealed while a covered hex lies between it and the token. Nearer hexes are usually revealed first, so in open country Line of Sight changes nothing: it only matters with a Sight Distance of 2 or more and hexes that stay covered, such as terrain filled with a Hex Reveal Distance.',
          'Hex Reveal Distance is stored on each hex when it is filled, so set it before filling; changing it later does not affect hexes already on the map. A token must be within that many hexes to reveal them, however far it can see, and with 0 they are only revealed by entering them. For a mountain range: set Hex Reveal Distance to 0, fill the mountains, set it back to none, then fill the land beyond. With Sight Distance 3 and Line of Sight on, the party sees the open ground around them, but not the mountains or what lies behind them. Each mountain hex is revealed when a token walks into it.',
          'In Glimpse mode, hexes within sight become see-through instead of disappearing, and are removed when a token enters them. Glimpsed hexes do not block Line of Sight.',
          'Roll20 draws token names, bars and auras above hexes. With Hide Covered Tokens on, a token under a covered hex has its player-visible name, bars and auras switched off until it is uncovered, so hidden monsters do not give themselves away. If you switch one of them on while the token is covered, it stays hidden and is switched on when the token is uncovered.',
          'The API does not report moves made by other mods. TokenMod moves are picked up automatically; for other mods, select the tokens and click Explore, or call Hexploration.revealAround(token) from your own mod.',
        ],
      },
      locations: {
        heading: 'Named Hexes and Locations',
        points: [
          'Mark Location turns the selected tokens into hidden locations. A token already under a hex is hidden straight away; otherwise it is hidden by the next fill that covers it.',
          'Tokens with the white-tower status marker are also treated as locations when you fill, as in version 1.',
          'Hidden location tokens are moved to the GM layer. When their hex is revealed they go back to their own layer (token or map) with their name shown, and their discovery is announced.',
          'Name Hex gives a hex a name without a token. The name is shown to the GM as a label on the GM layer and announced when the hex is revealed. Jumpgate draws the GM layer below the foreground layer, so in Jumpgate the labels only show when Hex Layer is set to the token layer.',
          'Announce Discoveries chooses whether everyone, only the GM, or nobody sees the announcement. Ping Discoveries also moves the players’ view to the location.',
        ],
      },
      places: {
        heading: 'Pins, Areas, Hidden Places and Explorers',
        points: [
          'Mark Location also works on map pins. While its hex is covered, the pin is visible to the GM only; when the hex is revealed the pin is shown again and its title is announced.',
          'A location token that covers several hexes is an area location, such as a village or a forest. It is hidden under all of those hexes, and revealing any one of them uncovers the whole area.',
          'Hidden Place names the selected hexes and draws a red reticle over each on the GM layer, so you can see where hidden places are. When a place is found it is announced, and its reticle turns grey and stays for the GM. Hidden Place with an empty name removes the places, found or not. Like name labels, reticles only show over covered hexes in Jumpgate when Hex Layer is set to the token layer.',
          'Explorer lets the selected tokens reveal hexes whatever they represent and whoever controls them, so a house, wagon, ship or party marker can explore instead of a character token. Explorers can be on the token layer or the map layer.',
        ],
      },
      settings: {
        heading: 'Settings',
        intro:
          'Change settings with !hexploration set (or the Settings button). Hex Layer, Tokens That Reveal and Language can also be set on the Mod’s settings page.',
        colKey: 'Key',
        colName: 'Setting',
        colDesc: 'Description',
        perPage: '(Can be set per page.)',
      },
      jumpgate: {
        heading: 'Jumpgate and Legacy',
        points: [
          'Hexploration works out which engine the game uses and draws the matching kind of shape. Shapes drawn in either editor can be filled.',
          'With Hex Layer set to Auto, hexes are drawn on the foreground layer, above tokens, so players cannot see what is underneath. If the foreground layer is not available, the token layer is used instead.',
          'Jumpgate draws mathematically regular hexes, which are a slightly different shape from Legacy hexes. If the hexes do not line up with a page’s grid, snap a token to a hex centre, select it and click Calibrate. Select two tokens in neighbouring hexes of the same row (Hex V) or column (Hex H) to correct the hex size too.',
          'When a page or game is copied, its hexes get new IDs. Run Rescan on the page to pick them up again, together with their name labels and location tokens.',
        ],
      },
      upgrading: {
        heading: 'Upgrading from Version 1',
        points: [
          'Version 2 no longer needs PathMath, MatrixMath, Vector Math or HTML Builder. You can remove them unless another mod uses them.',
          'Existing hex maps, names, location tokens and settings are upgraded automatically on the first start.',
          'The version 1 commands, including the Hexploration_menu macro, still work.',
          'Version 1 let any token that represented a character reveal hexes. Set Tokens That Reveal to Character tokens to keep that behaviour.',
        ],
        colV1: 'Version 1 command',
        colV2: 'Version 2 command',
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'Nothing happens when a token moves: check the token is on the token layer and matches Tokens That Reveal, and that the page has hexes (!hexploration status).',
          'Hexes are offset from the grid: use Calibrate, then check with a token on a few hexes across the map.',
          'Hexes stopped revealing after copying a page or game: run Rescan on the page.',
          'Fill says the area has no hex centres: the shape must contain the centre of at least one hex.',
          'For anything else, check the API console log and include its messages when asking for help.',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Choose a language with !hexploration set language. Available languages:',
        switch: 'Click a code to switch to that language.',
        colLanguage: 'Language',
        colNative: 'Native name',
        colCode: 'Code',
      },
      credits: {
        heading: 'Credits',
        original: 'Original mod by',
        maintainer: 'Version 2 maintained by',
        marketplace: 'Ada’s art packs on the Roll20 Marketplace',
        support:
          'If you find a bug or have an idea, post in the Roll20 Mod forum or open an issue on GitHub, and include any messages from the API console log.',
      },
    },
  };

  const TRANSLATION$g = {
    welcome: {
      body: '**Hexploration {version}** on valmis. Piirrä muotoja piilotettavan alueen päälle, valitse ne ja napsauta ”Täytä”. Monisteessa ”{deck}” on painike jokaiselle komennolle.',
    },
    ready: {
      body: '**Hexploration {version}** on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön asetuksissa.',
    },
    titles: {
      ready: 'Hexploration on valmis.',
      settings: 'Hexploration-asetukset',
      languages: 'Valitse kieli',
      pageSettings: 'Sivuasetukset: {page}',
      status: 'Hexploration-tila: {page}',
      help: 'Hexploration-komennot',
      confirm: 'Vahvista',
    },
    discovery: {
      title: 'Sijainti löydetty',
    },
    menu: {
      draw: 'Piirto',
      reveal: 'Paljastus ja peitto',
      locations: 'Sijainnit',
      tools: 'Työkalut',
      layerInUse: 'Uudet heksat piirretään tasolle: {layer}.',
      pageSettingsHelp:
        'Nämä asetukset koskevat vain tätä sivua. ★-merkityt asetukset ohittavat yleiset asetukset.',
    },
    buttons: {
      fill: 'Täytä',
      fillInverse: 'Käänteinen täyttö',
      undo: 'Kumoa täyttö',
      reveal: 'Paljasta',
      conceal: 'Peitä',
      explore: 'Tutki',
      revealPage: 'Paljasta sivu',
      resetPage: 'Tyhjennä sivu',
      mark: 'Merkitse sijainti',
      unmark: 'Poista merkintä',
      name: 'Nimeä heksa',
      place: 'Piilotettu paikka',
      explorer: 'Tutkija',
      explorerOff: 'Ei tutkija',
      settings: 'Asetukset',
      pageSettings: 'Sivuasetukset',
      status: 'Tila',
      rescan: 'Skannaa uudelleen',
      calibrate: 'Kalibroi',
      calibrateReset: 'Nollaa kalibrointi',
      help: 'Ohje',
      menu: 'Valikko',
      clearOverrides: 'Tyhjennä ohitukset',
      confirmReset: 'Kyllä, poista kaikki heksat',
      hideReady: 'Piilota latauksessa',
      deck: 'Komentopaneeli',
    },
    prompts: {
      name: 'Sijainnin nimi (jätä tyhjäksi, niin nimi poistetaan)',
      place: 'Paikan nimi (jätä tyhjäksi, niin paikka poistetaan)',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
      none: 'Ei mitään',
      hexLayer: {
        auto: 'Automaattinen (etualan taso, jos käytettävissä)',
        foreground: 'etualan taso',
        objects: 'merkkitaso',
      },
      revealBy: {
        players: 'Pelaajien merkit',
        characters: 'Hahmojen merkit',
        all: 'Kaikki merkit',
      },
      revealMode: {
        clear: 'Poisto',
        glimpse: 'Vilkaisu',
      },
      announce: {
        all: 'Kaikki',
        gm: 'Vain pelinjohtaja',
        off: 'Pois',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Täyttö',
        fillInverse: 'Käänteinen täyttö',
        conceal: 'Peitto',
      },
    },
    settings: {
      language: {
        label: 'Kieli',
        desc: 'Valikkojen, viestien ja monisteiden kieli.',
      },
      hexLayer: {
        label: 'Heksataso',
        desc: 'Taso, jolle uudet heksat piirretään. Automaattinen kokeilee etualan tasoa (merkkien yläpuolella) ja käyttää merkkitasoa, jos peli ei tue etualan tasoa.',
      },
      fillColor: {
        label: 'Täyttöväri',
        desc: 'Uusien heksojen väri. Läpikuultaviin heksoihin käytä rgba()-väriä, esimerkiksi rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Reunan väri',
        desc: 'Uusien heksojen reunaviivan väri.',
      },
      labelColor: {
        label: 'Nimilappujen väri',
        desc: 'Nimettyjen heksojen nimilappujen väri. Nimilaput näkyvät vain pelinjohtajalle.',
      },
      glimpseColor: {
        label: 'Vilkaisun väri',
        desc: 'Väri, jonka heksat saavat Vilkaisu-paljastustilassa. Käytä läpikuultavaa rgba()-väriä.',
      },
      strokeWidth: {
        label: 'Reunan leveys',
        desc: 'Uusien heksojen reunaviivan leveys pikseleinä (0–20).',
      },
      maxDistance: {
        label: 'Heksojen paljastusetäisyys',
        desc: 'Tallennetaan heksoihin täytön yhteydessä, joten aseta se ennen täyttöä: myöhempi muutos ei vaikuta kartalla jo oleviin heksoihin. Merkin on oltava enintään näin monen heksan päässä, jotta se paljastaa ne, vaikka näkisi kauemmas; arvolla 0 ne paljastuvat vain, kun merkki astuu niihin. Sopii vuorille ja metsille. Jätä tyhjäksi, jos et halua rajaa.',
      },
      revealDistance: {
        label: 'Näköetäisyys',
        desc: 'Kuinka monta heksaa liikkuvan merkin ympäriltä paljastuu (0–20). Arvolla 0 paljastuvat vain heksat, joiden läpi merkki kulkee.',
      },
      lineOfSight: {
        label: 'Näköyhteys',
        desc: 'Kun asetus on päällä, peitettyinä pysyvät heksat (kuten Heksojen paljastusetäisyys -asetuksella täytetyt vuoret) kätkevät takanaan olevat heksat. Asetuksella on merkitystä vain, kun Näköetäisyys on 2 tai enemmän.',
      },
      revealPath: {
        label: 'Paljasta reitin varrelta',
        desc: 'Kun asetus on päällä, paljastuu jokainen heksa, jonka läpi merkki kulkee raahattaessa (välipisteet mukaan lukien), eikä vain se, johon merkki pysähtyy.',
      },
      revealBy: {
        label: 'Paljastavat merkit',
        desc: 'Mitkä merkkitason merkit paljastavat heksoja: pelaajan hallitsemat merkit, mitä tahansa hahmoa edustavat merkit vai kaikki merkit.',
      },
      revealMode: {
        label: 'Paljastustila',
        desc: 'Poisto-tilassa näköetäisyydellä olevat heksat poistetaan. Vilkaisu-tilassa ne muuttuvat läpikuultaviksi ja poistuvat vasta, kun merkki astuu niihin.',
      },
      announce: {
        label: 'Ilmoita löydöt',
        desc: 'Kuka näkee chat-viestin, kun nimetty sijainti löydetään.',
      },
      pingDiscoveries: {
        label: 'Pingaa löydöt',
        desc: 'Kun asetus on päällä, pelaajien näkymä siirretään pingillä nimettyyn sijaintiin, kun se löydetään.',
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Pelinjohtajalle kuiskataan lyhyt kortti, jossa on Valikko-, Ohje- ja Asetukset-painikkeet, aina kun API-hiekkalaatikko käynnistyy.',
      },
      hideCoveredTokens: {
        label: 'Piilota peitetyt merkit',
        desc: 'Roll20 piirtää nimet, palkit ja aurat heksojen päälle. Kun asetus on päällä, peitetyn heksan alla olevien merkkien pelaajille näkyvä nimi, palkit ja aurat kytketään pois päältä ja takaisin päälle, kun heksa paljastuu.',
      },
    },
    status: {
      engine: 'Pelimoottori',
      grid: 'Ruudukko',
      layer: 'Heksataso',
      hexes: 'Heksat',
      named: 'Nimetyt heksat',
      icons: 'Sijaintimerkit',
      areas: 'Aluesijainnit',
      places: 'Piilotetut paikat',
      foundPlaces: 'Löydetyt paikat',
      explorers: 'Tutkijamerkit',
      glimpsed: 'Vilkaistut heksat',
      pending: 'Täyttöä odottavat sijainnit',
      calibrated: 'Kalibroitu',
      overrides: 'Sivun ohitukset',
      undo: 'Voidaan kumota',
    },
    messages: {
      filled:
        'Täyttö valmis. Piirretyt heksat: {created}. Tyyli päivitetty: {restyled}. Piilotetut sijainnit: {icons}.',
      revealed: 'Paljastetut heksat: {count}.',
      revealedPage: 'Kaikki sivun heksat paljastettiin ({count}).',
      confirmReset:
        'Poistetaanko kaikki heksat sivulta ”{page}” ({count})? Piilotetut sijainnit palaavat omalle tasolleen. Kumoa täyttö ei voi perua tätä.',
      resetPage: 'Sivulta poistetut heksat: {count}.',
      undone:
        'Viimeisin täyttö kumottu. Poistetut heksat: {removed}. Heksat, joiden tyyli palautettiin: {restored}.',
      named: 'Heksat nimeltä ”{name}”: {count}.',
      unnamed: 'Poistetut nimet: {count}.',
      marked:
        'Olemassa oleviin heksoihin piilotetut sijainnit: {attached}. Seuraavaa niitä peittävää täyttöä odottavat: {pending}.',
      unmarked: 'Merkit, jotka eivät enää ole sijainteja: {count}.',
      placed:
        'Piilotetut paikat nimeltä ”{name}”: {count}. Niiden tähtäimet ovat pelinjohtajan tasolla.',
      placesRemoved: 'Poistetut piilotetut paikat: {count}.',
      explorersSet: 'Tutkijamerkit: {count}. Paljastetut heksat: {revealed}.',
      explorersCleared: 'Merkit, jotka eivät enää ole tutkijoita: {count}.',
      settingChanged: 'Asetuksen ”{setting}” arvoksi asetettiin {value}.',
      rescanned:
        'Uudelleenskannaus valmis. Säilytetty: {kept}. Otettu haltuun: {adopted}. Sijoitettu uudelleen: {moved}. Kadonneet ja unohdetut: {dropped}. Uudelleen linkitetyt nimilaput: {labels}. Uudelleen linkitetyt sijaintimerkit: {icons}.',
      calibrated:
        'Ruudukko kalibroitu (sarakeaskel {colStep}px, riviaskel {rowStep}px). Uudelleenskannaus: säilytetty {kept}, sijoitettu uudelleen {moved}, otettu haltuun {adopted}.',
      calibrationReset:
        'Kalibrointi poistettu. Uudelleenskannaus: säilytetty {kept}, sijoitettu uudelleen {moved}, otettu haltuun {adopted}.',
      journalRebuilt: 'Monisteet ”{help}” ja ”{deck}” on luotu uudelleen.',
      migrated:
        'Hexploration 1.x -heksakarttasi on päivitetty. Jos tämä peli on kopioitu Legacy-pelistä, suorita Skannaa uudelleen jokaisella heksakarttasivulla.',
      pruned:
        'Tallennetut heksat, joita ei enää ole ja jotka unohdettiin: {dropped}. Jos tämä peli tai sivu on kopioitu, suorita sivulla Skannaa uudelleen, jotta sen heksat löytyvät taas.',
    },
    warnings: {
      foregroundUnavailable:
        'Tämä peli ei tue piirtämistä etualan tasolle, joten heksat piirrettiin merkkitasolle.',
      someFailed: 'Heksat, joita ei voitu piirtää: {count}. Lisätietoja on API-konsolissa.',
    },
    errors: {
      noPage: 'Sivua, jolla toimia, ei löytynyt.',
      notHex: 'Tämä sivu ei käytä heksaruudukkoa.',
      noPolygons: 'Valitse yksi tai useampi piirretty muoto täytettäväksi.',
      emptyArea: 'Valitulla alueella ei ole yhtään heksan keskipistettä.',
      tooMany: 'Kerralla syntyisi liian monta heksaa ({count}).',
      nothingToConceal: 'Valitse peitettävät piirretyt muodot tai merkit.',
      nothingToReveal: 'Valitse paljastettavat heksat, piirretyt muodot tai merkit.',
      noTokens: 'Valitse ensin yksi tai useampi merkki.',
      noLocations: 'Valitse ensin yksi tai useampi merkki tai karttaneula.',
      noHexes: 'Valitse ensin yksi tai useampi heksa (tai heksoilla seisova merkki).',
      nothingToUndo: 'Kumottavaa täyttöä ei ole.',
      unknownCommand: 'Tuntematon komento: {command}',
      unknownSetting: 'Tuntematon asetus: {key}',
      unknownPageSetting: 'Sivukohtaisesti asetettavat asetukset: {keys}',
      invalidValue: '”{value}” ei ole kelvollinen arvo asetukselle {key}.',
      calibrateNeedsTokens:
        'Valitse yksi tai kaksi merkkiä, jotka on kohdistettu heksojen keskipisteisiin.',
      calibrateFailed: 'Näitä merkkejä ei voi käyttää kalibrointiin.',
      unexpected: 'Jotain meni pieleen: {message}',
    },
    hints: {
      noPage: 'Avaa sivu, jota haluat käsitellä, tai valitse siltä jotain.',
      notHex: 'Aseta sivun ruudukoksi Hex (V) tai Hex (H) sivun asetuksissa.',
      noPolygons:
        'Piirrä alueen ympärille monikulmio, suorakulmio, ellipsi tai vapaalla kädellä piirretty muoto, valitse se ja yritä uudelleen.',
      emptyArea: 'Piirrä suurempi muoto tai tarkista sivun ruudukkoasetukset.',
      tooMany: 'Täytä pienempi alue tai jaa alue useaan muotoon.',
      noHexes:
        'Heksat ovat etualan tasolla tai merkkitasolla; vaihda kyseiselle tasolle, jotta voit valita ne.',
      unknownCommand: 'Komentoluettelon saat kirjoittamalla !hexploration help.',
      unknownSetting: 'Näet kaikki asetukset kirjoittamalla !hexploration set.',
      calibrateNeedsTokens:
        'Kohdista merkki heksan keskelle ja valitse se. Jos haluat korjata myös heksan koon, valitse toinen merkki, joka on kohdistettu viereiseen heksaan samalla rivillä (Hex V) tai samassa sarakkeessa (Hex H).',
      calibrateFailed:
        'Kahden merkin on oltava samalla rivillä (Hex V) tai samassa sarakkeessa (Hex H), vähintään yhden heksan päässä toisistaan.',
      unexpected: 'Yksityiskohdat ovat API-konsolin lokissa.',
    },
    help: {
      menu: 'Näytä valikko.',
      fill: 'Peitä valitut piirretyt muodot heksoilla.',
      fillInverse: 'Peitä koko sivu valittujen muotojen sisäpuolta lukuun ottamatta.',
      undo: 'Kumoa viimeisin täyttö, käänteinen täyttö tai peitto ja palauta sen käyttämät muodot.',
      reveal: 'Paljasta valitut heksat sekä valittujen muotojen ja merkkien alla olevat heksat.',
      revealPage: 'Paljasta sivun kaikki heksat ilman ilmoituksia.',
      conceal: 'Peitä valittujen muotojen ja merkkien alla oleva alue uudelleen heksoilla.',
      explore:
        'Paljasta valittujen merkkien ympäristö ikään kuin ne olisivat juuri siirtyneet sinne.',
      resetPage: 'Poista sivulta kaikki heksat (kysyy ensin).',
      name: 'Nimeä valitut heksat tai valittujen merkkien alla olevat heksat. Jätä nimi tyhjäksi, niin nimi poistetaan.',
      mark: 'Muuta valitut merkit piilotetuiksi sijainneiksi.',
      unmark: 'Valitut merkit eivät enää ole piilotettuja sijainteja.',
      place:
        'Tee valituista heksoista (tai valittujen merkkien tai neulojen alla olevista heksoista) piilotettuja paikkoja, jotka merkitään tähtäimellä pelinjohtajan tasolle. Jätä nimi tyhjäksi, niin paikat poistetaan.',
      explorer:
        'Anna valittujen merkkien paljastaa heksoja riippumatta siitä, mitä ne esittävät: talo, vankkurit, laiva tai seurueen merkki.',
      explorerOff: 'Valitut merkit lakkaavat olemasta tutkijoita.',
      set: 'Muuta asetusta tai näytä kaikki asetukset.',
      pageSet: 'Ohita paljastusasetus vain nykyisellä sivulla.',
      pageClear: 'Poista nykyisen sivun ohitukset.',
      rescan:
        'Rakenna sivun heksaluettelo uudelleen, esimerkiksi sivun tai pelin kopioinnin jälkeen.',
      calibrate:
        'Kohdista heksaruudukko yhteen tai kahteen valittuun merkkiin, jotka on kohdistettu heksojen keskipisteisiin.',
      calibrateReset: 'Poista nykyisen sivun kalibrointi.',
      status: 'Näytä, mitä Hexploration tietää nykyisestä sivusta.',
      journal: 'Luo monisteet ”Ohje” ja ”Komentopaneeli” uudelleen.',
      help: 'Näytä tämä luettelo.',
      handout: 'Täydelliset ohjeet ovat monisteessa ”{name}”.',
    },
    deck: {
      drawDesc:
        'Piirrä muotoja alueen ympärille, valitse ne ja täytä. Kumoa täyttö peruu viimeisimmän täytön.',
      revealDesc:
        'Valitse heksoja, muotoja tai merkkejä paljastaaksesi ne tai peittääksesi ne uudelleen. Tutki paljastaa valittujen merkkien ympäristön ikään kuin ne olisivat juuri siirtyneet sinne.',
      placesDesc:
        'Valitse merkkejä tai neuloja piilottaaksesi ne sijainneiksi; valitse heksoja tehdäksesi piilotetun paikan, jolla on pelinjohtajan tähtäin; valitse talon tai laivan merkki tehdäksesi siitä tutkijan.',
      toolsDesc:
        'Asetukset, sivujen ohitukset, tila, kopioitujen sivujen uudelleenskannaus ja ruudukon kalibrointi.',
      footer: 'Täydelliset ohjeet ovat monisteessa ”{help}”.',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Tutkimista heksa kerrallaan Roll20:ssä',
      footer: 'Monisteesta ”{deck}” kaikki onnistuu yhdellä napsautuksella.',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'Hexploration peittää heksakartan läpinäkymättömillä heksoilla. Kun seurue liikkuu, heksat, joiden läpi se kulkee (ja halutessasi myös sen ympärillä olevat), poistetaan, joten kartta paljastuu heksa kerrallaan. Heksojen alle voi piilottaa sijainteja, joista ilmoitetaan, kun ne löydetään. Modi toimii Jumpgate- ja Legacy-peleissä minkä tahansa kokoisissa Hex (V)- ja Hex (H) -ruudukoissa.',
        demo: 'Katso lyhyt esittely (versiosta 1)',
      },
      quickStart: {
        heading: 'Pika-aloitus',
        steps: [
          'Avaa sivu, jonka ruudukkona on Hex (V) tai Hex (H).',
          'Piirrä piilotettavan alueen ympärille yksi tai useampi muoto (monikulmio, suorakulmio, ellipsi tai vapaalla kädellä piirretty muoto).',
          'Valitse muodot ja napsauta Komentopaneeli-monisteessa ”Täytä” (tai kirjoita !hexploration fill). Muodot korvataan heksoilla.',
          'Valinnaisesti: valitse ennen täyttöä tärkeiden paikkojen merkit ja napsauta ”Merkitse sijainti”. Ne piilotetaan heksojen alle, ja niistä ilmoitetaan, kun ne löydetään.',
          'Siirrä pelaajan merkkiä. Jokainen heksa, jonka läpi se kulkee, ja sen Näköetäisyyden sisällä olevat heksat paljastuvat.',
        ],
      },
      commands: {
        heading: 'Komennot',
        intro:
          'Vain pelinjohtaja voi käyttää näitä komentoja. Useimmat kohdistuvat valittuihin objekteihin, loput sivuun, jota katsot.',
        mods: 'Myös muut modit, kuten ScriptCards, voivat lähettää näitä komentoja. Vastaukset kuiskataan pelinjohtajalle.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      revealing: {
        heading: 'Näin paljastaminen toimii',
        points: [
          'Heksoja paljastavat vain merkkitason merkit. Asetus Paljastavat merkit määrää, mitkä merkit lasketaan: oletuksena pelaajien merkit, joten pelinjohtaja voi siirtää hirviöitä paljastamatta karttaa.',
          'Merkki paljastaa jokaisen heksan, jonka se peittää (suuret merkit peittävät useita), ja kun Paljasta reitin varrelta on päällä, myös jokaisen heksan reitillä, jota pitkin sitä raahattiin, välipisteet mukaan lukien.',
          'Näköetäisyys paljastaa kunkin näiden heksojen ympärillä olevat heksat, lähimmät ensin. Kun Näköyhteys on päällä, heksa ei paljastu niin kauan kuin sen ja merkin välissä on peitetty heksa. Lähemmät heksat paljastuvat yleensä ensin, joten avoimessa maastossa Näköyhteys ei muuta mitään: sillä on merkitystä vain, kun Näköetäisyys on 2 tai enemmän ja jotkin heksat pysyvät peitettyinä, kuten Heksojen paljastusetäisyys -asetuksella täytetty maasto.',
          'Heksojen paljastusetäisyys tallennetaan jokaiseen heksaan täytön yhteydessä, joten aseta se ennen täyttöä; myöhempi muutos ei vaikuta kartalla jo oleviin heksoihin. Merkin on oltava enintään näin monen heksan päässä, jotta se paljastaa ne, vaikka näkisi kauemmas, ja arvolla 0 ne paljastuvat vain, kun merkki astuu niihin. Vuorijono: aseta Heksojen paljastusetäisyys arvoon 0, täytä vuoret, tyhjennä arvo (ei rajaa) ja täytä sitten vuorten takainen maa. Kun Näköetäisyys on 3 ja Näköyhteys päällä, seurue näkee ympärillään olevan avoimen maaston mutta ei vuoria eikä sitä, mitä niiden takana on. Kukin vuoriheksa paljastuu, kun merkki astuu siihen.',
          'Vilkaisu-tilassa näköetäisyydellä olevat heksat eivät katoa vaan muuttuvat läpikuultaviksi, ja ne poistetaan, kun merkki astuu niihin. Vilkaistut heksat eivät estä Näköyhteyttä.',
          'Roll20 piirtää merkkien nimet, palkit ja aurat heksojen päälle. Kun Piilota peitetyt merkit on päällä, peitetyn heksan alla olevan merkin pelaajille näkyvä nimi, palkit ja aurat kytketään pois, kunnes merkki paljastuu, joten piilotetut hirviöt eivät paljasta itseään. Jos kytket jonkin niistä päälle merkin ollessa peitettynä, se pysyy piilossa ja kytkeytyy päälle, kun merkki paljastuu.',
          'API ei ilmoita muiden modien tekemistä siirroista. TokenModin siirrot huomataan automaattisesti; muiden modien kohdalla valitse merkit ja napsauta ”Tutki” tai kutsu omasta modistasi Hexploration.revealAround(token).',
        ],
      },
      locations: {
        heading: 'Nimetyt heksat ja sijainnit',
        points: [
          'Merkitse sijainti muuttaa valitut merkit piilotetuiksi sijainneiksi. Jo heksan alla oleva merkki piilotetaan heti; muut piilottaa seuraava täyttö, joka peittää ne.',
          'Myös merkit, joilla on valkoisen tornin tilamerkki (white-tower), käsitellään täytössä sijainteina, kuten versiossa 1.',
          'Piilotettujen sijaintien merkit siirretään pelinjohtajan tasolle. Kun niiden heksa paljastuu, ne palaavat omalle tasolleen (merkki- tai karttatasolle) nimi näkyvissä, ja niiden löytymisestä ilmoitetaan.',
          'Nimeä heksa antaa heksalle nimen ilman merkkiä. Pelinjohtaja näkee nimen nimilappuna pelinjohtajan tasolla, ja nimi ilmoitetaan, kun heksa paljastuu. Jumpgate piirtää pelinjohtajan tason etualan tason alle, joten Jumpgatessa nimilaput näkyvät vain, kun Heksataso-asetuksena on merkkitaso.',
          'Ilmoita löydöt määrää, näkevätkö ilmoituksen kaikki, vain pelinjohtaja vai ei kukaan. Pingaa löydöt siirtää lisäksi pelaajien näkymän sijaintiin.',
        ],
      },
      places: {
        heading: 'Neulat, alueet, piilotetut paikat ja tutkijat',
        points: [
          'Merkitse sijainti toimii myös karttaneuloille. Kun neulan heksa on peitetty, neula näkyy vain pelinjohtajalle; kun heksa paljastuu, neula tulee taas näkyviin ja sen otsikko ilmoitetaan.',
          'Sijaintimerkki, joka peittää useita heksoja, on aluesijainti, kuten kylä tai metsä. Se piilotetaan kaikkien näiden heksojen alle, ja minkä tahansa niistä paljastuminen paljastaa koko alueen.',
          'Piilotettu paikka nimeää valitut heksat ja piirtää kunkin päälle punaisen tähtäimen pelinjohtajan tasolle, jotta näet, missä piilotetut paikat ovat. Kun paikka löydetään, siitä ilmoitetaan, ja sen tähtäin muuttuu harmaaksi ja jää pelinjohtajan näkyviin. Piilotettu paikka tyhjällä nimellä poistaa paikat, löydetyt tai ei. Nimilappujen tapaan tähtäimet näkyvät Jumpgatessa peitettyjen heksojen päällä vain, kun Heksataso on merkkitaso.',
          'Tutkija antaa valittujen merkkien paljastaa heksoja riippumatta siitä, mitä ne esittävät ja kuka niitä ohjaa, joten hahmomerkin sijaan tutkia voi talo, vankkurit, laiva tai seurueen merkki. Tutkijat voivat olla merkkitasolla tai karttatasolla.',
        ],
      },
      settings: {
        heading: 'Asetukset',
        intro:
          'Asetuksia muutetaan komennolla !hexploration set (tai Asetukset-painikkeella). Asetukset Heksataso, Paljastavat merkit ja Kieli voi määrittää myös modin asetussivulla.',
        colKey: 'Avain',
        colName: 'Asetus',
        colDesc: 'Kuvaus',
        perPage: '(Voidaan asettaa sivukohtaisesti.)',
      },
      jumpgate: {
        heading: 'Jumpgate ja Legacy',
        points: [
          'Hexploration selvittää, mitä moottoria peli käyttää, ja piirtää sen mukaisia muotoja. Kummassa tahansa editorissa piirretyt muodot voi täyttää.',
          'Kun Heksataso on Automaattinen, heksat piirretään etualan tasolle merkkien yläpuolelle, joten pelaajat eivät näe, mitä niiden alla on. Jos etualan taso ei ole käytettävissä, käytetään merkkitasoa.',
          'Jumpgate piirtää matemaattisesti säännöllisiä heksoja, jotka ovat hieman eri muotoisia kuin Legacy-heksat. Jos heksat eivät osu sivun ruudukkoon, kohdista merkki heksan keskelle, valitse se ja napsauta ”Kalibroi”. Jos haluat korjata myös heksan koon, valitse kaksi merkkiä saman rivin (Hex V) tai sarakkeen (Hex H) vierekkäisistä heksoista.',
          'Kun sivu tai peli kopioidaan, sen heksat saavat uudet tunnisteet. Suorita sivulla Skannaa uudelleen, jotta ne löytyvät taas nimilappuineen ja sijaintimerkkeineen.',
        ],
      },
      upgrading: {
        heading: 'Päivitys versiosta 1',
        points: [
          'Versio 2 ei enää tarvitse PathMath-, MatrixMath-, Vector Math- tai HTML Builder -modia. Voit poistaa ne, ellei jokin muu modi käytä niitä.',
          'Nykyiset heksakartat, nimet, sijaintimerkit ja asetukset päivitetään automaattisesti ensimmäisellä käynnistyskerralla.',
          'Version 1 komennot, myös Hexploration_menu-makro, toimivat edelleen.',
          'Versiossa 1 mikä tahansa hahmoa edustava merkki paljasti heksoja. Säilytä tämä toiminta asettamalla Paljastavat merkit arvoon Hahmojen merkit.',
        ],
        colV1: 'Version 1 komento',
        colV2: 'Version 2 komento',
      },
      troubleshooting: {
        heading: 'Vianetsintä',
        points: [
          'Mitään ei tapahdu, kun merkki liikkuu: tarkista, että merkki on merkkitasolla ja vastaa Paljastavat merkit -asetusta ja että sivulla on heksoja (!hexploration status).',
          'Heksat ovat siirtyneet ruudukosta: käytä Kalibroi-toimintoa ja tarkista sitten merkillä muutama heksa eri puolilta karttaa.',
          'Heksat lakkasivat paljastumasta sivun tai pelin kopioinnin jälkeen: suorita sivulla Skannaa uudelleen.',
          'Täytä ilmoittaa, ettei alueella ole heksojen keskipisteitä: muodon on sisällettävä vähintään yhden heksan keskipiste.',
          'Muissa ongelmissa tarkista API-konsolin loki ja liitä sen viestit mukaan, kun pyydät apua.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Valitse kieli komennolla !hexploration set language. Käytettävissä olevat kielet:',
        switch: 'Napsauta koodia vaihtaaksesi kyseiseen kieleen.',
        colLanguage: 'Kieli',
        colNative: 'Oma nimi',
        colCode: 'Koodi',
      },
      credits: {
        heading: 'Tekijät',
        original: 'Alkuperäisen modin tekijä:',
        maintainer: 'Version 2 ylläpitäjä:',
        marketplace: 'Adan taidepaketit Roll20 Marketplacessa',
        support:
          'Jos löydät virheen tai sinulla on idea, kirjoita Roll20-foorumin Mods-osioon tai avaa issue GitHubissa ja liitä mukaan kaikki API-konsolin lokin viestit.',
      },
    },
  };

  const TRANSLATION$f = {
    welcome: {
      body: '**Hexploration {version}** est prêt. Dessinez des formes sur la zone à cacher, sélectionnez-les et cliquez sur Remplir. Le document « {deck} » contient un bouton pour chaque commande.',
    },
    ready: {
      body: '**Hexploration {version}** est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Paramètres.",
    },
    titles: {
      ready: 'Hexploration est prêt.',
      settings: "Paramètres d'Hexploration",
      languages: 'Choisir une langue',
      pageSettings: 'Paramètres de page : {page}',
      status: "État d'Hexploration : {page}",
      help: "Commandes d'Hexploration",
      confirm: 'Veuillez confirmer',
    },
    discovery: {
      title: 'Lieu découvert',
    },
    menu: {
      draw: 'Dessiner',
      reveal: 'Révéler et cacher',
      locations: 'Lieux',
      tools: 'Outils',
      layerInUse: 'Les nouveaux hexagones sont dessinés sur le {layer}.',
      pageSettingsHelp:
        "Ces paramètres ne s'appliquent qu'à cette page. Les paramètres marqués ★ remplacent les paramètres globaux.",
    },
    buttons: {
      fill: 'Remplir',
      fillInverse: 'Remplir en inverse',
      undo: 'Annuler le remplissage',
      reveal: 'Révéler',
      conceal: 'Cacher',
      explore: 'Explorer',
      revealPage: 'Révéler la page',
      resetPage: 'Vider la page',
      mark: 'Marquer un lieu',
      unmark: 'Démarquer',
      name: "Nommer l'hexagone",
      place: 'Endroit caché',
      explorer: 'Explorateur',
      explorerOff: 'Plus explorateur',
      settings: 'Paramètres',
      pageSettings: 'Paramètres de page',
      status: 'État',
      rescan: 'Réanalyser',
      calibrate: 'Calibrer',
      calibrateReset: 'Annuler le calibrage',
      help: 'Aide',
      menu: 'Menu',
      clearOverrides: 'Effacer les exceptions',
      confirmReset: 'Oui, supprimer tous les hexagones',
      hideReady: 'Masquer au chargement',
      deck: 'Tableau de commandes',
    },
    prompts: {
      name: 'Nom du lieu (laissez vide pour effacer)',
      place: "Nom de l'endroit (laissez vide pour supprimer l'endroit)",
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
      none: 'Aucune',
      hexLayer: {
        auto: 'Auto (premier plan si disponible)',
        foreground: 'calque de premier plan',
        objects: 'calque des jetons',
      },
      revealBy: {
        players: 'Jetons de joueur',
        characters: 'Jetons de personnage',
        all: 'Tous les jetons',
      },
      revealMode: {
        clear: 'Effacer',
        glimpse: 'Aperçu',
      },
      announce: {
        all: 'Tout le monde',
        gm: 'MJ uniquement',
        off: 'Désactivé',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Remplir',
        fillInverse: 'Remplir en inverse',
        conceal: 'Cacher',
      },
    },
    settings: {
      language: {
        label: 'Langue',
        desc: 'Langue des menus, des messages et des documents.',
      },
      hexLayer: {
        label: 'Calque des hexagones',
        desc: 'Calque sur lequel les nouveaux hexagones sont dessinés. Auto essaie le calque de premier plan (au-dessus des jetons) et se rabat sur le calque des jetons si la partie ne le prend pas en charge.',
      },
      fillColor: {
        label: 'Couleur de remplissage',
        desc: 'Couleur des nouveaux hexagones. Utilisez rgba() pour des hexagones translucides, par exemple rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Couleur de bordure',
        desc: 'Couleur du contour des nouveaux hexagones.',
      },
      labelColor: {
        label: 'Couleur des étiquettes',
        desc: 'Couleur des étiquettes de nom, visibles du MJ seul, sur les hexagones nommés.',
      },
      glimpseColor: {
        label: "Couleur d'aperçu",
        desc: 'Couleur que prennent les hexagones en mode de révélation Aperçu. Utilisez une couleur rgba() translucide.',
      },
      strokeWidth: {
        label: 'Épaisseur de bordure',
        desc: 'Épaisseur du contour des nouveaux hexagones, en pixels (0 à 20).',
      },
      maxDistance: {
        label: 'Distance de révélation',
        desc: "Enregistrée dans les hexagones au moment du remplissage : réglez-la donc avant de remplir, car la modifier ensuite n'a aucun effet sur les hexagones déjà sur la carte. Un jeton doit se trouver à ce nombre d'hexagones au plus pour les révéler, quelle que soit sa portée de vue ; à 0, ils ne sont révélés que lorsqu'on y entre. Pratique pour les montagnes ou les forêts. Laissez vide pour aucune limite.",
      },
      revealDistance: {
        label: 'Distance de vue',
        desc: "Nombre d'hexagones révélés autour d'un jeton qui se déplace (0 à 20). À 0, seuls les hexagones traversés par le jeton sont révélés.",
      },
      lineOfSight: {
        label: 'Ligne de vue',
        desc: "Activée, les hexagones qui restent couverts (des montagnes remplies avec une Distance de révélation, par exemple) cachent les hexagones situés derrière eux. N'a d'effet qu'avec une Distance de vue de 2 ou plus.",
      },
      revealPath: {
        label: 'Révéler le long du trajet',
        desc: "Activée, chaque hexagone traversé par un jeton pendant qu'on le fait glisser (points de passage compris) est révélé, et pas seulement celui où il s'arrête.",
      },
      revealBy: {
        label: 'Jetons révélateurs',
        desc: 'Jetons du calque des jetons qui révèlent les hexagones : ceux contrôlés par un joueur, ceux qui représentent un personnage, ou tous les jetons.',
      },
      revealMode: {
        label: 'Mode de révélation',
        desc: 'Effacer supprime les hexagones à portée de vue. Aperçu les rend plutôt translucides ; ils sont supprimés quand un jeton y entre.',
      },
      announce: {
        label: 'Annoncer les découvertes',
        desc: "Qui voit le message dans le chat lorsqu'un lieu nommé est découvert.",
      },
      pingDiscoveries: {
        label: 'Pinger les découvertes',
        desc: "Activée, la vue des joueurs est amenée par un ping sur un lieu nommé lorsqu'il est découvert.",
      },
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque démarrage du bac à sable de l'API.",
      },
      hideCoveredTokens: {
        label: 'Masquer les jetons couverts',
        desc: 'Roll20 dessine les noms, barres et auras au-dessus des hexagones. Activée, les jetons sous un hexagone couvert ont leur nom visible par les joueurs, leurs barres et leurs auras désactivés, puis réactivés quand ils sont découverts.',
      },
    },
    status: {
      engine: 'Moteur de jeu',
      grid: 'Grille',
      layer: 'Calque des hexagones',
      hexes: 'Hexagones',
      named: 'Hexagones nommés',
      icons: 'Jetons de lieu',
      areas: 'Lieux étendus',
      places: 'Endroits cachés',
      foundPlaces: 'Endroits trouvés',
      explorers: 'Jetons explorateurs',
      glimpsed: 'Hexagones en aperçu',
      pending: "Lieux en attente d'un remplissage",
      calibrated: 'Calibré',
      overrides: 'Exceptions de page',
      undo: 'Annulation possible',
    },
    messages: {
      filled:
        'Remplissage terminé. Hexagones dessinés : {created}. Style mis à jour : {restyled}. Lieux cachés : {icons}.',
      revealed: 'Hexagones révélés : {count}.',
      revealedPage: 'Tous les hexagones de la page sont révélés ({count}).',
      confirmReset:
        'Supprimer tous les hexagones de « {page} » ({count}) ? Les lieux cachés retournent sur leur propre calque. Annuler le remplissage ne pourra pas revenir en arrière.',
      resetPage: 'Hexagones supprimés de la page : {count}.',
      undone:
        'Dernier remplissage annulé. Hexagones supprimés : {removed}. Hexagones remis à leur ancien style : {restored}.',
      named: 'Hexagones nommés « {name} » : {count}.',
      unnamed: 'Noms effacés : {count}.',
      marked:
        'Lieux cachés dans des hexagones existants : {attached}. En attente du prochain remplissage qui les couvrira : {pending}.',
      unmarked: 'Jetons qui ne sont plus des lieux : {count}.',
      placed:
        'Endroits cachés nommés « {name} » : {count}. Leurs réticules sont sur le calque du MJ.',
      placesRemoved: 'Endroits cachés supprimés : {count}.',
      explorersSet: 'Jetons explorateurs : {count}. Hexagones révélés : {revealed}.',
      explorersCleared: 'Jetons qui ne sont plus explorateurs : {count}.',
      settingChanged: '{setting} réglé sur {value}.',
      rescanned:
        'Réanalyse terminée. Conservés : {kept}. Adoptés : {adopted}. Reclassés : {moved}. Manquants et oubliés : {dropped}. Étiquettes reliées à nouveau : {labels}. Jetons de lieu reliés à nouveau : {icons}.',
      calibrated:
        'Grille calibrée (pas de colonne {colStep}px, pas de ligne {rowStep}px). Réanalyse : conservés {kept}, reclassés {moved}, adoptés {adopted}.',
      calibrationReset:
        'Calibrage supprimé. Réanalyse : conservés {kept}, reclassés {moved}, adoptés {adopted}.',
      journalRebuilt: 'Les documents « {help} » et « {deck} » ont été recréés.',
      migrated:
        "Vos cartes hexagonales d'Hexploration 1.x ont été mises à niveau. Si cette partie a été copiée depuis une partie Legacy, lancez Réanalyser sur chaque page de carte hexagonale.",
      pruned:
        "Hexagones enregistrés qui n'existent plus et ont été oubliés : {dropped}. Si cette partie ou cette page a été copiée, lancez Réanalyser sur la page pour retrouver ses hexagones.",
    },
    warnings: {
      foregroundUnavailable:
        'Cette partie ne permet pas de dessiner sur le calque de premier plan : les hexagones ont donc été dessinés sur le calque des jetons.',
      someFailed:
        "Hexagones qui n'ont pas pu être dessinés : {count}. Les détails sont dans la console de l'API.",
    },
    errors: {
      noPage: 'Impossible de trouver la page sur laquelle travailler.',
      notHex: "Cette page n'utilise pas de grille hexagonale.",
      noPolygons: 'Sélectionnez une ou plusieurs formes dessinées à remplir.',
      emptyArea: "La zone sélectionnée ne contient aucun centre d'hexagone.",
      tooMany: "Cela créerait trop d'hexagones d'un coup ({count}).",
      nothingToConceal: 'Sélectionnez des formes dessinées ou des jetons à cacher.',
      nothingToReveal: 'Sélectionnez des hexagones, des formes dessinées ou des jetons à révéler.',
      noTokens: "Sélectionnez d'abord un ou plusieurs jetons.",
      noLocations: "Sélectionnez d'abord un ou plusieurs jetons ou épingles de carte.",
      noHexes:
        "Sélectionnez d'abord un ou plusieurs hexagones (ou des jetons posés sur des hexagones).",
      nothingToUndo: "Il n'y a aucun remplissage à annuler.",
      unknownCommand: 'Commande inconnue : {command}',
      unknownSetting: 'Paramètre inconnu : {key}',
      unknownPageSetting: 'Paramètres réglables par page : {keys}',
      invalidValue: "« {value} » n'est pas une valeur valide pour {key}.",
      calibrateNeedsTokens: "Sélectionnez un ou deux jetons aimantés au centre d'hexagones.",
      calibrateFailed: 'Ces jetons ne permettent pas de calibrer.',
      unexpected: 'Un problème est survenu : {message}',
    },
    hints: {
      noPage:
        'Ouvrez la page sur laquelle vous voulez travailler, ou sélectionnez-y quelque chose.',
      notHex: 'Réglez la grille de la page sur Hex (V) ou Hex (H) dans les paramètres de la page.',
      noPolygons:
        'Dessinez un polygone, un rectangle, une ellipse ou une forme à main levée autour de la zone, sélectionnez-la, puis réessayez.',
      emptyArea:
        'Dessinez une forme plus grande, ou vérifiez les réglages de la grille de la page.',
      tooMany: 'Remplissez une zone plus petite, ou découpez la zone en plusieurs formes.',
      noHexes:
        'Les hexagones sont sur le calque de premier plan ou sur celui des jetons ; passez sur ce calque pour les sélectionner.',
      unknownCommand: 'Tapez !hexploration help pour afficher la liste des commandes.',
      unknownSetting: 'Tapez !hexploration set pour voir tous les paramètres.',
      calibrateNeedsTokens:
        "Aimantez un jeton au centre d'un hexagone et sélectionnez-le. Pour corriger aussi la taille des hexagones, sélectionnez un second jeton aimanté sur un hexagone voisin de la même ligne (Hex V) ou de la même colonne (Hex H).",
      calibrateFailed:
        "Les deux jetons doivent être sur la même ligne (Hex V) ou la même colonne (Hex H), à au moins un hexagone l'un de l'autre.",
      unexpected: "Les détails sont dans le journal de la console de l'API.",
    },
    help: {
      menu: 'Afficher le menu.',
      fill: "Recouvrir d'hexagones les formes dessinées sélectionnées.",
      fillInverse: "Recouvrir toute la page sauf l'intérieur des formes sélectionnées.",
      undo: 'Annuler le dernier remplissage, remplissage inverse ou masquage, et restaurer les formes utilisées.',
      reveal:
        'Révéler les hexagones sélectionnés, ainsi que les hexagones sous les formes et jetons sélectionnés.',
      revealPage: 'Révéler tous les hexagones de la page, sans annonce.',
      conceal: "Recouvrir à nouveau d'hexagones la zone sous les formes et jetons sélectionnés.",
      explore: "Révéler autour des jetons sélectionnés comme s'ils venaient d'y arriver.",
      resetPage: 'Supprimer tous les hexagones de la page (avec confirmation).',
      name: "Nommer les hexagones sélectionnés, ou ceux sous les jetons sélectionnés. Laissez le nom vide pour l'effacer.",
      mark: 'Transformer les jetons sélectionnés en lieux cachés.',
      unmark: 'Les jetons sélectionnés ne sont plus des lieux cachés.',
      place:
        'Faire des hexagones sélectionnés (ou de ceux sous les jetons ou épingles sélectionnés) des endroits cachés, signalés par un réticule sur le calque du MJ. Laissez le nom vide pour les supprimer.',
      explorer:
        "Permettre aux jetons sélectionnés de révéler des hexagones, quoi qu'ils représentent : maison, chariot, navire ou marqueur de groupe.",
      explorerOff: 'Les jetons sélectionnés ne sont plus explorateurs.',
      set: 'Modifier un paramètre, ou afficher tous les paramètres.',
      pageSet: 'Remplacer un paramètre de révélation sur la page actuelle uniquement.',
      pageClear: 'Supprimer les exceptions de la page actuelle.',
      rescan:
        'Reconstruire la liste des hexagones de la page, par exemple après avoir copié une page ou une partie.',
      calibrate:
        "Aligner la grille d'hexagones sur un ou deux jetons sélectionnés, aimantés au centre d'hexagones.",
      calibrateReset: 'Supprimer le calibrage de la page actuelle.',
      status: "Afficher ce qu'Hexploration sait de la page actuelle.",
      journal: 'Recréer les documents Aide et Tableau de commandes.',
      help: 'Afficher cette liste.',
      handout: 'Les instructions complètes sont dans le document « {name} ».',
    },
    deck: {
      drawDesc:
        "Dessinez des formes autour d'une zone, sélectionnez-les, puis remplissez. Annuler le remplissage défait le dernier remplissage.",
      revealDesc:
        "Sélectionnez des hexagones, des formes ou des jetons pour les révéler ou les recouvrir. Explorer révèle les alentours des jetons sélectionnés comme s'ils venaient de s'y déplacer.",
      placesDesc:
        'Sélectionnez des jetons ou des épingles pour les cacher comme lieux ; des hexagones pour un endroit caché avec un réticule du MJ ; un jeton de maison ou de navire pour en faire un explorateur.',
      toolsDesc:
        'Paramètres, exceptions de page, état, réanalyse des pages copiées et calibrage de la grille.',
      footer: 'Les instructions complètes sont dans le document « {help} ».',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Exploration hexagone par hexagone pour Roll20',
      footer: 'Le document « {deck} » offre toutes les commandes en un clic.',
      overview: {
        heading: "Vue d'ensemble",
        body: "Hexploration recouvre une carte hexagonale d'hexagones opaques. À mesure que le groupe avance, les hexagones qu'il traverse (et, si vous le voulez, ceux qui l'entourent) disparaissent : la carte se découvre ainsi hexagone par hexagone. Vous pouvez cacher des lieux sous les hexagones ; ils sont annoncés quand on les trouve. Hexploration fonctionne dans les parties Jumpgate comme Legacy, sur des grilles Hex (V) et Hex (H) de toutes tailles.",
        demo: 'Voir une courte démo (de la version 1)',
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Ouvrez une page dont la grille est réglée sur Hex (V) ou Hex (H).',
          'Dessinez une ou plusieurs formes (polygone, rectangle, ellipse ou main levée) autour de la zone à cacher.',
          'Sélectionnez les formes et cliquez sur Remplir dans le Tableau de commandes (ou tapez !hexploration fill). Les formes sont remplacées par des hexagones.',
          "Facultatif : avant de remplir, sélectionnez les jetons des lieux importants et cliquez sur Marquer un lieu. Ils sont cachés sous les hexagones et annoncés lorsqu'ils sont découverts.",
          "Déplacez un jeton de joueur. Chaque hexagone qu'il traverse, ainsi que les hexagones à sa Distance de vue, est révélé.",
        ],
      },
      commands: {
        heading: 'Commandes',
        intro:
          'Seuls les MJ peuvent utiliser ces commandes. La plupart agissent sur les objets sélectionnés ; les autres, sur la page que vous regardez.',
        mods: "D'autres mods, comme ScriptCards, peuvent aussi envoyer ces commandes. Leurs réponses sont chuchotées au MJ.",
        colCommand: 'Commande',
        colDesc: 'Effet',
      },
      revealing: {
        heading: 'Fonctionnement de la révélation',
        points: [
          'Seuls les jetons du calque des jetons révèlent des hexagones. Lesquels comptent dépend de Jetons révélateurs : par défaut les jetons de joueur, pour que le MJ puisse déplacer des monstres sans découvrir la carte.',
          "Un jeton révèle chaque hexagone qu'il couvre (les grands jetons en couvrent plusieurs) et, si Révéler le long du trajet est activé, chaque hexagone du trajet le long duquel on l'a fait glisser, points de passage compris.",
          "La Distance de vue révèle les hexagones autour de chacun de ces hexagones, les plus proches d'abord. Si Ligne de vue est activée, un hexagone n'est pas révélé tant qu'un hexagone couvert se trouve entre lui et le jeton. Comme les hexagones proches sont en général révélés en premier, Ligne de vue ne change rien en terrain dégagé : elle ne compte qu'avec une Distance de vue de 2 ou plus et des hexagones qui restent couverts, comme un relief rempli avec une Distance de révélation.",
          "La Distance de révélation est enregistrée dans chaque hexagone au moment du remplissage : réglez-la donc avant de remplir, car la modifier ensuite n'a aucun effet sur les hexagones déjà sur la carte. Un jeton doit se trouver à ce nombre d'hexagones au plus pour les révéler, quelle que soit sa portée de vue, et à 0 ils ne sont révélés que lorsqu'on y entre. Pour une chaîne de montagnes : réglez la Distance de révélation sur 0, remplissez les montagnes, remettez-la à vide, puis remplissez les terres au-delà. Avec une Distance de vue de 3 et Ligne de vue activée, le groupe voit le terrain dégagé autour de lui, mais ni les montagnes ni ce qui se trouve derrière. Chaque hexagone de montagne n'est révélé que lorsqu'un jeton y entre.",
          'En mode Aperçu, les hexagones à portée de vue deviennent translucides au lieu de disparaître, et sont supprimés quand un jeton y entre. Les hexagones en aperçu ne bloquent pas la Ligne de vue.',
          "Roll20 dessine les noms, barres et auras des jetons au-dessus des hexagones. Si Masquer les jetons couverts est activé, un jeton sous un hexagone couvert a son nom visible par les joueurs, ses barres et ses auras désactivés jusqu'à ce qu'il soit découvert, pour que les monstres cachés ne se trahissent pas. Si vous en réactivez un pendant que le jeton est couvert, il reste masqué et ne s'affichera qu'une fois le jeton découvert.",
          "L'API ne signale pas les déplacements faits par d'autres mods. Ceux de TokenMod sont pris en compte automatiquement ; pour les autres mods, sélectionnez les jetons et cliquez sur Explorer, ou appelez Hexploration.revealAround(token) depuis votre propre mod.",
        ],
      },
      locations: {
        heading: 'Hexagones nommés et lieux',
        points: [
          'Marquer un lieu transforme les jetons sélectionnés en lieux cachés. Un jeton déjà sous un hexagone est caché tout de suite ; sinon, il le sera par le prochain remplissage qui le recouvre.',
          "Les jetons portant le marqueur d'état tour blanche sont aussi traités comme des lieux lors du remplissage, comme dans la version 1.",
          'Les jetons de lieu cachés sont déplacés sur le calque du MJ. Quand leur hexagone est révélé, ils retournent sur leur propre calque (jetons ou carte) avec leur nom affiché, et leur découverte est annoncée.',
          "Nommer l'hexagone donne un nom à un hexagone sans passer par un jeton. Le MJ voit ce nom sous forme d'étiquette sur le calque du MJ, et il est annoncé quand l'hexagone est révélé. Jumpgate dessine le calque du MJ sous le calque de premier plan : dans Jumpgate, les étiquettes ne sont donc visibles que si Calque des hexagones est réglé sur le calque des jetons.",
          "Annoncer les découvertes détermine qui voit l'annonce : tout le monde, le MJ seul ou personne. Pinger les découvertes amène en plus la vue des joueurs sur le lieu.",
        ],
      },
      places: {
        heading: 'Épingles, lieux étendus, endroits cachés et explorateurs',
        points: [
          "Marquer un lieu fonctionne aussi avec les épingles de carte. Tant que son hexagone est couvert, l'épingle n'est visible que du MJ ; quand l'hexagone est révélé, l'épingle réapparaît et son titre est annoncé.",
          'Un jeton de lieu qui couvre plusieurs hexagones est un lieu étendu, comme un village ou une forêt. Il est caché sous tous ces hexagones, et en révéler un seul découvre toute la zone.',
          'Endroit caché nomme les hexagones sélectionnés et dessine un réticule rouge sur chacun, sur le calque du MJ, pour que vous voyiez où se trouvent les endroits cachés. Quand un endroit est trouvé, il est annoncé, et son réticule devient gris et reste visible pour le MJ. Endroit caché avec un nom vide supprime les endroits, trouvés ou non. Comme les étiquettes de nom, dans Jumpgate les réticules ne se voient au-dessus des hexagones couverts que si Calque des hexagones est réglé sur le calque des jetons.',
          "Explorateur permet aux jetons sélectionnés de révéler des hexagones, quoi qu'ils représentent et qui que soit leur contrôleur : une maison, un chariot, un navire ou un marqueur de groupe peut ainsi explorer à la place d'un jeton de personnage. Les explorateurs peuvent être sur le calque des jetons ou sur le calque de la carte.",
        ],
      },
      settings: {
        heading: 'Paramètres',
        intro:
          'Modifiez les paramètres avec !hexploration set (ou le bouton Paramètres). Calque des hexagones, Jetons révélateurs et Langue se règlent aussi sur la page des paramètres du mod.',
        colKey: 'Clé',
        colName: 'Paramètre',
        colDesc: 'Description',
        perPage: '(Réglable par page.)',
      },
      jumpgate: {
        heading: 'Jumpgate et Legacy',
        points: [
          "Hexploration détecte le moteur utilisé par la partie et dessine le type de forme correspondant. Les formes dessinées dans l'un ou l'autre éditeur peuvent être remplies.",
          "Avec Calque des hexagones réglé sur Auto, les hexagones sont dessinés sur le calque de premier plan, au-dessus des jetons, pour que les joueurs ne voient pas ce qu'il y a dessous. Si le calque de premier plan n'est pas disponible, c'est le calque des jetons qui est utilisé.",
          "Jumpgate dessine des hexagones mathématiquement réguliers, de forme légèrement différente de ceux de Legacy. Si les hexagones ne s'alignent pas sur la grille d'une page, aimantez un jeton au centre d'un hexagone, sélectionnez-le et cliquez sur Calibrer. Sélectionnez deux jetons dans des hexagones voisins d'une même ligne (Hex V) ou colonne (Hex H) pour corriger aussi la taille des hexagones.",
          'Quand une page ou une partie est copiée, ses hexagones reçoivent de nouveaux identifiants. Lancez Réanalyser sur la page pour les retrouver, avec leurs étiquettes de nom et leurs jetons de lieu.',
        ],
      },
      upgrading: {
        heading: 'Passer de la version 1',
        points: [
          "La version 2 n'a plus besoin de PathMath, MatrixMath, Vector Math ni HTML Builder. Vous pouvez les retirer, sauf si un autre mod les utilise.",
          'Les cartes hexagonales, noms, jetons de lieu et paramètres existants sont mis à niveau automatiquement au premier démarrage.',
          'Les commandes de la version 1, y compris la macro Hexploration_menu, fonctionnent toujours.',
          'En version 1, tout jeton représentant un personnage révélait des hexagones. Réglez Jetons révélateurs sur Jetons de personnage pour garder ce comportement.',
        ],
        colV1: 'Commande version 1',
        colV2: 'Commande version 2',
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          'Rien ne se passe quand un jeton se déplace : vérifiez que le jeton est sur le calque des jetons et correspond à Jetons révélateurs, et que la page contient des hexagones (!hexploration status).',
          'Les hexagones sont décalés par rapport à la grille : utilisez Calibrer, puis vérifiez avec un jeton sur quelques hexagones répartis sur la carte.',
          "Les hexagones ne se révèlent plus après la copie d'une page ou d'une partie : lancez Réanalyser sur la page.",
          "Remplir indique que la zone ne contient aucun centre d'hexagone : la forme doit contenir le centre d'au moins un hexagone.",
          "Pour tout le reste, consultez le journal de la console de l'API et joignez ses messages quand vous demandez de l'aide.",
        ],
      },
      languages: {
        heading: 'Langues',
        body: 'Choisissez une langue avec !hexploration set language. Langues disponibles :',
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colLanguage: 'Langue',
        colNative: "Nom d'origine",
        colCode: 'Code',
      },
      credits: {
        heading: 'Crédits',
        original: 'Mod original de',
        maintainer: 'Version 2 maintenue par',
        marketplace: "Les packs graphiques d'Ada sur le Marketplace Roll20",
        support:
          "Si vous trouvez un bug ou avez une idée, écrivez sur le forum des mods Roll20 ou ouvrez un ticket sur GitHub, en joignant les messages du journal de la console de l'API.",
      },
    },
  };

  const TRANSLATION$e = {
    welcome: {
      body: '**Hexploration {version}** ist bereit. Zeichne Formen über das Gebiet, das verdeckt werden soll, wähle sie aus und klicke auf Füllen. Das Handout „{deck}“ hat für jeden Befehl eine Schaltfläche.',
    },
    ready: {
      body: '**Hexploration {version}** ist bereit.',
      hint: 'Wenn du bei jedem Start der API-Sandbox eine kurze Bereit-Karte sehen willst, schalte „{setting}“ in den Einstellungen ein.',
    },
    titles: {
      ready: 'Hexploration ist bereit.',
      settings: 'Hexploration-Einstellungen',
      languages: 'Sprache wählen',
      pageSettings: 'Seitenoptionen: {page}',
      status: 'Hexploration-Status: {page}',
      help: 'Hexploration-Befehle',
      confirm: 'Bitte bestätigen',
    },
    discovery: {
      title: 'Ort entdeckt',
    },
    menu: {
      draw: 'Zeichnen',
      reveal: 'Aufdecken und Verdecken',
      locations: 'Orte',
      tools: 'Werkzeuge',
      layerInUse: 'Neue Hexfelder werden auf der {layer} gezeichnet.',
      pageSettingsHelp:
        'Diese Einstellungen gelten nur für diese Seite. Mit ★ markierte Einstellungen haben Vorrang vor den globalen Einstellungen.',
    },
    buttons: {
      fill: 'Füllen',
      fillInverse: 'Umgekehrt füllen',
      undo: 'Füllen rückgängig',
      reveal: 'Aufdecken',
      conceal: 'Verdecken',
      explore: 'Erkunden',
      revealPage: 'Seite aufdecken',
      resetPage: 'Seite zurücksetzen',
      mark: 'Ort markieren',
      unmark: 'Markierung aufheben',
      name: 'Hexfeld benennen',
      place: 'Verborgene Stelle',
      explorer: 'Erkunder',
      explorerOff: 'Kein Erkunder',
      settings: 'Einstellungen',
      pageSettings: 'Seitenoptionen',
      status: 'Status',
      rescan: 'Neu einlesen',
      calibrate: 'Kalibrieren',
      calibrateReset: 'Kalibrierung zurücksetzen',
      help: 'Hilfe',
      menu: 'Menü',
      clearOverrides: 'Abweichungen löschen',
      confirmReset: 'Ja, alle Hexfelder entfernen',
      hideReady: 'Beim Laden ausblenden',
      deck: 'Befehlsdeck',
    },
    prompts: {
      name: 'Name des Orts (leer lassen, um ihn zu löschen)',
      place: 'Name der Stelle (leer lassen, um die Stelle zu entfernen)',
    },
    values: {
      on: 'An',
      off: 'Aus',
      none: 'Keine',
      hexLayer: {
        auto: 'Auto (Vordergrund, falls verfügbar)',
        foreground: 'Vordergrundebene',
        objects: 'Token-Ebene',
      },
      revealBy: {
        players: 'Spieler-Token',
        characters: 'Charakter-Token',
        all: 'Alle Token',
      },
      revealMode: {
        clear: 'Entfernen',
        glimpse: 'Durchscheinen',
      },
      announce: {
        all: 'Alle',
        gm: 'Nur SL',
        off: 'Aus',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Füllen',
        fillInverse: 'Umgekehrt füllen',
        conceal: 'Verdecken',
      },
    },
    settings: {
      language: {
        label: 'Sprache',
        desc: 'Sprache für Menüs, Nachrichten und Handouts.',
      },
      hexLayer: {
        label: 'Hexfeld-Ebene',
        desc: 'Auf welcher Ebene neue Hexfelder gezeichnet werden. „Auto“ nimmt die Vordergrundebene (über den Token) und weicht auf die Token-Ebene aus, wenn das Spiel sie nicht unterstützt.',
      },
      fillColor: {
        label: 'Füllfarbe',
        desc: 'Farbe neuer Hexfelder. Für durchscheinende Hexfelder nimm rgba(), zum Beispiel rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Randfarbe',
        desc: 'Farbe des Umrisses neuer Hexfelder.',
      },
      labelColor: {
        label: 'Beschriftungsfarbe',
        desc: 'Farbe der Namensschilder auf benannten Hexfeldern, die nur die SL sieht.',
      },
      glimpseColor: {
        label: 'Durchscheinfarbe',
        desc: 'Farbe, die Hexfelder im Aufdeckmodus „Durchscheinen“ annehmen. Nimm eine durchscheinende rgba()-Farbe.',
      },
      strokeWidth: {
        label: 'Randbreite',
        desc: 'Breite des Umrisses neuer Hexfelder in Pixeln (0 bis 20).',
      },
      maxDistance: {
        label: 'Aufdeckreichweite',
        desc: 'Wird beim Füllen in den Hexfeldern gespeichert, also vor dem Füllen einstellen: Spätere Änderungen wirken sich nicht auf Hexfelder aus, die schon auf der Karte liegen. Ein Token muss höchstens so viele Hexfelder entfernt sein, um sie aufzudecken, egal wie weit er sieht; bei 0 werden sie nur aufgedeckt, wenn man sie betritt. Gedacht für Gebirge oder Wälder. Leer lassen für keine Begrenzung.',
      },
      revealDistance: {
        label: 'Sichtweite',
        desc: 'Wie viele Hexfelder rund um einen bewegten Token aufgedeckt werden (0 bis 20). Bei 0 werden nur die Hexfelder aufgedeckt, die der Token durchquert.',
      },
      lineOfSight: {
        label: 'Sichtlinie',
        desc: 'Wenn an, verdecken Hexfelder, die zugedeckt bleiben (etwa Berge, die mit einer Aufdeckreichweite gefüllt wurden), die Hexfelder dahinter. Das wirkt sich erst ab einer Sichtweite von 2 aus.',
      },
      revealPath: {
        label: 'Entlang des Wegs aufdecken',
        desc: 'Wenn an, wird jedes Hexfeld aufgedeckt, das ein Token beim Ziehen durchquert (auch über Wegpunkte), nicht nur das, auf dem er stehen bleibt.',
      },
      revealBy: {
        label: 'Aufdeckende Token',
        desc: 'Welche Token auf der Token-Ebene Hexfelder aufdecken: Token, die ein Spieler steuert, Token, die irgendeinen Charakter darstellen, oder alle Token.',
      },
      revealMode: {
        label: 'Aufdeckmodus',
        desc: '„Entfernen“ entfernt Hexfelder in Sichtweite. „Durchscheinen“ macht sie stattdessen durchscheinend; entfernt werden sie erst, wenn ein Token sie betritt.',
      },
      announce: {
        label: 'Entdeckungen ankündigen',
        desc: 'Wer die Chat-Nachricht sieht, wenn ein benannter Ort entdeckt wird.',
      },
      pingDiscoveries: {
        label: 'Entdeckungen anpingen',
        desc: 'Wenn an, wird die Ansicht der Spieler per Ping zu einem benannten Ort geholt, sobald er entdeckt wird.',
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      },
      hideCoveredTokens: {
        label: 'Verdeckte Token ausblenden',
        desc: 'Roll20 zeichnet Namen, Leisten und Auren über die Hexfelder. Wenn an, werden bei Token unter einem verdeckten Hexfeld der für Spieler sichtbare Name, die Leisten und die Auren ausgeschaltet und wieder eingeschaltet, sobald sie aufgedeckt werden.',
      },
    },
    status: {
      engine: 'Spiel-Engine',
      grid: 'Raster',
      layer: 'Hexfeld-Ebene',
      hexes: 'Hexfelder',
      named: 'Benannte Hexfelder',
      icons: 'Orts-Token',
      areas: 'Gebietsorte',
      places: 'Verborgene Stellen',
      foundPlaces: 'Gefundene Stellen',
      explorers: 'Erkunder-Token',
      glimpsed: 'Durchscheinende Hexfelder',
      pending: 'Orte, die auf eine Füllung warten',
      calibrated: 'Kalibriert',
      overrides: 'Seitenabweichungen',
      undo: 'Rückgängig möglich',
    },
    messages: {
      filled:
        'Füllen abgeschlossen. Gezeichnete Hexfelder: {created}. Neu gestaltet: {restyled}. Versteckte Orte: {icons}.',
      revealed: 'Aufgedeckte Hexfelder: {count}.',
      revealedPage: 'Alle Hexfelder der Seite aufgedeckt ({count}).',
      confirmReset:
        'Alle Hexfelder von „{page}“ entfernen ({count})? Versteckte Orte kehren auf ihre eigene Ebene zurück. „Füllen rückgängig“ kann das nicht ungeschehen machen.',
      resetPage: 'Von der Seite entfernte Hexfelder: {count}.',
      undone:
        'Letzte Füllung rückgängig gemacht. Entfernte Hexfelder: {removed}. Wiederhergestellte Hexfelder: {restored}.',
      named: 'Hexfelder mit dem Namen „{name}“: {count}.',
      unnamed: 'Gelöschte Namen: {count}.',
      marked:
        'In vorhandenen Hexfeldern versteckte Orte: {attached}. Warten auf die nächste Füllung, die sie abdeckt: {pending}.',
      unmarked: 'Token, die keine Orte mehr sind: {count}.',
      placed:
        'Verborgene Stellen mit dem Namen „{name}“: {count}. Ihre Fadenkreuze liegen auf der SL-Ebene.',
      placesRemoved: 'Entfernte verborgene Stellen: {count}.',
      explorersSet: 'Erkunder-Token: {count}. Aufgedeckte Hexfelder: {revealed}.',
      explorersCleared: 'Token, die keine Erkunder mehr sind: {count}.',
      settingChanged: '{setting} ist jetzt {value}.',
      rescanned:
        'Neu einlesen abgeschlossen. Behalten: {kept}. Übernommen: {adopted}. Neu zugeordnet: {moved}. Fehlend und vergessen: {dropped}. Neu verknüpfte Beschriftungen: {labels}. Neu verknüpfte Orts-Token: {icons}.',
      calibrated:
        'Raster kalibriert (Spaltenschritt {colStep}px, Zeilenschritt {rowStep}px). Neu einlesen: behalten {kept}, neu zugeordnet {moved}, übernommen {adopted}.',
      calibrationReset:
        'Kalibrierung entfernt. Neu einlesen: behalten {kept}, neu zugeordnet {moved}, übernommen {adopted}.',
      journalRebuilt: 'Die Handouts „{help}“ und „{deck}“ wurden neu erstellt.',
      migrated:
        'Deine Hexkarten aus Hexploration 1.x wurden aktualisiert. Wenn dieses Spiel aus einem Legacy-Spiel kopiert wurde, führe auf jeder Hexkarten-Seite „Neu einlesen“ aus.',
      pruned:
        'Gespeicherte Hexfelder, die es nicht mehr gibt und die vergessen wurden: {dropped}. Wenn dieses Spiel oder diese Seite kopiert wurde, führe auf der Seite „Neu einlesen“ aus, damit ihre Hexfelder wieder erfasst werden.',
    },
    warnings: {
      foregroundUnavailable:
        'Dieses Spiel unterstützt das Zeichnen auf der Vordergrundebene nicht, deshalb wurden die Hexfelder auf der Token-Ebene gezeichnet.',
      someFailed:
        'Hexfelder, die nicht gezeichnet werden konnten: {count}. Einzelheiten stehen in der API-Konsole.',
    },
    errors: {
      noPage: 'Die Seite, auf der gearbeitet werden soll, wurde nicht gefunden.',
      notHex: 'Diese Seite verwendet kein Hex-Raster.',
      noPolygons: 'Wähle eine oder mehrere gezeichnete Formen zum Füllen aus.',
      emptyArea: 'Der ausgewählte Bereich enthält keine Hexfeld-Mittelpunkte.',
      tooMany: 'Das wären zu viele Hexfelder auf einmal ({count}).',
      nothingToConceal: 'Wähle gezeichnete Formen oder Token zum Verdecken aus.',
      nothingToReveal: 'Wähle Hexfelder, gezeichnete Formen oder Token zum Aufdecken aus.',
      noTokens: 'Wähle zuerst einen oder mehrere Token aus.',
      noLocations: 'Wähle zuerst einen oder mehrere Token oder Kartenpins aus.',
      noHexes:
        'Wähle zuerst ein oder mehrere Hexfelder aus (oder Token, die auf Hexfeldern stehen).',
      nothingToUndo: 'Es gibt keine Füllung, die rückgängig gemacht werden kann.',
      unknownCommand: 'Unbekannter Befehl: {command}',
      unknownSetting: 'Unbekannte Einstellung: {key}',
      unknownPageSetting: 'Einstellungen, die pro Seite festgelegt werden können: {keys}',
      invalidValue: '„{value}“ ist kein gültiger Wert für {key}.',
      calibrateNeedsTokens:
        'Wähle einen oder zwei Token aus, die in Hexfeld-Mittelpunkten eingerastet sind.',
      calibrateFailed: 'Mit diesen Token lässt sich nicht kalibrieren.',
      unexpected: 'Etwas ist schiefgegangen: {message}',
    },
    hints: {
      noPage: 'Öffne die Seite, auf der du arbeiten willst, oder wähle dort etwas aus.',
      notHex: 'Stelle das Raster der Seite in den Seiteneinstellungen auf Hex (V) oder Hex (H).',
      noPolygons:
        'Zeichne ein Polygon, ein Rechteck, eine Ellipse oder eine Freihandform um den Bereich, wähle sie aus und versuche es noch einmal.',
      emptyArea: 'Zeichne eine größere Form oder prüfe die Rastereinstellungen der Seite.',
      tooMany: 'Fülle einen kleineren Bereich oder teile den Bereich auf mehrere Formen auf.',
      noHexes:
        'Hexfelder liegen auf der Vordergrund- oder der Token-Ebene; wechsle auf diese Ebene, um sie auszuwählen.',
      unknownCommand: 'Gib !hexploration help ein, um die Befehle aufzulisten.',
      unknownSetting: 'Gib !hexploration set ein, um alle Einstellungen zu sehen.',
      calibrateNeedsTokens:
        'Lass einen Token in der Mitte eines Hexfelds einrasten und wähle ihn aus. Wähle zusätzlich einen zweiten Token, der in einem benachbarten Hexfeld derselben Zeile (Hex V) oder Spalte (Hex H) eingerastet ist, um auch die Hexfeldgröße zu korrigieren.',
      calibrateFailed:
        'Die beiden Token müssen in derselben Zeile (Hex V) oder derselben Spalte (Hex H) liegen und mindestens ein Hexfeld auseinander sein.',
      unexpected: 'Einzelheiten stehen im Protokoll der API-Konsole.',
    },
    help: {
      menu: 'Menü anzeigen.',
      fill: 'Die ausgewählten gezeichneten Formen mit Hexfeldern bedecken.',
      fillInverse: 'Die ganze Seite bedecken, außer innerhalb der ausgewählten Formen.',
      undo: 'Das letzte Füllen, umgekehrte Füllen oder Verdecken rückgängig machen und die dabei verwendeten Formen wiederherstellen.',
      reveal:
        'Die ausgewählten Hexfelder aufdecken, dazu die Hexfelder unter den ausgewählten Formen und Token.',
      revealPage: 'Alle Hexfelder der Seite ohne Ankündigungen aufdecken.',
      conceal:
        'Den Bereich unter den ausgewählten Formen und Token wieder mit Hexfeldern bedecken.',
      explore:
        'Rund um die ausgewählten Token aufdecken, als hätten sie sich gerade dorthin bewegt.',
      resetPage: 'Alle Hexfelder der Seite entfernen (mit Rückfrage).',
      name: 'Die ausgewählten Hexfelder oder die Hexfelder unter den ausgewählten Token benennen. Lass den Namen leer, um ihn zu löschen.',
      mark: 'Die ausgewählten Token zu versteckten Orten machen.',
      unmark: 'Die ausgewählten Token sind keine versteckten Orte mehr.',
      place:
        'Die ausgewählten Hexfelder (oder die Hexfelder unter den ausgewählten Token oder Pins) zu verborgenen Stellen machen, markiert durch ein Fadenkreuz auf der SL-Ebene. Lass den Namen leer, um sie zu entfernen.',
      explorer:
        'Die ausgewählten Token decken Hexfelder auf, egal was sie darstellen – für ein Haus, einen Wagen, ein Schiff oder einen Gruppenmarker.',
      explorerOff: 'Die ausgewählten Token sind keine Erkunder mehr.',
      set: 'Eine Einstellung ändern oder alle Einstellungen anzeigen.',
      pageSet: 'Eine Aufdeck-Einstellung nur für die aktuelle Seite abweichend festlegen.',
      pageClear: 'Die Abweichungen der aktuellen Seite entfernen.',
      rescan:
        'Die Hexfeldliste der Seite neu aufbauen, zum Beispiel nach dem Kopieren einer Seite oder eines Spiels.',
      calibrate:
        'Das Hexfeldraster an einem oder zwei ausgewählten Token ausrichten, die in Hexfeld-Mittelpunkten eingerastet sind.',
      calibrateReset: 'Die Kalibrierung der aktuellen Seite entfernen.',
      status: 'Zeigen, was Hexploration über die aktuelle Seite weiß.',
      journal: 'Die Handouts „Hilfe“ und „Befehlsdeck“ neu erstellen.',
      help: 'Diese Liste anzeigen.',
      handout: 'Die vollständige Anleitung steht im Handout „{name}“.',
    },
    deck: {
      drawDesc:
        'Zeichne Formen um ein Gebiet, wähle sie aus und fülle sie. „Füllen rückgängig“ nimmt die letzte Füllung zurück.',
      revealDesc:
        'Wähle Hexfelder, Formen oder Token aus, um sie aufzudecken oder wieder zu verdecken. „Erkunden“ deckt rund um die ausgewählten Token auf, als hätten sie sich bewegt.',
      placesDesc:
        'Wähle Token oder Pins aus, um sie als Orte zu verstecken; wähle Hexfelder für eine verborgene Stelle mit SL-Fadenkreuz; wähle einen Haus- oder Schiffs-Token, um ihn zum Erkunder zu machen.',
      toolsDesc:
        'Einstellungen, Seitenabweichungen, Status, Neu einlesen kopierter Seiten und Kalibrieren des Rasters.',
      footer: 'Die vollständige Anleitung steht im Handout „{help}“.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hexfeld für Hexfeld erkunden in Roll20',
      footer: 'Im Handout „{deck}“ findest du alles mit einem Klick.',
      overview: {
        heading: 'Überblick',
        body: 'Hexploration deckt eine Hexkarte mit undurchsichtigen Hexfeldern ab. Während die Gruppe reist, verschwinden die Hexfelder, die sie durchquert (und auf Wunsch auch die Hexfelder rundherum), sodass die Karte Hexfeld für Hexfeld zum Vorschein kommt. Unter den Hexfeldern lassen sich versteckte Orte platzieren, die angekündigt werden, sobald man sie findet. Das Ganze funktioniert in Jumpgate- und Legacy-Spielen, auf Hex-(V)- und Hex-(H)-Rastern jeder Größe.',
        demo: 'Kurze Demo ansehen (aus Version 1)',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Öffne eine Seite, deren Raster auf Hex (V) oder Hex (H) steht.',
          'Zeichne eine oder mehrere Formen (Polygon, Rechteck, Ellipse oder Freihand) um das Gebiet, das verdeckt werden soll.',
          'Wähle die Formen aus und klicke im Befehlsdeck auf Füllen (oder gib !hexploration fill ein). Die Formen werden durch Hexfelder ersetzt.',
          'Optional: Wähle vor dem Füllen Token für wichtige Orte aus und klicke auf „Ort markieren“. Sie werden unter den Hexfeldern versteckt und bei ihrer Entdeckung angekündigt.',
          'Bewege einen Spieler-Token. Jedes Hexfeld, das er durchquert, und die Hexfelder innerhalb seiner Sichtweite werden aufgedeckt.',
        ],
      },
      commands: {
        heading: 'Befehle',
        intro:
          'Nur die SL kann diese Befehle verwenden. Die meisten wirken auf die ausgewählten Objekte, die übrigen auf die Seite, die du gerade ansiehst.',
        mods: 'Auch andere Mods wie ScriptCards können diese Befehle senden. Die Antworten werden der SL zugeflüstert.',
        colCommand: 'Befehl',
        colDesc: 'Wirkung',
      },
      revealing: {
        heading: 'So funktioniert das Aufdecken',
        points: [
          'Nur Token auf der Token-Ebene decken Hexfelder auf. Welche Token zählen, legt „Aufdeckende Token“ fest: standardmäßig Spieler-Token, damit die SL Monster bewegen kann, ohne die Karte aufzudecken.',
          'Ein Token deckt jedes Hexfeld auf, das er bedeckt (große Token bedecken mehrere), und bei eingeschaltetem „Entlang des Wegs aufdecken“ auch jedes Hexfeld auf dem Weg, über den er gezogen wurde, samt Wegpunkten.',
          '„Sichtweite“ deckt die Hexfelder rund um jedes dieser Hexfelder auf, die nächsten zuerst. Ist „Sichtlinie“ an, bleibt ein Hexfeld verdeckt, solange zwischen ihm und dem Token ein verdecktes Hexfeld liegt. Da nähere Hexfelder meist zuerst aufgedeckt werden, ändert „Sichtlinie“ in offenem Gelände nichts: Sie zählt erst ab einer Sichtweite von 2 und nur bei Hexfeldern, die verdeckt bleiben, etwa Gelände, das mit einer „Aufdeckreichweite“ gefüllt wurde.',
          'Die „Aufdeckreichweite“ wird beim Füllen in jedem Hexfeld gespeichert; stell sie also vor dem Füllen ein, denn spätere Änderungen wirken sich nicht auf Hexfelder aus, die schon auf der Karte liegen. Ein Token muss höchstens so viele Hexfelder entfernt sein, um sie aufzudecken, egal wie weit er sieht; bei 0 werden sie nur aufgedeckt, wenn man sie betritt. Für ein Gebirge: Stell die „Aufdeckreichweite“ auf 0, fülle die Berge, setz sie wieder auf „keine“ und fülle dann das Land dahinter. Mit Sichtweite 3 und eingeschalteter „Sichtlinie“ sieht die Gruppe das offene Gelände um sich, aber weder die Berge noch das, was dahinter liegt. Jedes Berg-Hexfeld wird erst aufgedeckt, wenn ein Token es betritt.',
          'Im Modus „Durchscheinen“ werden Hexfelder in Sichtweite durchscheinend, statt zu verschwinden, und erst entfernt, wenn ein Token sie betritt. Durchscheinende Hexfelder blockieren die „Sichtlinie“ nicht.',
          'Roll20 zeichnet Namen, Leisten und Auren von Token über die Hexfelder. Ist „Verdeckte Token ausblenden“ an, werden bei einem Token unter einem verdeckten Hexfeld der für Spieler sichtbare Name, die Leisten und die Auren ausgeschaltet, bis er aufgedeckt wird, damit sich versteckte Monster nicht verraten. Schaltest du eines davon ein, während der Token verdeckt ist, bleibt es verborgen und wird eingeschaltet, sobald der Token aufgedeckt wird.',
          'Die API meldet keine Bewegungen, die andere Mods ausführen. Bewegungen durch TokenMod werden automatisch erkannt; bei anderen Mods wähle die Token aus und klicke auf „Erkunden“ oder rufe Hexploration.revealAround(token) aus deinem eigenen Mod auf.',
        ],
      },
      locations: {
        heading: 'Benannte Hexfelder und Orte',
        points: [
          '„Ort markieren“ macht die ausgewählten Token zu versteckten Orten. Ein Token, der schon unter einem Hexfeld liegt, wird sofort versteckt; sonst versteckt ihn die nächste Füllung, die ihn bedeckt.',
          'Token mit dem Statusmarker „weißer Turm“ werden beim Füllen ebenfalls als Orte behandelt, wie in Version 1.',
          'Versteckte Orts-Token werden auf die SL-Ebene verschoben. Wird ihr Hexfeld aufgedeckt, kehren sie mit sichtbarem Namen auf ihre eigene Ebene (Token- oder Kartenebene) zurück, und ihre Entdeckung wird angekündigt.',
          '„Hexfeld benennen“ gibt einem Hexfeld einen Namen, ganz ohne Token. Die SL sieht den Namen als Beschriftung auf der SL-Ebene, und er wird angekündigt, wenn das Hexfeld aufgedeckt wird. Jumpgate zeichnet die SL-Ebene unter der Vordergrundebene, daher sind die Beschriftungen in Jumpgate nur sichtbar, wenn „Hexfeld-Ebene“ auf die Token-Ebene gestellt ist.',
          '„Entdeckungen ankündigen“ legt fest, ob alle, nur die SL oder niemand die Ankündigung sieht. „Entdeckungen anpingen“ holt außerdem die Ansicht der Spieler zum Ort.',
        ],
      },
      places: {
        heading: 'Pins, Gebiete, verborgene Stellen und Erkunder',
        points: [
          '„Ort markieren“ funktioniert auch mit Kartenpins. Solange das Hexfeld verdeckt ist, sieht nur die SL den Pin; wird das Hexfeld aufgedeckt, wird der Pin wieder gezeigt und sein Titel angekündigt.',
          'Ein Orts-Token, der mehrere Hexfelder bedeckt, ist ein Gebietsort, etwa ein Dorf oder ein Wald. Er wird unter all diesen Hexfeldern versteckt, und sobald eines davon aufgedeckt wird, kommt das ganze Gebiet zum Vorschein.',
          '„Verborgene Stelle“ benennt die ausgewählten Hexfelder und zeichnet auf der SL-Ebene ein rotes Fadenkreuz über jedes davon, damit du siehst, wo verborgene Stellen liegen. Wird eine Stelle gefunden, wird sie angekündigt; ihr Fadenkreuz wird grau und bleibt für die SL sichtbar. „Verborgene Stelle“ mit leerem Namen entfernt die Stellen, ob gefunden oder nicht. Wie Namensschilder sind die Fadenkreuze in Jumpgate über verdeckten Hexfeldern nur zu sehen, wenn „Hexfeld-Ebene“ auf die Token-Ebene gestellt ist.',
          '„Erkunder“ lässt die ausgewählten Token Hexfelder aufdecken, egal was sie darstellen und wer sie steuert. So kann ein Haus, ein Wagen, ein Schiff oder ein Gruppenmarker statt eines Charakter-Tokens erkunden. Erkunder dürfen auf der Token-Ebene oder der Kartenebene liegen.',
        ],
      },
      settings: {
        heading: 'Einstellungen',
        intro:
          'Ändere Einstellungen mit !hexploration set (oder über die Schaltfläche „Einstellungen“). „Hexfeld-Ebene“, „Aufdeckende Token“ und „Sprache“ lassen sich auch auf der Einstellungsseite des Mods festlegen.',
        colKey: 'Schlüssel',
        colName: 'Einstellung',
        colDesc: 'Beschreibung',
        perPage: '(Pro Seite einstellbar.)',
      },
      jumpgate: {
        heading: 'Jumpgate und Legacy',
        points: [
          'Hexploration erkennt, welche Engine das Spiel verwendet, und zeichnet die passende Art von Form. Formen aus beiden Editoren lassen sich füllen.',
          'Steht „Hexfeld-Ebene“ auf „Auto“, werden Hexfelder auf der Vordergrundebene über den Token gezeichnet, sodass die Spieler nicht sehen, was darunter liegt. Ist die Vordergrundebene nicht verfügbar, wird stattdessen die Token-Ebene verwendet.',
          'Jumpgate zeichnet mathematisch regelmäßige Hexfelder, deren Form leicht von Legacy-Hexfeldern abweicht. Passen die Hexfelder nicht zum Raster einer Seite, lass einen Token in der Mitte eines Hexfelds einrasten, wähle ihn aus und klicke auf „Kalibrieren“. Wähle zwei Token in benachbarten Hexfeldern derselben Zeile (Hex V) oder Spalte (Hex H) aus, um auch die Hexfeldgröße zu korrigieren.',
          'Wird eine Seite oder ein Spiel kopiert, bekommen die Hexfelder neue IDs. Führe auf der Seite „Neu einlesen“ aus, damit sie samt ihren Namensschildern und Orts-Token wieder erfasst werden.',
        ],
      },
      upgrading: {
        heading: 'Umstieg von Version 1',
        points: [
          'Version 2 braucht PathMath, MatrixMath, Vector Math und HTML Builder nicht mehr. Du kannst sie entfernen, sofern kein anderer Mod sie verwendet.',
          'Vorhandene Hexkarten, Namen, Orts-Token und Einstellungen werden beim ersten Start automatisch übernommen.',
          'Die Befehle aus Version 1, auch das Makro Hexploration_menu, funktionieren weiterhin.',
          'In Version 1 konnte jeder Token, der einen Charakter darstellt, Hexfelder aufdecken. Stell „Aufdeckende Token“ auf „Charakter-Token“, um dieses Verhalten beizubehalten.',
        ],
        colV1: 'Befehl in Version 1',
        colV2: 'Befehl in Version 2',
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'Nichts passiert, wenn sich ein Token bewegt: Prüfe, ob der Token auf der Token-Ebene liegt und zu „Aufdeckende Token“ passt und ob die Seite überhaupt Hexfelder hat (!hexploration status).',
          'Die Hexfelder sind gegenüber dem Raster verschoben: Nutze „Kalibrieren“ und prüfe danach mit einem Token einige Hexfelder quer über die Karte.',
          'Nach dem Kopieren einer Seite oder eines Spiels werden keine Hexfelder mehr aufgedeckt: Führe auf der Seite „Neu einlesen“ aus.',
          '„Füllen“ meldet, dass der Bereich keine Hexfeld-Mittelpunkte enthält: Die Form muss den Mittelpunkt von mindestens einem Hexfeld enthalten.',
          'In allen anderen Fällen sieh im Protokoll der API-Konsole nach und gib dessen Meldungen an, wenn du um Hilfe bittest.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Wähle eine Sprache mit !hexploration set language. Verfügbare Sprachen:',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
        colLanguage: 'Sprache',
        colNative: 'Eigenname',
        colCode: 'Code',
      },
      credits: {
        heading: 'Mitwirkende',
        original: 'Ursprünglicher Mod von',
        maintainer: 'Version 2 gepflegt von',
        marketplace: 'Adas Grafikpakete im Roll20-Marketplace',
        support:
          'Wenn du einen Fehler findest oder eine Idee hast, schreib im Roll20-Mod-Forum oder eröffne ein Issue auf GitHub und füge alle Meldungen aus dem Protokoll der API-Konsole bei.',
      },
    },
  };

  const TRANSLATION$d = {
    welcome: {
      body: 'Το **Hexploration {version}** είναι έτοιμο. Σχεδιάστε σχήματα πάνω από την περιοχή που θέλετε να κρύψετε, επιλέξτε τα και κάντε κλικ στο «Γέμισμα». Το φυλλάδιο «{deck}» έχει ένα κουμπί για κάθε εντολή.',
    },
    ready: {
      body: 'Το **Hexploration {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις ρυθμίσεις.',
    },
    titles: {
      ready: 'Το Hexploration είναι έτοιμο.',
      settings: 'Ρυθμίσεις Hexploration',
      languages: 'Επιλέξτε γλώσσα',
      pageSettings: 'Ρυθμίσεις σελίδας: {page}',
      status: 'Κατάσταση Hexploration: {page}',
      help: 'Εντολές Hexploration',
      confirm: 'Επιβεβαίωση',
    },
    discovery: {
      title: 'Ανακαλύφθηκε τοποθεσία',
    },
    menu: {
      draw: 'Σχεδίαση',
      reveal: 'Αποκάλυψη και απόκρυψη',
      locations: 'Τοποθεσίες',
      tools: 'Εργαλεία',
      layerInUse: 'Τα νέα εξάγωνα σχεδιάζονται στο εξής επίπεδο: {layer}.',
      pageSettingsHelp:
        'Αυτές οι ρυθμίσεις ισχύουν μόνο για αυτήν τη σελίδα. Οι ρυθμίσεις με ★ παρακάμπτουν τις γενικές ρυθμίσεις.',
    },
    buttons: {
      fill: 'Γέμισμα',
      fillInverse: 'Αντίστροφο γέμισμα',
      undo: 'Αναίρεση γεμίσματος',
      reveal: 'Αποκάλυψη',
      conceal: 'Απόκρυψη',
      explore: 'Εξερεύνηση',
      revealPage: 'Αποκάλυψη σελίδας',
      resetPage: 'Καθαρισμός σελίδας',
      mark: 'Επισήμανση τοποθεσίας',
      unmark: 'Αφαίρεση επισήμανσης',
      name: 'Ονομασία εξαγώνου',
      place: 'Κρυφό μέρος',
      explorer: 'Εξερευνητής',
      explorerOff: 'Όχι εξερευνητής',
      settings: 'Ρυθμίσεις',
      pageSettings: 'Ρυθμίσεις σελίδας',
      status: 'Κατάσταση',
      rescan: 'Επανασάρωση',
      calibrate: 'Βαθμονόμηση',
      calibrateReset: 'Επαναφορά βαθμονόμησης',
      help: 'Βοήθεια',
      menu: 'Μενού',
      clearOverrides: 'Αφαίρεση παρακάμψεων',
      confirmReset: 'Ναι, αφαίρεση όλων των εξαγώνων',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      deck: 'Πίνακας εντολών',
    },
    prompts: {
      name: 'Όνομα τοποθεσίας (αφήστε το κενό για να διαγραφεί το όνομα)',
      place: 'Όνομα μέρους (αφήστε το κενό για να αφαιρεθεί το μέρος)',
    },
    values: {
      on: 'Ενεργό',
      off: 'Ανενεργό',
      none: 'Κανένα',
      hexLayer: {
        auto: 'Αυτόματο (πρώτο πλάνο, αν είναι διαθέσιμο)',
        foreground: 'επίπεδο πρώτου πλάνου',
        objects: 'επίπεδο διακριτικών',
      },
      revealBy: {
        players: 'Διακριτικά παικτών',
        characters: 'Διακριτικά χαρακτήρων',
        all: 'Όλα τα διακριτικά',
      },
      revealMode: {
        clear: 'Καθαρισμός',
        glimpse: 'Ματιά',
      },
      announce: {
        all: 'Όλοι',
        gm: 'Μόνο ο GM',
        off: 'Ανενεργό',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Γέμισμα',
        fillInverse: 'Αντίστροφο γέμισμα',
        conceal: 'Απόκρυψη',
      },
    },
    settings: {
      language: {
        label: 'Γλώσσα',
        desc: 'Η γλώσσα των μενού, των μηνυμάτων και των φυλλαδίων.',
      },
      hexLayer: {
        label: 'Επίπεδο εξαγώνων',
        desc: 'Το επίπεδο όπου σχεδιάζονται τα νέα εξάγωνα. Το «Αυτόματο» δοκιμάζει το επίπεδο πρώτου πλάνου (πάνω από τα διακριτικά) και, αν το παιχνίδι δεν το υποστηρίζει, χρησιμοποιεί το επίπεδο διακριτικών.',
      },
      fillColor: {
        label: 'Χρώμα γεμίσματος',
        desc: 'Το χρώμα των νέων εξαγώνων. Για ημιδιαφανή εξάγωνα χρησιμοποιήστε rgba(), για παράδειγμα rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Χρώμα περιγράμματος',
        desc: 'Το χρώμα του περιγράμματος των νέων εξαγώνων.',
      },
      labelColor: {
        label: 'Χρώμα ετικετών',
        desc: 'Το χρώμα των ετικετών με τα ονόματα στα ονομασμένα εξάγωνα, που τις βλέπει μόνο ο GM.',
      },
      glimpseColor: {
        label: 'Χρώμα ματιάς',
        desc: 'Το χρώμα που παίρνουν τα εξάγωνα στη λειτουργία αποκάλυψης «Ματιά». Χρησιμοποιήστε ένα ημιδιαφανές χρώμα rgba().',
      },
      strokeWidth: {
        label: 'Πάχος περιγράμματος',
        desc: 'Το πάχος του περιγράμματος των νέων εξαγώνων, σε pixel (0 έως 20).',
      },
      maxDistance: {
        label: 'Απόσταση αποκάλυψης εξαγώνων',
        desc: 'Αποθηκεύεται στα εξάγωνα τη στιγμή του γεμίσματος, οπότε ορίστε την πριν γεμίσετε: αν την αλλάξετε αργότερα, τα εξάγωνα που υπάρχουν ήδη στον χάρτη δεν επηρεάζονται. Για να τα αποκαλύψει, ένα διακριτικό πρέπει να απέχει το πολύ τόσα εξάγωνα, όσο μακριά κι αν βλέπει· με 0 αποκαλύπτονται μόνο όταν ένα διακριτικό μπει μέσα τους. Χρήσιμη για βουνά ή δάση. Αφήστε την κενή για να μην υπάρχει όριο.',
      },
      revealDistance: {
        label: 'Απόσταση όρασης',
        desc: 'Πόσα εξάγωνα γύρω από ένα κινούμενο διακριτικό αποκαλύπτονται (0 έως 20). Με 0 αποκαλύπτονται μόνο τα εξάγωνα από τα οποία περνά το διακριτικό.',
      },
      lineOfSight: {
        label: 'Γραμμή όρασης',
        desc: 'Όταν είναι ενεργή, τα εξάγωνα που μένουν καλυμμένα (όπως βουνά που γεμίστηκαν με «Απόσταση αποκάλυψης εξαγώνων») κρύβουν τα εξάγωνα πίσω τους. Κάνει διαφορά μόνο με «Απόσταση όρασης» 2 ή μεγαλύτερη.',
      },
      revealPath: {
        label: 'Αποκάλυψη στη διαδρομή',
        desc: 'Όταν είναι ενεργή, αποκαλύπτεται κάθε εξάγωνο από το οποίο περνά ένα διακριτικό καθώς σύρεται (μαζί με τα ενδιάμεσα σημεία), όχι μόνο εκεί όπου σταματά.',
      },
      revealBy: {
        label: 'Διακριτικά που αποκαλύπτουν',
        desc: 'Ποια διακριτικά στο επίπεδο διακριτικών αποκαλύπτουν εξάγωνα: διακριτικά που ελέγχει κάποιος παίκτης, διακριτικά που αντιπροσωπεύουν οποιονδήποτε χαρακτήρα ή όλα τα διακριτικά.',
      },
      revealMode: {
        label: 'Λειτουργία αποκάλυψης',
        desc: 'Με τον «Καθαρισμό» αφαιρούνται τα εξάγωνα εντός όρασης. Με τη «Ματιά» γίνονται ημιδιαφανή και αφαιρούνται μόνο όταν μπει μέσα τους ένα διακριτικό.',
      },
      announce: {
        label: 'Ανακοίνωση ανακαλύψεων',
        desc: 'Ποιος βλέπει το μήνυμα στη συνομιλία όταν ανακαλύπτεται μια ονομασμένη τοποθεσία.',
      },
      pingDiscoveries: {
        label: 'Ping στις ανακαλύψεις',
        desc: 'Όταν είναι ενεργό, η ανακάλυψη μιας ονομασμένης τοποθεσίας μεταφέρει με ping την προβολή των παικτών σε αυτήν.',
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
        desc: 'Κάθε φορά που ξεκινά το sandbox του API, ο GM λαμβάνει ψιθυριστά μια σύντομη κάρτα με τα κουμπιά «Μενού», «Βοήθεια» και «Ρυθμίσεις».',
      },
      hideCoveredTokens: {
        label: 'Απόκρυψη καλυμμένων διακριτικών',
        desc: 'Το Roll20 σχεδιάζει ονόματα, μπάρες και αύρες πάνω από τα εξάγωνα. Όταν είναι ενεργό, στα διακριτικά κάτω από καλυμμένο εξάγωνο απενεργοποιούνται το ορατό στους παίκτες όνομα, οι μπάρες και οι αύρες, και ενεργοποιούνται ξανά όταν το εξάγωνο αποκαλυφθεί.',
      },
    },
    status: {
      engine: 'Μηχανή παιχνιδιού',
      grid: 'Πλέγμα',
      layer: 'Επίπεδο εξαγώνων',
      hexes: 'Εξάγωνα',
      named: 'Ονομασμένα εξάγωνα',
      icons: 'Διακριτικά τοποθεσιών',
      areas: 'Τοποθεσίες περιοχής',
      places: 'Κρυφά μέρη',
      foundPlaces: 'Μέρη που βρέθηκαν',
      explorers: 'Διακριτικά εξερευνητών',
      glimpsed: 'Εξάγωνα σε ματιά',
      pending: 'Τοποθεσίες που περιμένουν γέμισμα',
      calibrated: 'Βαθμονομημένο',
      overrides: 'Παρακάμψεις σελίδας',
      undo: 'Διαθέσιμη αναίρεση',
    },
    messages: {
      filled:
        'Το γέμισμα ολοκληρώθηκε. Εξάγωνα που σχεδιάστηκαν: {created}. Με νέα μορφή: {restyled}. Κρυμμένες τοποθεσίες: {icons}.',
      revealed: 'Εξάγωνα που αποκαλύφθηκαν: {count}.',
      revealedPage: 'Αποκαλύφθηκαν όλα τα εξάγωνα της σελίδας ({count}).',
      confirmReset:
        'Να αφαιρεθούν όλα τα εξάγωνα από τη σελίδα «{page}» ({count}); Οι κρυφές τοποθεσίες επιστρέφουν στο δικό τους επίπεδο. Η «Αναίρεση γεμίσματος» δεν μπορεί να το αναιρέσει.',
      resetPage: 'Εξάγωνα που αφαιρέθηκαν από τη σελίδα: {count}.',
      undone:
        'Το τελευταίο γέμισμα αναιρέθηκε. Εξάγωνα που αφαιρέθηκαν: {removed}. Εξάγωνα που επανήλθαν στην αρχική μορφή: {restored}.',
      named: 'Εξάγωνα με όνομα «{name}»: {count}.',
      unnamed: 'Ονόματα που διαγράφηκαν: {count}.',
      marked:
        'Τοποθεσίες κρυμμένες σε υπάρχοντα εξάγωνα: {attached}. Σε αναμονή για το επόμενο γέμισμα που θα τις καλύψει: {pending}.',
      unmarked: 'Διακριτικά που δεν είναι πλέον τοποθεσίες: {count}.',
      placed: 'Κρυφά μέρη με όνομα «{name}»: {count}. Τα στόχαστρά τους βρίσκονται στο επίπεδο GM.',
      placesRemoved: 'Κρυφά μέρη που αφαιρέθηκαν: {count}.',
      explorersSet: 'Διακριτικά εξερευνητών: {count}. Εξάγωνα που αποκαλύφθηκαν: {revealed}.',
      explorersCleared: 'Διακριτικά που δεν είναι πλέον εξερευνητές: {count}.',
      settingChanged: '«{setting}»: ορίστηκε σε {value}.',
      rescanned:
        'Η επανασάρωση ολοκληρώθηκε. Διατηρήθηκαν: {kept}. Υιοθετήθηκαν: {adopted}. Μετακινήθηκαν: {moved}. Λείπουν και ξεχάστηκαν: {dropped}. Επανασυνδέθηκαν ετικέτες: {labels}. Επανασυνδέθηκαν διακριτικά τοποθεσιών: {icons}.',
      calibrated:
        'Το πλέγμα βαθμονομήθηκε (βήμα στήλης {colStep}px, βήμα σειράς {rowStep}px). Επανασάρωση: διατηρήθηκαν {kept}, μετακινήθηκαν {moved}, υιοθετήθηκαν {adopted}.',
      calibrationReset:
        'Η βαθμονόμηση αφαιρέθηκε. Επανασάρωση: διατηρήθηκαν {kept}, μετακινήθηκαν {moved}, υιοθετήθηκαν {adopted}.',
      journalRebuilt: 'Τα φυλλάδια «{help}» και «{deck}» δημιουργήθηκαν ξανά.',
      migrated:
        'Οι εξαγωνικοί χάρτες σας από το Hexploration 1.x αναβαθμίστηκαν. Αν αυτό το παιχνίδι αντιγράφηκε από παιχνίδι Legacy, εκτελέστε «Επανασάρωση» σε κάθε σελίδα με εξαγωνικό χάρτη.',
      pruned:
        'Αποθηκευμένα εξάγωνα που δεν υπάρχουν πια και ξεχάστηκαν: {dropped}. Αν αυτό το παιχνίδι ή η σελίδα αντιγράφηκε, εκτελέστε «Επανασάρωση» στη σελίδα για να βρεθούν ξανά τα εξάγωνά της.',
    },
    warnings: {
      foregroundUnavailable:
        'Αυτό το παιχνίδι δεν υποστηρίζει σχεδίαση στο επίπεδο πρώτου πλάνου, οπότε τα εξάγωνα σχεδιάστηκαν στο επίπεδο διακριτικών.',
      someFailed:
        'Εξάγωνα που δεν ήταν δυνατό να σχεδιαστούν: {count}. Λεπτομέρειες θα βρείτε στην κονσόλα του API.',
    },
    errors: {
      noPage: 'Δεν βρέθηκε η σελίδα στην οποία θα γίνει η εργασία.',
      notHex: 'Αυτή η σελίδα δεν χρησιμοποιεί εξαγωνικό πλέγμα.',
      noPolygons: 'Επιλέξτε ένα ή περισσότερα σχεδιασμένα σχήματα για γέμισμα.',
      emptyArea: 'Η επιλεγμένη περιοχή δεν περιέχει κανένα κέντρο εξαγώνου.',
      tooMany: 'Θα δημιουργούνταν πάρα πολλά εξάγωνα με τη μία ({count}).',
      nothingToConceal: 'Επιλέξτε σχεδιασμένα σχήματα ή διακριτικά για απόκρυψη.',
      nothingToReveal: 'Επιλέξτε εξάγωνα, σχεδιασμένα σχήματα ή διακριτικά για αποκάλυψη.',
      noTokens: 'Επιλέξτε πρώτα ένα ή περισσότερα διακριτικά.',
      noLocations: 'Επιλέξτε πρώτα ένα ή περισσότερα διακριτικά ή πινέζες χάρτη.',
      noHexes: 'Επιλέξτε πρώτα ένα ή περισσότερα εξάγωνα (ή διακριτικά που στέκονται σε εξάγωνα).',
      nothingToUndo: 'Δεν υπάρχει γέμισμα για αναίρεση.',
      unknownCommand: 'Άγνωστη εντολή: {command}',
      unknownSetting: 'Άγνωστη ρύθμιση: {key}',
      unknownPageSetting: 'Ρυθμίσεις που μπορούν να οριστούν ανά σελίδα: {keys}',
      invalidValue: 'Το «{value}» δεν είναι έγκυρη τιμή για {key}.',
      calibrateNeedsTokens: 'Επιλέξτε ένα ή δύο διακριτικά κουμπωμένα σε κέντρα εξαγώνων.',
      calibrateFailed: 'Αυτά τα διακριτικά δεν μπορούν να χρησιμοποιηθούν για βαθμονόμηση.',
      unexpected: 'Κάτι πήγε στραβά: {message}',
    },
    hints: {
      noPage: 'Ανοίξτε τη σελίδα στην οποία θέλετε να εργαστείτε ή επιλέξτε κάτι σε αυτήν.',
      notHex: 'Ορίστε το πλέγμα της σελίδας σε Hex (V) ή Hex (H) στις ρυθμίσεις σελίδας.',
      noPolygons:
        'Σχεδιάστε γύρω από την περιοχή ένα πολύγωνο, ορθογώνιο, έλλειψη ή σχήμα με ελεύθερο χέρι, επιλέξτε το και δοκιμάστε ξανά.',
      emptyArea: 'Σχεδιάστε ένα μεγαλύτερο σχήμα ή ελέγξτε τις ρυθμίσεις πλέγματος της σελίδας.',
      tooMany: 'Γεμίστε μια μικρότερη περιοχή ή χωρίστε την σε περισσότερα σχήματα.',
      noHexes:
        'Τα εξάγωνα βρίσκονται στο επίπεδο πρώτου πλάνου ή στο επίπεδο διακριτικών· μεταβείτε σε αυτό το επίπεδο για να τα επιλέξετε.',
      unknownCommand: 'Πληκτρολογήστε !hexploration help για να δείτε τις εντολές.',
      unknownSetting: 'Πληκτρολογήστε !hexploration set για να δείτε όλες τις ρυθμίσεις.',
      calibrateNeedsTokens:
        'Κουμπώστε ένα διακριτικό στο κέντρο ενός εξαγώνου και επιλέξτε το. Για να διορθώσετε και το μέγεθος του εξαγώνου, επιλέξτε κι ένα δεύτερο διακριτικό κουμπωμένο σε γειτονικό εξάγωνο της ίδιας σειράς (Hex V) ή στήλης (Hex H).',
      calibrateFailed:
        'Τα δύο διακριτικά πρέπει να βρίσκονται στην ίδια σειρά (Hex V) ή στην ίδια στήλη (Hex H), σε απόσταση τουλάχιστον ενός εξαγώνου μεταξύ τους.',
      unexpected: 'Οι λεπτομέρειες βρίσκονται στο αρχείο καταγραφής της κονσόλας του API.',
    },
    help: {
      menu: 'Εμφάνιση του μενού.',
      fill: 'Κάλυψη των επιλεγμένων σχεδιασμένων σχημάτων με εξάγωνα.',
      fillInverse: 'Κάλυψη ολόκληρης της σελίδας εκτός από το εσωτερικό των επιλεγμένων σχημάτων.',
      undo: 'Αναίρεση του τελευταίου γεμίσματος, αντίστροφου γεμίσματος ή απόκρυψης και επαναφορά των σχημάτων που χρησιμοποίησε.',
      reveal:
        'Αποκάλυψη των επιλεγμένων εξαγώνων και των εξαγώνων κάτω από τα επιλεγμένα σχήματα και διακριτικά.',
      revealPage: 'Αποκάλυψη όλων των εξαγώνων της σελίδας χωρίς ανακοινώσεις.',
      conceal: 'Νέα κάλυψη με εξάγωνα της περιοχής κάτω από τα επιλεγμένα σχήματα και διακριτικά.',
      explore: 'Αποκάλυψη γύρω από τα επιλεγμένα διακριτικά, σαν να είχαν μόλις μετακινηθεί εκεί.',
      resetPage: 'Αφαίρεση όλων των εξαγώνων της σελίδας (ζητά πρώτα επιβεβαίωση).',
      name: 'Ονομασία των επιλεγμένων εξαγώνων ή των εξαγώνων κάτω από τα επιλεγμένα διακριτικά. Αφήστε το όνομα κενό για να το διαγράψετε.',
      mark: 'Μετατροπή των επιλεγμένων διακριτικών σε κρυφές τοποθεσίες.',
      unmark: 'Τα επιλεγμένα διακριτικά παύουν να είναι κρυφές τοποθεσίες.',
      place:
        'Μετατροπή των επιλεγμένων εξαγώνων (ή των εξαγώνων κάτω από τα επιλεγμένα διακριτικά ή πινέζες) σε κρυφά μέρη, σημειωμένα με στόχαστρο στο επίπεδο GM. Αφήστε το όνομα κενό για να τα αφαιρέσετε.',
      explorer:
        'Τα επιλεγμένα διακριτικά αποκαλύπτουν εξάγωνα, ό,τι κι αν αναπαριστούν: σπίτι, άμαξα, πλοίο ή δείκτη ομάδας.',
      explorerOff: 'Τα επιλεγμένα διακριτικά παύουν να είναι εξερευνητές.',
      set: 'Αλλαγή μιας ρύθμισης ή εμφάνιση όλων των ρυθμίσεων.',
      pageSet: 'Παράκαμψη μιας ρύθμισης αποκάλυψης μόνο στην τρέχουσα σελίδα.',
      pageClear: 'Αφαίρεση των παρακάμψεων της τρέχουσας σελίδας.',
      rescan:
        'Νέα σύνταξη της λίστας εξαγώνων της σελίδας, για παράδειγμα μετά την αντιγραφή μιας σελίδας ή ενός παιχνιδιού.',
      calibrate:
        'Ευθυγράμμιση του εξαγωνικού πλέγματος με ένα ή δύο επιλεγμένα διακριτικά κουμπωμένα σε κέντρα εξαγώνων.',
      calibrateReset: 'Αφαίρεση της βαθμονόμησης της τρέχουσας σελίδας.',
      status: 'Εμφάνιση όσων γνωρίζει το Hexploration για την τρέχουσα σελίδα.',
      journal: 'Νέα δημιουργία των φυλλαδίων «Βοήθεια» και «Πίνακας εντολών».',
      help: 'Εμφάνιση αυτής της λίστας.',
      handout: 'Πλήρεις οδηγίες θα βρείτε στο φυλλάδιο «{name}».',
    },
    deck: {
      drawDesc:
        'Σχεδιάστε σχήματα γύρω από μια περιοχή, επιλέξτε τα και πατήστε «Γέμισμα». Η «Αναίρεση γεμίσματος» αναιρεί το τελευταίο γέμισμα.',
      revealDesc:
        'Επιλέξτε εξάγωνα, σχήματα ή διακριτικά για να τα αποκαλύψετε ή να τα καλύψετε ξανά. Η «Εξερεύνηση» αποκαλύπτει γύρω από τα επιλεγμένα διακριτικά σαν να είχαν μόλις μετακινηθεί εκεί.',
      placesDesc:
        'Επιλέξτε διακριτικά ή πινέζες για να τα κρύψετε ως τοποθεσίες· επιλέξτε εξάγωνα για κρυφό μέρος με στόχαστρο του GM· επιλέξτε διακριτικό σπιτιού ή πλοίου για να το κάνετε εξερευνητή.',
      toolsDesc:
        'Ρυθμίσεις, παρακάμψεις σελίδων, κατάσταση, επανασάρωση αντιγραμμένων σελίδων και βαθμονόμηση του πλέγματος.',
      footer: 'Πλήρεις οδηγίες θα βρείτε στο φυλλάδιο «{help}».',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Εξερεύνηση εξάγωνο προς εξάγωνο για το Roll20',
      footer: 'Το φυλλάδιο «{deck}» έχει κουμπιά για όλα, με ένα κλικ.',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το Hexploration καλύπτει έναν εξαγωνικό χάρτη με αδιαφανή εξάγωνα. Καθώς η ομάδα κινείται, τα εξάγωνα από τα οποία περνά (και, αν θέλετε, όσα βρίσκονται γύρω της) αφαιρούνται, και ο χάρτης αποκαλύπτεται εξάγωνο προς εξάγωνο. Κάτω από τα εξάγωνα μπορείτε να κρύψετε τοποθεσίες, που ανακοινώνονται όταν βρεθούν. Λειτουργεί σε παιχνίδια Jumpgate και Legacy, σε πλέγματα Hex (V) και Hex (H) οποιουδήποτε μεγέθους.',
        demo: 'Δείτε ένα σύντομο demo (από την έκδοση 1)',
      },
      quickStart: {
        heading: 'Γρήγορη εκκίνηση',
        steps: [
          'Ανοίξτε μια σελίδα με πλέγμα Hex (V) ή Hex (H).',
          'Σχεδιάστε γύρω από την περιοχή που θέλετε να κρύψετε ένα ή περισσότερα σχήματα (πολύγωνο, ορθογώνιο, έλλειψη ή σχήμα με ελεύθερο χέρι).',
          'Επιλέξτε τα σχήματα και κάντε κλικ στο «Γέμισμα» στον «Πίνακα εντολών» (ή πληκτρολογήστε !hexploration fill). Τα σχήματα αντικαθίστανται από εξάγωνα.',
          'Προαιρετικά: πριν από το γέμισμα, επιλέξτε διακριτικά για σημαντικά μέρη και κάντε κλικ στην «Επισήμανση τοποθεσίας». Κρύβονται κάτω από τα εξάγωνα και ανακοινώνονται όταν ανακαλυφθούν.',
          'Μετακινήστε ένα διακριτικό παίκτη. Κάθε εξάγωνο από το οποίο περνά, και τα εξάγωνα εντός της «Απόστασης όρασης» του, αποκαλύπτονται.',
        ],
      },
      commands: {
        heading: 'Εντολές',
        intro:
          'Αυτές τις εντολές μπορεί να τις χρησιμοποιήσει μόνο ο GM. Οι περισσότερες επιδρούν στα επιλεγμένα αντικείμενα· οι υπόλοιπες στη σελίδα που βλέπετε.',
        mods: 'Και άλλα mods, όπως το ScriptCards, μπορούν να στείλουν αυτές τις εντολές. Οι απαντήσεις φτάνουν ψιθυριστά στον GM.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      revealing: {
        heading: 'Πώς λειτουργεί η αποκάλυψη',
        points: [
          'Εξάγωνα αποκαλύπτουν μόνο τα διακριτικά στο επίπεδο διακριτικών. Ποια μετράνε ορίζεται από τη ρύθμιση «Διακριτικά που αποκαλύπτουν»: από προεπιλογή τα διακριτικά των παικτών, ώστε ο GM να μπορεί να μετακινεί τέρατα χωρίς να αποκαλύπτει τον χάρτη.',
          'Ένα διακριτικό αποκαλύπτει κάθε εξάγωνο που καταλαμβάνει (τα μεγάλα διακριτικά καταλαμβάνουν πολλά) και, με ενεργή την «Αποκάλυψη στη διαδρομή», κάθε εξάγωνο της διαδρομής στην οποία σύρθηκε, μαζί με τα ενδιάμεσα σημεία.',
          'Η «Απόσταση όρασης» αποκαλύπτει τα εξάγωνα γύρω από καθένα από αυτά τα εξάγωνα, ξεκινώντας από τα πλησιέστερα. Με ενεργή τη «Γραμμή όρασης», ένα εξάγωνο δεν αποκαλύπτεται όσο ανάμεσα σε αυτό και στο διακριτικό βρίσκεται καλυμμένο εξάγωνο. Τα πλησιέστερα εξάγωνα συνήθως αποκαλύπτονται πρώτα, οπότε σε ανοιχτό έδαφος η «Γραμμή όρασης» δεν αλλάζει τίποτα: μετράει μόνο με «Απόσταση όρασης» 2 ή μεγαλύτερη και εξάγωνα που μένουν καλυμμένα, όπως έδαφος που γεμίστηκε με «Απόσταση αποκάλυψης εξαγώνων».',
          'Η «Απόσταση αποκάλυψης εξαγώνων» αποθηκεύεται σε κάθε εξάγωνο τη στιγμή του γεμίσματος, οπότε ορίστε την πριν γεμίσετε· αν την αλλάξετε αργότερα, τα εξάγωνα που υπάρχουν ήδη στον χάρτη δεν επηρεάζονται. Για να τα αποκαλύψει, ένα διακριτικό πρέπει να απέχει το πολύ τόσα εξάγωνα, όσο μακριά κι αν βλέπει, και με 0 αποκαλύπτονται μόνο όταν μπει μέσα τους. Για μια οροσειρά: ορίστε την «Απόσταση αποκάλυψης εξαγώνων» σε 0, γεμίστε τα βουνά, αδειάστε ξανά την τιμή (χωρίς όριο) και μετά γεμίστε τη γη πέρα από αυτά. Με «Απόσταση όρασης» 3 και ενεργή τη «Γραμμή όρασης», η ομάδα βλέπει το ανοιχτό έδαφος γύρω της, αλλά όχι τα βουνά ή ό,τι υπάρχει πίσω τους. Κάθε ορεινό εξάγωνο αποκαλύπτεται όταν ένα διακριτικό μπει σε αυτό.',
          'Στη λειτουργία «Ματιά», τα εξάγωνα εντός όρασης γίνονται ημιδιαφανή αντί να εξαφανίζονται και αφαιρούνται όταν μπει μέσα τους ένα διακριτικό. Τα εξάγωνα σε ματιά δεν εμποδίζουν τη «Γραμμή όρασης».',
          'Το Roll20 σχεδιάζει τα ονόματα, τις μπάρες και τις αύρες των διακριτικών πάνω από τα εξάγωνα. Με ενεργή την «Απόκρυψη καλυμμένων διακριτικών», ένα διακριτικό κάτω από καλυμμένο εξάγωνο έχει απενεργοποιημένα το ορατό στους παίκτες όνομα, τις μπάρες και τις αύρες μέχρι να αποκαλυφθεί, ώστε τα κρυμμένα τέρατα να μην προδίδονται. Αν ενεργοποιήσετε κάποιο από αυτά ενώ το διακριτικό είναι καλυμμένο, παραμένει κρυφό και ενεργοποιείται όταν το διακριτικό αποκαλυφθεί.',
          'Το API δεν αναφέρει κινήσεις που κάνουν άλλα mods. Οι κινήσεις του TokenMod εντοπίζονται αυτόματα· για άλλα mods, επιλέξτε τα διακριτικά και κάντε κλικ στην «Εξερεύνηση» ή καλέστε το Hexploration.revealAround(token) από το δικό σας mod.',
        ],
      },
      locations: {
        heading: 'Ονομασμένα εξάγωνα και τοποθεσίες',
        points: [
          'Η «Επισήμανση τοποθεσίας» μετατρέπει τα επιλεγμένα διακριτικά σε κρυφές τοποθεσίες. Ένα διακριτικό που βρίσκεται ήδη κάτω από εξάγωνο κρύβεται αμέσως· τα υπόλοιπα τα κρύβει το επόμενο γέμισμα που θα τα καλύψει.',
          'Τα διακριτικά με τον δείκτη κατάστασης «white-tower» (λευκός πύργος) θεωρούνται κι αυτά τοποθεσίες κατά το γέμισμα, όπως στην έκδοση 1.',
          'Τα διακριτικά των κρυφών τοποθεσιών μεταφέρονται στο επίπεδο GM. Όταν το εξάγωνό τους αποκαλυφθεί, επιστρέφουν στο δικό τους επίπεδο (διακριτικών ή χάρτη) με ορατό το όνομά τους, και η ανακάλυψή τους ανακοινώνεται.',
          'Η «Ονομασία εξαγώνου» δίνει όνομα σε ένα εξάγωνο χωρίς διακριτικό. Ο GM βλέπει το όνομα ως ετικέτα στο επίπεδο GM, και το όνομα ανακοινώνεται όταν αποκαλυφθεί το εξάγωνο. Το Jumpgate σχεδιάζει το επίπεδο GM κάτω από το επίπεδο πρώτου πλάνου, οπότε στο Jumpgate οι ετικέτες φαίνονται μόνο όταν το «Επίπεδο εξαγώνων» έχει οριστεί στο επίπεδο διακριτικών.',
          'Η «Ανακοίνωση ανακαλύψεων» ορίζει αν την ανακοίνωση θα τη βλέπουν όλοι, μόνο ο GM ή κανείς. Το «Ping στις ανακαλύψεις» μεταφέρει επιπλέον την προβολή των παικτών στην τοποθεσία.',
        ],
      },
      places: {
        heading: 'Πινέζες, περιοχές, κρυφά μέρη και εξερευνητές',
        points: [
          'Η «Επισήμανση τοποθεσίας» λειτουργεί και σε πινέζες χάρτη. Όσο το εξάγωνο της πινέζας είναι καλυμμένο, μόνο ο GM τη βλέπει· όταν το εξάγωνο αποκαλυφθεί, η πινέζα εμφανίζεται ξανά και ο τίτλος της ανακοινώνεται.',
          'Ένα διακριτικό τοποθεσίας που καταλαμβάνει πολλά εξάγωνα είναι τοποθεσία περιοχής, όπως ένα χωριό ή ένα δάσος. Κρύβεται κάτω από όλα αυτά τα εξάγωνα, και η αποκάλυψη οποιουδήποτε από αυτά ξεσκεπάζει ολόκληρη την περιοχή.',
          'Το «Κρυφό μέρος» ονομάζει τα επιλεγμένα εξάγωνα και σχεδιάζει ένα κόκκινο στόχαστρο πάνω από το καθένα στο επίπεδο GM, ώστε να βλέπετε πού βρίσκονται τα κρυφά μέρη. Όταν βρεθεί ένα μέρος, ανακοινώνεται, και το στόχαστρό του γίνεται γκρι και μένει για τον GM. Το «Κρυφό μέρος» με κενό όνομα αφαιρεί τα μέρη, είτε βρέθηκαν είτε όχι. Όπως οι ετικέτες, στο Jumpgate τα στόχαστρα φαίνονται πάνω από καλυμμένα εξάγωνα μόνο όταν το «Επίπεδο εξαγώνων» είναι το επίπεδο διακριτικών.',
          'Ο «Εξερευνητής» επιτρέπει στα επιλεγμένα διακριτικά να αποκαλύπτουν εξάγωνα, ό,τι κι αν αναπαριστούν και όποιος κι αν τα ελέγχει, ώστε ένα σπίτι, μια άμαξα, ένα πλοίο ή ένας δείκτης ομάδας να εξερευνά αντί για διακριτικό χαρακτήρα. Οι εξερευνητές μπορούν να βρίσκονται στο επίπεδο διακριτικών ή στο επίπεδο χάρτη.',
        ],
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro:
          'Οι ρυθμίσεις αλλάζουν με το !hexploration set (ή με το κουμπί «Ρυθμίσεις»). Το «Επίπεδο εξαγώνων», τα «Διακριτικά που αποκαλύπτουν» και η «Γλώσσα» ορίζονται επίσης στη σελίδα ρυθμίσεων του mod.',
        colKey: 'Κλειδί',
        colName: 'Ρύθμιση',
        colDesc: 'Περιγραφή',
        perPage: '(Μπορεί να οριστεί ανά σελίδα.)',
      },
      jumpgate: {
        heading: 'Jumpgate και Legacy',
        points: [
          'Το Hexploration εντοπίζει ποια μηχανή χρησιμοποιεί το παιχνίδι και σχεδιάζει το αντίστοιχο είδος σχήματος. Μπορούν να γεμιστούν σχήματα που σχεδιάστηκαν σε οποιονδήποτε από τους δύο επεξεργαστές.',
          'Με το «Επίπεδο εξαγώνων» σε «Αυτόματο», τα εξάγωνα σχεδιάζονται στο επίπεδο πρώτου πλάνου, πάνω από τα διακριτικά, ώστε οι παίκτες να μη βλέπουν τι υπάρχει από κάτω. Αν το επίπεδο πρώτου πλάνου δεν είναι διαθέσιμο, χρησιμοποιείται το επίπεδο διακριτικών.',
          'Το Jumpgate σχεδιάζει μαθηματικά κανονικά εξάγωνα, με ελαφρώς διαφορετικό σχήμα από τα εξάγωνα του Legacy. Αν τα εξάγωνα δεν ευθυγραμμίζονται με το πλέγμα μιας σελίδας, κουμπώστε ένα διακριτικό στο κέντρο ενός εξαγώνου, επιλέξτε το και κάντε κλικ στη «Βαθμονόμηση». Για να διορθώσετε και το μέγεθος του εξαγώνου, επιλέξτε δύο διακριτικά σε γειτονικά εξάγωνα της ίδιας σειράς (Hex V) ή στήλης (Hex H).',
          'Όταν αντιγράφεται μια σελίδα ή ένα παιχνίδι, τα εξάγωνά του παίρνουν νέα αναγνωριστικά. Εκτελέστε «Επανασάρωση» στη σελίδα για να βρεθούν ξανά, μαζί με τις ετικέτες και τα διακριτικά τοποθεσιών τους.',
        ],
      },
      upgrading: {
        heading: 'Αναβάθμιση από την έκδοση 1',
        points: [
          'Η έκδοση 2 δεν χρειάζεται πλέον τα PathMath, MatrixMath, Vector Math και HTML Builder. Μπορείτε να τα αφαιρέσετε, εκτός αν τα χρησιμοποιεί κάποιο άλλο mod.',
          'Οι υπάρχοντες εξαγωνικοί χάρτες, τα ονόματα, τα διακριτικά τοποθεσιών και οι ρυθμίσεις αναβαθμίζονται αυτόματα στην πρώτη εκκίνηση.',
          'Οι εντολές της έκδοσης 1, μαζί με τη μακροεντολή Hexploration_menu, εξακολουθούν να λειτουργούν.',
          'Στην έκδοση 1 εξάγωνα μπορούσε να αποκαλύπτει κάθε διακριτικό που αντιπροσώπευε χαρακτήρα. Για να το διατηρήσετε, ορίστε τα «Διακριτικά που αποκαλύπτουν» σε «Διακριτικά χαρακτήρων».',
        ],
        colV1: 'Εντολή έκδοσης 1',
        colV2: 'Εντολή έκδοσης 2',
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'Δεν συμβαίνει τίποτα όταν μετακινείται ένα διακριτικό: ελέγξτε ότι το διακριτικό βρίσκεται στο επίπεδο διακριτικών και ταιριάζει με τη ρύθμιση «Διακριτικά που αποκαλύπτουν», και ότι η σελίδα έχει εξάγωνα (!hexploration status).',
          'Τα εξάγωνα είναι μετατοπισμένα σε σχέση με το πλέγμα: χρησιμοποιήστε τη «Βαθμονόμηση» και μετά ελέγξτε με ένα διακριτικό μερικά εξάγωνα σε διάφορα σημεία του χάρτη.',
          'Τα εξάγωνα σταμάτησαν να αποκαλύπτονται μετά την αντιγραφή μιας σελίδας ή ενός παιχνιδιού: εκτελέστε «Επανασάρωση» στη σελίδα.',
          'Το «Γέμισμα» αναφέρει ότι η περιοχή δεν έχει κέντρα εξαγώνων: το σχήμα πρέπει να περιέχει το κέντρο τουλάχιστον ενός εξαγώνου.',
          'Για οτιδήποτε άλλο, ελέγξτε το αρχείο καταγραφής της κονσόλας του API και συμπεριλάβετε τα μηνύματά του όταν ζητάτε βοήθεια.',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Επιλέξτε γλώσσα με !hexploration set language. Διαθέσιμες γλώσσες:',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
        colLanguage: 'Γλώσσα',
        colNative: 'Όνομα στη γλώσσα της',
        colCode: 'Κωδικός',
      },
      credits: {
        heading: 'Συντελεστές',
        original: 'Αρχικό mod από',
        maintainer: 'Συντήρηση της έκδοσης 2:',
        marketplace: 'Τα πακέτα γραφικών της Ada στο Roll20 Marketplace',
        support:
          'Αν βρείτε σφάλμα ή έχετε κάποια ιδέα, γράψτε στο φόρουμ του Roll20, στην ενότητα Mods, ή ανοίξτε ένα issue στο GitHub, και συμπεριλάβετε τυχόν μηνύματα από το αρχείο καταγραφής της κονσόλας του API.',
      },
    },
  };

  const TRANSLATION$c = {
    welcome: {
      body: '**Hexploration {version}** מוכן. ציירו צורות מעל האזור שברצונכם להסתיר, בחרו אותן ולחצו על "מילוי". בדף המידע "{deck}" יש כפתור לכל פקודה.',
    },
    ready: {
      body: '**Hexploration {version}** מוכן.',
      hint: 'כדי לקבל כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    titles: {
      ready: 'Hexploration מוכן.',
      settings: 'הגדרות Hexploration',
      languages: 'בחירת שפה',
      pageSettings: 'הגדרות עמוד: {page}',
      status: 'מצב Hexploration: {page}',
      help: 'פקודות Hexploration',
      confirm: 'נא לאשר',
    },
    discovery: {
      title: 'מיקום התגלה',
    },
    menu: {
      draw: 'ציור',
      reveal: 'חשיפה והסתרה',
      locations: 'מיקומים',
      tools: 'כלים',
      layerInUse: 'משושים חדשים מצוירים ב{layer}.',
      pageSettingsHelp:
        'הגדרות אלה חלות על עמוד זה בלבד. הגדרות המסומנות ב-★ גוברות על ההגדרות הכלליות.',
    },
    buttons: {
      fill: 'מילוי',
      fillInverse: 'מילוי הפוך',
      undo: 'ביטול מילוי',
      reveal: 'חשיפה',
      conceal: 'הסתרה',
      explore: 'חקירה',
      revealPage: 'חשיפת העמוד',
      resetPage: 'איפוס העמוד',
      mark: 'סימון מיקום',
      unmark: 'ביטול סימון',
      name: 'מתן שם למשושה',
      place: 'מקום נסתר',
      explorer: 'חוקר',
      explorerOff: 'לא חוקר',
      settings: 'הגדרות',
      pageSettings: 'הגדרות עמוד',
      status: 'מצב',
      rescan: 'סריקה מחדש',
      calibrate: 'כיול',
      calibrateReset: 'איפוס כיול',
      help: 'עזרה',
      menu: 'תפריט',
      clearOverrides: 'ניקוי עקיפות',
      confirmReset: 'כן, להסיר את כל המשושים',
      hideReady: 'הסתרה בטעינה',
      deck: 'לוח פקודות',
    },
    prompts: {
      name: 'שם המיקום (השאירו ריק כדי למחוק את השם)',
      place: 'שם המקום (השאירו ריק כדי להסיר את המקום)',
    },
    values: {
      on: 'פועל',
      off: 'כבוי',
      none: 'ללא',
      hexLayer: {
        auto: 'אוטומטי (שכבת החזית אם זמינה)',
        foreground: 'שכבת החזית',
        objects: 'שכבת האסימונים',
      },
      revealBy: {
        players: 'אסימוני שחקנים',
        characters: 'אסימוני דמויות',
        all: 'כל האסימונים',
      },
      revealMode: {
        clear: 'הסרה',
        glimpse: 'הצצה',
      },
      announce: {
        all: 'כולם',
        gm: 'המנחה בלבד',
        off: 'כבוי',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'מילוי',
        fillInverse: 'מילוי הפוך',
        conceal: 'הסתרה',
      },
    },
    settings: {
      language: {
        label: 'שפה',
        desc: 'השפה של התפריטים, ההודעות ודפי המידע.',
      },
      hexLayer: {
        label: 'שכבת המשושים',
        desc: 'השכבה שבה מצוירים משושים חדשים. "אוטומטי" מנסה את שכבת החזית (מעל האסימונים), ואם המשחק אינו תומך בה, משתמש בשכבת האסימונים.',
      },
      fillColor: {
        label: 'צבע מילוי',
        desc: 'הצבע של משושים חדשים. כדי לקבל משושים שקופים למחצה השתמשו ב-rgba(), למשל rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'צבע מסגרת',
        desc: 'צבע קו המתאר של משושים חדשים.',
      },
      labelColor: {
        label: 'צבע תווית',
        desc: 'הצבע של תוויות השם, הגלויות למנחה בלבד, על משושים בעלי שם.',
      },
      glimpseColor: {
        label: 'צבע הצצה',
        desc: 'הצבע שמשושים מקבלים כשמציצים בהם (מצב החשיפה "הצצה"). השתמשו בצבע rgba() שקוף למחצה.',
      },
      strokeWidth: {
        label: 'עובי מסגרת',
        desc: 'עובי קו המתאר של משושים חדשים, בפיקסלים (0 עד 20).',
      },
      maxDistance: {
        label: 'מרחק חשיפת משושים',
        desc: 'הערך נשמר על המשושים ברגע המילוי, לכן הגדירו אותו לפני שממלאים: שינוי מאוחר יותר לא משפיע על משושים שכבר נמצאים במפה. אסימון צריך להיות במרחק של עד מספר המשושים הזה כדי לחשוף אותם, לא משנה כמה רחוק הוא רואה; עם 0 הם נחשפים רק כשנכנסים אליהם. שימושי להרים או ליערות. השאירו ריק כדי שלא תהיה מגבלה.',
      },
      revealDistance: {
        label: 'מרחק ראייה',
        desc: 'כמה משושים סביב אסימון שזז נחשפים (0 עד 20). עם 0 נחשפים רק המשושים שהאסימון עובר דרכם.',
      },
      lineOfSight: {
        label: 'קו ראייה',
        desc: 'כשההגדרה פועלת, משושים שנשארים מכוסים, כמו הרים שמולאו עם "מרחק חשיפת משושים", מסתירים את המשושים שמאחוריהם. יש לכך השפעה רק כש"מרחק ראייה" הוא 2 ומעלה.',
      },
      revealPath: {
        label: 'חשיפה לאורך המסלול',
        desc: 'כשההגדרה פועלת, נחשף כל משושה שאסימון עובר דרכו בזמן גרירה (כולל נקודות ציון), ולא רק המקום שבו הוא נעצר.',
      },
      revealBy: {
        label: 'אסימונים חושפים',
        desc: 'אילו אסימונים בשכבת האסימונים חושפים משושים: אסימונים שבשליטת שחקן, אסימונים שמייצגים דמות כלשהי, או כל האסימונים.',
      },
      revealMode: {
        label: 'מצב חשיפה',
        desc: '"הסרה" מסירה משושים שבטווח הראייה. "הצצה" הופכת אותם לשקופים למחצה במקום זאת, והם מוסרים כשאסימון נכנס אליהם.',
      },
      announce: {
        label: 'הכרזה על תגליות',
        desc: "מי רואה את הודעת הצ'אט כשמתגלה מיקום בעל שם.",
      },
      pingDiscoveries: {
        label: 'פינג לתגליות',
        desc: 'כשההגדרה פועלת, השחקנים מקבלים פינג אל מיקום בעל שם כשהוא מתגלה.',
      },
      showReadyMessage: {
        label: 'הצגת הודעת "מוכן" בטעינה',
        desc: 'לחישה למנחה של כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל הפעלה של ארגז החול של ה-API.',
      },
      hideCoveredTokens: {
        label: 'הסתרת אסימונים מכוסים',
        desc: 'Roll20 מצייר שמות, פסים והילות מעל המשושים. כשההגדרה פועלת, השם, הפסים וההילות שהשחקנים רואים נכבים לאסימונים שמתחת למשושה מכוסה, ונדלקים שוב כשהם נחשפים.',
      },
    },
    status: {
      engine: 'מנוע המשחק',
      grid: 'רשת',
      layer: 'שכבת המשושים',
      hexes: 'משושים',
      named: 'משושים בעלי שם',
      icons: 'אסימוני מיקום',
      areas: 'מיקומי אזור',
      places: 'מקומות נסתרים',
      foundPlaces: 'מקומות שנמצאו',
      explorers: 'אסימוני חוקרים',
      glimpsed: 'משושים במצב הצצה',
      pending: 'מיקומים שממתינים למילוי',
      calibrated: 'מכויל',
      overrides: 'עקיפות עמוד',
      undo: 'ניתן לבטל',
    },
    messages: {
      filled:
        'המילוי הושלם. משושים שצוירו: {created}. עוצבו מחדש: {restyled}. מיקומים שהוסתרו: {icons}.',
      revealed: 'משושים שנחשפו: {count}.',
      revealedPage: 'כל המשושים בעמוד נחשפו ({count}).',
      confirmReset:
        'להסיר את כל המשושים מהעמוד "{page}" ({count})? מיקומים נסתרים יחזרו לשכבה שלהם. "ביטול מילוי" לא יוכל לבטל את הפעולה הזאת.',
      resetPage: 'משושים שהוסרו מהעמוד: {count}.',
      undone:
        'המילוי האחרון בוטל. משושים שהוסרו: {removed}. משושים שעיצובם המקורי שוחזר: {restored}.',
      named: 'משושים בשם "{name}": {count}.',
      unnamed: 'שמות שנמחקו: {count}.',
      marked:
        'מיקומים שהוסתרו במשושים קיימים: {attached}. ממתינים למילוי הבא שיכסה אותם: {pending}.',
      unmarked: 'אסימונים שכבר אינם מיקומים: {count}.',
      placed: 'מקומות נסתרים בשם "{name}": {count}. הכוונות שלהם נמצאות בשכבת המנחה.',
      placesRemoved: 'מקומות נסתרים שהוסרו: {count}.',
      explorersSet: 'אסימוני חוקרים: {count}. משושים שנחשפו: {revealed}.',
      explorersCleared: 'אסימונים שכבר אינם חוקרים: {count}.',
      settingChanged: '{setting} הוגדר ל-{value}.',
      rescanned:
        'הסריקה מחדש הושלמה. נשמרו: {kept}. אומצו: {adopted}. שויכו מחדש: {moved}. חסרים שנמחקו מהרשומות: {dropped}. תוויות שקושרו מחדש: {labels}. אסימוני מיקום שקושרו מחדש: {icons}.',
      calibrated:
        'הרשת כוילה (מרווח עמודות {colStep}px, מרווח שורות {rowStep}px). סריקה מחדש: נשמרו {kept}, שויכו מחדש {moved}, אומצו {adopted}.',
      calibrationReset:
        'הכיול הוסר. סריקה מחדש: נשמרו {kept}, שויכו מחדש {moved}, אומצו {adopted}.',
      journalRebuilt: 'דפי המידע "{help}" ו-"{deck}" נבנו מחדש.',
      migrated:
        'מפות המשושים שלכם מ-Hexploration 1.x שודרגו. אם המשחק הזה הועתק ממשחק Legacy, הפעילו "סריקה מחדש" בכל עמוד של מפת משושים.',
      pruned:
        'משושים שמורים שכבר לא קיימים ונמחקו מהרשומות: {dropped}. אם המשחק או העמוד הועתקו, הפעילו "סריקה מחדש" בעמוד כדי לאתר שוב את המשושים שלו.',
    },
    warnings: {
      foregroundUnavailable:
        'המשחק הזה לא תומך בציור בשכבת החזית, ולכן המשושים צוירו בשכבת האסימונים.',
      someFailed: 'משושים שלא ניתן היה לצייר: {count}. הפרטים במסוף ה-API.',
    },
    errors: {
      noPage: 'לא נמצא עמוד לעבוד עליו.',
      notHex: 'העמוד הזה לא משתמש ברשת משושים.',
      noPolygons: 'בחרו צורה מצוירת אחת או יותר למילוי.',
      emptyArea: 'האזור שנבחר לא מכיל אף מרכז של משושה.',
      tooMany: 'הפעולה הזאת תיצור יותר מדי משושים בבת אחת ({count}).',
      nothingToConceal: 'בחרו צורות מצוירות או אסימונים להסתרה.',
      nothingToReveal: 'בחרו משושים, צורות מצוירות או אסימונים לחשיפה.',
      noTokens: 'בחרו קודם אסימון אחד או יותר.',
      noLocations: 'בחרו קודם אסימון אחד או יותר או נעצי מפה.',
      noHexes: 'בחרו קודם משושה אחד או יותר (או אסימונים שעומדים על משושים).',
      nothingToUndo: 'אין מילוי לבטל.',
      unknownCommand: 'פקודה לא ידועה: {command}',
      unknownSetting: 'הגדרה לא ידועה: {key}',
      unknownPageSetting: 'הגדרות שאפשר לקבוע לכל עמוד: {keys}',
      invalidValue: '"{value}" אינו ערך חוקי עבור {key}.',
      calibrateNeedsTokens: 'בחרו אסימון אחד או שניים שהוצמדו למרכזי משושים.',
      calibrateFailed: 'אי אפשר לכייל לפי האסימונים האלה.',
      unexpected: 'משהו השתבש: {message}',
    },
    hints: {
      noPage: 'פתחו את העמוד שעליו תרצו לעבוד, או בחרו בו משהו.',
      notHex: 'הגדירו את רשת העמוד ל-Hex (V) או ל-Hex (H) בהגדרות העמוד.',
      noPolygons: 'ציירו מצולע, מלבן, אליפסה או צורה ביד חופשית סביב האזור, בחרו אותה ונסו שוב.',
      emptyArea: 'ציירו צורה גדולה יותר, או בדקו את הגדרות הרשת של העמוד.',
      tooMany: 'מלאו שטח קטן יותר, או חלקו את השטח לכמה צורות.',
      noHexes: 'המשושים נמצאים בשכבת החזית או בשכבת האסימונים; עברו לשכבה הזאת כדי לבחור אותם.',
      unknownCommand: 'הקלידו !hexploration help כדי לראות את רשימת הפקודות.',
      unknownSetting: 'הקלידו !hexploration set כדי לראות את כל ההגדרות.',
      calibrateNeedsTokens:
        'הצמידו אסימון למרכז של משושה ובחרו בו. כדי לתקן גם את גודל המשושה, בחרו גם אסימון שני שהוצמד למשושה סמוך באותה שורה (Hex V) או עמודה (Hex H).',
      calibrateFailed:
        'שני האסימונים צריכים להיות באותה שורה (Hex V) או באותה עמודה (Hex H), במרחק של משושה אחד לפחות זה מזה.',
      unexpected: 'הפרטים נמצאים ביומן של מסוף ה-API.',
    },
    help: {
      menu: 'הצגת התפריט.',
      fill: 'כיסוי הצורות המצוירות שנבחרו במשושים.',
      fillInverse: 'כיסוי העמוד כולו במשושים, חוץ מהשטח שבתוך הצורות שנבחרו.',
      undo: 'ביטול המילוי, המילוי ההפוך או ההסתרה האחרונים, ושחזור הצורות שבהן השתמשו.',
      reveal: 'חשיפת המשושים שנבחרו, ושל המשושים שמתחת לצורות ולאסימונים שנבחרו.',
      revealPage: 'חשיפת כל המשושים בעמוד בלי הכרזות.',
      conceal: 'כיסוי מחדש במשושים של השטח שמתחת לצורות ולאסימונים שנבחרו.',
      explore: 'חשיפת הסביבה של האסימונים שנבחרו, כאילו הם זה עתה הגיעו לשם.',
      resetPage: 'הסרת כל המשושים בעמוד (מבקש אישור קודם).',
      name: 'מתן שם למשושים שנבחרו, או למשושים שמתחת לאסימונים שנבחרו. שם ריק מוחק את השם.',
      mark: 'הפיכת האסימונים שנבחרו למיקומים נסתרים.',
      unmark: 'ביטול ההגדרה של האסימונים שנבחרו כמיקומים נסתרים.',
      place:
        'הפיכת המשושים שנבחרו (או המשושים שמתחת לאסימונים או לנעצים שנבחרו) למקומות נסתרים, המסומנים בכוונת בשכבת המנחה. שם ריק מסיר אותם.',
      explorer:
        'מאפשר לאסימונים שנבחרו לחשוף משושים, לא משנה מה הם מייצגים: בית, עגלה, ספינה או סמן של החבורה.',
      explorerOff: 'ביטול ההגדרה של האסימונים שנבחרו כחוקרים.',
      set: 'שינוי הגדרה, או הצגת כל ההגדרות.',
      pageSet: 'עקיפת הגדרת חשיפה בעמוד הנוכחי בלבד.',
      pageClear: 'הסרת העקיפות של העמוד הנוכחי.',
      rescan: 'בנייה מחדש של רשימת המשושים של העמוד, למשל אחרי העתקת עמוד או משחק.',
      calibrate: 'יישור רשת המשושים לפי אסימון אחד או שניים שנבחרו ומוצמדים למרכזי משושים.',
      calibrateReset: 'הסרת הכיול של העמוד הנוכחי.',
      status: 'הצגת מה ש-Hexploration יודע על העמוד הנוכחי.',
      journal: 'בנייה מחדש של דפי המידע "עזרה" ו"לוח פקודות".',
      help: 'הצגת הרשימה הזאת.',
      handout: 'ההוראות המלאות נמצאות בדף המידע "{name}".',
    },
    deck: {
      drawDesc: 'ציירו צורות סביב אזור, בחרו אותן ומלאו. "ביטול מילוי" מבטל את המילוי האחרון.',
      revealDesc:
        'בחרו משושים, צורות או אסימונים כדי לחשוף אותם או לכסות אותם שוב. "חקירה" חושפת את הסביבה של האסימונים שנבחרו כאילו הם זה עתה הגיעו לשם.',
      placesDesc:
        'בחרו אסימונים או נעצים כדי להסתיר אותם כמיקומים; בחרו משושים כדי ליצור מקום נסתר עם כוונת למנחה; בחרו אסימון של בית או ספינה כדי להפוך אותו לחוקר.',
      toolsDesc: 'הגדרות, עקיפות עמוד, מצב, סריקה מחדש של עמודים שהועתקו וכיול הרשת.',
      footer: 'ההוראות המלאות נמצאות בדף המידע "{help}".',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'חקירה משושה אחר משושה ב-Roll20',
      footer: 'לשליטה בלחיצה אחת השתמשו בדף המידע "{deck}".',
      overview: {
        heading: 'סקירה כללית',
        body: 'Hexploration מכסה מפת משושים במשושים אטומים. כשהחבורה מתקדמת, המשושים שהיא עוברת דרכם (ואם תרצו, גם המשושים שסביבה) מוסרים, וכך המפה נחשפת משושה אחר משושה. אפשר להסתיר מיקומים מתחת למשושים, והם מוכרזים כשמוצאים אותם. הכלי עובד במשחקי Jumpgate ו-Legacy, על רשתות Hex (V) ו-Hex (H) בכל גודל.',
        demo: 'צפו בהדגמה קצרה (מגרסה 1)',
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'פתחו עמוד שהרשת שלו מוגדרת ל-Hex (V) או ל-Hex (H).',
          'ציירו צורה אחת או יותר (מצולע, מלבן, אליפסה או ביד חופשית) סביב האזור שברצונכם להסתיר.',
          'בחרו את הצורות ולחצו על "מילוי" בלוח הפקודות (או הקלידו !hexploration fill). הצורות מוחלפות במשושים.',
          'רשות: לפני המילוי, בחרו אסימונים של מקומות חשובים ולחצו על "סימון מיקום". הם מוסתרים מתחת למשושים ומוכרזים כשמגלים אותם.',
          'הזיזו אסימון של שחקן. כל משושה שהוא עובר דרכו, וגם המשושים שבתוך "מרחק ראייה" שלו, נחשפים.',
        ],
      },
      commands: {
        heading: 'פקודות',
        intro:
          'רק המנחה יכול להשתמש בפקודות האלה. רובן פועלות על האובייקטים שנבחרו, והשאר פועלות על העמוד שאתם צופים בו.',
        mods: 'גם מודים אחרים, כמו ScriptCards, יכולים לשלוח את הפקודות האלה. התשובות נשלחות בלחישה למנחה.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      revealing: {
        heading: 'איך החשיפה עובדת',
        points: [
          'רק אסימונים בשכבת האסימונים חושפים משושים. אילו אסימונים נחשבים נקבע בהגדרה "אסימונים חושפים": כברירת מחדל אסימוני שחקנים, כך שהמנחה יכול להזיז מפלצות בלי לחשוף את המפה.',
          'אסימון חושף כל משושה שהוא מכסה (אסימונים גדולים מכסים כמה משושים), וכש"חשיפה לאורך המסלול" פועלת, גם כל משושה במסלול שלאורכו נגרר, כולל נקודות ציון.',
          '"מרחק ראייה" חושף את המשושים שסביב כל אחד מהמשושים האלה, מהקרוב לרחוק. כש"קו ראייה" פועל, משושה לא נחשף כל עוד יש משושה מכוסה בינו לבין האסימון. בדרך כלל המשושים הקרובים נחשפים ראשונים, ולכן בשטח פתוח "קו ראייה" לא משנה דבר: יש לו משמעות רק כש"מרחק ראייה" הוא 2 ומעלה ויש משושים שנשארים מכוסים, כמו שטח שמולא עם "מרחק חשיפת משושים".',
          '"מרחק חשיפת משושים" נשמר על כל משושה ברגע המילוי, לכן הגדירו אותו לפני שממלאים; שינוי מאוחר יותר לא משפיע על משושים שכבר נמצאים במפה. אסימון צריך להיות במרחק של עד מספר המשושים הזה כדי לחשוף אותם, לא משנה כמה רחוק הוא רואה, ועם 0 הם נחשפים רק כשנכנסים אליהם. דוגמה לרכס הרים: הגדירו "מרחק חשיפת משושים" ל-0, מלאו את ההרים, החזירו את ההגדרה ל"ללא", ואז מלאו את השטח שמעבר להם. עם "מרחק ראייה" 3 ו"קו ראייה" פועל, החבורה רואה את השטח הפתוח סביבה, אבל לא את ההרים ולא את מה שמאחוריהם. כל משושה של הר נחשף כשאסימון נכנס אליו.',
          'במצב "הצצה", משושים שבטווח הראייה הופכים לשקופים למחצה במקום להיעלם, ומוסרים כשאסימון נכנס אליהם. משושים במצב הצצה לא חוסמים את "קו ראייה".',
          'Roll20 מצייר את שמות האסימונים, הפסים וההילות מעל המשושים. כש"הסתרת אסימונים מכוסים" פועלת, לאסימון שמתחת למשושה מכוסה נכבים השם, הפסים וההילות שהשחקנים רואים עד שהוא נחשף, כך שמפלצות מוסתרות לא מסגירות את עצמן. אם תדליקו אחד מהם בזמן שהאסימון מכוסה, הוא יישאר מוסתר וידלק כשהאסימון ייחשף.',
          'ה-API לא מדווח על תזוזות שמודים אחרים מבצעים. תזוזות של TokenMod נקלטות אוטומטית; במודים אחרים, בחרו את האסימונים ולחצו על "חקירה", או קראו ל-Hexploration.revealAround(token) מהמוד שלכם.',
        ],
      },
      locations: {
        heading: 'משושים בעלי שם ומיקומים',
        points: [
          '"סימון מיקום" הופך את האסימונים שנבחרו למיקומים נסתרים. אסימון שכבר נמצא מתחת למשושה מוסתר מיד; אחרת הוא מוסתר במילוי הבא שמכסה אותו.',
          'כמו בגרסה 1, גם אסימונים עם סמן המצב white-tower (המגדל הלבן) נחשבים מיקומים בזמן מילוי.',
          'אסימוני מיקום נסתרים מועברים לשכבת המנחה. כשהמשושה שלהם נחשף, הם חוזרים לשכבה שלהם (שכבת האסימונים או שכבת המפה) עם השם גלוי, והגילוי מוכרז.',
          '"מתן שם למשושה" נותן למשושה שם בלי אסימון. השם מוצג למנחה כתווית בשכבת המנחה ומוכרז כשהמשושה נחשף. Jumpgate מצייר את שכבת המנחה מתחת לשכבת החזית, ולכן ב-Jumpgate התוויות נראות רק כש"שכבת המשושים" מוגדרת לשכבת האסימונים.',
          '"הכרזה על תגליות" קובעת אם כולם, רק המנחה או אף אחד לא יראו את ההכרזה. "פינג לתגליות" גם מעביר את התצוגה של השחקנים אל המיקום.',
        ],
      },
      places: {
        heading: 'נעצים, אזורים, מקומות נסתרים וחוקרים',
        points: [
          '"סימון מיקום" עובד גם על נעצי מפה. כל עוד המשושה של הנעץ מכוסה, הנעץ גלוי למנחה בלבד; כשהמשושה נחשף, הנעץ מוצג שוב והכותרת שלו מוכרזת.',
          'אסימון מיקום שמכסה כמה משושים הוא מיקום אזור, כמו כפר או יער. הוא מוסתר מתחת לכל המשושים האלה, וחשיפה של אחד מהם חושפת את האזור כולו.',
          '"מקום נסתר" נותן שם למשושים שנבחרו ומצייר כוונת אדומה מעל כל אחד מהם בשכבת המנחה, כדי שתראו איפה נמצאים המקומות הנסתרים. כשמוצאים מקום הוא מוכרז, והכוונת שלו הופכת לאפורה ונשארת למנחה. "מקום נסתר" עם שם ריק מסיר את המקומות, בין שנמצאו ובין שלא. כמו תוויות השם, ב-Jumpgate הכוונות נראות מעל משושים מכוסים רק כש"שכבת המשושים" מוגדרת לשכבת האסימונים.',
          '"חוקר" מאפשר לאסימונים שנבחרו לחשוף משושים, לא משנה מה הם מייצגים ומי שולט בהם, כך שבית, עגלה, ספינה או סמן של החבורה יכולים לחקור במקום אסימון של דמות. חוקרים יכולים להיות בשכבת האסימונים או בשכבת המפה.',
        ],
      },
      settings: {
        heading: 'הגדרות',
        intro:
          'משנים הגדרות עם !hexploration set (או בכפתור "הגדרות"). את "שכבת המשושים", "אסימונים חושפים" ו"שפה" אפשר לקבוע גם בדף ההגדרות של המוד.',
        colKey: 'מפתח',
        colName: 'הגדרה',
        colDesc: 'תיאור',
        perPage: '(ניתן לקבוע לכל עמוד.)',
      },
      jumpgate: {
        heading: 'Jumpgate ו-Legacy',
        points: [
          'Hexploration מזהה באיזה מנוע המשחק משתמש ומצייר את סוג הצורה המתאים. אפשר למלא צורות שצוירו בכל אחד משני העורכים.',
          'כש"שכבת המשושים" מוגדרת ל"אוטומטי", המשושים מצוירים בשכבת החזית, מעל האסימונים, כך שהשחקנים לא רואים מה מתחתם. אם שכבת החזית לא זמינה, נעשה שימוש בשכבת האסימונים במקומה.',
          'Jumpgate מצייר משושים משוכללים מבחינה מתמטית, שצורתם שונה מעט ממשושי Legacy. אם המשושים לא מתיישרים עם הרשת של העמוד, הצמידו אסימון למרכז של משושה, בחרו בו ולחצו על "כיול". כדי לתקן גם את גודל המשושה, בחרו שני אסימונים במשושים סמוכים באותה שורה (Hex V) או עמודה (Hex H).',
          'כשמעתיקים עמוד או משחק, המשושים מקבלים מזהים חדשים. הפעילו "סריקה מחדש" בעמוד כדי לאתר אותם שוב, יחד עם תוויות השם ואסימוני המיקום שלהם.',
        ],
      },
      upgrading: {
        heading: 'שדרוג מגרסה 1',
        points: [
          'גרסה 2 כבר לא צריכה את PathMath, MatrixMath, Vector Math או HTML Builder. אפשר להסיר אותם, אלא אם מוד אחר משתמש בהם.',
          'מפות משושים, שמות, אסימוני מיקום והגדרות קיימים משודרגים אוטומטית בהפעלה הראשונה.',
          'הפקודות של גרסה 1, כולל המאקרו Hexploration_menu, ממשיכות לעבוד.',
          'בגרסה 1 כל אסימון שייצג דמות יכול היה לחשוף משושים. כדי לשמור על ההתנהגות הזאת, הגדירו את "אסימונים חושפים" ל"אסימוני דמויות".',
        ],
        colV1: 'פקודה בגרסה 1',
        colV2: 'פקודה בגרסה 2',
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'שום דבר לא קורה כשאסימון זז: בדקו שהאסימון נמצא בשכבת האסימונים ומתאים להגדרה "אסימונים חושפים", ושיש משושים בעמוד (!hexploration status).',
          'המשושים לא מיושרים עם הרשת: השתמשו ב"כיול", ואז בדקו עם אסימון על כמה משושים במקומות שונים במפה.',
          'משושים הפסיקו להיחשף אחרי העתקת עמוד או משחק: הפעילו "סריקה מחדש" בעמוד.',
          'המילוי מודיע שאין באזור מרכזי משושים: הצורה חייבת להכיל את המרכז של משושה אחד לפחות.',
          'בכל בעיה אחרת, בדקו את היומן של מסוף ה-API וצרפו את ההודעות שלו כשאתם מבקשים עזרה.',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'בוחרים שפה עם !hexploration set language. השפות הזמינות:',
        switch: 'לחצו על קוד כדי לעבור לשפה הזאת.',
        colLanguage: 'שפה',
        colNative: 'שם בשפת המקור',
        colCode: 'קוד',
      },
      credits: {
        heading: 'קרדיטים',
        original: 'המוד המקורי מאת',
        maintainer: 'גרסה 2 מתוחזקת על ידי',
        marketplace: 'חבילות האמנות של Ada ב-Roll20 Marketplace',
        support:
          'מצאתם באג או שיש לכם רעיון? פרסמו בפורום ה-Mod של Roll20 או פתחו issue ב-GitHub, וצרפו את ההודעות מהיומן של מסוף ה-API.',
      },
    },
  };

  const TRANSLATION$b = {
    welcome: {
      body: 'A **Hexploration {version}** készen áll. Rajzoljon alakzatokat az elrejtendő terület fölé, jelölje ki őket, és kattintson a „Kitöltés” gombra. A „{deck}” tájékoztatóban minden parancshoz van egy gomb.',
    },
    ready: {
      body: 'A **Hexploration {version}** készen áll.',
      hint: 'Ha az API-homokozó minden indításakor rövid „kész” kártyát szeretne látni, kapcsolja be a beállításokban ezt: „{setting}”.',
    },
    titles: {
      ready: 'A Hexploration készen áll.',
      settings: 'Hexploration-beállítások',
      languages: 'Válasszon nyelvet',
      pageSettings: 'Oldalbeállítások: {page}',
      status: 'Hexploration-állapot: {page}',
      help: 'Hexploration-parancsok',
      confirm: 'Erősítse meg',
    },
    discovery: {
      title: 'Helyszín felfedezve',
    },
    menu: {
      draw: 'Rajzolás',
      reveal: 'Felfedés és lefedés',
      locations: 'Helyszínek',
      tools: 'Eszközök',
      layerInUse: 'Az új hatszögek erre a rétegre kerülnek: {layer}.',
      pageSettingsHelp:
        'Ezek a beállítások csak erre az oldalra vonatkoznak. A ★ jelű beállítások felülbírálják a globális beállításokat.',
    },
    buttons: {
      fill: 'Kitöltés',
      fillInverse: 'Inverz kitöltés',
      undo: 'Kitöltés visszavonása',
      reveal: 'Felfedés',
      conceal: 'Lefedés',
      explore: 'Felderítés',
      revealPage: 'Oldal felfedése',
      resetPage: 'Oldal ürítése',
      mark: 'Helyszín megjelölése',
      unmark: 'Jelölés törlése',
      name: 'Hatszög elnevezése',
      place: 'Rejtett hely',
      explorer: 'Felfedező',
      explorerOff: 'Nem felfedező',
      settings: 'Beállítások',
      pageSettings: 'Oldal beállításai',
      status: 'Állapot',
      rescan: 'Újraszkennelés',
      calibrate: 'Kalibrálás',
      calibrateReset: 'Kalibrálás törlése',
      help: 'Súgó',
      menu: 'Menü',
      clearOverrides: 'Felülbírálások törlése',
      confirmReset: 'Igen, minden hatszög eltávolítása',
      hideReady: 'Elrejtés betöltéskor',
      deck: 'Parancspult',
    },
    prompts: {
      name: 'A helyszín neve (a név törléséhez hagyja üresen)',
      place: 'A hely neve (a hely eltávolításához hagyja üresen)',
    },
    values: {
      on: 'Be',
      off: 'Ki',
      none: 'Nincs',
      hexLayer: {
        auto: 'Automatikus (előtér, ha elérhető)',
        foreground: 'előtérréteg',
        objects: 'tokenréteg',
      },
      revealBy: {
        players: 'Játékostokenek',
        characters: 'Karaktertokenek',
        all: 'Minden token',
      },
      revealMode: {
        clear: 'Eltávolítás',
        glimpse: 'Bepillantás',
      },
      announce: {
        all: 'Mindenki',
        gm: 'Csak a KM',
        off: 'Ki',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Kitöltés',
        fillInverse: 'Inverz kitöltés',
        conceal: 'Lefedés',
      },
    },
    settings: {
      language: {
        label: 'Nyelv',
        desc: 'A menük, üzenetek és tájékoztatók nyelve.',
      },
      hexLayer: {
        label: 'Hatszögréteg',
        desc: 'Melyik rétegre kerülnek az új hatszögek. Az „Automatikus” az előtérréteggel próbálkozik (a tokenek fölött), és ha a játék ezt nem támogatja, a tokenréteget használja.',
      },
      fillColor: {
        label: 'Kitöltés színe',
        desc: 'Az új hatszögek színe. Áttetsző hatszögekhez használjon rgba() színt, például rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Szegély színe',
        desc: 'Az új hatszögek szegélyének színe.',
      },
      labelColor: {
        label: 'Címkék színe',
        desc: 'Az elnevezett hatszögeken lévő, csak a KM által látható névcímkék színe.',
      },
      glimpseColor: {
        label: 'Bepillantás színe',
        desc: 'Az a szín, amelyre a hatszögek bepillantáskor váltanak („Bepillantás” felfedési mód). Használjon áttetsző rgba() színt.',
      },
      strokeWidth: {
        label: 'Szegély vastagsága',
        desc: 'Az új hatszögek szegélyének vastagsága pixelben (0–20).',
      },
      maxDistance: {
        label: 'Hatszög felfedési távolsága',
        desc: 'A kitöltéskor a hatszögekbe kerül, ezért kitöltés előtt állítsa be: a későbbi módosítás nem hat a térképen már meglévő hatszögekre. A tokennek legfeljebb ennyi hatszögnyire kell lennie, hogy felfedje őket, bármilyen messzire lát is; 0 esetén csak akkor fedődnek fel, ha egy token belép beléjük. Hegyekhez vagy erdőkhöz hasznos. Ha nem kíván korlátot, hagyja üresen.',
      },
      revealDistance: {
        label: 'Látótávolság',
        desc: 'Hány hatszög fedődik fel egy mozgó token körül (0–20). 0 esetén csak azok a hatszögek, amelyeken a token áthalad.',
      },
      lineOfSight: {
        label: 'Látóvonal',
        desc: 'Ha be van kapcsolva, a lefedve maradó hatszögek (például a „Hatszög felfedési távolsága” beállítással kitöltött hegyek) eltakarják a mögöttük lévő hatszögeket. Csak akkor számít, ha a „Látótávolság” legalább 2.',
      },
      revealPath: {
        label: 'Felfedés az útvonal mentén',
        desc: 'Ha be van kapcsolva, minden hatszög felfedődik, amelyen a token húzás közben áthalad (az útpontokat is beleértve), nem csak az, ahol megáll.',
      },
      revealBy: {
        label: 'Felfedő tokenek',
        desc: 'Mely tokenek fedik fel a hatszögeket a tokenrétegen: a játékos által irányított tokenek, a bármely karaktert ábrázoló tokenek vagy minden token.',
      },
      revealMode: {
        label: 'Felfedési mód',
        desc: '„Eltávolítás” módban a látótávolságon belüli hatszögek eltűnnek. „Bepillantás” módban helyette áttetszővé válnak, és csak akkor tűnnek el, amikor egy token belép beléjük.',
      },
      announce: {
        label: 'Felfedezések bejelentése',
        desc: 'Ki látja a csevegőüzenetet, amikor egy elnevezett helyszínt felfedeznek.',
      },
      pingDiscoveries: {
        label: 'Felfedezések pingelése',
        desc: 'Ha be van kapcsolva, egy elnevezett helyszín felfedezésekor egy ping a játékosok nézetét a helyszínre viszi.',
      },
      showReadyMessage: {
        label: 'Kész-üzenet megjelenítése betöltéskor',
        desc: 'Az API-homokozó minden indításakor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
      },
      hideCoveredTokens: {
        label: 'Lefedett tokenek elrejtése',
        desc: 'A Roll20 a neveket, sávokat és aurákat a hatszögek fölé rajzolja. Ha be van kapcsolva, a lefedett hatszög alatti tokenek játékosok által látható neve, sávjai és aurái kikapcsolnak, majd a hatszög felfedésekor újra bekapcsolnak.',
      },
    },
    status: {
      engine: 'Játékmotor',
      grid: 'Rács',
      layer: 'Hatszögréteg',
      hexes: 'Hatszögek',
      named: 'Elnevezett hatszögek',
      icons: 'Helyszíntokenek',
      areas: 'Területi helyszínek',
      places: 'Rejtett helyek',
      foundPlaces: 'Megtalált helyek',
      explorers: 'Felfedező tokenek',
      glimpsed: 'Bepillantott hatszögek',
      pending: 'Kitöltésre váró helyszínek',
      calibrated: 'Kalibrálva',
      overrides: 'Oldalszintű felülbírálások',
      undo: 'Visszavonható',
    },
    messages: {
      filled:
        'Kitöltés kész. Rajzolt hatszögek: {created}. Átstílusozva: {restyled}. Elrejtett helyszínek: {icons}.',
      revealed: 'Felfedett hatszögek: {count}.',
      revealedPage: 'Az oldal minden hatszöge felfedve ({count}).',
      confirmReset:
        'Eltávolítja az összes hatszöget erről az oldalról: „{page}” ({count})? A rejtett helyszínek visszakerülnek a saját rétegükre. A „Kitöltés visszavonása” ezt nem tudja visszacsinálni.',
      resetPage: 'Az oldalról eltávolított hatszögek: {count}.',
      undone:
        'Az utolsó kitöltés visszavonva. Eltávolított hatszögek: {removed}. Visszaállított stílusú hatszögek: {restored}.',
      named: '„{name}” nevű hatszögek: {count}.',
      unnamed: 'Törölt nevek: {count}.',
      marked:
        'Meglévő hatszögekbe rejtett helyszínek: {attached}. A következő, őket lefedő kitöltésre várnak: {pending}.',
      unmarked: 'Tokenek, amelyek már nem helyszínek: {count}.',
      placed: '„{name}” nevű rejtett helyek: {count}. Célkereszteik a KM-rétegen vannak.',
      placesRemoved: 'Eltávolított rejtett helyek: {count}.',
      explorersSet: 'Felfedező tokenek: {count}. Felfedett hatszögek: {revealed}.',
      explorersCleared: 'Tokenek, amelyek már nem felfedezők: {count}.',
      settingChanged: '„{setting}” új értéke: {value}.',
      rescanned:
        'Az újraszkennelés befejeződött. Megtartva: {kept}. Átvéve: {adopted}. Áthelyezve: {moved}. Hiányzó és elfelejtett: {dropped}. Újra összekapcsolt címkék: {labels}. Újra összekapcsolt helyszíntokenek: {icons}.',
      calibrated:
        'Rács kalibrálva (oszloplépés {colStep}px, sorlépés {rowStep}px). Újraszkennelés: megtartva {kept}, áthelyezve {moved}, átvéve {adopted}.',
      calibrationReset:
        'Kalibrálás törölve. Újraszkennelés: megtartva {kept}, áthelyezve {moved}, átvéve {adopted}.',
      journalRebuilt: 'A „{help}” és a „{deck}” tájékoztató újra elkészült.',
      migrated:
        'A Hexploration 1.x hatszögtérképei frissültek. Ha ezt a játékot Legacy játékból másolták, futtassa az „Újraszkennelés” parancsot minden hatszögtérkép-oldalon.',
      pruned:
        'Mentett hatszögek, amelyek már nem léteznek, és törlődtek a nyilvántartásból: {dropped}. Ha ezt a játékot vagy oldalt másolták, futtassa az „Újraszkennelés” parancsot az oldalon, hogy újra megtalálja a hatszögeit.',
    },
    warnings: {
      foregroundUnavailable:
        'Ez a játék nem támogatja az előtérrétegre való rajzolást, ezért a hatszögek a tokenrétegre kerültek.',
      someFailed: 'Nem rajzolható hatszögek: {count}. A részleteket az API-konzolon találja.',
    },
    errors: {
      noPage: 'Nem található az oldal, amelyen dolgozni kellene.',
      notHex: 'Ez az oldal nem használ hatszögrácsot.',
      noPolygons: 'Jelöljön ki egy vagy több rajzolt alakzatot a kitöltéshez.',
      emptyArea: 'A kijelölt terület egyetlen hatszögközéppontot sem tartalmaz.',
      tooMany: 'Ez egyszerre túl sok hatszöget hozna létre ({count}).',
      nothingToConceal: 'Jelölje ki a lefedendő rajzolt alakzatokat vagy tokeneket.',
      nothingToReveal: 'Jelölje ki a felfedendő hatszögeket, rajzolt alakzatokat vagy tokeneket.',
      noTokens: 'Először jelöljön ki egy vagy több tokent.',
      noLocations: 'Először jelöljön ki egy vagy több tokent vagy térképtűt.',
      noHexes: 'Először jelöljön ki egy vagy több hatszöget (vagy hatszögön álló tokent).',
      nothingToUndo: 'Nincs visszavonható kitöltés.',
      unknownCommand: 'Ismeretlen parancs: {command}',
      unknownSetting: 'Ismeretlen beállítás: {key}',
      unknownPageSetting: 'Oldalanként megadható beállítások: {keys}',
      invalidValue: 'A „{value}” nem érvényes érték ehhez: {key}.',
      calibrateNeedsTokens: 'Jelöljön ki egy vagy két, hatszögközéppontra illesztett tokent.',
      calibrateFailed: 'Ezekkel a tokenekkel nem lehet kalibrálni.',
      unexpected: 'Hiba történt: {message}',
    },
    hints: {
      noPage:
        'Nyissa meg azt az oldalt, amelyen dolgozni szeretne, vagy jelöljön ki rajta valamit.',
      notHex: 'Az oldalbeállításokban állítsa az oldal rácsát Hex (V) vagy Hex (H) értékre.',
      noPolygons:
        'Rajzoljon sokszöget, téglalapot, ellipszist vagy szabadkézi alakzatot a terület köré, jelölje ki, majd próbálja újra.',
      emptyArea: 'Rajzoljon nagyobb alakzatot, vagy ellenőrizze az oldal rácsbeállításait.',
      tooMany: 'Töltsön ki kisebb területet, vagy ossza fel több alakzatra.',
      noHexes:
        'A hatszögek az előtérrétegen vagy a tokenrétegen vannak; a kijelölésükhöz váltson arra a rétegre.',
      unknownCommand: 'A parancsok listájához írja be: !hexploration help.',
      unknownSetting: 'Az összes beállítás megtekintéséhez írja be: !hexploration set.',
      calibrateNeedsTokens:
        'Illesszen egy tokent egy hatszög közepére, és jelölje ki. Ha a hatszögméretet is javítani szeretné, jelöljön ki egy második tokent is, amely ugyanabban a sorban (Hex V) vagy oszlopban (Hex H) egy szomszédos hatszögre van illesztve.',
      calibrateFailed:
        'A két tokennek ugyanabban a sorban (Hex V) vagy ugyanabban az oszlopban (Hex H) kell lennie, egymástól legalább egy hatszögnyire.',
      unexpected: 'A részletek az API-konzol naplójában találhatók.',
    },
    help: {
      menu: 'A menü megjelenítése.',
      fill: 'A kijelölt rajzolt alakzatok lefedése hatszögekkel.',
      fillInverse: 'Az egész oldal lefedése, a kijelölt alakzatok belsejét kivéve.',
      undo: 'Az utolsó kitöltés, inverz kitöltés vagy lefedés visszavonása, és az általa felhasznált alakzatok visszaállítása.',
      reveal:
        'A kijelölt hatszögek, valamint a kijelölt alakzatok és tokenek alatti hatszögek felfedése.',
      revealPage: 'Az oldal minden hatszögének felfedése bejelentések nélkül.',
      conceal: 'A kijelölt alakzatok és tokenek alatti terület újbóli lefedése hatszögekkel.',
      explore: 'Felfedés a kijelölt tokenek körül, mintha éppen oda léptek volna.',
      resetPage: 'Az oldal összes hatszögének eltávolítása (előbb rákérdez).',
      name: 'A kijelölt hatszögek vagy a kijelölt tokenek alatti hatszögek elnevezése. A név törléséhez hagyja üresen.',
      mark: 'A kijelölt tokenek rejtett helyszínné alakítása.',
      unmark: 'A kijelölt tokenek többé nem rejtett helyszínek.',
      place:
        'A kijelölt hatszögek (vagy a kijelölt tokenek vagy tűk alatti hatszögek) rejtett hellyé tétele, amelyet célkereszt jelöl a KM-rétegen. Eltávolításukhoz hagyja üresen a nevet.',
      explorer:
        'A kijelölt tokenek felfedhetnek hatszögeket, bármit ábrázolnak is: házat, szekeret, hajót vagy csapatjelzőt.',
      explorerOff: 'A kijelölt tokenek többé nem felfedezők.',
      set: 'Egy beállítás módosítása, vagy az összes beállítás megjelenítése.',
      pageSet: 'Egy felfedési beállítás felülbírálása csak az aktuális oldalon.',
      pageClear: 'Az aktuális oldal felülbírálásainak törlése.',
      rescan: 'Az oldal hatszöglistájának újraépítése, például egy oldal vagy játék másolása után.',
      calibrate:
        'A hatszögrács igazítása egy vagy két kijelölt, hatszögközéppontra illesztett tokenhez.',
      calibrateReset: 'Az aktuális oldal kalibrálásának törlése.',
      status: 'Megmutatja, mit tud a Hexploration az aktuális oldalról.',
      journal: 'A „Súgó” és a „Parancspult” tájékoztató újraépítése.',
      help: 'Ez a lista.',
      handout: 'A teljes útmutató a „{name}” tájékoztatóban található.',
    },
    deck: {
      drawDesc:
        'Rajzoljon alakzatokat egy terület köré, jelölje ki őket, majd töltse ki. A „Kitöltés visszavonása” visszacsinálja az utolsó kitöltést.',
      revealDesc:
        'Jelöljön ki hatszögeket, alakzatokat vagy tokeneket a felfedésükhöz vagy újbóli lefedésükhöz. A „Felderítés” úgy fed fel a kijelölt tokenek körül, mintha oda léptek volna.',
      placesDesc:
        'Jelöljön ki tokeneket vagy tűket, hogy helyszínként elrejtse őket; jelöljön ki hatszögeket egy KM-célkeresztes rejtett helyhez; jelöljön ki egy ház- vagy hajótokent, hogy felfedezővé tegye.',
      toolsDesc:
        'Beállítások, oldalszintű felülbírálások, állapot, a másolt oldalak újraszkennelése és a rács kalibrálása.',
      footer: 'A teljes útmutatót a „{help}” tájékoztatóban találja.',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Hatszögről hatszögre haladó felfedezés a Roll20-ban',
      footer: 'Az egykattintásos vezérléshez használja a „{deck}” tájékoztatót.',
      overview: {
        heading: 'Áttekintés',
        body: 'A Hexploration átlátszatlan hatszögekkel fedi le a hatszögtérképet. Ahogy a csapat halad, eltűnnek azok a hatszögek, amelyeken áthalad (és ha szeretné, a körülötte lévők is), így a térkép hatszögről hatszögre tárul fel. A hatszögek alá rejtett helyszíneket tehet, amelyeket megtalálásukkor a mod bejelent. Jumpgate és Legacy játékokban is működik, bármekkora Hex (V) és Hex (H) rácson.',
        demo: 'Rövid bemutató (az 1-es verzióból)',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Nyisson meg egy oldalt, amelynek rácsa Hex (V) vagy Hex (H).',
          'Rajzoljon egy vagy több alakzatot (sokszöget, téglalapot, ellipszist vagy szabadkézi alakzatot) az elrejtendő terület köré.',
          'Jelölje ki az alakzatokat, és kattintson a „Parancspult” „Kitöltés” gombjára (vagy írja be: !hexploration fill). Az alakzatok helyére hatszögek kerülnek.',
          'Nem kötelező: kitöltés előtt jelölje ki a fontos helyek tokenjeit, és kattintson a „Helyszín megjelölése” gombra. Ezek a hatszögek alá kerülnek, és felfedezésükkor a mod bejelenti őket.',
          'Mozgasson egy játékostokent. Minden hatszög, amelyen áthalad, és a „Látótávolság” határán belüli hatszögek felfedődnek.',
        ],
      },
      commands: {
        heading: 'Parancsok',
        intro:
          'Ezeket a parancsokat csak a KM használhatja. A legtöbb a kijelölt objektumokra hat, a többi az éppen megtekintett oldalra.',
        mods: 'Más modok, például a ScriptCards is küldhetik ezeket a parancsokat. A válaszokat a KM kapja meg suttogva.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      revealing: {
        heading: 'Hogyan működik a felfedés',
        points: [
          'Csak a tokenrétegen lévő tokenek fednek fel hatszögeket. Hogy mely tokenek számítanak, azt a „Felfedő tokenek” beállítás határozza meg: alapértelmezés szerint a játékosok tokenjei, így a KM a térkép felfedése nélkül mozgathatja a szörnyeket.',
          'Egy token felfed minden hatszöget, amelyet elfoglal (a nagy tokenek többet is), és ha a „Felfedés az útvonal mentén” be van kapcsolva, az útvonal minden hatszögét is, amelyen végighúzták, az útpontokat is beleértve.',
          'A „Látótávolság” ezeknek a hatszögeknek a környékét fedi fel, a legközelebbiekkel kezdve. Ha a „Látóvonal” be van kapcsolva, egy hatszög nem fedődik fel, amíg közte és a token között lefedett hatszög van. A közelebbi hatszögek általában előbb fedődnek fel, így nyílt terepen a „Látóvonal” semmin sem változtat: csak akkor számít, ha a „Látótávolság” legalább 2, és vannak lefedve maradó hatszögek, például a „Hatszög felfedési távolsága” beállítással kitöltött terep.',
          'A „Hatszög felfedési távolsága” kitöltéskor kerül az egyes hatszögekbe, ezért kitöltés előtt állítsa be; a későbbi módosítás nem hat a térképen már meglévő hatszögekre. A tokennek legfeljebb ennyi hatszögnyire kell lennie, hogy felfedje őket, bármilyen messzire lát is, 0 esetén pedig csak akkor fedődnek fel, ha egy token belép beléjük. Egy hegylánchoz: állítsa a „Hatszög felfedési távolsága” értékét 0-ra, töltse ki a hegyeket, törölje az értéket (korlát nélkül), majd töltse ki a mögöttük lévő vidéket. 3-as „Látótávolság” és bekapcsolt „Látóvonal” mellett a csapat látja a körülötte lévő nyílt terepet, de a hegyeket és azt, ami mögöttük van, nem. Minden hegyi hatszög akkor fedődik fel, amikor egy token belép bele.',
          '„Bepillantás” módban a látótávolságon belüli hatszögek nem tűnnek el, hanem áttetszővé válnak, és akkor tűnnek el, amikor egy token belép beléjük. A bepillantott hatszögek nem takarják el a kilátást a „Látóvonal” számára.',
          'A Roll20 a tokenek nevét, sávjait és auráit a hatszögek fölé rajzolja. Ha a „Lefedett tokenek elrejtése” be van kapcsolva, a lefedett hatszög alatti token játékosok által látható neve, sávjai és aurái kikapcsolnak, amíg fel nem fedik, így a rejtett szörnyek nem árulják el magukat. Ha ezek közül valamelyiket bekapcsolja, amíg a token le van fedve, rejtve marad, és a token felfedésekor kapcsol be.',
          'Az API nem jelzi a más modok által végzett mozgatásokat. A TokenMod mozgatásait a mod automatikusan észleli; más modok esetén jelölje ki a tokeneket, és kattintson a „Felderítés” gombra, vagy hívja meg a Hexploration.revealAround(token) függvényt a saját modjából.',
        ],
      },
      locations: {
        heading: 'Elnevezett hatszögek és helyszínek',
        points: [
          'A „Helyszín megjelölése” a kijelölt tokeneket rejtett helyszínekké alakítja. A már hatszög alatt lévő token azonnal elrejtőzik; a többit a következő, őket lefedő kitöltés rejti el.',
          'A „white-tower” (fehér torony) állapotjelzővel ellátott tokeneket kitöltéskor szintén helyszínként kezeli, ahogy az 1-es verzió is.',
          'A rejtett helyszínek tokenjei a KM-rétegre kerülnek. Amikor a hatszögük felfedődik, látható névvel visszatérnek a saját rétegükre (token- vagy térképréteg), és a felfedezésüket a mod bejelenti.',
          'A „Hatszög elnevezése” token nélkül ad nevet egy hatszögnek. A nevet a KM címkeként látja a KM-rétegen, és a hatszög felfedésekor a mod bejelenti. A Jumpgate a KM-réteget az előtérréteg alá rajzolja, ezért Jumpgate-ben a címkék csak akkor látszanak, ha a „Hatszögréteg” értéke tokenréteg.',
          'A „Felfedezések bejelentése” határozza meg, hogy mindenki, csak a KM vagy senki sem látja a bejelentést. A „Felfedezések pingelése” ráadásul a játékosok nézetét is a helyszínre viszi.',
        ],
      },
      places: {
        heading: 'Tűk, területek, rejtett helyek és felfedezők',
        points: [
          'A „Helyszín megjelölése” térképtűkön is működik. Amíg a tű hatszöge le van fedve, a tűt csak a KM látja; amikor a hatszög felfedődik, a tű újra megjelenik, és a mod bejelenti a címét.',
          'Az a helyszíntoken, amely több hatszöget foglal el, területi helyszín, például egy falu vagy egy erdő. Mindegyik ilyen hatszög alatt rejtve van, és bármelyikük felfedése az egész területet felfedi.',
          'A „Rejtett hely” elnevezi a kijelölt hatszögeket, és mindegyik fölé piros célkeresztet rajzol a KM-rétegen, hogy lássa, hol vannak a rejtett helyek. Amikor egy helyet megtalálnak, a mod bejelenti, a célkeresztje pedig szürkévé válik, és a KM számára megmarad. Az üres nevű „Rejtett hely” eltávolítja a helyeket, akár megtalálták őket, akár nem. A névcímkékhez hasonlóan a célkeresztek is csak akkor látszanak Jumpgate-ben a lefedett hatszögek fölött, ha a „Hatszögréteg” értéke tokenréteg.',
          'A „Felfedező” lehetővé teszi, hogy a kijelölt tokenek felfedjenek hatszögeket, bármit ábrázolnak és bárki irányítja is őket, így karaktertoken helyett egy ház, szekér, hajó vagy csapatjelző is felfedezhet. A felfedezők lehetnek a tokenrétegen vagy a térképrétegen.',
        ],
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'A beállításokat a !hexploration set paranccsal (vagy a „Beállítások” gombbal) módosíthatja. A „Hatszögréteg”, a „Felfedő tokenek” és a „Nyelv” a mod beállítási oldalán is megadható.',
        colKey: 'Kulcs',
        colName: 'Beállítás',
        colDesc: 'Leírás',
        perPage: '(Oldalanként is megadható.)',
      },
      jumpgate: {
        heading: 'Jumpgate és Legacy',
        points: [
          'A Hexploration megállapítja, hogy a játék melyik motort használja, és a megfelelő fajta alakzatot rajzolja. Bármelyik szerkesztőben rajzolt alakzatok kitölthetők.',
          'Ha a „Hatszögréteg” értéke „Automatikus”, a hatszögek az előtérrétegre, a tokenek fölé kerülnek, így a játékosok nem látják, mi van alattuk. Ha az előtérréteg nem érhető el, a mod helyette a tokenréteget használja.',
          'A Jumpgate matematikailag szabályos hatszögeket rajzol, amelyek alakja kissé eltér a Legacy hatszögekétől. Ha a hatszögek nem illeszkednek az oldal rácsához, illesszen egy tokent egy hatszög közepére, jelölje ki, majd kattintson a „Kalibrálás” gombra. Ha a hatszögméretet is javítani szeretné, jelöljön ki két tokent ugyanazon sor (Hex V) vagy oszlop (Hex H) szomszédos hatszögeiben.',
          'Amikor egy oldalt vagy játékot lemásolnak, a hatszögei új azonosítókat kapnak. Futtassa az „Újraszkennelés” parancsot az oldalon, hogy a mod újra megtalálja őket a névcímkéikkel és helyszíntokenjeikkel együtt.',
        ],
      },
      upgrading: {
        heading: 'Frissítés az 1-es verzióról',
        points: [
          'A 2-es verziónak már nincs szüksége a PathMath, MatrixMath, Vector Math és HTML Builder modokra. Eltávolíthatja őket, hacsak egy másik mod nem használja őket.',
          'A meglévő hatszögtérképek, nevek, helyszíntokenek és beállítások az első indításkor automatikusan frissülnek.',
          'Az 1-es verzió parancsai, beleértve a Hexploration_menu makrót is, továbbra is működnek.',
          'Az 1-es verzióban bármely karaktert ábrázoló token felfedhetett hatszögeket. Ha ezt meg szeretné tartani, állítsa a „Felfedő tokenek” beállítást „Karaktertokenek” értékre.',
        ],
        colV1: 'Parancs (1-es verzió)',
        colV2: 'Parancs (2-es verzió)',
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'Semmi sem történik, amikor egy token mozog: ellenőrizze, hogy a token a tokenrétegen van-e, megfelel-e a „Felfedő tokenek” beállításnak, és vannak-e hatszögek az oldalon (!hexploration status).',
          'A hatszögek el vannak csúszva a rácshoz képest: használja a „Kalibrálás” gombot, majd ellenőrizze egy tokennel néhány hatszögön a térkép különböző részein.',
          'Egy oldal vagy játék másolása után a hatszögek nem fedődnek fel: futtassa az „Újraszkennelés” parancsot az oldalon.',
          'A „Kitöltés” azt jelzi, hogy a területen nincs hatszögközéppont: az alakzatnak legalább egy hatszög középpontját tartalmaznia kell.',
          'Minden más esetben ellenőrizze az API-konzol naplóját, és segítségkéréskor mellékelje az üzeneteit.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'Nyelvet a !hexploration set language paranccsal választhat. Elérhető nyelvek:',
        switch: 'Kattintson egy kódra az adott nyelvre váltáshoz.',
        colLanguage: 'Nyelv',
        colNative: 'Saját név',
        colCode: 'Kód',
      },
      credits: {
        heading: 'Készítők',
        original: 'Az eredeti mod szerzője:',
        maintainer: 'A 2-es verzió karbantartója:',
        marketplace: 'Ada grafikai csomagjai a Roll20 Marketplace-en',
        support:
          'Ha hibát talál, vagy ötlete van, írjon a Roll20 fórum Mods részlegébe, vagy nyisson hibajegyet (issue) a GitHubon, és mellékelje az API-konzol naplójának üzeneteit.',
      },
    },
  };

  const TRANSLATION$a = {
    welcome: {
      body: "**Hexploration {version}** è pronto. Disegna delle forme sopra l'area da nascondere, selezionale e fai clic su Riempi. La dispensa «{deck}» ha un pulsante per ogni comando.",
    },
    ready: {
      body: '**Hexploration {version}** è pronto.',
      hint: "Per vedere una breve scheda di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    titles: {
      ready: 'Hexploration è pronto.',
      settings: 'Impostazioni di Hexploration',
      languages: 'Scegli una lingua',
      pageSettings: 'Impostazioni pagina: {page}',
      status: 'Stato di Hexploration: {page}',
      help: 'Comandi di Hexploration',
      confirm: 'Conferma',
    },
    discovery: {
      title: 'Località scoperta',
    },
    menu: {
      draw: 'Disegna',
      reveal: 'Rivela e nascondi',
      locations: 'Località',
      tools: 'Strumenti',
      layerInUse: 'I nuovi esagoni vengono disegnati sul {layer}.',
      pageSettingsHelp:
        'Queste impostazioni valgono solo per questa pagina. Le impostazioni contrassegnate con ★ hanno la precedenza su quelle globali.',
    },
    buttons: {
      fill: 'Riempi',
      fillInverse: 'Riempi al contrario',
      undo: 'Annulla riempimento',
      reveal: 'Rivela',
      conceal: 'Nascondi',
      explore: 'Esplora',
      revealPage: 'Rivela pagina',
      resetPage: 'Svuota pagina',
      mark: 'Segna località',
      unmark: 'Togli segno',
      name: 'Nomina esagono',
      place: 'Luogo nascosto',
      explorer: 'Esploratore',
      explorerOff: 'Non esploratore',
      settings: 'Impostazioni',
      pageSettings: 'Impostazioni pagina',
      status: 'Stato',
      rescan: 'Riscansiona',
      calibrate: 'Calibra',
      calibrateReset: 'Togli calibrazione',
      help: 'Aiuto',
      menu: 'Menu',
      clearOverrides: 'Cancella eccezioni',
      confirmReset: 'Sì, rimuovi tutti gli esagoni',
      hideReady: 'Nascondi al caricamento',
      deck: 'Plancia comandi',
    },
    prompts: {
      name: 'Nome della località (lascia vuoto per cancellarlo)',
      place: 'Nome del luogo (lascia vuoto per rimuovere il luogo)',
    },
    values: {
      on: 'Attivo',
      off: 'Disattivo',
      none: 'Nessuno',
      hexLayer: {
        auto: 'Automatico (primo piano se disponibile)',
        foreground: 'livello in primo piano',
        objects: 'livello dei segnalini',
      },
      revealBy: {
        players: 'Segnalini dei giocatori',
        characters: 'Segnalini dei personaggi',
        all: 'Tutti i segnalini',
      },
      revealMode: {
        clear: 'Elimina',
        glimpse: 'Intravedi',
      },
      announce: {
        all: 'Tutti',
        gm: 'Solo il Master',
        off: 'Disattivo',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Riempi',
        fillInverse: 'Riempi al contrario',
        conceal: 'Nascondi',
      },
    },
    settings: {
      language: {
        label: 'Lingua',
        desc: 'Lingua di menu, messaggi e dispense.',
      },
      hexLayer: {
        label: 'Livello degli esagoni',
        desc: 'Livello su cui vengono disegnati i nuovi esagoni. Automatico prova il livello in primo piano (sopra i segnalini) e ripiega sul livello dei segnalini se la partita non lo supporta.',
      },
      fillColor: {
        label: 'Colore di riempimento',
        desc: 'Colore dei nuovi esagoni. Usa rgba() per esagoni semitrasparenti, ad esempio rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Colore del bordo',
        desc: 'Colore del contorno dei nuovi esagoni.',
      },
      labelColor: {
        label: 'Colore delle etichette',
        desc: 'Colore delle etichette con i nomi, visibili solo al Master, sugli esagoni con nome.',
      },
      glimpseColor: {
        label: 'Colore intravisto',
        desc: 'Colore che assumono gli esagoni nella modalità di rivelazione Intravedi. Usa un colore rgba() semitrasparente.',
      },
      strokeWidth: {
        label: 'Spessore del bordo',
        desc: 'Spessore del contorno dei nuovi esagoni, in pixel (da 0 a 20).',
      },
      maxDistance: {
        label: 'Distanza di rivelazione',
        desc: 'Viene salvata negli esagoni al momento del riempimento, quindi impostala prima di riempire: cambiarla dopo non ha effetto sugli esagoni già sulla mappa. Un segnalino deve trovarsi entro questo numero di esagoni per rivelarli, per quanto lontano possa vedere; con 0 si rivelano solo entrandoci. Utile per montagne o foreste. Lascia vuoto per nessun limite.',
      },
      revealDistance: {
        label: 'Distanza di vista',
        desc: 'Quanti esagoni vengono rivelati attorno a un segnalino che si muove (da 0 a 20). Con 0 si rivelano solo gli esagoni attraversati dal segnalino.',
      },
      lineOfSight: {
        label: 'Linea di vista',
        desc: 'Se attiva, gli esagoni che restano coperti (per esempio montagne riempite con una Distanza di rivelazione) nascondono gli esagoni che stanno dietro. Conta solo con una Distanza di vista di 2 o più.',
      },
      revealPath: {
        label: 'Rivela lungo il percorso',
        desc: 'Se attiva, viene rivelato ogni esagono che un segnalino attraversa mentre viene trascinato (punti di passaggio compresi), non solo quello in cui si ferma.',
      },
      revealBy: {
        label: 'Segnalini che rivelano',
        desc: 'Quali segnalini del livello dei segnalini rivelano gli esagoni: quelli controllati da un giocatore, quelli che rappresentano un personaggio qualsiasi o tutti.',
      },
      revealMode: {
        label: 'Modalità di rivelazione',
        desc: 'Elimina rimuove gli esagoni in vista. Intravedi invece li rende semitrasparenti; vengono rimossi quando un segnalino ci entra.',
      },
      announce: {
        label: 'Annuncia le scoperte',
        desc: 'Chi vede il messaggio in chat quando viene scoperta una località con nome.',
      },
      pingDiscoveries: {
        label: 'Ping sulle scoperte',
        desc: 'Se attiva, la visuale dei giocatori viene portata con un ping sulla località con nome quando viene scoperta.',
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: "Sussurra al Master una breve scheda con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
      },
      hideCoveredTokens: {
        label: 'Nascondi i segnalini coperti',
        desc: 'Roll20 disegna nomi, barre e aure sopra gli esagoni. Se attiva, ai segnalini sotto un esagono coperto vengono spenti il nome visibile ai giocatori, le barre e le aure, che si riaccendono quando vengono scoperti.',
      },
    },
    status: {
      engine: 'Motore di gioco',
      grid: 'Griglia',
      layer: 'Livello degli esagoni',
      hexes: 'Esagoni',
      named: 'Esagoni con nome',
      icons: 'Segnalini di località',
      areas: 'Località estese',
      places: 'Luoghi nascosti',
      foundPlaces: 'Luoghi trovati',
      explorers: 'Segnalini esploratori',
      glimpsed: 'Esagoni intravisti',
      pending: 'Località in attesa di un riempimento',
      calibrated: 'Calibrato',
      overrides: 'Eccezioni di pagina',
      undo: 'Annullamento disponibile',
    },
    messages: {
      filled:
        'Riempimento completato. Esagoni disegnati: {created}. Con stile aggiornato: {restyled}. Località nascoste: {icons}.',
      revealed: 'Esagoni rivelati: {count}.',
      revealedPage: 'Tutti gli esagoni della pagina sono stati rivelati ({count}).',
      confirmReset:
        'Rimuovere tutti gli esagoni da «{page}» ({count})? Le località nascoste tornano al loro livello. Annulla riempimento non può ripristinarli.',
      resetPage: 'Esagoni rimossi dalla pagina: {count}.',
      undone:
        'Ultimo riempimento annullato. Esagoni rimossi: {removed}. Esagoni riportati allo stile precedente: {restored}.',
      named: 'Esagoni chiamati «{name}»: {count}.',
      unnamed: 'Nomi cancellati: {count}.',
      marked:
        'Località nascoste in esagoni esistenti: {attached}. In attesa del prossimo riempimento che le copra: {pending}.',
      unmarked: 'Segnalini che non sono più località: {count}.',
      placed:
        'Luoghi nascosti chiamati «{name}»: {count}. I loro mirini sono sul livello del Master.',
      placesRemoved: 'Luoghi nascosti rimossi: {count}.',
      explorersSet: 'Segnalini esploratori: {count}. Esagoni rivelati: {revealed}.',
      explorersCleared: 'Segnalini che non sono più esploratori: {count}.',
      settingChanged: '{setting} impostato su {value}.',
      rescanned:
        'Riscansione completata. Conservati: {kept}. Adottati: {adopted}. Ricollocati: {moved}. Mancanti e dimenticati: {dropped}. Etichette ricollegate: {labels}. Segnalini di località ricollegati: {icons}.',
      calibrated:
        'Griglia calibrata (passo colonna {colStep}px, passo riga {rowStep}px). Riscansione: conservati {kept}, ricollocati {moved}, adottati {adopted}.',
      calibrationReset:
        'Calibrazione rimossa. Riscansione: conservati {kept}, ricollocati {moved}, adottati {adopted}.',
      journalRebuilt: 'Le dispense «{help}» e «{deck}» sono state ricreate.',
      migrated:
        'Le tue mappe a esagoni di Hexploration 1.x sono state aggiornate. Se questa partita è stata copiata da una partita Legacy, esegui Riscansiona su ogni pagina con una mappa a esagoni.',
      pruned:
        'Esagoni salvati che non esistono più e sono stati dimenticati: {dropped}. Se questa partita o questa pagina è stata copiata, esegui Riscansiona sulla pagina per recuperarne gli esagoni.',
    },
    warnings: {
      foregroundUnavailable:
        'Questa partita non permette di disegnare sul livello in primo piano, quindi gli esagoni sono stati disegnati sul livello dei segnalini.',
      someFailed:
        "Esagoni che non è stato possibile disegnare: {count}. I dettagli sono nella console dell'API.",
    },
    errors: {
      noPage: 'Impossibile trovare la pagina su cui lavorare.',
      notHex: 'Questa pagina non usa una griglia esagonale.',
      noPolygons: 'Seleziona una o più forme disegnate da riempire.',
      emptyArea: "L'area selezionata non contiene alcun centro di esagono.",
      tooMany: 'Così si creerebbero troppi esagoni in una volta sola ({count}).',
      nothingToConceal: 'Seleziona forme disegnate o segnalini da nascondere.',
      nothingToReveal: 'Seleziona esagoni, forme disegnate o segnalini da rivelare.',
      noTokens: 'Seleziona prima uno o più segnalini.',
      noLocations: 'Seleziona prima uno o più segnalini o puntine della mappa.',
      noHexes: 'Seleziona prima uno o più esagoni (o segnalini che si trovano sugli esagoni).',
      nothingToUndo: "Non c'è nessun riempimento da annullare.",
      unknownCommand: 'Comando sconosciuto: {command}',
      unknownSetting: 'Impostazione sconosciuta: {key}',
      unknownPageSetting: 'Impostazioni modificabili per pagina: {keys}',
      invalidValue: '«{value}» non è un valore valido per {key}.',
      calibrateNeedsTokens: 'Seleziona uno o due segnalini agganciati al centro degli esagoni.',
      calibrateFailed: 'Questi segnalini non si possono usare per calibrare.',
      unexpected: 'Qualcosa è andato storto: {message}',
    },
    hints: {
      noPage: 'Apri la pagina su cui vuoi lavorare o seleziona qualcosa al suo interno.',
      notHex:
        'Imposta la griglia della pagina su Hex (V) o Hex (H) nelle impostazioni della pagina.',
      noPolygons:
        "Disegna un poligono, un rettangolo, un'ellisse o una forma a mano libera attorno all'area, selezionala e riprova.",
      emptyArea: 'Disegna una forma più grande o controlla la griglia della pagina.',
      tooMany: "Riempi un'area più piccola o dividi l'area in più forme.",
      noHexes:
        'Gli esagoni si trovano sul livello in primo piano o su quello dei segnalini; passa a quel livello per selezionarli.',
      unknownCommand: 'Scrivi !hexploration help per vedere i comandi.',
      unknownSetting: 'Scrivi !hexploration set per vedere tutte le impostazioni.',
      calibrateNeedsTokens:
        'Aggancia un segnalino al centro di un esagono e selezionalo. Per correggere anche la dimensione degli esagoni, seleziona un secondo segnalino agganciato a un esagono vicino nella stessa riga (Hex V) o colonna (Hex H).',
      calibrateFailed:
        'I due segnalini devono trovarsi nella stessa riga (Hex V) o nella stessa colonna (Hex H), ad almeno un esagono di distanza.',
      unexpected: "I dettagli sono nel registro della console dell'API.",
    },
    help: {
      menu: 'Mostra il menu.',
      fill: 'Copri di esagoni le forme disegnate selezionate.',
      fillInverse: "Copri l'intera pagina tranne l'interno delle forme selezionate.",
      undo: "Annulla l'ultimo riempimento, riempimento al contrario o occultamento, e ripristina le forme usate.",
      reveal: 'Rivela gli esagoni selezionati e quelli sotto le forme e i segnalini selezionati.',
      revealPage: 'Rivela tutti gli esagoni della pagina senza annunci.',
      conceal: "Copri di nuovo con esagoni l'area sotto le forme e i segnalini selezionati.",
      explore: 'Rivela attorno ai segnalini selezionati come se si fossero appena spostati lì.',
      resetPage: 'Rimuovi tutti gli esagoni della pagina (chiede conferma).',
      name: 'Dai un nome agli esagoni selezionati o a quelli sotto i segnalini selezionati. Lascia il nome vuoto per cancellarlo.',
      mark: 'Trasforma i segnalini selezionati in località nascoste.',
      unmark: 'Fai sì che i segnalini selezionati non siano più località nascoste.',
      place:
        'Rendi gli esagoni selezionati (o quelli sotto i segnalini o le puntine selezionati) luoghi nascosti, segnati da un mirino sul livello del Master. Lascia il nome vuoto per rimuoverli.',
      explorer:
        'Permetti ai segnalini selezionati di rivelare esagoni, qualunque cosa rappresentino: una casa, un carro, una nave o un segnalino del gruppo.',
      explorerOff: 'Fai sì che i segnalini selezionati non siano più esploratori.',
      set: "Modifica un'impostazione o mostra tutte le impostazioni.",
      pageSet: "Cambia un'impostazione di rivelazione solo nella pagina corrente.",
      pageClear: 'Rimuovi le eccezioni della pagina corrente.',
      rescan:
        "Ricostruisci l'elenco degli esagoni della pagina, ad esempio dopo aver copiato una pagina o una partita.",
      calibrate:
        'Allinea la griglia di esagoni a uno o due segnalini selezionati agganciati al centro degli esagoni.',
      calibrateReset: 'Rimuovi la calibrazione della pagina corrente.',
      status: 'Mostra cosa sa Hexploration della pagina corrente.',
      journal: 'Ricrea le dispense Aiuto e Plancia comandi.',
      help: 'Mostra questo elenco.',
      handout: 'Le istruzioni complete sono nella dispensa «{name}».',
    },
    deck: {
      drawDesc:
        "Disegna delle forme attorno a un'area, selezionale e riempi. Annulla riempimento annulla l'ultimo riempimento.",
      revealDesc:
        'Seleziona esagoni, forme o segnalini per rivelarli o coprirli di nuovo. Esplora rivela attorno ai segnalini selezionati come se si fossero spostati.',
      placesDesc:
        'Seleziona segnalini o puntine per nasconderli come località; esagoni per un luogo nascosto con un mirino del Master; un segnalino di casa o di nave per renderlo esploratore.',
      toolsDesc:
        'Impostazioni, eccezioni di pagina, stato, riscansione delle pagine copiate e calibrazione della griglia.',
      footer: 'Le istruzioni complete sono nella dispensa «{help}».',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Esplorazione esagono per esagono per Roll20',
      footer: 'Usa la dispensa «{deck}» per avere tutto a portata di clic.',
      overview: {
        heading: 'Panoramica',
        body: 'Hexploration copre una mappa a esagoni con esagoni opachi. Man mano che il gruppo si sposta, gli esagoni che attraversa (e, se vuoi, quelli intorno) spariscono, e la mappa si scopre un esagono alla volta. Sotto gli esagoni puoi nascondere delle località, che vengono annunciate quando vengono trovate. Funziona nelle partite Jumpgate e Legacy, su griglie Hex (V) e Hex (H) di qualsiasi dimensione.',
        demo: 'Guarda una breve demo (della versione 1)',
      },
      quickStart: {
        heading: 'Guida rapida',
        steps: [
          'Apri una pagina con la griglia impostata su Hex (V) o Hex (H).',
          "Disegna una o più forme (poligono, rettangolo, ellisse o mano libera) attorno all'area da nascondere.",
          'Seleziona le forme e fai clic su Riempi nella Plancia comandi (oppure scrivi !hexploration fill). Le forme vengono sostituite da esagoni.',
          'Facoltativo: prima di riempire, seleziona i segnalini dei luoghi importanti e fai clic su Segna località. Vengono nascosti sotto gli esagoni e annunciati quando vengono scoperti.',
          'Muovi un segnalino di un giocatore. Ogni esagono che attraversa, e gli esagoni entro la sua Distanza di vista, vengono rivelati.',
        ],
      },
      commands: {
        heading: 'Comandi',
        intro:
          'Solo il Master può usare questi comandi. La maggior parte agisce sugli oggetti selezionati; gli altri sulla pagina che stai guardando.',
        mods: 'Anche altri mod, come ScriptCards, possono inviare questi comandi. Le risposte vengono sussurrate al Master.',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      revealing: {
        heading: 'Come funziona la rivelazione',
        points: [
          'Solo i segnalini sul livello dei segnalini rivelano gli esagoni. Quali contano lo decide Segnalini che rivelano: di base i segnalini dei giocatori, così il Master può muovere i mostri senza scoprire la mappa.',
          'Un segnalino rivela ogni esagono che occupa (i segnalini grandi ne occupano diversi) e, con Rivela lungo il percorso attivo, ogni esagono del tragitto lungo cui è stato trascinato, punti di passaggio compresi.',
          "La Distanza di vista rivela gli esagoni attorno a ciascuno di quegli esagoni, partendo dai più vicini. Con Linea di vista attiva, un esagono non viene rivelato finché tra lui e il segnalino c'è un esagono coperto. Dato che di solito gli esagoni più vicini si rivelano per primi, in campo aperto Linea di vista non cambia nulla: conta solo con una Distanza di vista di 2 o più e con esagoni che restano coperti, come un terreno riempito con una Distanza di rivelazione.",
          "La Distanza di rivelazione viene salvata in ogni esagono al momento del riempimento, quindi impostala prima di riempire; cambiarla dopo non ha effetto sugli esagoni già sulla mappa. Un segnalino deve trovarsi entro quel numero di esagoni per rivelarli, per quanto lontano possa vedere, e con 0 si rivelano solo entrandoci. Per una catena montuosa: imposta la Distanza di rivelazione a 0, riempi le montagne, riportala a vuoto e poi riempi le terre al di là. Con Distanza di vista 3 e Linea di vista attiva, il gruppo vede il terreno aperto intorno a sé, ma non le montagne né ciò che c'è dietro. Ogni esagono di montagna si rivela quando un segnalino ci entra.",
          'In modalità Intravedi, gli esagoni in vista diventano semitrasparenti invece di sparire, e vengono rimossi quando un segnalino ci entra. Gli esagoni intravisti non bloccano la Linea di vista.',
          'Roll20 disegna nomi, barre e aure dei segnalini sopra gli esagoni. Con Nascondi i segnalini coperti attivo, a un segnalino sotto un esagono coperto vengono spenti il nome visibile ai giocatori, le barre e le aure finché non viene scoperto, così i mostri nascosti non si tradiscono. Se ne riaccendi uno mentre il segnalino è coperto, resta nascosto e si accende quando il segnalino viene scoperto.',
          "L'API non segnala gli spostamenti fatti da altri mod. Quelli di TokenMod vengono rilevati automaticamente; per gli altri mod, seleziona i segnalini e fai clic su Esplora, oppure chiama Hexploration.revealAround(token) dal tuo mod.",
        ],
      },
      locations: {
        heading: 'Esagoni con nome e località',
        points: [
          'Segna località trasforma i segnalini selezionati in località nascoste. Un segnalino già sotto un esagono viene nascosto subito; altrimenti lo nasconde il prossimo riempimento che lo copre.',
          'Anche i segnalini con il marcatore di stato a torre bianca vengono trattati come località durante il riempimento, come nella versione 1.',
          'I segnalini di località nascosti vengono spostati sul livello del Master. Quando il loro esagono viene rivelato, tornano al loro livello (segnalini o mappa) con il nome visibile, e la scoperta viene annunciata.',
          "Nomina esagono dà un nome a un esagono senza bisogno di un segnalino. Il Master vede il nome come etichetta sul livello del Master, e viene annunciato quando l'esagono viene rivelato. Jumpgate disegna il livello del Master sotto il livello in primo piano, quindi in Jumpgate le etichette si vedono solo se Livello degli esagoni è impostato sul livello dei segnalini.",
          "Annuncia le scoperte stabilisce chi vede l'annuncio: tutti, solo il Master o nessuno. Ping sulle scoperte porta inoltre la visuale dei giocatori sulla località.",
        ],
      },
      places: {
        heading: 'Puntine, aree, luoghi nascosti ed esploratori',
        points: [
          "Segna località funziona anche con le puntine della mappa. Finché il suo esagono è coperto, la puntina è visibile solo al Master; quando l'esagono viene rivelato, la puntina ricompare e il suo titolo viene annunciato.",
          "Un segnalino di località che occupa più esagoni è una località estesa, come un villaggio o una foresta. Viene nascosto sotto tutti quegli esagoni, e rivelarne uno qualsiasi scopre l'intera area.",
          'Luogo nascosto dà un nome agli esagoni selezionati e disegna un mirino rosso su ciascuno, sul livello del Master, così vedi dove si trovano i luoghi nascosti. Quando un luogo viene trovato, viene annunciato, e il suo mirino diventa grigio e resta visibile al Master. Luogo nascosto con il nome vuoto rimuove i luoghi, trovati o no. Come le etichette dei nomi, in Jumpgate i mirini si vedono sopra gli esagoni coperti solo se Livello degli esagoni è impostato sul livello dei segnalini.',
          'Esploratore permette ai segnalini selezionati di rivelare esagoni qualunque cosa rappresentino e chiunque li controlli, così una casa, un carro, una nave o un segnalino del gruppo può esplorare al posto di un segnalino di personaggio. Gli esploratori possono stare sul livello dei segnalini o sul livello della mappa.',
        ],
      },
      settings: {
        heading: 'Impostazioni',
        intro:
          'Cambia le impostazioni con !hexploration set (o con il pulsante Impostazioni). Livello degli esagoni, Segnalini che rivelano e Lingua si possono impostare anche nella pagina delle impostazioni del mod.',
        colKey: 'Chiave',
        colName: 'Impostazione',
        colDesc: 'Descrizione',
        perPage: '(Impostabile per pagina.)',
      },
      jumpgate: {
        heading: 'Jumpgate e Legacy',
        points: [
          'Hexploration capisce quale motore usa la partita e disegna il tipo di forma adatto. Si possono riempire forme disegnate con entrambi gli editor.',
          "Con Livello degli esagoni su Automatico, gli esagoni vengono disegnati sul livello in primo piano, sopra i segnalini, così i giocatori non vedono cosa c'è sotto. Se il livello in primo piano non è disponibile, si usa il livello dei segnalini.",
          'Jumpgate disegna esagoni matematicamente regolari, di forma leggermente diversa da quelli di Legacy. Se gli esagoni non combaciano con la griglia di una pagina, aggancia un segnalino al centro di un esagono, selezionalo e fai clic su Calibra. Seleziona due segnalini in esagoni vicini della stessa riga (Hex V) o colonna (Hex H) per correggere anche la dimensione degli esagoni.',
          'Quando una pagina o una partita viene copiata, i suoi esagoni ricevono nuovi ID. Esegui Riscansiona sulla pagina per recuperarli, insieme alle etichette dei nomi e ai segnalini di località.',
        ],
      },
      upgrading: {
        heading: 'Aggiornare dalla versione 1',
        points: [
          'La versione 2 non ha più bisogno di PathMath, MatrixMath, Vector Math né HTML Builder. Puoi rimuoverli, a meno che un altro mod non li usi.',
          'Le mappe a esagoni, i nomi, i segnalini di località e le impostazioni esistenti vengono aggiornati automaticamente al primo avvio.',
          'I comandi della versione 1, compresa la macro Hexploration_menu, funzionano ancora.',
          'Nella versione 1 qualsiasi segnalino che rappresentasse un personaggio rivelava gli esagoni. Imposta Segnalini che rivelano su Segnalini dei personaggi per mantenere questo comportamento.',
        ],
        colV1: 'Comando della versione 1',
        colV2: 'Comando della versione 2',
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          'Non succede nulla quando un segnalino si muove: controlla che il segnalino sia sul livello dei segnalini e rientri in Segnalini che rivelano, e che la pagina abbia degli esagoni (!hexploration status).',
          'Gli esagoni sono sfalsati rispetto alla griglia: usa Calibra, poi controlla con un segnalino su qualche esagono sparso per la mappa.',
          'Gli esagoni non si rivelano più dopo aver copiato una pagina o una partita: esegui Riscansiona sulla pagina.',
          "Riempi dice che l'area non contiene centri di esagono: la forma deve contenere il centro di almeno un esagono.",
          "Per tutto il resto, controlla il registro della console dell'API e includi i suoi messaggi quando chiedi aiuto.",
        ],
      },
      languages: {
        heading: 'Lingue',
        body: 'Scegli una lingua con !hexploration set language. Lingue disponibili:',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colLanguage: 'Lingua',
        colNative: 'Nome originale',
        colCode: 'Codice',
      },
      credits: {
        heading: 'Crediti',
        original: 'Mod originale di',
        maintainer: 'Versione 2 curata da',
        marketplace: 'I pacchetti grafici di Ada sul Marketplace di Roll20',
        support:
          "Se trovi un bug o hai un'idea, scrivi nel forum dei mod di Roll20 o apri una segnalazione su GitHub, includendo i messaggi del registro della console dell'API.",
      },
    },
  };

  const TRANSLATION$9 = {
    welcome: {
      body: '**Hexploration {version}** の準備ができました。隠したい範囲を図形で囲み、図形を選択して「塗りつぶし」をクリックしてください。ハンドアウト「{deck}」にはすべてのコマンドのボタンがあります。',
    },
    ready: {
      body: '**Hexploration {version}** の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    titles: {
      ready: 'Hexploration の準備ができました。',
      settings: 'Hexploration の設定',
      languages: '言語の選択',
      pageSettings: 'ページ設定: {page}',
      status: 'Hexploration のステータス: {page}',
      help: 'Hexploration のコマンド',
      confirm: '確認してください',
    },
    discovery: {
      title: 'ロケーション発見',
    },
    menu: {
      draw: '描画',
      reveal: '公開と隠蔽',
      locations: 'ロケーション',
      tools: 'ツール',
      layerInUse: '新しいヘクスは{layer}に描画されます。',
      pageSettingsHelp:
        'これらの設定はこのページにのみ適用されます。★ の付いた設定は全体設定を上書きしています。',
    },
    buttons: {
      fill: '塗りつぶし',
      fillInverse: '反転塗りつぶし',
      undo: '塗りつぶし取消',
      reveal: '公開',
      conceal: '隠す',
      explore: '探索',
      revealPage: 'ページ全体を公開',
      resetPage: 'ページをリセット',
      mark: 'ロケーションに設定',
      unmark: 'ロケーション解除',
      name: 'ヘクスに命名',
      place: '隠し場所',
      explorer: '探索者',
      explorerOff: '探索者を解除',
      settings: '設定',
      pageSettings: 'ページ設定',
      status: 'ステータス',
      rescan: '再スキャン',
      calibrate: '位置合わせ',
      calibrateReset: '位置合わせ解除',
      help: 'ヘルプ',
      menu: 'メニュー',
      clearOverrides: '上書きを解除',
      confirmReset: 'はい、すべてのヘクスを削除',
      hideReady: '起動時に非表示',
      deck: 'コマンドデッキ',
    },
    prompts: {
      name: 'ロケーション名（空欄にすると名前を消去）',
      place: '場所の名前（空欄にすると隠し場所を削除）',
    },
    values: {
      on: 'オン',
      off: 'オフ',
      none: 'なし',
      hexLayer: {
        auto: '自動（可能なら前景レイヤー）',
        foreground: '前景レイヤー',
        objects: 'トークンレイヤー',
      },
      revealBy: {
        players: 'プレイヤーのトークン',
        characters: 'キャラクターのトークン',
        all: 'すべてのトークン',
      },
      revealMode: {
        clear: '除去',
        glimpse: '透過',
      },
      announce: {
        all: '全員',
        gm: 'GM のみ',
        off: 'オフ',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: '塗りつぶし',
        fillInverse: '反転塗りつぶし',
        conceal: '隠す',
      },
    },
    settings: {
      language: {
        label: '言語',
        desc: 'メニュー、メッセージ、ハンドアウトの言語です。',
      },
      hexLayer: {
        label: 'ヘクスのレイヤー',
        desc: '新しいヘクスを描画するレイヤーです。「自動」では前景レイヤー（トークンの上）を使い、ゲームが対応していない場合はトークンレイヤーを使います。',
      },
      fillColor: {
        label: '塗りつぶしの色',
        desc: '新しいヘクスの色です。半透明のヘクスにするには rgba() を使います（例: rgba(0,0,0,0.8)）。',
      },
      strokeColor: {
        label: '枠線の色',
        desc: '新しいヘクスの枠線の色です。',
      },
      labelColor: {
        label: 'ラベルの色',
        desc: '名前付きヘクスに付く、GM にだけ見える名前ラベルの色です。',
      },
      glimpseColor: {
        label: '透過色',
        desc: '透過したヘクスの色です（公開モード「透過」）。半透明の rgba() 色を使ってください。',
      },
      strokeWidth: {
        label: '枠線の幅',
        desc: '新しいヘクスの枠線の幅（ピクセル、0～20）です。',
      },
      maxDistance: {
        label: 'ヘクスの公開距離',
        desc: '塗りつぶしたときにヘクスに記録されるので、塗りつぶす前に設定してください。後から変更しても、すでにマップ上にあるヘクスには影響しません。トークンがどれだけ遠くまで見えても、このヘクス数以内にいなければ公開されません。0 にすると、トークンがそのヘクスに入ったときにだけ公開されます。山や森に使います。空欄なら制限なしです。',
      },
      revealDistance: {
        label: '視界距離',
        desc: '移動したトークンの周囲何ヘクスまでを公開するか（0～20）。0 なら、トークンが通過したヘクスだけを公開します。',
      },
      lineOfSight: {
        label: '視線',
        desc: 'オンにすると、「ヘクスの公開距離」を付けて塗りつぶした山など、覆われたまま残るヘクスがその向こう側のヘクスを隠します。「視界距離」が 2 以上のときにだけ違いが出ます。',
      },
      revealPath: {
        label: '経路に沿って公開',
        desc: 'オンにすると、止まった場所だけでなく、ドラッグ中にトークンが通過したすべてのヘクス（ウェイポイントを含む）を公開します。',
      },
      revealBy: {
        label: '公開するトークン',
        desc: 'トークンレイヤー上のどのトークンがヘクスを公開するか: プレイヤーが操作するトークン、何らかのキャラクターを表すトークン、またはすべてのトークン。',
      },
      revealMode: {
        label: '公開モード',
        desc: '「除去」は視界内のヘクスを取り除きます。「透過」は代わりにヘクスを半透明にし、トークンが入ったときに取り除きます。',
      },
      announce: {
        label: '発見の告知',
        desc: '名前付きのロケーションが発見されたときに、チャットの告知を誰に見せるか。',
      },
      pingDiscoveries: {
        label: '発見地点にピング',
        desc: 'オンにすると、名前付きのロケーションが発見されたとき、プレイヤーの画面をその場所へピングします。',
      },
      showReadyMessage: {
        label: '起動時に準備完了メッセージを表示',
        desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定のボタン付きの短いカードを GM にささやきます。',
      },
      hideCoveredTokens: {
        label: '覆われたトークンを隠す',
        desc: 'Roll20 は名前、バー、オーラをヘクスより上に描画します。オンにすると、覆われたヘクスの下にあるトークンは、プレイヤーに見える名前、バー、オーラがオフになり、覆いが外れると元に戻ります。',
      },
    },
    status: {
      engine: 'ゲームエンジン',
      grid: 'グリッド',
      layer: 'ヘクスのレイヤー',
      hexes: 'ヘクス',
      named: '名前付きヘクス',
      icons: 'ロケーショントークン',
      areas: 'エリアロケーション',
      places: '隠し場所',
      foundPlaces: '発見済みの隠し場所',
      explorers: '探索者トークン',
      glimpsed: '透過中のヘクス',
      pending: '塗りつぶし待ちのロケーション',
      calibrated: '位置合わせ済み',
      overrides: 'ページごとの上書き',
      undo: '取り消し可能',
    },
    messages: {
      filled:
        '塗りつぶし完了。描画したヘクス: {created}。スタイル変更: {restyled}。隠したロケーション: {icons}。',
      revealed: '公開したヘクス: {count}。',
      revealedPage: 'ページ上のすべてのヘクスを公開しました（{count}）。',
      confirmReset:
        '「{page}」からすべてのヘクス（{count}）を削除しますか？ 隠したロケーションは元のレイヤーに戻ります。この操作は「塗りつぶし取消」では元に戻せません。',
      resetPage: 'ページから削除したヘクス: {count}。',
      undone:
        '最後の塗りつぶしを取り消しました。削除したヘクス: {removed}。元のスタイルに戻したヘクス: {restored}。',
      named: '「{name}」と名付けたヘクス: {count}。',
      unnamed: '消去した名前: {count}。',
      marked:
        '既存のヘクスに隠したロケーション: {attached}。次にそれを覆う塗りつぶしを待つロケーション: {pending}。',
      unmarked: 'ロケーションでなくなったトークン: {count}。',
      placed: '「{name}」と名付けた隠し場所: {count}。照準は GM レイヤーにあります。',
      placesRemoved: '削除した隠し場所: {count}。',
      explorersSet: '探索者トークン: {count}。公開したヘクス: {revealed}。',
      explorersCleared: '探索者でなくなったトークン: {count}。',
      settingChanged: '{setting} を {value} に設定しました。',
      rescanned:
        '再スキャン完了。保持: {kept}。取り込み: {adopted}。再登録: {moved}。見つからず破棄: {dropped}。再リンクしたラベル: {labels}。再リンクしたロケーショントークン: {icons}。',
      calibrated:
        'グリッドの位置を合わせました（列の間隔 {colStep}px、行の間隔 {rowStep}px）。再スキャン: 保持 {kept}、再登録 {moved}、取り込み {adopted}。',
      calibrationReset:
        '位置合わせを解除しました。再スキャン: 保持 {kept}、再登録 {moved}、取り込み {adopted}。',
      journalRebuilt: 'ハンドアウト「{help}」と「{deck}」を作り直しました。',
      migrated:
        'Hexploration 1.x のヘクスマップをアップグレードしました。このゲームが Legacy のゲームからコピーされたものなら、ヘクスマップのある各ページで「再スキャン」を実行してください。',
      pruned:
        'もう存在しないため破棄した保存済みヘクス: {dropped}。このゲームやページをコピーした場合は、そのページで「再スキャン」を実行してヘクスを取り込み直してください。',
    },
    warnings: {
      foregroundUnavailable:
        'このゲームは前景レイヤーへの描画に対応していないため、ヘクスはトークンレイヤーに描画しました。',
      someFailed: '描画できなかったヘクス: {count}。詳細は API コンソールを確認してください。',
    },
    errors: {
      noPage: '作業するページが見つかりませんでした。',
      notHex: 'このページはヘクスグリッドを使っていません。',
      noPolygons: '塗りつぶす図形を 1 つ以上選択してください。',
      emptyArea: '選択した範囲にヘクスの中心が 1 つも含まれていません。',
      tooMany: '一度に作成するヘクスが多すぎます（{count}）。',
      nothingToConceal: '隠す図形またはトークンを選択してください。',
      nothingToReveal: '公開するヘクス、図形、またはトークンを選択してください。',
      noTokens: 'まずトークンを 1 つ以上選択してください。',
      noLocations: 'まずトークンまたはマップピンを 1 つ以上選択してください。',
      noHexes: 'まずヘクス（またはヘクス上のトークン）を 1 つ以上選択してください。',
      nothingToUndo: '取り消せる塗りつぶしはありません。',
      unknownCommand: '不明なコマンド: {command}',
      unknownSetting: '不明な設定: {key}',
      unknownPageSetting: 'ページごとに設定できる項目: {keys}',
      invalidValue: '「{value}」は {key} の有効な値ではありません。',
      calibrateNeedsTokens: 'ヘクスの中心にスナップしたトークンを 1 つか 2 つ選択してください。',
      calibrateFailed: 'これらのトークンでは位置合わせできません。',
      unexpected: '問題が発生しました: {message}',
    },
    hints: {
      noPage: '作業したいページを開くか、そのページ上の何かを選択してください。',
      notHex: 'ページ設定でグリッドを Hex (V) または Hex (H) にしてください。',
      noPolygons:
        '多角形、長方形、楕円、またはフリーハンドの図形で範囲を囲み、それを選択してからもう一度試してください。',
      emptyArea: 'もっと大きな図形を描くか、ページのグリッド設定を確認してください。',
      tooMany: 'もっと狭い範囲を塗りつぶすか、範囲を複数の図形に分けてください。',
      noHexes:
        'ヘクスは前景レイヤーかトークンレイヤーにあります。そのレイヤーに切り替えて選択してください。',
      unknownCommand: '!hexploration help と入力するとコマンドの一覧が表示されます。',
      unknownSetting: '!hexploration set と入力するとすべての設定が表示されます。',
      calibrateNeedsTokens:
        'トークンをヘクスの中心にスナップして選択します。同じ行（Hex V）または列（Hex H）の隣のヘクスにスナップした 2 つ目のトークンも選択すると、ヘクスの大きさも補正されます。',
      calibrateFailed:
        '2 つのトークンは同じ行（Hex V）または同じ列（Hex H）にあり、1 ヘクス以上離れている必要があります。',
      unexpected: '詳細は API コンソールのログにあります。',
    },
    help: {
      menu: 'メニューを表示します。',
      fill: '選択した図形をヘクスで覆います。',
      fillInverse: '選択した図形の内側を除き、ページ全体をヘクスで覆います。',
      undo: '最後の塗りつぶし、反転塗りつぶし、または「隠す」を取り消し、使った図形を元に戻します。',
      reveal: '選択したヘクスと、選択した図形やトークンの下にあるヘクスを公開します。',
      revealPage: '告知なしでページ上のすべてのヘクスを公開します。',
      conceal: '選択した図形やトークンの下の範囲を、もう一度ヘクスで覆います。',
      explore: '選択したトークンが今そこへ移動したものとして、その周囲を公開します。',
      resetPage: 'ページ上のすべてのヘクスを削除します（先に確認します）。',
      name: '選択したヘクス、または選択したトークンの下のヘクスに名前を付けます。名前を空欄にすると名前を消去します。',
      mark: '選択したトークンを隠しロケーションにします。',
      unmark: '選択したトークンを隠しロケーションから外します。',
      place:
        '選択したヘクス（または選択したトークンやピンの下のヘクス）を隠し場所にし、GM レイヤーの照準で示します。名前を空欄にすると隠し場所を削除します。',
      explorer:
        '選択したトークンが何を表していてもヘクスを公開できるようにします。家、荷馬車、船、パーティーのマーカーなどに使います。',
      explorerOff: '選択したトークンを探索者から外します。',
      set: '設定を変更するか、すべての設定を表示します。',
      pageSet: '公開に関する設定を現在のページだけで上書きします。',
      pageClear: '現在のページの上書きを解除します。',
      rescan: 'ページのヘクス一覧を作り直します。ページやゲームをコピーした後などに使います。',
      calibrate:
        'ヘクスの中心にスナップした 1 つか 2 つの選択トークンに、ヘクスグリッドの位置を合わせます。',
      calibrateReset: '現在のページの位置合わせを解除します。',
      status: '現在のページについて Hexploration が把握している情報を表示します。',
      journal: 'ハンドアウト「ヘルプ」と「コマンドデッキ」を作り直します。',
      help: 'この一覧を表示します。',
      handout: '詳しい説明はハンドアウト「{name}」にあります。',
    },
    deck: {
      drawDesc:
        '範囲を図形で囲み、図形を選択して塗りつぶします。「塗りつぶし取消」で最後の塗りつぶしを取り消せます。',
      revealDesc:
        'ヘクス、図形、トークンを選択して、公開するか再び覆います。「探索」は、選択したトークンがそこへ移動したものとして周囲を公開します。',
      placesDesc:
        'トークンやピンを選択するとロケーションとして隠せます。ヘクスを選択すると GM 用の照準付きの隠し場所になります。家や船のトークンを選択すると探索者にできます。',
      toolsDesc:
        '設定、ページごとの上書き、ステータス、コピーしたページの再スキャン、グリッドの位置合わせ。',
      footer: '詳しい説明はハンドアウト「{help}」を参照してください。',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: 'Roll20 で 1 ヘクスずつ探索',
      footer: 'ワンクリックで操作するには、ハンドアウト「{deck}」を使ってください。',
      overview: {
        heading: '概要',
        body: 'Hexploration はヘクスマップを不透明なヘクスで覆います。パーティーが移動すると、通過したヘクス（お好みでその周囲のヘクスも）が取り除かれ、マップが 1 ヘクスずつ明らかになっていきます。ヘクスの下に隠しロケーションを置くこともでき、見つかると告知されます。Jumpgate と Legacy のどちらのゲームでも、任意の大きさの Hex (V) と Hex (H) のグリッドで動作します。',
        demo: '短いデモを見る（バージョン 1 のもの）',
      },
      quickStart: {
        heading: 'クイックスタート',
        steps: [
          'グリッドが Hex (V) または Hex (H) に設定されたページを開きます。',
          '隠したい範囲を 1 つ以上の図形（多角形、長方形、楕円、フリーハンド）で囲みます。',
          '図形を選択し、コマンドデッキの「塗りつぶし」をクリックします（または !hexploration fill と入力します）。図形がヘクスに置き換わります。',
          '任意: 塗りつぶす前に、重要な場所を表すトークンを選択して「ロケーションに設定」をクリックします。それらのトークンはヘクスの下に隠され、発見されると告知されます。',
          'プレイヤーのトークンを動かします。通過したすべてのヘクスと、「視界距離」内のヘクスが公開されます。',
        ],
      },
      commands: {
        heading: 'コマンド',
        intro:
          'これらのコマンドを使えるのは GM だけです。ほとんどは選択中のオブジェクトに作用し、残りは表示中のページに作用します。',
        mods: 'ScriptCards など他の Mod からもこれらのコマンドを送れます。その返信は GM にささやかれます。',
        colCommand: 'コマンド',
        colDesc: '内容',
      },
      revealing: {
        heading: '公開の仕組み',
        points: [
          'ヘクスを公開するのはトークンレイヤー上のトークンだけです。どのトークンが対象かは「公開するトークン」で決まります。既定ではプレイヤーのトークンなので、GM はマップを明かさずにモンスターを動かせます。',
          'トークンは自分が重なっているすべてのヘクスを公開します（大きなトークンは複数のヘクスに重なります）。「経路に沿って公開」がオンなら、ドラッグした経路上のすべてのヘクス（ウェイポイントを含む）も公開します。',
          '「視界距離」は、それらの各ヘクスの周囲のヘクスを近い順に公開します。「視線」がオンなら、トークンとの間に覆われたヘクスがある限り、そのヘクスは公開されません。普通は近いヘクスから先に公開されるので、開けた土地では「視線」は何も変えません。意味があるのは、「視界距離」が 2 以上で、「ヘクスの公開距離」を付けて塗りつぶした地形のように覆われたまま残るヘクスがある場合だけです。',
          '「ヘクスの公開距離」は塗りつぶしたときに各ヘクスに記録されるので、塗りつぶす前に設定してください。後から変更しても、すでにマップ上にあるヘクスには影響しません。トークンがどれだけ遠くまで見えても、そのヘクス数以内にいなければ公開されず、0 ならトークンがそのヘクスに入ったときにだけ公開されます。山脈の例: 「ヘクスの公開距離」を 0 にして山を塗りつぶし、設定を「なし」に戻してから、その先の土地を塗りつぶします。「視界距離」を 3、「視線」をオンにすると、パーティーには周囲の開けた土地は見えますが、山やその向こうは見えません。山のヘクスは、トークンがそこへ踏み込んだときに 1 つずつ公開されます。',
          '「透過」モードでは、視界内のヘクスは消えずに半透明になり、トークンが入ったときに取り除かれます。透過中のヘクスは「視線」を遮りません。',
          'Roll20 はトークンの名前、バー、オーラをヘクスより上に描画します。「覆われたトークンを隠す」がオンなら、覆われたヘクスの下にあるトークンは、覆いが外れるまでプレイヤーに見える名前、バー、オーラがオフになるので、隠れているモンスターの存在がばれません。トークンが覆われている間にそれらのどれかをオンにしても隠れたままで、覆いが外れたときにオンになります。',
          'API は他の Mod による移動を知らせません。TokenMod による移動は自動的に検出されます。その他の Mod の場合は、トークンを選択して「探索」をクリックするか、自作の Mod から Hexploration.revealAround(token) を呼び出してください。',
        ],
      },
      locations: {
        heading: '名前付きヘクスとロケーション',
        points: [
          '「ロケーションに設定」は、選択したトークンを隠しロケーションにします。すでにヘクスの下にあるトークンはすぐに隠され、そうでなければ次にそのトークンを覆う塗りつぶしで隠されます。',
          'バージョン 1 と同じく、white-tower（白い塔）のステータスマーカーが付いたトークンも、塗りつぶし時にロケーションとして扱われます。',
          '隠しロケーションのトークンは GM レイヤーに移されます。そのヘクスが公開されると、名前を表示した状態で元のレイヤー（トークンレイヤーまたはマップレイヤー）に戻り、発見が告知されます。',
          '「ヘクスに命名」は、トークンを使わずにヘクスに名前を付けます。名前は GM レイヤー上のラベルとして GM にだけ表示され、ヘクスが公開されたときに告知されます。Jumpgate は GM レイヤーを前景レイヤーより下に描画するため、Jumpgate でラベルが見えるのは「ヘクスのレイヤー」がトークンレイヤーのときだけです。',
          '「発見の告知」では、告知を全員に見せるか、GM だけか、誰にも見せないかを選びます。「発見地点にピング」をオンにすると、さらにプレイヤーの画面をそのロケーションへ移動します。',
        ],
      },
      places: {
        heading: 'ピン、エリア、隠し場所、探索者',
        points: [
          '「ロケーションに設定」はマップピンにも使えます。ヘクスが覆われている間、ピンは GM にだけ見えます。ヘクスが公開されるとピンが再び表示され、そのタイトルが告知されます。',
          '複数のヘクスに重なるロケーショントークンはエリアロケーション（村や森など）になります。それらすべてのヘクスの下に隠され、どれか 1 つが公開されるとエリア全体が明らかになります。',
          '「隠し場所」は選択したヘクスに名前を付け、GM レイヤー上でそれぞれに赤い照準を描くので、隠し場所の位置がひと目でわかります。隠し場所が見つかると告知され、照準は灰色になって GM 用に残ります。名前を空欄にして「隠し場所」を使うと、発見済みかどうかに関係なく隠し場所を削除します。名前ラベルと同じく、Jumpgate で覆われたヘクスの上に照準が見えるのは「ヘクスのレイヤー」がトークンレイヤーのときだけです。',
          '「探索者」にしたトークンは、何を表していても、誰が操作していてもヘクスを公開するので、キャラクターのトークンの代わりに家、荷馬車、船、パーティーのマーカーで探索できます。探索者はトークンレイヤーにもマップレイヤーにも置けます。',
        ],
      },
      settings: {
        heading: '設定',
        intro:
          '設定は !hexploration set（または「設定」ボタン）で変更します。「ヘクスのレイヤー」、「公開するトークン」、「言語」は Mod の設定ページでも設定できます。',
        colKey: 'キー',
        colName: '設定',
        colDesc: '説明',
        perPage: '（ページごとに設定できます）',
      },
      jumpgate: {
        heading: 'Jumpgate と Legacy',
        points: [
          'Hexploration はゲームがどちらのエンジンを使っているかを判断し、それに合った種類の図形を描画します。どちらのエディターで描いた図形でも塗りつぶせます。',
          '「ヘクスのレイヤー」が「自動」の場合、ヘクスはトークンより上の前景レイヤーに描画されるので、プレイヤーにはその下が見えません。前景レイヤーが使えない場合は、代わりにトークンレイヤーを使います。',
          'Jumpgate は数学的に正確な正六角形を描くため、Legacy のヘクスとはわずかに形が異なります。ヘクスがページのグリッドとずれる場合は、トークンをヘクスの中心にスナップし、選択して「位置合わせ」をクリックしてください。同じ行（Hex V）または列（Hex H）の隣り合うヘクスにある 2 つのトークンを選択すると、ヘクスの大きさも補正されます。',
          'ページやゲームをコピーすると、ヘクスに新しい ID が付きます。そのページで「再スキャン」を実行すると、名前ラベルやロケーショントークンとあわせてヘクスを取り込み直します。',
        ],
      },
      upgrading: {
        heading: 'バージョン 1 からのアップグレード',
        points: [
          'バージョン 2 では PathMath、MatrixMath、Vector Math、HTML Builder は不要になりました。他の Mod が使っていなければ削除してかまいません。',
          '既存のヘクスマップ、名前、ロケーショントークン、設定は、初回起動時に自動的にアップグレードされます。',
          'Hexploration_menu マクロを含め、バージョン 1 のコマンドはそのまま使えます。',
          'バージョン 1 では、キャラクターを表すトークンならどれでもヘクスを公開できました。その動作を続けるには、「公開するトークン」を「キャラクターのトークン」にしてください。',
        ],
        colV1: 'バージョン 1 のコマンド',
        colV2: 'バージョン 2 のコマンド',
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          'トークンを動かしても何も起こらない: トークンがトークンレイヤー上にあり「公開するトークン」の条件に合っていること、ページにヘクスがあること（!hexploration status）を確認してください。',
          'ヘクスがグリッドからずれている: 「位置合わせ」を使い、マップのあちこちのヘクスにトークンを置いて確認してください。',
          'ページやゲームをコピーした後、ヘクスが公開されなくなった: そのページで「再スキャン」を実行してください。',
          '塗りつぶすと「ヘクスの中心が含まれていない」と表示される: 図形には少なくとも 1 つのヘクスの中心が含まれている必要があります。',
          'その他の問題は API コンソールのログを確認し、助けを求めるときにはそのメッセージも添えてください。',
        ],
      },
      languages: {
        heading: '言語',
        body: '言語は !hexploration set language で選びます。使える言語:',
        switch: 'コードをクリックするとその言語に切り替わります。',
        colLanguage: '言語',
        colNative: '現地語の名前',
        colCode: 'コード',
      },
      credits: {
        heading: 'クレジット',
        original: 'オリジナル版の作者',
        maintainer: 'バージョン 2 の保守担当',
        marketplace: 'Roll20 マーケットプレイスにある Ada のアートパック',
        support:
          'バグを見つけたりアイデアがあったりしたら、Roll20 の Mod フォーラムに投稿するか GitHub で issue を作成し、API コンソールのログにあるメッセージを添えてください。',
      },
    },
  };

  const TRANSLATION$8 = {
    welcome: {
      body: '**Hexploration {version}** 준비 완료. 숨길 지역 위에 도형을 그리고 선택한 다음 채우기를 클릭하세요. "{deck}" 핸드아웃에는 모든 명령의 버튼이 있습니다.',
    },
    ready: {
      body: '**Hexploration {version}** 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    titles: {
      ready: 'Hexploration이 준비되었습니다.',
      settings: 'Hexploration 설정',
      languages: '언어 선택',
      pageSettings: '페이지 설정: {page}',
      status: 'Hexploration 상태: {page}',
      help: 'Hexploration 명령어',
      confirm: '확인해 주세요',
    },
    discovery: {
      title: '위치 발견',
    },
    menu: {
      draw: '그리기',
      reveal: '공개 및 숨기기',
      locations: '위치',
      tools: '도구',
      layerInUse: '새 헥스는 {layer}에 그려집니다.',
      pageSettingsHelp:
        '이 설정은 이 페이지에만 적용됩니다. ★로 표시된 설정은 전역 설정보다 우선 적용됩니다.',
    },
    buttons: {
      fill: '채우기',
      fillInverse: '반전 채우기',
      undo: '채우기 취소',
      reveal: '공개',
      conceal: '숨기기',
      explore: '탐색',
      revealPage: '페이지 전체 공개',
      resetPage: '페이지 초기화',
      mark: '위치 표시',
      unmark: '위치 해제',
      name: '헥스 이름 지정',
      place: '숨겨진 장소',
      explorer: '탐험가',
      explorerOff: '탐험가 해제',
      settings: '설정',
      pageSettings: '페이지 설정',
      status: '상태',
      rescan: '다시 스캔',
      calibrate: '보정',
      calibrateReset: '보정 초기화',
      help: '도움말',
      menu: '메뉴',
      clearOverrides: '재정의 지우기',
      confirmReset: '예, 모든 헥스 제거',
      hideReady: '시작 시 숨기기',
      deck: '명령 덱',
    },
    prompts: {
      name: '위치 이름(지우려면 비워 두세요)',
      place: '장소 이름(장소를 제거하려면 비워 두세요)',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
      none: '없음',
      hexLayer: {
        auto: '자동(사용 가능한 경우 전경)',
        foreground: '전경 레이어',
        objects: '토큰 레이어',
      },
      revealBy: {
        players: '플레이어 토큰',
        characters: '캐릭터 토큰',
        all: '모든 토큰',
      },
      revealMode: {
        clear: '제거',
        glimpse: '반투명',
      },
      announce: {
        all: '모두',
        gm: 'GM 전용',
        off: '꺼짐',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: '채우기',
        fillInverse: '반전 채우기',
        conceal: '숨기기',
      },
    },
    settings: {
      language: {
        label: '언어',
        desc: '메뉴, 메시지, 핸드아웃의 언어입니다.',
      },
      hexLayer: {
        label: '헥스 레이어',
        desc: '새 헥스를 그릴 위치입니다. 자동은 전경 레이어(토큰 위)를 먼저 시도하고, 게임이 지원하지 않으면 토큰 레이어를 사용합니다.',
      },
      fillColor: {
        label: '채우기 색상',
        desc: '새 헥스의 색상입니다. 비쳐 보이는 헥스를 원하면 rgba()를 사용하세요(예: rgba(0,0,0,0.8)).',
      },
      strokeColor: {
        label: '테두리 색상',
        desc: '새 헥스의 윤곽선 색상입니다.',
      },
      labelColor: {
        label: '라벨 색상',
        desc: '이름이 지정된 헥스에 표시되는 GM 전용 이름 라벨의 색상입니다.',
      },
      glimpseColor: {
        label: '반투명 색상',
        desc: '반투명 상태가 된 헥스의 색상입니다(반투명 공개 모드). 비쳐 보이는 rgba() 색상을 사용하세요.',
      },
      strokeWidth: {
        label: '테두리 너비',
        desc: '새 헥스의 윤곽선 너비(픽셀, 0~20)입니다.',
      },
      maxDistance: {
        label: '헥스 공개 거리',
        desc: '헥스를 채울 때 헥스에 저장되므로 채우기 전에 설정하세요. 나중에 바꿔도 이미 맵에 있는 헥스에는 영향을 주지 않습니다. 토큰이 얼마나 멀리 볼 수 있든, 헥스를 공개하려면 이 헥스 수 이내에 있어야 합니다. 0이면 헥스에 들어가야만 공개됩니다. 산이나 숲에 사용하세요. 제한이 없으면 비워 두세요.',
      },
      revealDistance: {
        label: '시야 거리',
        desc: '움직이는 토큰 주변에서 공개되는 헥스 수입니다(0~20). 0이면 토큰이 통과하는 헥스만 공개합니다.',
      },
      lineOfSight: {
        label: '시선',
        desc: '켜져 있으면, 헥스 공개 거리로 채운 산처럼 계속 덮여 있는 헥스가 그 뒤의 헥스를 가립니다. 시야 거리가 2 이상일 때만 차이가 있습니다.',
      },
      revealPath: {
        label: '경로를 따라 공개',
        desc: '켜져 있으면 토큰이 멈춘 곳뿐 아니라 드래그하는 동안 지나간 모든 헥스(웨이포인트 포함)를 공개합니다.',
      },
      revealBy: {
        label: '공개하는 토큰',
        desc: '토큰 레이어의 어떤 토큰이 헥스를 공개할지 정합니다: 플레이어가 조종하는 토큰, 캐릭터를 나타내는 토큰 또는 모든 토큰.',
      },
      revealMode: {
        label: '공개 모드',
        desc: '제거는 시야 안의 헥스를 없앱니다. 반투명은 대신 헥스를 비쳐 보이게 하며, 토큰이 들어가면 제거합니다.',
      },
      announce: {
        label: '발견 알림',
        desc: '이름 있는 위치가 발견되었을 때 채팅 알림을 볼 사람입니다.',
      },
      pingDiscoveries: {
        label: '발견 위치 핑',
        desc: '켜져 있으면 이름 있는 위치가 발견될 때 플레이어 화면을 그 위치로 핑합니다.',
      },
      showReadyMessage: {
        label: '시작 시 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
      hideCoveredTokens: {
        label: '덮인 토큰 숨기기',
        desc: 'Roll20은 이름, 막대, 오라를 헥스 위에 그립니다. 켜져 있으면 덮인 헥스 아래에 있는 토큰의 플레이어에게 보이는 이름, 막대, 오라를 끄고, 덮개가 벗겨지면 다시 켭니다.',
      },
    },
    status: {
      engine: '게임 엔진',
      grid: '그리드',
      layer: '헥스 레이어',
      hexes: '헥스',
      named: '명명된 헥스',
      icons: '위치 토큰',
      areas: '지역 위치',
      places: '숨겨진 장소',
      foundPlaces: '발견된 장소',
      explorers: '탐험가 토큰',
      glimpsed: '반투명 헥스',
      pending: '채우기를 기다리는 위치',
      calibrated: '보정됨',
      overrides: '페이지 재정의',
      undo: '실행 취소 가능',
    },
    messages: {
      filled: '채우기 완료. 그린 헥스: {created}. 스타일 변경: {restyled}. 숨긴 위치: {icons}.',
      revealed: '공개된 헥스: {count}.',
      revealedPage: '페이지의 모든 헥스를 공개했습니다({count}).',
      confirmReset:
        '"{page}"의 모든 헥스({count})를 제거하시겠습니까? 숨겨진 위치는 원래 레이어로 돌아갑니다. 이 작업은 실행 취소로 되돌릴 수 없습니다.',
      resetPage: '페이지에서 제거한 헥스: {count}.',
      undone:
        '마지막 채우기를 취소했습니다. 제거한 헥스: {removed}. 원래 스타일로 복원한 헥스: {restored}.',
      named: '"{name}"이라는 헥스: {count}.',
      unnamed: '지워진 이름: {count}.',
      marked:
        '기존 헥스 아래에 숨긴 위치: {attached}. 이 위치를 덮을 다음 채우기를 기다리는 위치: {pending}.',
      unmarked: '더 이상 위치가 아닌 토큰: {count}.',
      placed: '"{name}"이라는 숨겨진 장소: {count}. 조준선은 GM 레이어에 있습니다.',
      placesRemoved: '제거된 숨겨진 장소: {count}.',
      explorersSet: '탐험가 토큰: {count}. 공개된 헥스: {revealed}.',
      explorersCleared: '더 이상 탐험가가 아닌 토큰: {count}.',
      settingChanged: '{setting}이(가) {value}로 설정되었습니다.',
      rescanned:
        '다시 스캔 완료. 유지: {kept}. 새로 인식: {adopted}. 재등록: {moved}. 없어져 삭제: {dropped}. 다시 연결된 라벨: {labels}. 다시 연결된 위치 토큰: {icons}.',
      calibrated:
        '그리드가 보정되었습니다(열 간격 {colStep}px, 행 간격 {rowStep}px). 다시 스캔: 유지 {kept}, 재등록 {moved}, 새로 인식 {adopted}.',
      calibrationReset:
        '보정이 제거되었습니다. 다시 스캔: 유지 {kept}, 재등록 {moved}, 새로 인식 {adopted}.',
      journalRebuilt: '"{help}" 및 "{deck}" 핸드아웃을 다시 만들었습니다.',
      migrated:
        'Hexploration 1.x 헥스 맵이 업그레이드되었습니다. 이 게임이 Legacy 게임에서 복사된 경우 각 헥스 맵 페이지에서 다시 스캔을 실행하세요.',
      pruned:
        '더 이상 존재하지 않아 기록에서 삭제한 헥스: {dropped}. 이 게임이나 페이지를 복사했다면 해당 페이지에서 다시 스캔을 실행해 헥스를 다시 인식시키세요.',
    },
    warnings: {
      foregroundUnavailable:
        '이 게임은 전경 레이어 그리기를 지원하지 않으므로 토큰 레이어에 헥스를 그렸습니다.',
      someFailed: '그릴 수 없는 헥스: {count}. 자세한 내용은 API 콘솔을 확인하세요.',
    },
    errors: {
      noPage: '작업할 페이지를 찾을 수 없습니다.',
      notHex: '이 페이지는 헥스 그리드를 사용하지 않습니다.',
      noPolygons: '채울 도형을 하나 이상 선택하세요.',
      emptyArea: '선택한 영역에 헥스 중심이 하나도 없습니다.',
      tooMany: '한 번에 만들 헥스가 너무 많습니다({count}).',
      nothingToConceal: '숨길 도형이나 토큰을 선택하세요.',
      nothingToReveal: '공개할 헥스, 도형 또는 토큰을 선택하세요.',
      noTokens: '먼저 하나 이상의 토큰을 선택하세요.',
      noLocations: '먼저 하나 이상의 토큰이나 맵 핀을 선택하세요.',
      noHexes: '먼저 하나 이상의 헥스(또는 헥스 위에 있는 토큰)를 선택하세요.',
      nothingToUndo: '실행 취소할 채우기가 없습니다.',
      unknownCommand: '알 수 없는 명령: {command}',
      unknownSetting: '알 수 없는 설정: {key}',
      unknownPageSetting: '페이지별로 설정할 수 있는 항목: {keys}',
      invalidValue: '"{value}"은(는) {key}에 유효한 값이 아닙니다.',
      calibrateNeedsTokens: '헥스 중심에 스냅된 토큰을 하나 또는 두 개 선택하세요.',
      calibrateFailed: '해당 토큰은 보정에 사용할 수 없습니다.',
      unexpected: '문제가 발생했습니다: {message}',
    },
    hints: {
      noPage: '작업하려는 페이지를 열거나 페이지에서 항목을 선택하세요.',
      notHex: '페이지 설정에서 페이지 그리드를 Hex (V) 또는 Hex (H)로 설정하세요.',
      noPolygons:
        '영역 주위에 다각형, 직사각형, 타원 또는 자유형 도형을 그리고 선택한 다음 다시 시도하세요.',
      emptyArea: '더 큰 도형을 그리거나 페이지 그리드 설정을 확인하세요.',
      tooMany: '더 작은 영역을 채우거나 영역을 여러 도형으로 나누세요.',
      noHexes: '헥스는 전경 레이어나 토큰 레이어에 있습니다. 해당 레이어로 전환하여 선택하세요.',
      unknownCommand: '명령 목록을 보려면 !hexploration help를 입력하세요.',
      unknownSetting: '모든 설정을 보려면 !hexploration set를 입력하세요.',
      calibrateNeedsTokens:
        '토큰 하나를 헥스 중심에 스냅한 뒤 선택하세요. 같은 행(Hex V) 또는 열(Hex H)의 이웃한 헥스에 스냅한 두 번째 토큰도 선택하면 헥스 크기까지 보정합니다.',
      calibrateFailed:
        '두 토큰은 같은 행(Hex V) 또는 같은 열(Hex H)에 있어야 하며, 적어도 헥스 한 칸 이상 떨어져 있어야 합니다.',
      unexpected: '자세한 내용은 API 콘솔 로그에 있습니다.',
    },
    help: {
      menu: '메뉴를 표시합니다.',
      fill: '선택한 도형을 헥스로 덮습니다.',
      fillInverse: '선택한 도형 안쪽을 제외하고 페이지 전체를 헥스로 덮습니다.',
      undo: '마지막 채우기, 반전 채우기 또는 숨기기를 취소하고, 사용한 도형을 복원합니다.',
      reveal: '선택한 헥스와, 선택한 도형 및 토큰 아래의 헥스를 공개합니다.',
      revealPage: '알림 없이 페이지의 모든 헥스를 공개합니다.',
      conceal: '선택한 도형과 토큰 아래 영역을 다시 헥스로 덮습니다.',
      explore: '선택한 토큰이 방금 그곳으로 이동한 것처럼 주변을 공개합니다.',
      resetPage: '페이지의 모든 헥스를 제거합니다(먼저 확인합니다).',
      name: '선택한 헥스나 선택한 토큰 아래 헥스에 이름을 붙입니다. 이름을 비워 두면 이름을 지웁니다.',
      mark: '선택한 토큰을 숨겨진 위치로 바꿉니다.',
      unmark: '선택한 토큰을 숨겨진 위치에서 해제합니다.',
      place:
        '선택한 헥스(또는 선택한 토큰이나 핀 아래의 헥스)를 숨겨진 장소로 만들고 GM 레이어에 조준선으로 표시합니다. 제거하려면 이름을 비워 두세요.',
      explorer:
        '선택한 토큰이 집, 마차, 배, 파티 마커 등 무엇을 나타내든 헥스를 공개할 수 있게 합니다.',
      explorerOff: '선택한 토큰을 더 이상 탐험가로 쓰지 않습니다.',
      set: '설정을 변경하거나 모든 설정을 표시합니다.',
      pageSet: '현재 페이지에서만 공개 관련 설정을 재정의합니다.',
      pageClear: '현재 페이지의 재정의를 제거합니다.',
      rescan:
        '페이지의 헥스 목록을 다시 만듭니다. 예를 들어 페이지나 게임을 복사한 뒤에 사용합니다.',
      calibrate: '헥스 중심에 스냅된 토큰 한두 개를 선택해 헥스 그리드를 맞춥니다.',
      calibrateReset: '현재 페이지의 보정을 제거합니다.',
      status: '현재 페이지에 대해 Hexploration이 알고 있는 내용을 보여줍니다.',
      journal: '도움말 및 명령 덱 핸드아웃을 다시 만듭니다.',
      help: '이 목록을 표시합니다.',
      handout: '전체 설명은 "{name}" 핸드아웃에 있습니다.',
    },
    deck: {
      drawDesc:
        '영역 주위에 도형을 그리고 선택한 다음 채웁니다. 채우기 취소는 마지막 채우기를 되돌립니다.',
      revealDesc:
        '헥스, 도형 또는 토큰을 선택해 공개하거나 다시 덮으세요. 탐색은 선택한 토큰이 그곳으로 막 이동한 것처럼 주변을 공개합니다.',
      placesDesc:
        '토큰이나 핀을 선택하면 위치로 숨기고, 헥스를 선택하면 GM 조준선이 있는 숨겨진 장소를 만들고, 집이나 배 토큰을 선택하면 탐험가로 만듭니다.',
      toolsDesc: '설정, 페이지 재정의, 상태, 복사된 페이지 다시 스캔 및 그리드 보정.',
      footer: '전체 설명은 "{help}" 핸드아웃을 참조하세요.',
    },
    handout: {
      versionLabel: '버전',
      subtitle: 'Roll20용 헥스 단위 탐험',
      footer: '클릭 한 번으로 조작하려면 "{deck}" 핸드아웃을 사용하세요.',
      overview: {
        heading: '개요',
        body: 'Hexploration은 헥스 맵을 불투명한 헥스로 덮습니다. 파티가 이동하면 지나간 헥스(원하면 주변 헥스도)가 제거되어 맵이 한 헥스씩 드러납니다. 숨겨진 위치를 헥스 아래에 둘 수 있으며, 발견되면 알림이 나갑니다. Jumpgate와 Legacy 게임 모두에서, 모든 크기의 Hex (V) 및 Hex (H) 그리드에서 작동합니다.',
        demo: '짧은 데모 보기(버전 1 영상)',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '그리드가 Hex (V) 또는 Hex (H)로 설정된 페이지를 엽니다.',
          '숨길 영역 주위에 하나 이상의 도형(다각형, 직사각형, 타원 또는 자유형)을 그립니다.',
          '도형을 선택하고 명령 덱에서 채우기를 클릭합니다(또는 !hexploration fill 입력). 도형이 헥스로 바뀝니다.',
          '선택 사항: 채우기 전에 중요한 장소의 토큰을 선택하고 위치 표시를 클릭하세요. 토큰은 헥스 아래에 숨겨지고 발견되면 알림이 나갑니다.',
          '플레이어 토큰을 움직입니다. 토큰이 지나가는 모든 헥스와 시야 거리 안의 헥스가 공개됩니다.',
        ],
      },
      commands: {
        heading: '명령',
        intro:
          '이 명령은 GM만 사용할 수 있습니다. 대부분은 선택한 개체에 작용하고, 나머지는 현재 보고 있는 페이지에 작용합니다.',
        mods: 'ScriptCards 같은 다른 Mod도 이 명령을 보낼 수 있습니다. 응답은 GM에게 귓속말로 전달됩니다.',
        colCommand: '명령',
        colDesc: '기능',
      },
      revealing: {
        heading: '공개 작동 방식',
        points: [
          '토큰 레이어에 있는 토큰만 헥스를 공개합니다. 어떤 토큰이 해당되는지는 공개하는 토큰 설정으로 정합니다. 기본값은 플레이어 토큰이므로 GM은 맵을 드러내지 않고 몬스터를 움직일 수 있습니다.',
          '토큰은 자신이 덮고 있는 모든 헥스를 공개하며(큰 토큰은 여러 헥스를 덮습니다), 경로를 따라 공개가 켜져 있으면 웨이포인트를 포함해 드래그한 경로의 모든 헥스도 공개합니다.',
          '시야 거리는 그 각 헥스 주변의 헥스를 가까운 것부터 공개합니다. 시선이 켜져 있으면, 헥스와 토큰 사이에 덮인 헥스가 있는 동안에는 그 헥스가 공개되지 않습니다. 보통 가까운 헥스가 먼저 공개되므로 탁 트인 지형에서는 시선이 아무것도 바꾸지 않습니다. 시야 거리가 2 이상이고, 헥스 공개 거리로 채운 지형처럼 계속 덮여 있는 헥스가 있을 때만 의미가 있습니다.',
          '헥스 공개 거리는 헥스를 채울 때 각 헥스에 저장되므로 채우기 전에 설정하세요. 나중에 바꿔도 이미 맵에 있는 헥스에는 영향을 주지 않습니다. 토큰이 얼마나 멀리 볼 수 있든, 헥스를 공개하려면 그 헥스 수 이내에 있어야 하며, 0이면 헥스에 들어가야만 공개됩니다. 산맥의 경우: 헥스 공개 거리를 0으로 설정하고 산을 채운 다음, 다시 없음으로 되돌리고 그 너머의 땅을 채우세요. 시야 거리 3에 시선을 켜면, 파티는 주변의 탁 트인 땅은 보지만 산이나 그 뒤에 있는 것은 보지 못합니다. 각 산 헥스는 토큰이 그 안으로 걸어 들어갈 때 공개됩니다.',
          '반투명 모드에서는 시야 안의 헥스가 사라지는 대신 비쳐 보이게 되며, 토큰이 들어가면 제거됩니다. 반투명이 된 헥스는 시선을 가리지 않습니다.',
          'Roll20은 토큰 이름, 막대, 오라를 헥스 위에 그립니다. 덮인 토큰 숨기기를 켜면 덮인 헥스 아래에 있는 토큰은 덮개가 벗겨질 때까지 플레이어에게 보이는 이름, 막대, 오라가 꺼지므로, 숨은 몬스터가 정체를 드러내지 않습니다. 토큰이 덮여 있는 동안 그중 하나를 켜면 숨겨진 상태로 유지되다가 덮개가 벗겨질 때 켜집니다.',
          'API는 다른 Mod가 한 이동을 알려주지 않습니다. TokenMod 이동은 자동으로 감지됩니다. 다른 Mod의 경우 토큰을 선택하고 탐색을 클릭하거나, 직접 만든 Mod에서 Hexploration.revealAround(token)를 호출하세요.',
        ],
      },
      locations: {
        heading: '이름 붙은 헥스와 위치',
        points: [
          '위치 표시는 선택한 토큰을 숨겨진 위치로 바꿉니다. 이미 헥스 아래에 있는 토큰은 즉시 숨겨지고, 그렇지 않으면 그 토큰을 덮는 다음 채우기 때 숨겨집니다.',
          '버전 1에서처럼, 흰 탑(white-tower) 상태 마커가 붙은 토큰도 채우기 때 위치로 처리됩니다.',
          '숨겨진 위치 토큰은 GM 레이어로 이동됩니다. 헥스가 공개되면 이름이 표시된 채 원래 레이어(토큰 또는 맵 레이어)로 돌아가고 발견 알림이 나갑니다.',
          '헥스 이름 지정은 토큰 없이 헥스에 이름을 붙입니다. 이름은 GM 레이어에 라벨로 표시되어 GM에게 보이며, 헥스가 공개되면 알림이 나갑니다. Jumpgate는 GM 레이어를 전경 레이어 아래에 그리므로, Jumpgate에서는 헥스 레이어 설정이 토큰 레이어로 되어 있을 때만 라벨이 표시됩니다.',
          '발견 알림은 알림을 모두에게 보일지, GM에게만 보일지, 아무에게도 보이지 않을지 정합니다. 발견 위치 핑은 플레이어의 시점도 해당 위치로 옮깁니다.',
        ],
      },
      places: {
        heading: '핀, 지역, 숨겨진 장소와 탐험가',
        points: [
          '위치 표시는 맵 핀에도 작동합니다. 핀의 헥스가 덮여 있는 동안에는 GM에게만 보이고, 헥스가 공개되면 핀이 다시 표시되고 제목이 알림으로 나갑니다.',
          '여러 헥스를 덮는 위치 토큰은 마을이나 숲 같은 지역 위치입니다. 그 모든 헥스 아래에 숨겨지며, 그중 하나라도 공개되면 지역 전체가 드러납니다.',
          '숨겨진 장소는 선택한 헥스에 이름을 붙이고 GM 레이어에서 각 헥스 위에 빨간 조준선을 그려, 숨겨진 장소가 어디인지 볼 수 있게 합니다. 장소가 발견되면 알림이 나가고, 조준선은 회색으로 바뀌어 GM에게 남습니다. 이름을 비운 숨겨진 장소는 발견 여부와 관계없이 장소를 제거합니다. 이름 라벨처럼, Jumpgate에서는 헥스 레이어가 토큰 레이어일 때만 덮인 헥스 위에 조준선이 보입니다.',
          '탐험가는 선택한 토큰이 무엇을 나타내든, 누가 조종하든 헥스를 공개할 수 있게 하므로, 캐릭터 토큰 대신 집, 마차, 배 또는 파티 마커가 탐험할 수 있습니다. 탐험가는 토큰 레이어나 맵 레이어에 둘 수 있습니다.',
        ],
      },
      settings: {
        heading: '설정',
        intro:
          '!hexploration set(또는 설정 버튼)으로 설정을 변경하세요. 헥스 레이어, 공개하는 토큰, 언어는 Mod 설정 페이지에서도 설정할 수 있습니다.',
        colKey: '키',
        colName: '설정',
        colDesc: '설명',
        perPage: '(페이지별로 설정 가능합니다.)',
      },
      jumpgate: {
        heading: 'Jumpgate와 Legacy',
        points: [
          'Hexploration은 게임이 어떤 엔진을 사용하는지 알아내고 그에 맞는 모양을 그립니다. 어느 편집기에서 그린 도형이든 채울 수 있습니다.',
          '헥스 레이어가 자동이면 헥스가 토큰 위의 전경 레이어에 그려지므로 플레이어는 그 아래에 무엇이 있는지 볼 수 없습니다. 전경 레이어를 사용할 수 없으면 대신 토큰 레이어를 사용합니다.',
          'Jumpgate는 수학적으로 정확한 정육각형 헥스를 그리므로 Legacy 헥스와 모양이 약간 다릅니다. 헥스가 페이지 그리드와 맞지 않으면 토큰 하나를 헥스 중심에 스냅하고 선택한 뒤 보정을 클릭하세요. 같은 행(Hex V) 또는 열(Hex H)의 이웃한 헥스에 있는 토큰 두 개를 선택하면 헥스 크기까지 보정합니다.',
          '페이지나 게임을 복사하면 헥스에 새 ID가 붙습니다. 그 페이지에서 다시 스캔을 실행하면 이름 라벨, 위치 토큰과 함께 헥스를 다시 인식합니다.',
        ],
      },
      upgrading: {
        heading: '버전 1에서 업그레이드',
        points: [
          '버전 2에는 더 이상 PathMath, MatrixMath, Vector Math 또는 HTML Builder가 필요하지 않습니다. 다른 Mod에서 사용하지 않는 한 제거할 수 있습니다.',
          '기존 헥스 맵, 이름, 위치 토큰과 설정은 처음 시작할 때 자동으로 업그레이드됩니다.',
          'Hexploration_menu 매크로를 포함한 버전 1 명령은 여전히 작동합니다.',
          '버전 1에서는 캐릭터를 나타내는 토큰이면 무엇이든 헥스를 공개할 수 있었습니다. 이 동작을 유지하려면 공개하는 토큰을 캐릭터 토큰으로 설정하세요.',
        ],
        colV1: '버전 1 명령',
        colV2: '버전 2 명령',
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          '토큰을 움직여도 아무 일도 일어나지 않음: 토큰이 토큰 레이어에 있고 공개하는 토큰 설정과 일치하는지, 페이지에 헥스가 있는지(!hexploration status) 확인하세요.',
          '헥스가 그리드에서 어긋남: 보정을 사용한 다음, 맵 곳곳의 몇몇 헥스에 토큰을 놓아 확인하세요.',
          '페이지나 게임을 복사한 뒤 헥스가 더 이상 공개되지 않음: 해당 페이지에서 다시 스캔을 실행하세요.',
          '채우기에서 영역에 헥스 중심이 없다고 나옴: 도형 안에 적어도 헥스 하나의 중심이 들어 있어야 합니다.',
          '그 밖의 문제는 API 콘솔 로그를 확인하고, 도움을 요청할 때 그 메시지를 함께 알려 주세요.',
        ],
      },
      languages: {
        heading: '언어',
        body: '!hexploration set language로 언어를 선택하세요. 사용 가능한 언어:',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colLanguage: '언어',
        colNative: '현지어 이름',
        colCode: '코드',
      },
      credits: {
        heading: '크레딧',
        original: '원본 Mod 제작자',
        maintainer: '버전 2 관리자',
        marketplace: 'Roll20 마켓플레이스의 Ada 아트 팩',
        support:
          '버그를 발견하거나 아이디어가 있으면 Roll20 Mod 포럼에 글을 올리거나 GitHub에 이슈를 열고, API 콘솔 로그의 메시지를 함께 첨부하세요.',
      },
    },
  };

  const TRANSLATION$7 = {
    welcome: {
      body: '**Hexploration {version}** jest gotowy. Narysuj kształty nad obszarem do ukrycia, zaznacz je i kliknij „Wypełnij”. Notatka „{deck}” ma przycisk dla każdego polecenia.',
    },
    ready: {
      body: '**Hexploration {version}** jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    titles: {
      ready: 'Hexploration jest gotowy.',
      settings: 'Ustawienia Hexploration',
      languages: 'Wybierz język',
      pageSettings: 'Ustawienia strony: {page}',
      status: 'Status Hexploration: {page}',
      help: 'Polecenia Hexploration',
      confirm: 'Potwierdź',
    },
    discovery: {
      title: 'Odkryto lokalizację',
    },
    menu: {
      draw: 'Rysowanie',
      reveal: 'Odkrywanie i zakrywanie',
      locations: 'Lokalizacje',
      tools: 'Narzędzia',
      layerInUse: 'Warstwa, na której rysowane są nowe heksy: {layer}.',
      pageSettingsHelp:
        'Te ustawienia dotyczą tylko tej strony. Ustawienia oznaczone ★ nadpisują ustawienia globalne.',
    },
    buttons: {
      fill: 'Wypełnij',
      fillInverse: 'Odwrotne wypełnienie',
      undo: 'Cofnij wypełnienie',
      reveal: 'Odkryj',
      conceal: 'Zakryj',
      explore: 'Eksploruj',
      revealPage: 'Odkryj stronę',
      resetPage: 'Wyczyść stronę',
      mark: 'Oznacz lokalizację',
      unmark: 'Usuń oznaczenie',
      name: 'Nazwij heks',
      place: 'Ukryte miejsce',
      explorer: 'Odkrywca',
      explorerOff: 'Nie jest odkrywcą',
      settings: 'Ustawienia',
      pageSettings: 'Ustawienia strony',
      status: 'Status',
      rescan: 'Skanuj ponownie',
      calibrate: 'Kalibruj',
      calibrateReset: 'Zresetuj kalibrację',
      help: 'Pomoc',
      menu: 'Menu',
      clearOverrides: 'Usuń nadpisania',
      confirmReset: 'Tak, usuń wszystkie heksy',
      hideReady: 'Ukryj przy wczytaniu',
      deck: 'Panel poleceń',
    },
    prompts: {
      name: 'Nazwa lokalizacji (pozostaw pustą, aby usunąć nazwę)',
      place: 'Nazwa miejsca (pozostaw pustą, aby usunąć miejsce)',
    },
    values: {
      on: 'Włączone',
      off: 'Wyłączone',
      none: 'Brak',
      hexLayer: {
        auto: 'Auto (pierwszy plan, jeśli jest dostępny)',
        foreground: 'warstwa pierwszego planu',
        objects: 'warstwa żetonów',
      },
      revealBy: {
        players: 'Żetony graczy',
        characters: 'Żetony postaci',
        all: 'Wszystkie żetony',
      },
      revealMode: {
        clear: 'Usuwanie',
        glimpse: 'Przebłysk',
      },
      announce: {
        all: 'Wszyscy',
        gm: 'Tylko MG',
        off: 'Wyłączone',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Wypełnienie',
        fillInverse: 'Odwrotne wypełnienie',
        conceal: 'Zakrycie',
      },
    },
    settings: {
      language: {
        label: 'Język',
        desc: 'Język menu, komunikatów i notatek.',
      },
      hexLayer: {
        label: 'Warstwa heksów',
        desc: 'Warstwa, na której rysowane są nowe heksy. Auto próbuje użyć warstwy pierwszego planu (nad żetonami), a jeśli gra jej nie obsługuje, używa warstwy żetonów.',
      },
      fillColor: {
        label: 'Kolor wypełnienia',
        desc: 'Kolor nowych heksów. Dla półprzezroczystych heksów użyj rgba(), na przykład rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Kolor obramowania',
        desc: 'Kolor obramowania nowych heksów.',
      },
      labelColor: {
        label: 'Kolor etykiet',
        desc: 'Kolor etykiet z nazwami, widocznych tylko dla MG, na nazwanych heksach.',
      },
      glimpseColor: {
        label: 'Kolor przebłysku',
        desc: 'Kolor, jaki przyjmują heksy objęte przebłyskiem (tryb odkrywania „Przebłysk”). Użyj półprzezroczystego koloru rgba().',
      },
      strokeWidth: {
        label: 'Szerokość obramowania',
        desc: 'Szerokość obramowania nowych heksów w pikselach (od 0 do 20).',
      },
      maxDistance: {
        label: 'Odległość odkrywania heksów',
        desc: 'Zapisywana w heksach w chwili wypełniania, więc ustaw ją przed wypełnieniem: późniejsza zmiana nie dotyczy heksów, które już są na mapie. Żeton musi być najwyżej tyle heksów od nich, aby je odkryć, niezależnie od tego, jak daleko widzi; przy 0 odkrywa się je tylko przez wejście na nie. Przydaje się dla gór i lasów. Pozostaw puste, aby nie było ograniczenia.',
      },
      revealDistance: {
        label: 'Zasięg wzroku',
        desc: 'Ile heksów wokół poruszającego się żetonu zostaje odkrytych (od 0 do 20). Przy 0 odkrywane są tylko heksy, przez które przechodzi żeton.',
      },
      lineOfSight: {
        label: 'Linia wzroku',
        desc: 'Gdy ta opcja jest włączona, heksy, które pozostają zakryte (np. góry wypełnione z ustawioną „Odległością odkrywania heksów”), zasłaniają heksy za nimi. Ma to znaczenie tylko wtedy, gdy „Zasięg wzroku” wynosi 2 lub więcej.',
      },
      revealPath: {
        label: 'Odkrywaj wzdłuż ścieżki',
        desc: 'Gdy ta opcja jest włączona, odkrywany jest każdy heks, przez który przechodzi przeciągany żeton (łącznie z punktami pośrednimi), a nie tylko ten, na którym się zatrzymuje.',
      },
      revealBy: {
        label: 'Żetony odkrywające',
        desc: 'Które żetony na warstwie żetonów odkrywają heksy: żetony kontrolowane przez gracza, żetony reprezentujące dowolną postać albo wszystkie żetony.',
      },
      revealMode: {
        label: 'Tryb odkrywania',
        desc: 'W trybie „Usuwanie” heksy w zasięgu wzroku są usuwane. W trybie „Przebłysk” stają się półprzezroczyste i znikają dopiero, gdy wejdzie na nie żeton.',
      },
      announce: {
        label: 'Ogłaszaj odkrycia',
        desc: 'Kto widzi wiadomość na czacie, gdy zostanie odkryta nazwana lokalizacja.',
      },
      pingDiscoveries: {
        label: 'Pinguj odkrycia',
        desc: 'Gdy ta opcja jest włączona, odkrycie nazwanej lokalizacji przenosi do niej widok graczy pingiem.',
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy wczytaniu',
        desc: 'Przy każdym uruchomieniu piaskownicy API MG dostaje szeptem krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
      },
      hideCoveredTokens: {
        label: 'Ukrywaj zakryte żetony',
        desc: 'Roll20 rysuje nazwy, paski i aury nad heksami. Gdy ta opcja jest włączona, żetony pod zakrytym heksem mają wyłączone widoczne dla graczy nazwę, paski i aury, a po odkryciu są one włączane z powrotem.',
      },
    },
    status: {
      engine: 'Silnik gry',
      grid: 'Siatka',
      layer: 'Warstwa heksów',
      hexes: 'Heksy',
      named: 'Nazwane heksy',
      icons: 'Żetony lokalizacji',
      areas: 'Lokalizacje obszarowe',
      places: 'Ukryte miejsca',
      foundPlaces: 'Znalezione miejsca',
      explorers: 'Żetony odkrywców',
      glimpsed: 'Heksy w przebłysku',
      pending: 'Lokalizacje czekające na wypełnienie',
      calibrated: 'Skalibrowano',
      overrides: 'Nadpisania strony',
      undo: 'Można cofnąć',
    },
    messages: {
      filled:
        'Wypełnianie zakończone. Narysowane heksy: {created}. Ze zmienionym stylem: {restyled}. Ukryte lokalizacje: {icons}.',
      revealed: 'Odkryte heksy: {count}.',
      revealedPage: 'Odkryto wszystkie heksy na stronie ({count}).',
      confirmReset:
        'Usunąć wszystkie heksy ze strony „{page}” ({count})? Ukryte lokalizacje wrócą na swoją warstwę. „Cofnij wypełnienie” nie może tego odwrócić.',
      resetPage: 'Heksy usunięte ze strony: {count}.',
      undone:
        'Cofnięto ostatnie wypełnienie. Usunięte heksy: {removed}. Heksy z przywróconym stylem: {restored}.',
      named: 'Heksy nazwane „{name}”: {count}.',
      unnamed: 'Usunięte nazwy: {count}.',
      marked:
        'Lokalizacje ukryte w istniejących heksach: {attached}. Czekające na następne wypełnienie, które je obejmie: {pending}.',
      unmarked: 'Żetony, które nie są już lokalizacjami: {count}.',
      placed: 'Ukryte miejsca nazwane „{name}”: {count}. Ich celowniki są na warstwie MG.',
      placesRemoved: 'Usunięte ukryte miejsca: {count}.',
      explorersSet: 'Żetony odkrywców: {count}. Odkryte heksy: {revealed}.',
      explorersCleared: 'Żetony, które nie są już odkrywcami: {count}.',
      settingChanged: 'Ustawienie „{setting}”: {value}.',
      rescanned:
        'Ponowne skanowanie zakończone. Zachowane: {kept}. Przejęte: {adopted}. Przeniesione: {moved}. Brakujące i zapomniane: {dropped}. Ponownie połączone etykiety: {labels}. Ponownie połączone żetony lokalizacji: {icons}.',
      calibrated:
        'Skalibrowano siatkę (krok kolumny {colStep}px, krok wiersza {rowStep}px). Ponowne skanowanie: zachowane {kept}, przeniesione {moved}, przejęte {adopted}.',
      calibrationReset:
        'Usunięto kalibrację. Ponowne skanowanie: zachowane {kept}, przeniesione {moved}, przejęte {adopted}.',
      journalRebuilt: 'Notatki „{help}” i „{deck}” zostały utworzone na nowo.',
      migrated:
        'Twoje mapy heksowe z Hexploration 1.x zostały zaktualizowane. Jeśli ta gra została skopiowana z gry Legacy, uruchom „Skanuj ponownie” na każdej stronie z mapą heksową.',
      pruned:
        'Zapisane heksy, które już nie istnieją i zostały zapomniane: {dropped}. Jeśli ta gra lub strona została skopiowana, uruchom „Skanuj ponownie” na stronie, aby ponownie odnaleźć jej heksy.',
    },
    warnings: {
      foregroundUnavailable:
        'Ta gra nie obsługuje rysowania na warstwie pierwszego planu, więc heksy zostały narysowane na warstwie żetonów.',
      someFailed:
        'Heksy, których nie udało się narysować: {count}. Szczegóły znajdziesz w konsoli API.',
    },
    errors: {
      noPage: 'Nie udało się znaleźć strony, na której można pracować.',
      notHex: 'Ta strona nie używa siatki heksowej.',
      noPolygons: 'Zaznacz jeden lub więcej narysowanych kształtów do wypełnienia.',
      emptyArea: 'Zaznaczony obszar nie zawiera żadnego środka heksu.',
      tooMany: 'Za jednym razem powstałoby zbyt wiele heksów ({count}).',
      nothingToConceal: 'Zaznacz narysowane kształty lub żetony do zakrycia.',
      nothingToReveal: 'Zaznacz heksy, narysowane kształty lub żetony do odkrycia.',
      noTokens: 'Najpierw zaznacz jeden lub więcej żetonów.',
      noLocations: 'Najpierw zaznacz jeden lub więcej żetonów lub pinezek na mapie.',
      noHexes: 'Najpierw zaznacz jeden lub więcej heksów (lub żetonów stojących na heksach).',
      nothingToUndo: 'Nie ma wypełnienia do cofnięcia.',
      unknownCommand: 'Nieznane polecenie: {command}',
      unknownSetting: 'Nieznane ustawienie: {key}',
      unknownPageSetting: 'Ustawienia, które można zmienić osobno dla strony: {keys}',
      invalidValue: '„{value}” nie jest prawidłową wartością dla {key}.',
      calibrateNeedsTokens: 'Zaznacz jeden lub dwa żetony przyciągnięte do środków heksów.',
      calibrateFailed: 'Tych żetonów nie można użyć do kalibracji.',
      unexpected: 'Coś poszło nie tak: {message}',
    },
    hints: {
      noPage: 'Otwórz stronę, na której chcesz pracować, lub zaznacz coś na niej.',
      notHex: 'Ustaw siatkę strony na Hex (V) lub Hex (H) w ustawieniach strony.',
      noPolygons:
        'Narysuj wokół obszaru wielokąt, prostokąt, elipsę lub kształt odręczny, zaznacz go i spróbuj ponownie.',
      emptyArea: 'Narysuj większy kształt lub sprawdź ustawienia siatki strony.',
      tooMany: 'Wypełnij mniejszy obszar lub podziel obszar na kilka kształtów.',
      noHexes:
        'Heksy znajdują się na warstwie pierwszego planu lub na warstwie żetonów; przejdź na tę warstwę, aby je zaznaczyć.',
      unknownCommand: 'Wpisz !hexploration help, aby wyświetlić listę poleceń.',
      unknownSetting: 'Wpisz !hexploration set, aby zobaczyć wszystkie ustawienia.',
      calibrateNeedsTokens:
        'Przyciągnij żeton do środka heksu i zaznacz go. Aby skorygować także rozmiar heksu, zaznacz drugi żeton przyciągnięty do sąsiedniego heksu w tym samym rzędzie (Hex V) lub kolumnie (Hex H).',
      calibrateFailed:
        'Oba żetony muszą być w tym samym rzędzie (Hex V) lub w tej samej kolumnie (Hex H), co najmniej jeden heks od siebie.',
      unexpected: 'Szczegóły znajdziesz w dzienniku konsoli API.',
    },
    help: {
      menu: 'Pokaż menu.',
      fill: 'Zakryj heksami zaznaczone narysowane kształty.',
      fillInverse: 'Zakryj całą stronę oprócz wnętrza zaznaczonych kształtów.',
      undo: 'Cofnij ostatnie wypełnienie, odwrotne wypełnienie lub zakrycie i przywróć użyte kształty.',
      reveal: 'Odkryj zaznaczone heksy oraz heksy pod zaznaczonymi kształtami i żetonami.',
      revealPage: 'Odkryj wszystkie heksy na stronie bez ogłoszeń.',
      conceal: 'Ponownie zakryj heksami obszar pod zaznaczonymi kształtami i żetonami.',
      explore: 'Odkryj teren wokół zaznaczonych żetonów, jakby właśnie się tam przesunęły.',
      resetPage: 'Usuń wszystkie heksy ze strony (najpierw pyta).',
      name: 'Nazwij zaznaczone heksy lub heksy pod zaznaczonymi żetonami. Pozostaw nazwę pustą, aby ją usunąć.',
      mark: 'Zamień zaznaczone żetony w ukryte lokalizacje.',
      unmark: 'Zaznaczone żetony przestają być ukrytymi lokalizacjami.',
      place:
        'Zamień zaznaczone heksy (lub heksy pod zaznaczonymi żetonami lub pinezkami) w ukryte miejsca oznaczone celownikiem na warstwie MG. Pozostaw nazwę pustą, aby je usunąć.',
      explorer:
        'Pozwól zaznaczonym żetonom odkrywać heksy bez względu na to, co przedstawiają: dom, wóz, statek albo znacznik drużyny.',
      explorerOff: 'Zaznaczone żetony przestają być odkrywcami.',
      set: 'Zmień ustawienie lub pokaż wszystkie ustawienia.',
      pageSet: 'Nadpisz ustawienie odkrywania tylko na bieżącej stronie.',
      pageClear: 'Usuń nadpisania bieżącej strony.',
      rescan: 'Odbuduj listę heksów strony, na przykład po skopiowaniu strony lub gry.',
      calibrate:
        'Dopasuj siatkę heksów do jednego lub dwóch zaznaczonych żetonów przyciągniętych do środków heksów.',
      calibrateReset: 'Usuń kalibrację bieżącej strony.',
      status: 'Pokaż, co Hexploration wie o bieżącej stronie.',
      journal: 'Utwórz na nowo notatki „Pomoc” i „Panel poleceń”.',
      help: 'Pokaż tę listę.',
      handout: 'Pełne instrukcje znajdziesz w notatce „{name}”.',
    },
    deck: {
      drawDesc:
        'Narysuj kształty wokół obszaru, zaznacz je i wypełnij. „Cofnij wypełnienie” cofa ostatnie wypełnienie.',
      revealDesc:
        'Zaznacz heksy, kształty lub żetony, aby je odkryć lub ponownie zakryć. „Eksploruj” odkrywa teren wokół zaznaczonych żetonów, jakby właśnie się przesunęły.',
      placesDesc:
        'Zaznacz żetony lub pinezki, aby ukryć je jako lokalizacje; zaznacz heksy, aby utworzyć ukryte miejsce z celownikiem MG; zaznacz żeton domu lub statku, aby uczynić go odkrywcą.',
      toolsDesc:
        'Ustawienia, nadpisania stron, status, ponowne skanowanie skopiowanych stron i kalibracja siatki.',
      footer: 'Pełne instrukcje znajdziesz w notatce „{help}”.',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Eksploracja heks po heksie w Roll20',
      footer: 'Notatka „{deck}” pozwala sterować wszystkim jednym kliknięciem.',
      overview: {
        heading: 'Przegląd',
        body: 'Hexploration zakrywa mapę heksową nieprzezroczystymi heksami. Gdy drużyna się porusza, heksy, przez które przechodzi (oraz, jeśli chcesz, heksy wokół niej), są usuwane, więc mapa odsłania się heks po heksie. Pod heksami można ukryć lokalizacje, które zostaną ogłoszone po znalezieniu. Mod działa w grach Jumpgate i Legacy, na siatkach Hex (V) i Hex (H) dowolnej wielkości.',
        demo: 'Obejrzyj krótkie demo (z wersji 1)',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Otwórz stronę, której siatka jest ustawiona na Hex (V) lub Hex (H).',
          'Narysuj wokół obszaru do ukrycia jeden lub więcej kształtów (wielokąt, prostokąt, elipsę lub kształt odręczny).',
          'Zaznacz kształty i kliknij „Wypełnij” w Panelu poleceń (lub wpisz !hexploration fill). Kształty zostaną zastąpione heksami.',
          'Opcjonalnie: przed wypełnieniem zaznacz żetony ważnych miejsc i kliknij „Oznacz lokalizację”. Zostaną ukryte pod heksami i ogłoszone po odkryciu.',
          'Przesuń żeton gracza. Każdy heks, przez który przejdzie, oraz heksy w jego „Zasięgu wzroku” zostaną odkryte.',
        ],
      },
      commands: {
        heading: 'Polecenia',
        intro:
          'Tych poleceń może używać tylko MG. Większość działa na zaznaczone obiekty; pozostałe na stronę, którą oglądasz.',
        mods: 'Inne mody, takie jak ScriptCards, również mogą wysyłać te polecenia. Odpowiedzi trafiają szeptem do MG.',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      revealing: {
        heading: 'Jak działa odkrywanie',
        points: [
          'Heksy odkrywają tylko żetony na warstwie żetonów. Które żetony się liczą, określa ustawienie „Żetony odkrywające”: domyślnie żetony graczy, więc MG może przesuwać potwory bez odkrywania mapy.',
          'Żeton odkrywa każdy heks, który zajmuje (duże żetony zajmują kilka), a przy włączonej opcji „Odkrywaj wzdłuż ścieżki” także każdy heks na trasie, po której był przeciągany, łącznie z punktami pośrednimi.',
          '„Zasięg wzroku” odkrywa heksy wokół każdego z tych heksów, zaczynając od najbliższych. Gdy „Linia wzroku” jest włączona, heks nie zostaje odkryty, dopóki między nim a żetonem leży zakryty heks. Bliższe heksy zwykle odkrywają się pierwsze, więc na otwartym terenie „Linia wzroku” niczego nie zmienia: ma znaczenie tylko wtedy, gdy „Zasięg wzroku” wynosi 2 lub więcej i są heksy, które pozostają zakryte, np. teren wypełniony z ustawioną „Odległością odkrywania heksów”.',
          '„Odległość odkrywania heksów” jest zapisywana w każdym heksie w chwili wypełniania, więc ustaw ją przed wypełnieniem; późniejsza zmiana nie dotyczy heksów, które już są na mapie. Żeton musi być najwyżej tyle heksów od nich, aby je odkryć, niezależnie od tego, jak daleko widzi, a przy 0 odkrywa się je tylko przez wejście na nie. Pasmo górskie: ustaw „Odległość odkrywania heksów” na 0, wypełnij góry, wyczyść tę wartość (bez limitu), a potem wypełnij teren za nimi. Przy „Zasięgu wzroku” 3 i włączonej „Linii wzroku” drużyna widzi otwarty teren wokół siebie, ale nie góry ani to, co za nimi leży. Każdy górski heks zostaje odkryty, gdy wejdzie na niego żeton.',
          'W trybie „Przebłysk” heksy w zasięgu wzroku stają się półprzezroczyste zamiast znikać i są usuwane, gdy wejdzie na nie żeton. Heksy objęte przebłyskiem nie zasłaniają widoku przy włączonej „Linii wzroku”.',
          'Roll20 rysuje nazwy, paski i aury żetonów nad heksami. Przy włączonej opcji „Ukrywaj zakryte żetony” żeton pod zakrytym heksem ma wyłączone widoczne dla graczy nazwę, paski i aury, dopóki nie zostanie odkryty, więc ukryte potwory się nie zdradzą. Jeśli włączysz któryś z tych elementów, gdy żeton jest zakryty, pozostanie on ukryty i włączy się po odkryciu żetonu.',
          'API nie zgłasza ruchów wykonanych przez inne mody. Ruchy z TokenMod są wychwytywane automatycznie; przy innych modach zaznacz żetony i kliknij „Eksploruj” albo wywołaj Hexploration.revealAround(token) z własnego moda.',
        ],
      },
      locations: {
        heading: 'Nazwane heksy i lokalizacje',
        points: [
          '„Oznacz lokalizację” zamienia zaznaczone żetony w ukryte lokalizacje. Żeton, który już leży pod heksem, jest ukrywany od razu; pozostałe ukryje następne wypełnienie, które je obejmie.',
          'Żetony ze znacznikiem stanu „white-tower” (biała wieża) również są traktowane jako lokalizacje podczas wypełniania, tak jak w wersji 1.',
          'Żetony ukrytych lokalizacji są przenoszone na warstwę MG. Gdy ich heks zostanie odkryty, wracają na swoją warstwę (żetonów lub mapy) z widoczną nazwą, a ich odkrycie zostaje ogłoszone.',
          '„Nazwij heks” nadaje heksowi nazwę bez żetonu. MG widzi nazwę jako etykietę na warstwie MG, a po odkryciu heksu zostaje ona ogłoszona. Jumpgate rysuje warstwę MG pod warstwą pierwszego planu, więc w Jumpgate etykiety są widoczne tylko wtedy, gdy „Warstwa heksów” jest ustawiona na warstwę żetonów.',
          '„Ogłaszaj odkrycia” określa, czy ogłoszenie widzą wszyscy, tylko MG, czy nikt. „Pinguj odkrycia” dodatkowo przenosi widok graczy na lokalizację.',
        ],
      },
      places: {
        heading: 'Pinezki, obszary, ukryte miejsca i odkrywcy',
        points: [
          '„Oznacz lokalizację” działa też na pinezkach na mapie. Dopóki heks pinezki jest zakryty, widzi ją tylko MG; gdy heks zostanie odkryty, pinezka znów się pojawia, a jej tytuł zostaje ogłoszony.',
          'Żeton lokalizacji zajmujący kilka heksów to lokalizacja obszarowa, na przykład wioska albo las. Jest ukryty pod wszystkimi tymi heksami, a odkrycie któregokolwiek z nich odsłania cały obszar.',
          '„Ukryte miejsce” nadaje nazwę zaznaczonym heksom i rysuje nad każdym czerwony celownik na warstwie MG, aby było widać, gdzie są ukryte miejsca. Znalezione miejsce zostaje ogłoszone, a jego celownik szarzeje i pozostaje dla MG. „Ukryte miejsce” z pustą nazwą usuwa miejsca, znalezione czy nie. Tak jak etykiety nazw, w Jumpgate celowniki są widoczne nad zakrytymi heksami tylko wtedy, gdy „Warstwa heksów” jest ustawiona na warstwę żetonów.',
          '„Odkrywca” pozwala zaznaczonym żetonom odkrywać heksy bez względu na to, co przedstawiają i kto nimi steruje, więc zamiast żetonu postaci eksplorować może dom, wóz, statek albo znacznik drużyny. Odkrywcy mogą być na warstwie żetonów lub na warstwie mapy.',
        ],
      },
      settings: {
        heading: 'Ustawienia',
        intro:
          'Ustawienia zmienia się poleceniem !hexploration set (lub przyciskiem „Ustawienia”). „Warstwę heksów”, „Żetony odkrywające” i „Język” można też ustawić na stronie ustawień moda.',
        colKey: 'Klucz',
        colName: 'Ustawienie',
        colDesc: 'Opis',
        perPage: '(Można ustawić osobno dla strony.)',
      },
      jumpgate: {
        heading: 'Jumpgate i Legacy',
        points: [
          'Hexploration sprawdza, jakiego silnika używa gra, i rysuje odpowiedni rodzaj kształtów. Wypełnić można kształty narysowane w każdym z edytorów.',
          'Gdy „Warstwa heksów” jest ustawiona na Auto, heksy są rysowane na warstwie pierwszego planu, nad żetonami, więc gracze nie widzą, co jest pod spodem. Jeśli warstwa pierwszego planu jest niedostępna, używana jest warstwa żetonów.',
          'Jumpgate rysuje matematycznie foremne heksy, które mają nieco inny kształt niż heksy Legacy. Jeśli heksy nie pokrywają się z siatką strony, przyciągnij żeton do środka heksu, zaznacz go i kliknij „Kalibruj”. Aby skorygować także rozmiar heksu, zaznacz dwa żetony na sąsiednich heksach tego samego rzędu (Hex V) lub kolumny (Hex H).',
          'Po skopiowaniu strony lub gry jej heksy otrzymują nowe identyfikatory. Uruchom „Skanuj ponownie” na stronie, aby ponownie je odnaleźć wraz z etykietami nazw i żetonami lokalizacji.',
        ],
      },
      upgrading: {
        heading: 'Aktualizacja z wersji 1',
        points: [
          'Wersja 2 nie potrzebuje już PathMath, MatrixMath, Vector Math ani HTML Builder. Możesz je usunąć, chyba że używa ich inny mod.',
          'Istniejące mapy heksowe, nazwy, żetony lokalizacji i ustawienia są aktualizowane automatycznie przy pierwszym uruchomieniu.',
          'Polecenia z wersji 1, w tym makro Hexploration_menu, nadal działają.',
          'W wersji 1 heksy mógł odkrywać każdy żeton reprezentujący postać. Aby zachować to działanie, ustaw „Żetony odkrywające” na „Żetony postaci”.',
        ],
        colV1: 'Polecenie z wersji 1',
        colV2: 'Polecenie z wersji 2',
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'Nic się nie dzieje, gdy żeton się porusza: sprawdź, czy żeton jest na warstwie żetonów i pasuje do ustawienia „Żetony odkrywające” oraz czy strona ma heksy (!hexploration status).',
          'Heksy są przesunięte względem siatki: użyj „Kalibruj”, a potem sprawdź żetonem na kilku heksach w różnych częściach mapy.',
          'Heksy przestały się odkrywać po skopiowaniu strony lub gry: uruchom „Skanuj ponownie” na stronie.',
          '„Wypełnij” zgłasza, że obszar nie zawiera środków heksów: kształt musi obejmować środek co najmniej jednego heksu.',
          'W innych przypadkach sprawdź dziennik konsoli API i dołącz jego komunikaty, gdy prosisz o pomoc.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Wybierz język poleceniem !hexploration set language. Dostępne języki:',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colLanguage: 'Język',
        colNative: 'Nazwa rodzima',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Autorzy',
        original: 'Oryginalny mod autorstwa',
        maintainer: 'Wersję 2 rozwija',
        marketplace: 'Pakiety grafik Ady na Roll20 Marketplace',
        support:
          'Jeśli znajdziesz błąd lub masz pomysł, napisz na forum Roll20 w dziale Mods albo zgłoś problem (issue) na GitHubie i dołącz wszelkie komunikaty z dziennika konsoli API.',
      },
    },
  };

  const TRANSLATION$6 = {
    welcome: {
      body: '**Hexploration {version}** está pronto. Desenhe formas sobre a zona a ocultar, selecione-as e clique em Preencher. O folheto «{deck}» tem um botão para cada comando.',
    },
    ready: {
      body: '**Hexploration {version}** está pronto.',
      hint: 'Para ver um pequeno cartão de «pronto» sempre que a sandbox da API arranca, ative «{setting}» nas Definições.',
    },
    titles: {
      ready: 'Hexploration está pronto.',
      settings: 'Definições do Hexploration',
      languages: 'Escolha um idioma',
      pageSettings: 'Definições da página: {page}',
      status: 'Estado do Hexploration: {page}',
      help: 'Comandos do Hexploration',
      confirm: 'Confirme, por favor',
    },
    discovery: {
      title: 'Local descoberto',
    },
    menu: {
      draw: 'Desenhar',
      reveal: 'Revelar e ocultar',
      locations: 'Locais',
      tools: 'Ferramentas',
      layerInUse: 'Os novos hexágonos são desenhados na {layer}.',
      pageSettingsHelp:
        'Estas definições aplicam-se apenas a esta página. As definições marcadas com ★ prevalecem sobre as definições globais.',
    },
    buttons: {
      fill: 'Preencher',
      fillInverse: 'Preencher ao contrário',
      undo: 'Desfazer preenchimento',
      reveal: 'Revelar',
      conceal: 'Ocultar',
      explore: 'Explorar',
      revealPage: 'Revelar página',
      resetPage: 'Limpar página',
      mark: 'Marcar local',
      unmark: 'Desmarcar',
      name: 'Nomear hexágono',
      place: 'Lugar secreto',
      explorer: 'Explorador',
      explorerOff: 'Não explorador',
      settings: 'Definições',
      pageSettings: 'Definições da página',
      status: 'Estado',
      rescan: 'Reanalisar',
      calibrate: 'Calibrar',
      calibrateReset: 'Remover calibração',
      help: 'Ajuda',
      menu: 'Menu',
      clearOverrides: 'Limpar exceções',
      confirmReset: 'Sim, remover todos os hexágonos',
      hideReady: 'Ocultar ao carregar',
      deck: 'Painel de comandos',
    },
    prompts: {
      name: 'Nome do local (deixe vazio para o apagar)',
      place: 'Nome do lugar (deixe vazio para remover o lugar)',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
      none: 'Nenhuma',
      hexLayer: {
        auto: 'Auto (primeiro plano, se disponível)',
        foreground: 'camada de primeiro plano',
        objects: 'camada de tokens',
      },
      revealBy: {
        players: 'Tokens de jogador',
        characters: 'Tokens de personagem',
        all: 'Todos os tokens',
      },
      revealMode: {
        clear: 'Remover',
        glimpse: 'Vislumbre',
      },
      announce: {
        all: 'Todos',
        gm: 'Só o Mestre',
        off: 'Desligado',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Preencher',
        fillInverse: 'Preencher ao contrário',
        conceal: 'Ocultar',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, mensagens e folhetos.',
      },
      hexLayer: {
        label: 'Camada dos hexágonos',
        desc: 'Camada onde os novos hexágonos são desenhados. Auto tenta a camada de primeiro plano (por cima dos tokens) e, se o jogo não a suportar, recorre à camada de tokens.',
      },
      fillColor: {
        label: 'Cor de preenchimento',
        desc: 'Cor dos novos hexágonos. Use rgba() para hexágonos translúcidos, por exemplo rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Cor do contorno',
        desc: 'Cor do contorno dos novos hexágonos.',
      },
      labelColor: {
        label: 'Cor das etiquetas',
        desc: 'Cor das etiquetas de nome, só visíveis para o Mestre, nos hexágonos com nome.',
      },
      glimpseColor: {
        label: 'Cor de vislumbre',
        desc: 'Cor que os hexágonos assumem no modo de revelação Vislumbre. Use uma cor rgba() translúcida.',
      },
      strokeWidth: {
        label: 'Espessura do contorno',
        desc: 'Espessura do contorno dos novos hexágonos, em píxeis (0 a 20).',
      },
      maxDistance: {
        label: 'Distância de revelação',
        desc: 'Fica guardada nos hexágonos quando são preenchidos, por isso defina-a antes de preencher: alterá-la depois não afeta os hexágonos que já estão no mapa. Um token tem de estar a no máximo este número de hexágonos para os revelar, por mais longe que consiga ver; com 0, só são revelados quando se entra neles. Útil para montanhas ou florestas. Deixe vazio para não haver limite.',
      },
      revealDistance: {
        label: 'Distância de visão',
        desc: 'Quantos hexágonos são revelados à volta de um token em movimento (0 a 20). Com 0, só são revelados os hexágonos por onde o token passa.',
      },
      lineOfSight: {
        label: 'Linha de visão',
        desc: 'Quando ligada, os hexágonos que continuam cobertos (por exemplo, montanhas preenchidas com uma Distância de revelação) tapam os hexágonos que estão atrás deles. Só faz diferença com uma Distância de visão de 2 ou mais.',
      },
      revealPath: {
        label: 'Revelar ao longo do trajeto',
        desc: 'Quando ligada, é revelado cada hexágono por onde um token passa enquanto é arrastado (incluindo pontos de passagem), e não apenas aquele onde para.',
      },
      revealBy: {
        label: 'Tokens que revelam',
        desc: 'Que tokens da camada de tokens revelam hexágonos: os controlados por um jogador, os que representam qualquer personagem, ou todos.',
      },
      revealMode: {
        label: 'Modo de revelação',
        desc: 'Remover elimina os hexágonos à vista. Vislumbre torna-os translúcidos; são removidos quando um token entra neles.',
      },
      announce: {
        label: 'Anunciar descobertas',
        desc: 'Quem vê a mensagem no chat quando é descoberto um local com nome.',
      },
      pingDiscoveries: {
        label: 'Ping nas descobertas',
        desc: 'Quando ligada, a vista dos jogadores é levada por um ping até ao local com nome quando este é descoberto.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um pequeno cartão com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      },
      hideCoveredTokens: {
        label: 'Ocultar tokens cobertos',
        desc: 'O Roll20 desenha nomes, barras e auras por cima dos hexágonos. Quando ligada, os tokens debaixo de um hexágono coberto ficam com o nome visível para os jogadores, as barras e as auras desligados, que voltam a ligar-se quando ficam a descoberto.',
      },
    },
    status: {
      engine: 'Motor de jogo',
      grid: 'Grelha',
      layer: 'Camada dos hexágonos',
      hexes: 'Hexágonos',
      named: 'Hexágonos com nome',
      icons: 'Tokens de local',
      areas: 'Locais de área',
      places: 'Lugares secretos',
      foundPlaces: 'Lugares encontrados',
      explorers: 'Tokens exploradores',
      glimpsed: 'Hexágonos vislumbrados',
      pending: 'Locais à espera de preenchimento',
      calibrated: 'Calibrado',
      overrides: 'Exceções da página',
      undo: 'Desfazer disponível',
    },
    messages: {
      filled:
        'Preenchimento concluído. Hexágonos desenhados: {created}. Com novo estilo: {restyled}. Locais ocultos: {icons}.',
      revealed: 'Hexágonos revelados: {count}.',
      revealedPage: 'Todos os hexágonos da página foram revelados ({count}).',
      confirmReset:
        'Remover todos os hexágonos de «{page}» ({count})? Os locais ocultos voltam à sua própria camada. Desfazer preenchimento não consegue reverter isto.',
      resetPage: 'Hexágonos removidos da página: {count}.',
      undone:
        'Último preenchimento desfeito. Hexágonos removidos: {removed}. Hexágonos com o estilo anterior reposto: {restored}.',
      named: 'Hexágonos com o nome «{name}»: {count}.',
      unnamed: 'Nomes apagados: {count}.',
      marked:
        'Locais ocultos em hexágonos existentes: {attached}. À espera do próximo preenchimento que os cubra: {pending}.',
      unmarked: 'Tokens que deixaram de ser locais: {count}.',
      placed:
        'Lugares secretos com o nome «{name}»: {count}. As suas miras estão na camada do Mestre.',
      placesRemoved: 'Lugares secretos removidos: {count}.',
      explorersSet: 'Tokens exploradores: {count}. Hexágonos revelados: {revealed}.',
      explorersCleared: 'Tokens que deixaram de ser exploradores: {count}.',
      settingChanged: '{setting} definido como {value}.',
      rescanned:
        'Nova análise concluída. Mantidos: {kept}. Adotados: {adopted}. Reclassificados: {moved}. Em falta e esquecidos: {dropped}. Etiquetas religadas: {labels}. Tokens de local religados: {icons}.',
      calibrated:
        'Grelha calibrada (passo de coluna {colStep}px, passo de linha {rowStep}px). Nova análise: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
      calibrationReset:
        'Calibração removida. Nova análise: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
      journalRebuilt: 'Os folhetos «{help}» e «{deck}» foram recriados.',
      migrated:
        'Os seus mapas de hexágonos do Hexploration 1.x foram atualizados. Se este jogo foi copiado de um jogo Legacy, execute Reanalisar em cada página com mapa de hexágonos.',
      pruned:
        'Hexágonos guardados que já não existem e foram esquecidos: {dropped}. Se este jogo ou esta página foi copiado, execute Reanalisar na página para recuperar os seus hexágonos.',
    },
    warnings: {
      foregroundUnavailable:
        'Este jogo não permite desenhar na camada de primeiro plano, por isso os hexágonos foram desenhados na camada de tokens.',
      someFailed:
        'Hexágonos que não foi possível desenhar: {count}. Consulte a consola da API para mais detalhes.',
    },
    errors: {
      noPage: 'Não foi possível encontrar a página onde trabalhar.',
      notHex: 'Esta página não usa uma grelha hexagonal.',
      noPolygons: 'Selecione uma ou mais formas desenhadas para preencher.',
      emptyArea: 'A zona selecionada não contém nenhum centro de hexágono.',
      tooMany: 'Isso criaria demasiados hexágonos de uma só vez ({count}).',
      nothingToConceal: 'Selecione formas desenhadas ou tokens para ocultar.',
      nothingToReveal: 'Selecione hexágonos, formas desenhadas ou tokens para revelar.',
      noTokens: 'Selecione primeiro um ou mais tokens.',
      noLocations: 'Selecione primeiro um ou mais tokens ou alfinetes do mapa.',
      noHexes:
        'Selecione primeiro um ou mais hexágonos (ou tokens que estejam em cima de hexágonos).',
      nothingToUndo: 'Não há nenhum preenchimento para desfazer.',
      unknownCommand: 'Comando desconhecido: {command}',
      unknownSetting: 'Definição desconhecida: {key}',
      unknownPageSetting: 'Definições que podem ser definidas por página: {keys}',
      invalidValue: '«{value}» não é um valor válido para {key}.',
      calibrateNeedsTokens: 'Selecione um ou dois tokens encaixados no centro de hexágonos.',
      calibrateFailed: 'Esses tokens não servem para calibrar.',
      unexpected: 'Algo correu mal: {message}',
    },
    hints: {
      noPage: 'Abra a página em que quer trabalhar ou selecione algo nela.',
      notHex: 'Defina a grelha da página como Hex (V) ou Hex (H) nas definições da página.',
      noPolygons:
        'Desenhe um polígono, um retângulo, uma elipse ou uma forma à mão livre à volta da zona, selecione-a e tente novamente.',
      emptyArea: 'Desenhe uma forma maior ou verifique a grelha da página.',
      tooMany: 'Preencha uma zona mais pequena ou divida a zona em várias formas.',
      noHexes:
        'Os hexágonos estão na camada de primeiro plano ou na camada de tokens; mude para essa camada para os selecionar.',
      unknownCommand: 'Escreva !hexploration help para ver a lista de comandos.',
      unknownSetting: 'Escreva !hexploration set para ver todas as definições.',
      calibrateNeedsTokens:
        'Encaixe um token no centro de um hexágono e selecione-o. Para corrigir também o tamanho dos hexágonos, selecione um segundo token encaixado num hexágono vizinho da mesma linha (Hex V) ou coluna (Hex H).',
      calibrateFailed:
        'Os dois tokens têm de estar na mesma linha (Hex V) ou na mesma coluna (Hex H), a pelo menos um hexágono de distância.',
      unexpected: 'Os detalhes estão no registo da consola da API.',
    },
    help: {
      menu: 'Mostrar o menu.',
      fill: 'Cobrir com hexágonos as formas desenhadas selecionadas.',
      fillInverse: 'Cobrir a página inteira exceto o interior das formas selecionadas.',
      undo: 'Desfazer o último preenchimento, preenchimento ao contrário ou ocultação, e repor as formas usadas.',
      reveal:
        'Revelar os hexágonos selecionados e os hexágonos debaixo das formas e tokens selecionados.',
      revealPage: 'Revelar todos os hexágonos da página sem anúncios.',
      conceal: 'Voltar a cobrir com hexágonos a zona debaixo das formas e tokens selecionados.',
      explore: 'Revelar à volta dos tokens selecionados como se tivessem acabado de chegar ali.',
      resetPage: 'Remover todos os hexágonos da página (pede confirmação).',
      name: 'Dar nome aos hexágonos selecionados ou aos que estão debaixo dos tokens selecionados. Deixe o nome vazio para o apagar.',
      mark: 'Transformar os tokens selecionados em locais ocultos.',
      unmark: 'Fazer com que os tokens selecionados deixem de ser locais ocultos.',
      place:
        'Transformar os hexágonos selecionados (ou os que estão debaixo dos tokens ou alfinetes selecionados) em lugares secretos, assinalados por uma mira na camada do Mestre. Deixe o nome vazio para os remover.',
      explorer:
        'Permitir que os tokens selecionados revelem hexágonos, seja o que for que representem: uma casa, uma carroça, um navio ou um marcador do grupo.',
      explorerOff: 'Fazer com que os tokens selecionados deixem de ser exploradores.',
      set: 'Alterar uma definição ou mostrar todas as definições.',
      pageSet: 'Alterar uma definição de revelação apenas na página atual.',
      pageClear: 'Remover as exceções da página atual.',
      rescan:
        'Reconstruir a lista de hexágonos da página, por exemplo depois de copiar uma página ou um jogo.',
      calibrate:
        'Alinhar a grelha de hexágonos com um ou dois tokens selecionados encaixados no centro de hexágonos.',
      calibrateReset: 'Remover a calibração da página atual.',
      status: 'Mostrar o que o Hexploration sabe sobre a página atual.',
      journal: 'Recriar os folhetos Ajuda e Painel de comandos.',
      help: 'Mostrar esta lista.',
      handout: 'As instruções completas estão no folheto «{name}».',
    },
    deck: {
      drawDesc:
        'Desenhe formas à volta de uma zona, selecione-as e preencha. Desfazer preenchimento anula o último preenchimento.',
      revealDesc:
        'Selecione hexágonos, formas ou tokens para os revelar ou voltar a cobrir. Explorar revela à volta dos tokens selecionados como se se tivessem movido.',
      placesDesc:
        'Selecione tokens ou alfinetes para os ocultar como locais; hexágonos para um lugar secreto com mira do Mestre; ou um token de casa ou navio para o tornar explorador.',
      toolsDesc:
        'Definições, exceções da página, estado, nova análise de páginas copiadas e calibração da grelha.',
      footer: 'As instruções completas estão no folheto «{help}».',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Exploração hexágono a hexágono para o Roll20',
      footer: 'Use o folheto «{deck}» para ter tudo à distância de um clique.',
      overview: {
        heading: 'Visão geral',
        body: 'O Hexploration cobre um mapa de hexágonos com hexágonos opacos. À medida que o grupo avança, os hexágonos por onde passa (e, se quiser, os que estão à sua volta) desaparecem, e o mapa vai sendo descoberto hexágono a hexágono. Pode esconder locais debaixo dos hexágonos, que são anunciados quando alguém os encontra. Funciona em jogos Jumpgate e Legacy, em grelhas Hex (V) e Hex (H) de qualquer tamanho.',
        demo: 'Ver uma pequena demonstração (da versão 1)',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Abra uma página com a grelha definida como Hex (V) ou Hex (H).',
          'Desenhe uma ou mais formas (polígono, retângulo, elipse ou mão livre) à volta da zona a ocultar.',
          'Selecione as formas e clique em Preencher no Painel de comandos (ou escreva !hexploration fill). As formas são substituídas por hexágonos.',
          'Opcional: antes de preencher, selecione os tokens dos locais importantes e clique em Marcar local. Ficam ocultos debaixo dos hexágonos e são anunciados quando são descobertos.',
          'Mova um token de jogador. Cada hexágono por onde passa, e os hexágonos dentro da sua Distância de visão, são revelados.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Só o Mestre pode usar estes comandos. A maioria atua sobre os objetos selecionados; os restantes, sobre a página que está a ver.',
        mods: 'Outros mods, como o ScriptCards, também podem enviar estes comandos. As respostas são sussurradas ao Mestre.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      revealing: {
        heading: 'Como funciona a revelação',
        points: [
          'Só os tokens da camada de tokens revelam hexágonos. Quais contam é definido em Tokens que revelam: por omissão, os tokens de jogador, para que o Mestre possa mover monstros sem descobrir o mapa.',
          'Um token revela cada hexágono que ocupa (os tokens grandes ocupam vários) e, com Revelar ao longo do trajeto ligado, cada hexágono do caminho por onde foi arrastado, incluindo os pontos de passagem.',
          'A Distância de visão revela os hexágonos à volta de cada um desses hexágonos, começando pelos mais próximos. Com Linha de visão ligada, um hexágono não é revelado enquanto houver um hexágono coberto entre ele e o token. Como os hexágonos mais próximos costumam ser revelados primeiro, em terreno aberto a Linha de visão não muda nada: só conta com uma Distância de visão de 2 ou mais e com hexágonos que continuam cobertos, como terreno preenchido com uma Distância de revelação.',
          'A Distância de revelação fica guardada em cada hexágono quando é preenchido, por isso defina-a antes de preencher; alterá-la depois não afeta os hexágonos que já estão no mapa. Um token tem de estar a no máximo esse número de hexágonos para os revelar, por mais longe que consiga ver, e com 0 só são revelados quando se entra neles. Para uma cordilheira: defina a Distância de revelação como 0, preencha as montanhas, volte a deixá-la vazia e depois preencha as terras mais além. Com Distância de visão 3 e Linha de visão ligada, o grupo vê o terreno aberto à sua volta, mas não as montanhas nem o que está por trás delas. Cada hexágono de montanha é revelado quando um token entra nele.',
          'No modo Vislumbre, os hexágonos à vista ficam translúcidos em vez de desaparecerem, e são removidos quando um token entra neles. Os hexágonos vislumbrados não bloqueiam a Linha de visão.',
          'O Roll20 desenha os nomes, barras e auras dos tokens por cima dos hexágonos. Com Ocultar tokens cobertos ligado, um token debaixo de um hexágono coberto fica com o nome visível para os jogadores, as barras e as auras desligados até ficar a descoberto, para que os monstros escondidos não se denunciem. Se ligar algum deles enquanto o token está coberto, continua oculto e liga-se quando o token ficar a descoberto.',
          'A API não comunica os movimentos feitos por outros mods. Os do TokenMod são detetados automaticamente; para outros mods, selecione os tokens e clique em Explorar, ou chame Hexploration.revealAround(token) a partir do seu próprio mod.',
        ],
      },
      locations: {
        heading: 'Hexágonos com nome e locais',
        points: [
          'Marcar local transforma os tokens selecionados em locais ocultos. Um token que já esteja debaixo de um hexágono fica logo oculto; caso contrário, é ocultado pelo próximo preenchimento que o cubra.',
          'Os tokens com o marcador de estado da torre branca também são tratados como locais ao preencher, como na versão 1.',
          'Os tokens de local ocultos são movidos para a camada do Mestre. Quando o seu hexágono é revelado, voltam à sua própria camada (tokens ou mapa) com o nome visível, e a sua descoberta é anunciada.',
          'Nomear hexágono dá um nome a um hexágono sem precisar de token. O Mestre vê o nome como uma etiqueta na camada do Mestre, e o nome é anunciado quando o hexágono é revelado. O Jumpgate desenha a camada do Mestre por baixo da camada de primeiro plano, por isso no Jumpgate as etiquetas só se veem quando a Camada dos hexágonos está definida como a camada de tokens.',
          'Anunciar descobertas escolhe quem vê o anúncio: todos, só o Mestre ou ninguém. Ping nas descobertas também leva a vista dos jogadores até ao local.',
        ],
      },
      places: {
        heading: 'Alfinetes, áreas, lugares secretos e exploradores',
        points: [
          'Marcar local também funciona com os alfinetes do mapa. Enquanto o seu hexágono estiver coberto, o alfinete só é visível para o Mestre; quando o hexágono é revelado, o alfinete volta a aparecer e o seu título é anunciado.',
          'Um token de local que ocupa vários hexágonos é um local de área, como uma aldeia ou uma floresta. Fica oculto debaixo de todos esses hexágonos, e revelar qualquer um deles descobre a área inteira.',
          'Lugar secreto dá nome aos hexágonos selecionados e desenha uma mira vermelha sobre cada um na camada do Mestre, para que veja onde estão os lugares secretos. Quando um lugar é encontrado, é anunciado, e a sua mira fica cinzenta e continua visível para o Mestre. Lugar secreto com o nome vazio remove os lugares, encontrados ou não. Tal como as etiquetas de nome, no Jumpgate as miras só se veem por cima de hexágonos cobertos quando a Camada dos hexágonos está definida como a camada de tokens.',
          'Explorador permite que os tokens selecionados revelem hexágonos, seja o que for que representem e seja quem for que os controle, para que uma casa, uma carroça, um navio ou um marcador do grupo possa explorar em vez de um token de personagem. Os exploradores podem estar na camada de tokens ou na camada do mapa.',
        ],
      },
      settings: {
        heading: 'Definições',
        intro:
          'Altere as definições com !hexploration set (ou com o botão Definições). Camada dos hexágonos, Tokens que revelam e Idioma também podem ser definidos na página de definições do mod.',
        colKey: 'Chave',
        colName: 'Definição',
        colDesc: 'Descrição',
        perPage: '(Pode ser definida por página.)',
      },
      jumpgate: {
        heading: 'Jumpgate e Legacy',
        points: [
          'O Hexploration deteta o motor que o jogo usa e desenha o tipo de forma correspondente. É possível preencher formas desenhadas em qualquer um dos editores.',
          'Com a Camada dos hexágonos em Auto, os hexágonos são desenhados na camada de primeiro plano, por cima dos tokens, para que os jogadores não vejam o que está por baixo. Se a camada de primeiro plano não estiver disponível, é usada a camada de tokens.',
          'O Jumpgate desenha hexágonos matematicamente regulares, com uma forma ligeiramente diferente dos do Legacy. Se os hexágonos não coincidirem com a grelha de uma página, encaixe um token no centro de um hexágono, selecione-o e clique em Calibrar. Selecione dois tokens em hexágonos vizinhos da mesma linha (Hex V) ou coluna (Hex H) para corrigir também o tamanho dos hexágonos.',
          'Quando uma página ou um jogo é copiado, os seus hexágonos recebem novos IDs. Execute Reanalisar na página para os recuperar, juntamente com as etiquetas de nome e os tokens de local.',
        ],
      },
      upgrading: {
        heading: 'Atualizar a partir da versão 1',
        points: [
          'A versão 2 já não precisa de PathMath, MatrixMath, Vector Math nem HTML Builder. Pode removê-los, a menos que outro mod os use.',
          'Os mapas de hexágonos, nomes, tokens de local e definições existentes são atualizados automaticamente no primeiro arranque.',
          'Os comandos da versão 1, incluindo a macro Hexploration_menu, continuam a funcionar.',
          'Na versão 1, qualquer token que representasse uma personagem revelava hexágonos. Defina Tokens que revelam como Tokens de personagem para manter esse comportamento.',
        ],
        colV1: 'Comando da versão 1',
        colV2: 'Comando da versão 2',
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'Nada acontece quando um token se move: verifique se o token está na camada de tokens e corresponde a Tokens que revelam, e se a página tem hexágonos (!hexploration status).',
          'Os hexágonos estão desalinhados da grelha: use Calibrar e depois verifique com um token em alguns hexágonos espalhados pelo mapa.',
          'Os hexágonos deixaram de ser revelados depois de copiar uma página ou um jogo: execute Reanalisar na página.',
          'Preencher diz que a zona não tem centros de hexágono: a forma tem de conter o centro de pelo menos um hexágono.',
          'Para tudo o resto, consulte o registo da consola da API e inclua as suas mensagens quando pedir ajuda.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha um idioma com !hexploration set language. Idiomas disponíveis:',
        switch: 'Clique num código para mudar para esse idioma.',
        colLanguage: 'Idioma',
        colNative: 'Nome nativo',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Versão 2 mantida por',
        marketplace: 'Os pacotes de arte da Ada no Marketplace do Roll20',
        support:
          'Se encontrar um erro ou tiver uma ideia, publique no fórum de mods do Roll20 ou abra uma issue no GitHub, e inclua as mensagens do registo da consola da API.',
      },
    },
  };

  const TRANSLATION$5 = {
    welcome: {
      body: '**Hexploration {version}** está pronto. Desenhe formas sobre a área a esconder, selecione-as e clique em Preencher. O folheto “{deck}” tem um botão para cada comando.',
    },
    ready: {
      body: '**Hexploration {version}** está pronto.',
      hint: 'Para ver um cartão curto de “pronto” toda vez que a sandbox da API iniciar, ative “{setting}” nas Configurações.',
    },
    titles: {
      ready: 'Hexploration está pronto.',
      settings: 'Configurações do Hexploration',
      languages: 'Escolha um idioma',
      pageSettings: 'Configurações da página: {page}',
      status: 'Status do Hexploration: {page}',
      help: 'Comandos do Hexploration',
      confirm: 'Confirme, por favor',
    },
    discovery: {
      title: 'Local descoberto',
    },
    menu: {
      draw: 'Desenhar',
      reveal: 'Revelar e ocultar',
      locations: 'Locais',
      tools: 'Ferramentas',
      layerInUse: 'Os novos hexágonos são desenhados na {layer}.',
      pageSettingsHelp:
        'Estas configurações valem só para esta página. As configurações marcadas com ★ têm prioridade sobre as configurações globais.',
    },
    buttons: {
      fill: 'Preencher',
      fillInverse: 'Preencher ao contrário',
      undo: 'Desfazer preenchimento',
      reveal: 'Revelar',
      conceal: 'Ocultar',
      explore: 'Explorar',
      revealPage: 'Revelar página',
      resetPage: 'Limpar página',
      mark: 'Marcar local',
      unmark: 'Desmarcar',
      name: 'Nomear hexágono',
      place: 'Lugar secreto',
      explorer: 'Explorador',
      explorerOff: 'Não explorador',
      settings: 'Configurações',
      pageSettings: 'Configurações da página',
      status: 'Status',
      rescan: 'Reescanear',
      calibrate: 'Calibrar',
      calibrateReset: 'Remover calibração',
      help: 'Ajuda',
      menu: 'Menu',
      clearOverrides: 'Limpar exceções',
      confirmReset: 'Sim, remover todos os hexágonos',
      hideReady: 'Ocultar ao carregar',
      deck: 'Painel de comandos',
    },
    prompts: {
      name: 'Nome do local (deixe vazio para apagar)',
      place: 'Nome do lugar (deixe vazio para remover o lugar)',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
      none: 'Nenhuma',
      hexLayer: {
        auto: 'Auto (primeiro plano, se disponível)',
        foreground: 'camada de primeiro plano',
        objects: 'camada de tokens',
      },
      revealBy: {
        players: 'Tokens de jogador',
        characters: 'Tokens de personagem',
        all: 'Todos os tokens',
      },
      revealMode: {
        clear: 'Remover',
        glimpse: 'Vislumbre',
      },
      announce: {
        all: 'Todos',
        gm: 'Só o Mestre',
        off: 'Desligado',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Preencher',
        fillInverse: 'Preencher ao contrário',
        conceal: 'Ocultar',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, mensagens e folhetos.',
      },
      hexLayer: {
        label: 'Camada dos hexágonos',
        desc: 'Camada onde os novos hexágonos são desenhados. Auto tenta a camada de primeiro plano (acima dos tokens) e, se o jogo não tiver suporte a ela, usa a camada de tokens.',
      },
      fillColor: {
        label: 'Cor de preenchimento',
        desc: 'Cor dos novos hexágonos. Use rgba() para hexágonos translúcidos, por exemplo rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Cor da borda',
        desc: 'Cor do contorno dos novos hexágonos.',
      },
      labelColor: {
        label: 'Cor dos rótulos',
        desc: 'Cor dos rótulos de nome, visíveis só para o Mestre, nos hexágonos com nome.',
      },
      glimpseColor: {
        label: 'Cor de vislumbre',
        desc: 'Cor que os hexágonos assumem no modo de revelação Vislumbre. Use uma cor rgba() translúcida.',
      },
      strokeWidth: {
        label: 'Espessura da borda',
        desc: 'Espessura do contorno dos novos hexágonos, em pixels (0 a 20).',
      },
      maxDistance: {
        label: 'Distância de revelação',
        desc: 'Fica salva nos hexágonos quando eles são preenchidos, então defina antes de preencher: mudar depois não afeta os hexágonos que já estão no mapa. Um token precisa estar a no máximo esse número de hexágonos para revelá-los, não importa o quão longe ele enxergue; com 0, eles só são revelados quando alguém entra neles. Útil para montanhas ou florestas. Deixe vazio para não ter limite.',
      },
      revealDistance: {
        label: 'Distância de visão',
        desc: 'Quantos hexágonos são revelados ao redor de um token em movimento (0 a 20). Com 0, só são revelados os hexágonos por onde o token passa.',
      },
      lineOfSight: {
        label: 'Linha de visão',
        desc: 'Quando ligada, os hexágonos que continuam cobertos (por exemplo, montanhas preenchidas com uma Distância de revelação) escondem os hexágonos atrás deles. Só faz diferença com uma Distância de visão de 2 ou mais.',
      },
      revealPath: {
        label: 'Revelar ao longo do trajeto',
        desc: 'Quando ligada, é revelado cada hexágono por onde um token passa enquanto é arrastado (incluindo pontos de passagem), e não só aquele onde ele para.',
      },
      revealBy: {
        label: 'Tokens que revelam',
        desc: 'Quais tokens da camada de tokens revelam hexágonos: os controlados por um jogador, os que representam qualquer personagem, ou todos.',
      },
      revealMode: {
        label: 'Modo de revelação',
        desc: 'Remover apaga os hexágonos à vista. Vislumbre os deixa translúcidos; eles são removidos quando um token entra neles.',
      },
      announce: {
        label: 'Anunciar descobertas',
        desc: 'Quem vê a mensagem no chat quando um local com nome é descoberto.',
      },
      pingDiscoveries: {
        label: 'Ping nas descobertas',
        desc: 'Quando ligada, a visão dos jogadores é levada com um ping até o local com nome quando ele é descoberto.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra para o Mestre um cartão curto com os botões Menu, Ajuda e Configurações toda vez que a sandbox da API inicia.',
      },
      hideCoveredTokens: {
        label: 'Ocultar tokens cobertos',
        desc: 'O Roll20 desenha nomes, barras e auras acima dos hexágonos. Quando ligada, os tokens embaixo de um hexágono coberto têm o nome visível para os jogadores, as barras e as auras desligados, e eles voltam a ser ligados quando o token é descoberto.',
      },
    },
    status: {
      engine: 'Motor de jogo',
      grid: 'Grade',
      layer: 'Camada dos hexágonos',
      hexes: 'Hexágonos',
      named: 'Hexágonos com nome',
      icons: 'Tokens de local',
      areas: 'Locais de área',
      places: 'Lugares secretos',
      foundPlaces: 'Lugares encontrados',
      explorers: 'Tokens exploradores',
      glimpsed: 'Hexágonos vislumbrados',
      pending: 'Locais aguardando preenchimento',
      calibrated: 'Calibrado',
      overrides: 'Exceções da página',
      undo: 'Desfazer disponível',
    },
    messages: {
      filled:
        'Preenchimento concluído. Hexágonos desenhados: {created}. Com novo estilo: {restyled}. Locais ocultos: {icons}.',
      revealed: 'Hexágonos revelados: {count}.',
      revealedPage: 'Todos os hexágonos da página foram revelados ({count}).',
      confirmReset:
        'Remover todos os hexágonos de “{page}” ({count})? Os locais ocultos voltam para a própria camada. Desfazer preenchimento não consegue reverter isso.',
      resetPage: 'Hexágonos removidos da página: {count}.',
      undone:
        'Último preenchimento desfeito. Hexágonos removidos: {removed}. Hexágonos com o estilo anterior restaurado: {restored}.',
      named: 'Hexágonos com o nome “{name}”: {count}.',
      unnamed: 'Nomes apagados: {count}.',
      marked:
        'Locais ocultos em hexágonos existentes: {attached}. Aguardando o próximo preenchimento que os cubra: {pending}.',
      unmarked: 'Tokens que deixaram de ser locais: {count}.',
      placed:
        'Lugares secretos com o nome “{name}”: {count}. As miras deles estão na camada do Mestre.',
      placesRemoved: 'Lugares secretos removidos: {count}.',
      explorersSet: 'Tokens exploradores: {count}. Hexágonos revelados: {revealed}.',
      explorersCleared: 'Tokens que deixaram de ser exploradores: {count}.',
      settingChanged: '{setting} definido como {value}.',
      rescanned:
        'Reescaneamento concluído. Mantidos: {kept}. Adotados: {adopted}. Reclassificados: {moved}. Ausentes e esquecidos: {dropped}. Rótulos religados: {labels}. Tokens de local religados: {icons}.',
      calibrated:
        'Grade calibrada (passo de coluna {colStep}px, passo de linha {rowStep}px). Reescaneamento: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
      calibrationReset:
        'Calibração removida. Reescaneamento: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
      journalRebuilt: 'Os folhetos “{help}” e “{deck}” foram recriados.',
      migrated:
        'Seus mapas de hexágonos do Hexploration 1.x foram atualizados. Se este jogo foi copiado de um jogo Legacy, use Reescanear em cada página com mapa de hexágonos.',
      pruned:
        'Hexágonos salvos que não existem mais e foram esquecidos: {dropped}. Se este jogo ou esta página foi copiado, use Reescanear na página para recuperar os hexágonos dela.',
    },
    warnings: {
      foregroundUnavailable:
        'Este jogo não permite desenhar na camada de primeiro plano, então os hexágonos foram desenhados na camada de tokens.',
      someFailed:
        'Hexágonos que não puderam ser desenhados: {count}. Veja os detalhes no console da API.',
    },
    errors: {
      noPage: 'Não foi possível encontrar a página em que trabalhar.',
      notHex: 'Esta página não usa uma grade hexagonal.',
      noPolygons: 'Selecione uma ou mais formas desenhadas para preencher.',
      emptyArea: 'A área selecionada não contém nenhum centro de hexágono.',
      tooMany: 'Isso criaria hexágonos demais de uma vez só ({count}).',
      nothingToConceal: 'Selecione formas desenhadas ou tokens para ocultar.',
      nothingToReveal: 'Selecione hexágonos, formas desenhadas ou tokens para revelar.',
      noTokens: 'Selecione primeiro um ou mais tokens.',
      noLocations: 'Selecione primeiro um ou mais tokens ou alfinetes do mapa.',
      noHexes: 'Selecione primeiro um ou mais hexágonos (ou tokens que estejam sobre hexágonos).',
      nothingToUndo: 'Não há nenhum preenchimento para desfazer.',
      unknownCommand: 'Comando desconhecido: {command}',
      unknownSetting: 'Configuração desconhecida: {key}',
      unknownPageSetting: 'Configurações que podem ser definidas por página: {keys}',
      invalidValue: '“{value}” não é um valor válido para {key}.',
      calibrateNeedsTokens: 'Selecione um ou dois tokens encaixados no centro de hexágonos.',
      calibrateFailed: 'Esses tokens não servem para calibrar.',
      unexpected: 'Algo deu errado: {message}',
    },
    hints: {
      noPage: 'Abra a página em que você quer trabalhar ou selecione algo nela.',
      notHex: 'Defina a grade da página como Hex (V) ou Hex (H) nas configurações da página.',
      noPolygons:
        'Desenhe um polígono, um retângulo, uma elipse ou uma forma à mão livre ao redor da área, selecione-a e tente de novo.',
      emptyArea: 'Desenhe uma forma maior ou confira a grade da página.',
      tooMany: 'Preencha uma área menor ou divida a área em várias formas.',
      noHexes:
        'Os hexágonos ficam na camada de primeiro plano ou na camada de tokens; mude para essa camada para selecioná-los.',
      unknownCommand: 'Digite !hexploration help para ver a lista de comandos.',
      unknownSetting: 'Digite !hexploration set para ver todas as configurações.',
      calibrateNeedsTokens:
        'Encaixe um token no centro de um hexágono e selecione-o. Para corrigir também o tamanho dos hexágonos, selecione um segundo token encaixado em um hexágono vizinho da mesma linha (Hex V) ou coluna (Hex H).',
      calibrateFailed:
        'Os dois tokens precisam estar na mesma linha (Hex V) ou na mesma coluna (Hex H), a pelo menos um hexágono de distância.',
      unexpected: 'Os detalhes estão no log do console da API.',
    },
    help: {
      menu: 'Mostrar o menu.',
      fill: 'Cobrir com hexágonos as formas desenhadas selecionadas.',
      fillInverse: 'Cobrir a página inteira, exceto o interior das formas selecionadas.',
      undo: 'Desfazer o último preenchimento, preenchimento ao contrário ou ocultação, e restaurar as formas usadas.',
      reveal:
        'Revelar os hexágonos selecionados e os hexágonos embaixo das formas e tokens selecionados.',
      revealPage: 'Revelar todos os hexágonos da página sem anúncios.',
      conceal: 'Cobrir de novo com hexágonos a área embaixo das formas e tokens selecionados.',
      explore:
        'Revelar ao redor dos tokens selecionados como se eles tivessem acabado de chegar ali.',
      resetPage: 'Remover todos os hexágonos da página (pede confirmação).',
      name: 'Dar nome aos hexágonos selecionados ou aos que estão embaixo dos tokens selecionados. Deixe o nome vazio para apagá-lo.',
      mark: 'Transformar os tokens selecionados em locais ocultos.',
      unmark: 'Fazer os tokens selecionados deixarem de ser locais ocultos.',
      place:
        'Transformar os hexágonos selecionados (ou os que estão embaixo dos tokens ou alfinetes selecionados) em lugares secretos, marcados por uma mira na camada do Mestre. Deixe o nome vazio para removê-los.',
      explorer:
        'Permitir que os tokens selecionados revelem hexágonos, não importa o que representem: uma casa, uma carroça, um navio ou um marcador do grupo.',
      explorerOff: 'Fazer os tokens selecionados deixarem de ser exploradores.',
      set: 'Mudar uma configuração ou mostrar todas as configurações.',
      pageSet: 'Mudar uma configuração de revelação só na página atual.',
      pageClear: 'Remover as exceções da página atual.',
      rescan:
        'Reconstruir a lista de hexágonos da página, por exemplo depois de copiar uma página ou um jogo.',
      calibrate:
        'Alinhar a grade de hexágonos com um ou dois tokens selecionados encaixados no centro de hexágonos.',
      calibrateReset: 'Remover a calibração da página atual.',
      status: 'Mostrar o que o Hexploration sabe sobre a página atual.',
      journal: 'Recriar os folhetos Ajuda e Painel de comandos.',
      help: 'Mostrar esta lista.',
      handout: 'As instruções completas estão no folheto “{name}”.',
    },
    deck: {
      drawDesc:
        'Desenhe formas ao redor de uma área, selecione-as e preencha. Desfazer preenchimento anula o último preenchimento.',
      revealDesc:
        'Selecione hexágonos, formas ou tokens para revelá-los ou cobri-los de novo. Explorar revela ao redor dos tokens selecionados como se eles tivessem se movido.',
      placesDesc:
        'Selecione tokens ou alfinetes para escondê-los como locais; hexágonos para um lugar secreto com mira do Mestre; ou um token de casa ou navio para torná-lo explorador.',
      toolsDesc:
        'Configurações, exceções da página, status, reescaneamento de páginas copiadas e calibração da grade.',
      footer: 'As instruções completas estão no folheto “{help}”.',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Exploração hexágono por hexágono para o Roll20',
      footer: 'Use o folheto “{deck}” para ter tudo a um clique.',
      overview: {
        heading: 'Visão geral',
        body: 'O Hexploration cobre um mapa de hexágonos com hexágonos opacos. Conforme o grupo avança, os hexágonos por onde ele passa (e, se você quiser, os que estão ao redor) somem, e o mapa vai sendo descoberto hexágono por hexágono. Você pode esconder locais embaixo dos hexágonos, e eles são anunciados quando alguém os encontra. Funciona em jogos Jumpgate e Legacy, em grades Hex (V) e Hex (H) de qualquer tamanho.',
        demo: 'Assista a uma demonstração curta (da versão 1)',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Abra uma página com a grade definida como Hex (V) ou Hex (H).',
          'Desenhe uma ou mais formas (polígono, retângulo, elipse ou mão livre) ao redor da área a esconder.',
          'Selecione as formas e clique em Preencher no Painel de comandos (ou digite !hexploration fill). As formas são substituídas por hexágonos.',
          'Opcional: antes de preencher, selecione os tokens dos locais importantes e clique em Marcar local. Eles ficam escondidos embaixo dos hexágonos e são anunciados quando descobertos.',
          'Mova um token de jogador. Cada hexágono por onde ele passa, e os hexágonos dentro da Distância de visão dele, são revelados.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Só o Mestre pode usar estes comandos. A maioria age sobre os objetos selecionados; o restante, sobre a página que você está vendo.',
        mods: 'Outros mods, como o ScriptCards, também podem enviar estes comandos. As respostas são sussurradas para o Mestre.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      revealing: {
        heading: 'Como a revelação funciona',
        points: [
          'Só os tokens da camada de tokens revelam hexágonos. Quais contam é definido em Tokens que revelam: por padrão, os tokens de jogador, para que o Mestre possa mover monstros sem descobrir o mapa.',
          'Um token revela cada hexágono que ocupa (tokens grandes ocupam vários) e, com Revelar ao longo do trajeto ligado, cada hexágono do caminho por onde foi arrastado, incluindo os pontos de passagem.',
          'A Distância de visão revela os hexágonos ao redor de cada um desses hexágonos, começando pelos mais próximos. Com Linha de visão ligada, um hexágono não é revelado enquanto houver um hexágono coberto entre ele e o token. Como os hexágonos mais próximos costumam ser revelados primeiro, em terreno aberto a Linha de visão não muda nada: ela só conta com uma Distância de visão de 2 ou mais e com hexágonos que continuam cobertos, como terreno preenchido com uma Distância de revelação.',
          'A Distância de revelação fica salva em cada hexágono quando ele é preenchido, então defina antes de preencher; mudar depois não afeta os hexágonos que já estão no mapa. Um token precisa estar a no máximo esse número de hexágonos para revelá-los, não importa o quão longe enxergue, e com 0 eles só são revelados quando alguém entra neles. Para uma cordilheira: defina a Distância de revelação como 0, preencha as montanhas, deixe-a vazia de novo e depois preencha as terras mais adiante. Com Distância de visão 3 e Linha de visão ligada, o grupo vê o terreno aberto ao redor, mas não as montanhas nem o que está atrás delas. Cada hexágono de montanha é revelado quando um token entra nele.',
          'No modo Vislumbre, os hexágonos à vista ficam translúcidos em vez de sumir, e são removidos quando um token entra neles. Hexágonos vislumbrados não bloqueiam a Linha de visão.',
          'O Roll20 desenha os nomes, barras e auras dos tokens acima dos hexágonos. Com Ocultar tokens cobertos ligado, um token embaixo de um hexágono coberto fica com o nome visível para os jogadores, as barras e as auras desligados até ser descoberto, para que monstros escondidos não se entreguem. Se você ligar algum deles enquanto o token está coberto, ele continua oculto e é ligado quando o token for descoberto.',
          'A API não informa os movimentos feitos por outros mods. Os do TokenMod são detectados automaticamente; para outros mods, selecione os tokens e clique em Explorar, ou chame Hexploration.revealAround(token) a partir do seu próprio mod.',
        ],
      },
      locations: {
        heading: 'Hexágonos com nome e locais',
        points: [
          'Marcar local transforma os tokens selecionados em locais ocultos. Um token que já esteja embaixo de um hexágono é escondido na hora; caso contrário, é escondido pelo próximo preenchimento que o cobrir.',
          'Tokens com o marcador de status da torre branca também são tratados como locais ao preencher, como na versão 1.',
          'Os tokens de local ocultos são movidos para a camada do Mestre. Quando o hexágono deles é revelado, eles voltam para a própria camada (tokens ou mapa) com o nome visível, e a descoberta é anunciada.',
          'Nomear hexágono dá um nome a um hexágono sem precisar de token. O Mestre vê o nome como um rótulo na camada do Mestre, e ele é anunciado quando o hexágono é revelado. O Jumpgate desenha a camada do Mestre abaixo da camada de primeiro plano, então no Jumpgate os rótulos só aparecem quando a Camada dos hexágonos está definida como a camada de tokens.',
          'Anunciar descobertas escolhe quem vê o anúncio: todos, só o Mestre ou ninguém. Ping nas descobertas também leva a visão dos jogadores até o local.',
        ],
      },
      places: {
        heading: 'Alfinetes, áreas, lugares secretos e exploradores',
        points: [
          'Marcar local também funciona com os alfinetes do mapa. Enquanto o hexágono dele estiver coberto, o alfinete só fica visível para o Mestre; quando o hexágono é revelado, o alfinete aparece de novo e o título dele é anunciado.',
          'Um token de local que ocupa vários hexágonos é um local de área, como uma vila ou uma floresta. Ele fica escondido embaixo de todos esses hexágonos, e revelar qualquer um deles descobre a área inteira.',
          'Lugar secreto dá nome aos hexágonos selecionados e desenha uma mira vermelha sobre cada um na camada do Mestre, para você ver onde estão os lugares secretos. Quando um lugar é encontrado, ele é anunciado, e a mira fica cinza e continua visível para o Mestre. Lugar secreto com o nome vazio remove os lugares, encontrados ou não. Assim como os rótulos de nome, no Jumpgate as miras só aparecem sobre hexágonos cobertos quando a Camada dos hexágonos está definida como a camada de tokens.',
          'Explorador permite que os tokens selecionados revelem hexágonos, não importa o que representem nem quem os controle, para que uma casa, uma carroça, um navio ou um marcador do grupo possa explorar no lugar de um token de personagem. Os exploradores podem ficar na camada de tokens ou na camada do mapa.',
        ],
      },
      settings: {
        heading: 'Configurações',
        intro:
          'Mude as configurações com !hexploration set (ou com o botão Configurações). Camada dos hexágonos, Tokens que revelam e Idioma também podem ser definidos na página de configurações do mod.',
        colKey: 'Chave',
        colName: 'Configuração',
        colDesc: 'Descrição',
        perPage: '(Pode ser definida por página.)',
      },
      jumpgate: {
        heading: 'Jumpgate e Legacy',
        points: [
          'O Hexploration detecta o motor que o jogo usa e desenha o tipo de forma correspondente. Dá para preencher formas desenhadas em qualquer um dos editores.',
          'Com a Camada dos hexágonos em Auto, os hexágonos são desenhados na camada de primeiro plano, acima dos tokens, para que os jogadores não vejam o que está embaixo. Se a camada de primeiro plano não estiver disponível, é usada a camada de tokens.',
          'O Jumpgate desenha hexágonos matematicamente regulares, com um formato um pouco diferente dos do Legacy. Se os hexágonos não baterem com a grade de uma página, encaixe um token no centro de um hexágono, selecione-o e clique em Calibrar. Selecione dois tokens em hexágonos vizinhos da mesma linha (Hex V) ou coluna (Hex H) para corrigir também o tamanho dos hexágonos.',
          'Quando uma página ou um jogo é copiado, os hexágonos recebem novos IDs. Use Reescanear na página para recuperá-los, junto com os rótulos de nome e os tokens de local.',
        ],
      },
      upgrading: {
        heading: 'Atualizar da versão 1',
        points: [
          'A versão 2 não precisa mais de PathMath, MatrixMath, Vector Math nem HTML Builder. Você pode removê-los, a menos que outro mod os use.',
          'Os mapas de hexágonos, nomes, tokens de local e configurações existentes são atualizados automaticamente na primeira inicialização.',
          'Os comandos da versão 1, incluindo a macro Hexploration_menu, continuam funcionando.',
          'Na versão 1, qualquer token que representasse um personagem revelava hexágonos. Defina Tokens que revelam como Tokens de personagem para manter esse comportamento.',
        ],
        colV1: 'Comando da versão 1',
        colV2: 'Comando da versão 2',
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'Nada acontece quando um token se move: confira se o token está na camada de tokens e se encaixa em Tokens que revelam, e se a página tem hexágonos (!hexploration status).',
          'Os hexágonos estão desalinhados da grade: use Calibrar e depois confira com um token em alguns hexágonos espalhados pelo mapa.',
          'Os hexágonos pararam de ser revelados depois de copiar uma página ou um jogo: use Reescanear na página.',
          'Preencher diz que a área não tem centros de hexágono: a forma precisa conter o centro de pelo menos um hexágono.',
          'Para qualquer outra coisa, confira o log do console da API e inclua as mensagens dele ao pedir ajuda.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha um idioma com !hexploration set language. Idiomas disponíveis:',
        switch: 'Clique em um código para mudar para esse idioma.',
        colLanguage: 'Idioma',
        colNative: 'Nome nativo',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Versão 2 mantida por',
        marketplace: 'Os pacotes de arte da Ada no Marketplace do Roll20',
        support:
          'Se você encontrar um bug ou tiver uma ideia, poste no fórum de mods do Roll20 ou abra uma issue no GitHub, e inclua as mensagens do log do console da API.',
      },
    },
  };

  const TRANSLATION$4 = {
    welcome: {
      body: '**Hexploration {version}** готов. Нарисуйте фигуры поверх области, которую нужно скрыть, выделите их и нажмите «Залить». В раздаточном материале «{deck}» есть кнопка для каждой команды.',
    },
    ready: {
      body: '**Hexploration {version}** готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в настройках.',
    },
    titles: {
      ready: 'Hexploration готов.',
      settings: 'Настройки Hexploration',
      languages: 'Выберите язык',
      pageSettings: 'Настройки страницы: {page}',
      status: 'Статус Hexploration: {page}',
      help: 'Команды Hexploration',
      confirm: 'Подтвердите',
    },
    discovery: {
      title: 'Локация обнаружена',
    },
    menu: {
      draw: 'Рисование',
      reveal: 'Раскрытие и скрытие',
      locations: 'Локации',
      tools: 'Инструменты',
      layerInUse: 'Новые гексы рисуются на этом слое: {layer}.',
      pageSettingsHelp:
        'Эти настройки действуют только на этой странице. Настройки, отмеченные ★, переопределяют общие настройки.',
    },
    buttons: {
      fill: 'Залить',
      fillInverse: 'Обратная заливка',
      undo: 'Отменить заливку',
      reveal: 'Раскрыть',
      conceal: 'Скрыть',
      explore: 'Исследовать',
      revealPage: 'Раскрыть страницу',
      resetPage: 'Очистить страницу',
      mark: 'Отметить локацию',
      unmark: 'Снять отметку',
      name: 'Назвать гекс',
      place: 'Скрытое место',
      explorer: 'Исследователь',
      explorerOff: 'Не исследователь',
      settings: 'Настройки',
      pageSettings: 'Настройки страницы',
      status: 'Статус',
      rescan: 'Сканировать заново',
      calibrate: 'Калибровать',
      calibrateReset: 'Сбросить калибровку',
      help: 'Справка',
      menu: 'Меню',
      clearOverrides: 'Сбросить настройки страницы',
      confirmReset: 'Да, удалить все гексы',
      hideReady: 'Скрыть при загрузке',
      deck: 'Панель команд',
    },
    prompts: {
      name: 'Название локации (оставьте пустым, чтобы удалить название)',
      place: 'Название места (оставьте пустым, чтобы удалить место)',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
      none: 'Нет',
      hexLayer: {
        auto: 'Авто (передний план, если доступен)',
        foreground: 'слой переднего плана',
        objects: 'слой токенов',
      },
      revealBy: {
        players: 'Токены игроков',
        characters: 'Токены персонажей',
        all: 'Все токены',
      },
      revealMode: {
        clear: 'Очистка',
        glimpse: 'Проблеск',
      },
      announce: {
        all: 'Все',
        gm: 'Только Мастер',
        off: 'Выкл.',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Заливка',
        fillInverse: 'Обратная заливка',
        conceal: 'Скрытие',
      },
    },
    settings: {
      language: {
        label: 'Язык',
        desc: 'Язык меню, сообщений и раздаточных материалов.',
      },
      hexLayer: {
        label: 'Слой гексов',
        desc: 'Слой, на котором рисуются новые гексы. «Авто» пробует слой переднего плана (над токенами), а если игра его не поддерживает, использует слой токенов.',
      },
      fillColor: {
        label: 'Цвет заливки',
        desc: 'Цвет новых гексов. Для полупрозрачных гексов используйте rgba(), например rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Цвет границы',
        desc: 'Цвет границы новых гексов.',
      },
      labelColor: {
        label: 'Цвет подписей',
        desc: 'Цвет подписей с названиями на именованных гексах, видимых только Мастеру.',
      },
      glimpseColor: {
        label: 'Цвет проблеска',
        desc: 'Цвет, который принимают гексы в режиме раскрытия «Проблеск». Используйте полупрозрачный цвет rgba().',
      },
      strokeWidth: {
        label: 'Ширина границы',
        desc: 'Ширина границы новых гексов в пикселях (от 0 до 20).',
      },
      maxDistance: {
        label: 'Дальность раскрытия гексов',
        desc: 'Записывается в гексы при заливке, поэтому задайте её до заливки: если изменить её позже, гексы, уже лежащие на карте, не изменятся. Чтобы раскрыть такие гексы, токен должен быть не дальше этого числа гексов от них, как бы далеко он ни видел; при 0 они раскрываются, только когда токен в них входит. Подходит для гор и лесов. Оставьте пустым, чтобы не было ограничения.',
      },
      revealDistance: {
        label: 'Дальность обзора',
        desc: 'Сколько гексов вокруг движущегося токена раскрывается (от 0 до 20). При 0 раскрываются только гексы, через которые проходит токен.',
      },
      lineOfSight: {
        label: 'Линия видимости',
        desc: 'Если включено, гексы, которые остаются закрытыми (например, горы, залитые с «Дальностью раскрытия гексов»), заслоняют гексы за ними. Это важно, только если «Дальность обзора» равна 2 или больше.',
      },
      revealPath: {
        label: 'Раскрывать вдоль пути',
        desc: 'Если включено, раскрывается каждый гекс, через который проходит перетаскиваемый токен (включая промежуточные точки), а не только тот, где он остановился.',
      },
      revealBy: {
        label: 'Раскрывающие токены',
        desc: 'Какие токены на слое токенов раскрывают гексы: токены под управлением игрока, токены любого персонажа или все токены.',
      },
      revealMode: {
        label: 'Режим раскрытия',
        desc: 'В режиме «Очистка» гексы в пределах обзора удаляются. В режиме «Проблеск» они становятся полупрозрачными и удаляются, только когда в них входит токен.',
      },
      announce: {
        label: 'Объявлять находки',
        desc: 'Кто видит сообщение в чате, когда обнаружена именованная локация.',
      },
      pingDiscoveries: {
        label: 'Пинговать находки',
        desc: 'Если включено, при обнаружении именованной локации вид игроков переносится к ней пингом.',
      },
      showReadyMessage: {
        label: 'Показывать сообщение о готовности при загрузке',
        desc: 'При каждом запуске песочницы API Мастеру шёпотом приходит короткая карточка с кнопками «Меню», «Справка» и «Настройки».',
      },
      hideCoveredTokens: {
        label: 'Скрывать токены под гексами',
        desc: 'Roll20 рисует имена, полоски и ауры поверх гексов. Если включено, у токенов под закрытым гексом отключаются видимые игрокам имя, полоски и ауры, а когда гекс раскрывается, они включаются снова.',
      },
    },
    status: {
      engine: 'Игровой движок',
      grid: 'Сетка',
      layer: 'Слой гексов',
      hexes: 'Гексы',
      named: 'Именованные гексы',
      icons: 'Токены локаций',
      areas: 'Локации-области',
      places: 'Скрытые места',
      foundPlaces: 'Найденные места',
      explorers: 'Токены-исследователи',
      glimpsed: 'Гексы в проблеске',
      pending: 'Локации, ожидающие заливки',
      calibrated: 'Откалибровано',
      overrides: 'Переопределения страницы',
      undo: 'Можно отменить',
    },
    messages: {
      filled:
        'Заливка завершена. Нарисовано гексов: {created}. Изменён стиль: {restyled}. Скрыто локаций: {icons}.',
      revealed: 'Раскрыто гексов: {count}.',
      revealedPage: 'Раскрыты все гексы на странице ({count}).',
      confirmReset:
        'Удалить все гексы со страницы «{page}» ({count})? Скрытые локации вернутся на свой слой. «Отменить заливку» не сможет это отменить.',
      resetPage: 'Удалено гексов со страницы: {count}.',
      undone:
        'Последняя заливка отменена. Удалено гексов: {removed}. Восстановлен стиль гексов: {restored}.',
      named: 'Гексы с названием «{name}»: {count}.',
      unnamed: 'Удалено названий: {count}.',
      marked:
        'Локации, скрытые в существующих гексах: {attached}. Ждут следующей заливки, которая их накроет: {pending}.',
      unmarked: 'Токены, которые больше не являются локациями: {count}.',
      placed: 'Скрытые места с названием «{name}»: {count}. Их прицелы находятся на слое Мастера.',
      placesRemoved: 'Удалено скрытых мест: {count}.',
      explorersSet: 'Токены-исследователи: {count}. Раскрыто гексов: {revealed}.',
      explorersCleared: 'Токены, которые больше не исследователи: {count}.',
      settingChanged: '«{setting}»: установлено значение {value}.',
      rescanned:
        'Повторное сканирование завершено. Сохранено: {kept}. Подхвачено: {adopted}. Перенесено: {moved}. Пропавших и забытых: {dropped}. Заново связано подписей: {labels}. Заново связано токенов локаций: {icons}.',
      calibrated:
        'Сетка откалибрована (шаг столбца {colStep}px, шаг строки {rowStep}px). Повторное сканирование: сохранено {kept}, перенесено {moved}, подхвачено {adopted}.',
      calibrationReset:
        'Калибровка удалена. Повторное сканирование: сохранено {kept}, перенесено {moved}, подхвачено {adopted}.',
      journalRebuilt: 'Раздаточные материалы «{help}» и «{deck}» созданы заново.',
      migrated:
        'Ваши гексовые карты Hexploration 1.x обновлены. Если эта игра скопирована из игры Legacy, выполните «Сканировать заново» на каждой странице с гексовой картой.',
      pruned:
        'Забыто сохранённых гексов, которых больше нет: {dropped}. Если эта игра или страница была скопирована, выполните «Сканировать заново» на странице, чтобы снова найти её гексы.',
    },
    warnings: {
      foregroundUnavailable:
        'Эта игра не поддерживает рисование на слое переднего плана, поэтому гексы нарисованы на слое токенов.',
      someFailed: 'Не удалось нарисовать гексов: {count}. Подробности смотрите в консоли API.',
    },
    errors: {
      noPage: 'Не удалось найти страницу для работы.',
      notHex: 'На этой странице не используется гексовая сетка.',
      noPolygons: 'Выделите одну или несколько нарисованных фигур для заливки.',
      emptyArea: 'В выделенной области нет ни одного центра гекса.',
      tooMany: 'За один раз получилось бы слишком много гексов ({count}).',
      nothingToConceal: 'Выделите нарисованные фигуры или токены, которые нужно скрыть.',
      nothingToReveal: 'Выделите гексы, нарисованные фигуры или токены, которые нужно раскрыть.',
      noTokens: 'Сначала выделите один или несколько токенов.',
      noLocations: 'Сначала выделите один или несколько токенов или пинов на карте.',
      noHexes: 'Сначала выделите один или несколько гексов (или токены, стоящие на гексах).',
      nothingToUndo: 'Нет заливки, которую можно отменить.',
      unknownCommand: 'Неизвестная команда: {command}',
      unknownSetting: 'Неизвестная настройка: {key}',
      unknownPageSetting: 'Настройки, которые можно задать для отдельной страницы: {keys}',
      invalidValue: '«{value}» — недопустимое значение для {key}.',
      calibrateNeedsTokens: 'Выделите один или два токена, привязанных к центрам гексов.',
      calibrateFailed: 'Эти токены нельзя использовать для калибровки.',
      unexpected: 'Что-то пошло не так: {message}',
    },
    hints: {
      noPage: 'Откройте страницу, с которой хотите работать, или выделите что-нибудь на ней.',
      notHex: 'Установите сетку страницы на Hex (V) или Hex (H) в настройках страницы.',
      noPolygons:
        'Нарисуйте вокруг области многоугольник, прямоугольник, эллипс или фигуру от руки, выделите её и попробуйте снова.',
      emptyArea: 'Нарисуйте фигуру побольше или проверьте настройки сетки страницы.',
      tooMany: 'Залейте область поменьше или разделите её на несколько фигур.',
      noHexes:
        'Гексы лежат на слое переднего плана или на слое токенов; переключитесь на этот слой, чтобы выделить их.',
      unknownCommand: 'Введите !hexploration help, чтобы увидеть список команд.',
      unknownSetting: 'Введите !hexploration set, чтобы увидеть все настройки.',
      calibrateNeedsTokens:
        'Привяжите токен к центру гекса и выделите его. Чтобы заодно исправить размер гекса, выделите второй токен, привязанный к соседнему гексу в той же строке (Hex V) или в том же столбце (Hex H).',
      calibrateFailed:
        'Два токена должны находиться в одной строке (Hex V) или в одном столбце (Hex H) на расстоянии не менее одного гекса друг от друга.',
      unexpected: 'Подробности в журнале консоли API.',
    },
    help: {
      menu: 'Показать меню.',
      fill: 'Залить гексами выделенные нарисованные фигуры.',
      fillInverse: 'Залить гексами всю страницу, кроме области внутри выделенных фигур.',
      undo: 'Отменить последнюю заливку, обратную заливку или скрытие и вернуть использованные фигуры.',
      reveal: 'Раскрыть выделенные гексы, а также гексы под выделенными фигурами и токенами.',
      revealPage: 'Раскрыть все гексы на странице без объявлений.',
      conceal: 'Снова закрыть гексами область под выделенными фигурами и токенами.',
      explore:
        'Раскрыть гексы вокруг выделенных токенов, как будто они только что туда переместились.',
      resetPage: 'Удалить все гексы на странице (с подтверждением).',
      name: 'Назвать выделенные гексы или гексы под выделенными токенами. Оставьте название пустым, чтобы удалить его.',
      mark: 'Превратить выделенные токены в скрытые локации.',
      unmark: 'Выделенные токены перестают быть скрытыми локациями.',
      place:
        'Сделать выделенные гексы (или гексы под выделенными токенами или пинами) скрытыми местами, отмеченными прицелом на слое Мастера. Оставьте название пустым, чтобы удалить их.',
      explorer:
        'Позволить выделенным токенам раскрывать гексы, что бы они ни изображали: дом, повозку, корабль или маркер отряда.',
      explorerOff: 'Выделенные токены перестают быть исследователями.',
      set: 'Изменить настройку или показать все настройки.',
      pageSet: 'Переопределить настройку раскрытия только для текущей страницы.',
      pageClear: 'Удалить переопределения текущей страницы.',
      rescan:
        'Заново составить список гексов страницы, например после копирования страницы или игры.',
      calibrate:
        'Выровнять гексовую сетку по одному или двум выделенным токенам, привязанным к центрам гексов.',
      calibrateReset: 'Удалить калибровку текущей страницы.',
      status: 'Показать, что Hexploration знает о текущей странице.',
      journal: 'Заново создать раздаточные материалы «Справка» и «Панель команд».',
      help: 'Показать этот список.',
      handout: 'Полная инструкция — в раздаточном материале «{name}».',
    },
    deck: {
      drawDesc:
        'Обведите область фигурами, выделите их и нажмите «Залить». «Отменить заливку» отменяет последнюю заливку.',
      revealDesc:
        'Выделите гексы, фигуры или токены, чтобы раскрыть их или снова скрыть. «Исследовать» раскрывает гексы вокруг выделенных токенов, как будто они туда переместились.',
      placesDesc:
        'Выделите токены или пины, чтобы спрятать их как локации; выделите гексы, чтобы сделать скрытое место с прицелом Мастера; выделите токен дома или корабля, чтобы сделать его исследователем.',
      toolsDesc:
        'Настройки, переопределения страниц, статус, повторное сканирование скопированных страниц и калибровка сетки.',
      footer: 'Полная инструкция — в раздаточном материале «{help}».',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Исследование гекс за гексом для Roll20',
      footer: 'Раздаточный материал «{deck}» позволяет управлять всем одним щелчком.',
      overview: {
        heading: 'Обзор',
        body: 'Hexploration закрывает гексовую карту непрозрачными гексами. По мере продвижения отряда гексы, через которые он проходит (и, если хотите, гексы вокруг), удаляются, и карта открывается гекс за гексом. Под гексами можно спрятать локации — когда их найдут, об этом будет объявлено. Мод работает в играх Jumpgate и Legacy, на сетках Hex (V) и Hex (H) любого размера.',
        demo: 'Посмотреть короткое демо (версии 1)',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Откройте страницу с сеткой Hex (V) или Hex (H).',
          'Нарисуйте вокруг области, которую нужно скрыть, одну или несколько фигур (многоугольник, прямоугольник, эллипс или фигуру от руки).',
          'Выделите фигуры и нажмите «Залить» в «Панели команд» (или введите !hexploration fill). Фигуры заменятся гексами.',
          'По желанию: перед заливкой выделите токены важных мест и нажмите «Отметить локацию». Они будут спрятаны под гексами, а когда их найдут, об этом будет объявлено.',
          'Переместите токен игрока. Каждый гекс, через который он проходит, и гексы в пределах его «Дальности обзора» раскрываются.',
        ],
      },
      commands: {
        heading: 'Команды',
        intro:
          'Эти команды доступны только Мастеру. Большинство из них действует на выделенные объекты, остальные — на страницу, которую вы просматриваете.',
        mods: 'Другие моды, например ScriptCards, тоже могут отправлять эти команды. Ответы приходят Мастеру шёпотом.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      revealing: {
        heading: 'Как работает раскрытие',
        points: [
          'Гексы раскрывают только токены на слое токенов. Какие именно, задаёт настройка «Раскрывающие токены»: по умолчанию это токены игроков, поэтому Мастер может двигать монстров, не открывая карту.',
          'Токен раскрывает каждый гекс, который он занимает (большие токены занимают несколько), а при включённой настройке «Раскрывать вдоль пути» — и каждый гекс на маршруте, по которому его перетаскивали, включая промежуточные точки.',
          '«Дальность обзора» раскрывает гексы вокруг каждого из этих гексов, начиная с ближайших. Когда «Линия видимости» включена, гекс не раскрывается, пока между ним и токеном лежит закрытый гекс. Ближние гексы обычно раскрываются первыми, поэтому на открытой местности «Линия видимости» ничего не меняет: она важна, только если «Дальность обзора» равна 2 или больше и есть гексы, которые остаются закрытыми, например местность, залитая с «Дальностью раскрытия гексов».',
          '«Дальность раскрытия гексов» записывается в каждый гекс при заливке, поэтому задайте её до заливки: если изменить её позже, гексы, уже лежащие на карте, не изменятся. Чтобы раскрыть такие гексы, токен должен быть не дальше этого числа гексов от них, как бы далеко он ни видел, а при 0 они раскрываются, только когда токен в них входит. Горный хребет: установите «Дальность раскрытия гексов» на 0, залейте горы, снова очистите значение (без ограничения), затем залейте земли за ними. При «Дальности обзора» 3 и включённой «Линии видимости» отряд видит открытую местность вокруг себя, но не горы и не то, что за ними. Каждый горный гекс раскрывается, когда в него входит токен.',
          'В режиме «Проблеск» гексы в пределах обзора не исчезают, а становятся полупрозрачными и удаляются, когда в них входит токен. Гексы в проблеске не заслоняют обзор для «Линии видимости».',
          'Roll20 рисует имена, полоски и ауры токенов поверх гексов. При включённой настройке «Скрывать токены под гексами» у токена под закрытым гексом отключаются видимые игрокам имя, полоски и ауры, пока гекс не раскроется, так что спрятанные монстры не выдают себя. Если включить что-то из этого, пока токен закрыт, оно останется скрытым и включится, когда токен откроется.',
          'API не сообщает о перемещениях, сделанных другими модами. Перемещения через TokenMod подхватываются автоматически; для других модов выделите токены и нажмите «Исследовать» или вызовите Hexploration.revealAround(token) из своего мода.',
        ],
      },
      locations: {
        heading: 'Именованные гексы и локации',
        points: [
          '«Отметить локацию» превращает выделенные токены в скрытые локации. Токен, который уже лежит под гексом, прячется сразу; остальные спрячет следующая заливка, которая их накроет.',
          'Токены с маркером состояния «белая башня» (white-tower) при заливке тоже считаются локациями, как в версии 1.',
          'Токены скрытых локаций переносятся на слой Мастера. Когда их гекс раскрывается, они возвращаются на свой слой (токенов или карты) с видимым именем, и об их обнаружении объявляется.',
          '«Назвать гекс» даёт гексу название без токена. Мастер видит название как подпись на слое Мастера, а когда гекс раскрывается, о нём объявляется. Jumpgate рисует слой Мастера под слоем переднего плана, поэтому в Jumpgate подписи видны, только если «Слой гексов» установлен на слой токенов.',
          '«Объявлять находки» определяет, увидят ли объявление все, только Мастер или никто. «Пинговать находки» вдобавок переносит вид игроков к локации.',
        ],
      },
      places: {
        heading: 'Пины, области, скрытые места и исследователи',
        points: [
          '«Отметить локацию» работает и с пинами на карте. Пока гекс пина закрыт, пин видит только Мастер; когда гекс раскрывается, пин снова появляется, а его заголовок объявляется.',
          'Токен локации, занимающий несколько гексов, — это локация-область, например деревня или лес. Он спрятан под всеми этими гексами, и раскрытие любого из них открывает всю область.',
          '«Скрытое место» даёт название выделенным гексам и рисует над каждым красный прицел на слое Мастера, чтобы было видно, где скрытые места. Когда место найдено, о нём объявляется, а его прицел становится серым и остаётся для Мастера. «Скрытое место» с пустым названием удаляет места, найденные или нет. Как и подписи, в Jumpgate прицелы видны над закрытыми гексами, только если «Слой гексов» установлен на слой токенов.',
          '«Исследователь» позволяет выделенным токенам раскрывать гексы, что бы они ни изображали и кто бы ими ни управлял, так что вместо токена персонажа исследовать может дом, повозка, корабль или маркер отряда. Исследователи могут быть на слое токенов или на слое карты.',
        ],
      },
      settings: {
        heading: 'Настройки',
        intro:
          'Настройки меняются командой !hexploration set (или кнопкой «Настройки»). «Слой гексов», «Раскрывающие токены» и «Язык» можно также задать на странице настроек мода.',
        colKey: 'Ключ',
        colName: 'Настройка',
        colDesc: 'Описание',
        perPage: '(Можно задать для отдельной страницы.)',
      },
      jumpgate: {
        heading: 'Jumpgate и Legacy',
        points: [
          'Hexploration определяет, какой движок использует игра, и рисует подходящий вид фигур. Залить можно фигуры, нарисованные в любом из редакторов.',
          'Если «Слой гексов» установлен на «Авто», гексы рисуются на слое переднего плана, над токенами, так что игроки не видят, что под ними. Если слой переднего плана недоступен, используется слой токенов.',
          'Jumpgate рисует математически правильные гексы, форма которых немного отличается от гексов Legacy. Если гексы не совпадают с сеткой страницы, привяжите токен к центру гекса, выделите его и нажмите «Калибровать». Чтобы заодно исправить размер гекса, выделите два токена в соседних гексах одной строки (Hex V) или одного столбца (Hex H).',
          'При копировании страницы или игры её гексы получают новые идентификаторы. Выполните «Сканировать заново» на странице, чтобы снова найти их вместе с подписями и токенами локаций.',
        ],
      },
      upgrading: {
        heading: 'Обновление с версии 1',
        points: [
          'Версии 2 больше не нужны PathMath, MatrixMath, Vector Math и HTML Builder. Их можно удалить, если они не нужны другому моду.',
          'Существующие гексовые карты, названия, токены локаций и настройки обновляются автоматически при первом запуске.',
          'Команды версии 1, включая макрос Hexploration_menu, по-прежнему работают.',
          'В версии 1 гексы мог раскрывать любой токен, представляющий персонажа. Чтобы сохранить это поведение, установите «Раскрывающие токены» на «Токены персонажей».',
        ],
        colV1: 'Команда версии 1',
        colV2: 'Команда версии 2',
      },
      troubleshooting: {
        heading: 'Решение проблем',
        points: [
          'При перемещении токена ничего не происходит: убедитесь, что токен находится на слое токенов и подходит под настройку «Раскрывающие токены», а на странице есть гексы (!hexploration status).',
          'Гексы смещены относительно сетки: нажмите «Калибровать», затем проверьте токеном несколько гексов в разных частях карты.',
          'Гексы перестали раскрываться после копирования страницы или игры: выполните «Сканировать заново» на странице.',
          '«Залить» сообщает, что в области нет центров гексов: фигура должна содержать центр хотя бы одного гекса.',
          'В остальных случаях проверьте журнал консоли API и приложите его сообщения, когда обращаетесь за помощью.',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Выберите язык командой !hexploration set language. Доступные языки:',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
        colLanguage: 'Язык',
        colNative: 'Самоназвание',
        colCode: 'Код',
      },
      credits: {
        heading: 'Авторы',
        original: 'Автор оригинального мода:',
        maintainer: 'Версию 2 поддерживает',
        marketplace: 'Художественные наборы Ады на Roll20 Marketplace',
        support:
          'Если вы нашли ошибку или у вас есть идея, напишите на форуме Roll20 в разделе Mods или создайте issue на GitHub и приложите сообщения из журнала консоли API.',
      },
    },
  };

  const TRANSLATION$3 = {
    welcome: {
      body: '**Hexploration {version}** está listo. Dibuja formas sobre la zona que quieres ocultar, selecciónalas y haz clic en Rellenar. El folleto «{deck}» tiene un botón para cada comando.',
    },
    ready: {
      body: '**Hexploration {version}** está listo.',
      hint: 'Para ver una tarjeta breve de «listo» cada vez que se inicie el sandbox de la API, activa «{setting}» en Configuración.',
    },
    titles: {
      ready: 'Hexploration está listo.',
      settings: 'Configuración de Hexploration',
      languages: 'Elige un idioma',
      pageSettings: 'Configuración de página: {page}',
      status: 'Estado de Hexploration: {page}',
      help: 'Comandos de Hexploration',
      confirm: 'Confirma, por favor',
    },
    discovery: {
      title: 'Lugar descubierto',
    },
    menu: {
      draw: 'Dibujar',
      reveal: 'Revelar y ocultar',
      locations: 'Lugares',
      tools: 'Herramientas',
      layerInUse: 'Los hexágonos nuevos se dibujan en la {layer}.',
      pageSettingsHelp:
        'Estos ajustes solo se aplican a esta página. Los marcados con ★ tienen prioridad sobre los ajustes generales.',
    },
    buttons: {
      fill: 'Rellenar',
      fillInverse: 'Relleno inverso',
      undo: 'Deshacer relleno',
      reveal: 'Revelar',
      conceal: 'Ocultar',
      explore: 'Explorar',
      revealPage: 'Revelar página',
      resetPage: 'Vaciar página',
      mark: 'Marcar lugar',
      unmark: 'Desmarcar',
      name: 'Nombrar hexágono',
      place: 'Sitio oculto',
      explorer: 'Explorador',
      explorerOff: 'No explorador',
      settings: 'Configuración',
      pageSettings: 'Configuración de página',
      status: 'Estado',
      rescan: 'Reescanear',
      calibrate: 'Calibrar',
      calibrateReset: 'Quitar calibración',
      help: 'Ayuda',
      menu: 'Menú',
      clearOverrides: 'Borrar excepciones',
      confirmReset: 'Sí, eliminar todos los hexágonos',
      hideReady: 'Ocultar al cargar',
      deck: 'Panel de comandos',
    },
    prompts: {
      name: 'Nombre del lugar (déjalo vacío para borrarlo)',
      place: 'Nombre del sitio (déjalo vacío para eliminar el sitio)',
    },
    values: {
      on: 'Activado',
      off: 'Desactivado',
      none: 'Ninguna',
      hexLayer: {
        auto: 'Auto (primer plano si está disponible)',
        foreground: 'capa de primer plano',
        objects: 'capa de fichas',
      },
      revealBy: {
        players: 'Fichas de jugador',
        characters: 'Fichas de personaje',
        all: 'Todas las fichas',
      },
      revealMode: {
        clear: 'Despejar',
        glimpse: 'Vislumbrar',
      },
      announce: {
        all: 'Todos',
        gm: 'Solo el DJ',
        off: 'Desactivado',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Rellenar',
        fillInverse: 'Relleno inverso',
        conceal: 'Ocultar',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma de los menús, mensajes y folletos.',
      },
      hexLayer: {
        label: 'Capa de hexágonos',
        desc: 'Capa en la que se dibujan los hexágonos nuevos. Auto intenta usar la capa de primer plano (por encima de las fichas) y, si la partida no la admite, recurre a la capa de fichas.',
      },
      fillColor: {
        label: 'Color de relleno',
        desc: 'Color de los hexágonos nuevos. Usa rgba() para hexágonos translúcidos, por ejemplo rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Color del borde',
        desc: 'Color del contorno de los hexágonos nuevos.',
      },
      labelColor: {
        label: 'Color de etiquetas',
        desc: 'Color de las etiquetas de nombre, visibles solo para el DJ, en los hexágonos con nombre.',
      },
      glimpseColor: {
        label: 'Color de vislumbre',
        desc: 'Color que toman los hexágonos en el modo de revelación Vislumbrar. Usa un color rgba() translúcido.',
      },
      strokeWidth: {
        label: 'Grosor del borde',
        desc: 'Grosor del contorno de los hexágonos nuevos, en píxeles (de 0 a 20).',
      },
      maxDistance: {
        label: 'Distancia de revelado',
        desc: 'Se guarda en los hexágonos al rellenarlos, así que ajústala antes de rellenar: cambiarla después no afecta a los hexágonos que ya están en el mapa. Una ficha tiene que estar a esa cantidad de hexágonos como mucho para revelarlos, por lejos que pueda ver; con 0, solo se revelan al entrar en ellos. Útil para montañas o bosques. Déjala vacía para no poner límite.',
      },
      revealDistance: {
        label: 'Distancia de visión',
        desc: 'Cuántos hexágonos se revelan alrededor de una ficha que se mueve (de 0 a 20). Con 0 solo se revelan los hexágonos por los que pasa la ficha.',
      },
      lineOfSight: {
        label: 'Línea de visión',
        desc: 'Si está activada, los hexágonos que siguen cubiertos (por ejemplo, montañas rellenadas con una Distancia de revelado) tapan los hexágonos que hay detrás. Solo influye con una Distancia de visión de 2 o más.',
      },
      revealPath: {
        label: 'Revelar el recorrido',
        desc: 'Si está activada, se revela cada hexágono por el que pasa una ficha mientras se arrastra (incluidos los puntos de paso), no solo el lugar donde se detiene.',
      },
      revealBy: {
        label: 'Fichas que revelan',
        desc: 'Qué fichas de la capa de fichas revelan hexágonos: las que controla un jugador, las que representan a cualquier personaje o todas.',
      },
      revealMode: {
        label: 'Modo de revelación',
        desc: 'Despejar elimina los hexágonos que están a la vista. Vislumbrar los vuelve translúcidos; se eliminan cuando una ficha entra en ellos.',
      },
      announce: {
        label: 'Anunciar descubrimientos',
        desc: 'Quién ve el mensaje en el chat cuando se descubre un lugar con nombre.',
      },
      pingDiscoveries: {
        label: 'Ping a descubrimientos',
        desc: 'Si está activada, la vista de los jugadores se lleva con un ping al lugar con nombre cuando se descubre.',
      },
      showReadyMessage: {
        label: 'Mostrar el mensaje de listo al cargar',
        desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Configuración cada vez que se inicia el sandbox de la API.',
      },
      hideCoveredTokens: {
        label: 'Ocultar fichas cubiertas',
        desc: 'Roll20 dibuja los nombres, barras y auras por encima de los hexágonos. Si está activada, a las fichas que quedan bajo un hexágono cubierto se les desactivan el nombre visible para los jugadores, las barras y las auras, y se vuelven a activar cuando quedan al descubierto.',
      },
    },
    status: {
      engine: 'Motor de juego',
      grid: 'Cuadrícula',
      layer: 'Capa de hexágonos',
      hexes: 'Hexágonos',
      named: 'Hexágonos con nombre',
      icons: 'Fichas de lugar',
      areas: 'Lugares de área',
      places: 'Sitios ocultos',
      foundPlaces: 'Sitios encontrados',
      explorers: 'Fichas exploradoras',
      glimpsed: 'Hexágonos vislumbrados',
      pending: 'Lugares a la espera de un relleno',
      calibrated: 'Calibrado',
      overrides: 'Excepciones de página',
      undo: 'Se puede deshacer',
    },
    messages: {
      filled:
        'Relleno completado. Hexágonos dibujados: {created}. Con nuevo estilo: {restyled}. Lugares ocultos: {icons}.',
      revealed: 'Hexágonos revelados: {count}.',
      revealedPage: 'Revelados todos los hexágonos de la página ({count}).',
      confirmReset:
        '¿Eliminar todos los hexágonos de «{page}» ({count})? Los lugares ocultos vuelven a su propia capa. Deshacer relleno no puede revertirlo.',
      resetPage: 'Hexágonos eliminados de la página: {count}.',
      undone:
        'Último relleno deshecho. Hexágonos eliminados: {removed}. Hexágonos con su estilo anterior restaurado: {restored}.',
      named: 'Hexágonos llamados «{name}»: {count}.',
      unnamed: 'Nombres borrados: {count}.',
      marked:
        'Lugares ocultos en hexágonos existentes: {attached}. A la espera del próximo relleno que los cubra: {pending}.',
      unmarked: 'Fichas que ya no son lugares: {count}.',
      placed: 'Sitios ocultos llamados «{name}»: {count}. Sus retículas están en la capa del DJ.',
      placesRemoved: 'Sitios ocultos eliminados: {count}.',
      explorersSet: 'Fichas exploradoras: {count}. Hexágonos revelados: {revealed}.',
      explorersCleared: 'Fichas que ya no son exploradoras: {count}.',
      settingChanged: '{setting} cambiado a {value}.',
      rescanned:
        'Reescaneo completado. Conservados: {kept}. Adoptados: {adopted}. Reubicados: {moved}. Desaparecidos y olvidados: {dropped}. Etiquetas vinculadas de nuevo: {labels}. Fichas de lugar vinculadas de nuevo: {icons}.',
      calibrated:
        'Cuadrícula calibrada (paso de columna {colStep}px, paso de fila {rowStep}px). Reescaneo: conservados {kept}, reubicados {moved}, adoptados {adopted}.',
      calibrationReset:
        'Calibración eliminada. Reescaneo: conservados {kept}, reubicados {moved}, adoptados {adopted}.',
      journalRebuilt: 'Se han vuelto a crear los folletos «{help}» y «{deck}».',
      migrated:
        'Tus mapas de hexágonos de Hexploration 1.x se han actualizado. Si esta partida se copió de una partida Legacy, usa Reescanear en cada página con mapa de hexágonos.',
      pruned:
        'Hexágonos guardados que ya no existen y se han olvidado: {dropped}. Si esta partida o página se copió, usa Reescanear en la página para recuperar sus hexágonos.',
    },
    warnings: {
      foregroundUnavailable:
        'Esta partida no permite dibujar en la capa de primer plano, así que los hexágonos se dibujaron en la capa de fichas.',
      someFailed:
        'Hexágonos que no se pudieron dibujar: {count}. Consulta la consola de la API para ver los detalles.',
    },
    errors: {
      noPage: 'No se encontró la página con la que trabajar.',
      notHex: 'Esta página no usa una cuadrícula hexagonal.',
      noPolygons: 'Selecciona una o más formas dibujadas para rellenar.',
      emptyArea: 'La zona seleccionada no contiene ningún centro de hexágono.',
      tooMany: 'Eso crearía demasiados hexágonos de una vez ({count}).',
      nothingToConceal: 'Selecciona formas dibujadas o fichas para ocultar.',
      nothingToReveal: 'Selecciona hexágonos, formas dibujadas o fichas para revelar.',
      noTokens: 'Selecciona primero una o más fichas.',
      noLocations: 'Selecciona primero una o más fichas o chinchetas del mapa.',
      noHexes: 'Selecciona primero uno o más hexágonos (o fichas que estén sobre hexágonos).',
      nothingToUndo: 'No hay ningún relleno que deshacer.',
      unknownCommand: 'Comando desconocido: {command}',
      unknownSetting: 'Ajuste desconocido: {key}',
      unknownPageSetting: 'Ajustes que se pueden fijar por página: {keys}',
      invalidValue: '«{value}» no es un valor válido para {key}.',
      calibrateNeedsTokens: 'Selecciona una o dos fichas ajustadas al centro de hexágonos.',
      calibrateFailed: 'Esas fichas no sirven para calibrar.',
      unexpected: 'Algo ha fallado: {message}',
    },
    hints: {
      noPage: 'Abre la página en la que quieres trabajar o selecciona algo en ella.',
      notHex:
        'Pon la cuadrícula de la página en Hex (V) o Hex (H) en la configuración de la página.',
      noPolygons:
        'Dibuja un polígono, un rectángulo, una elipse o una forma a mano alzada alrededor de la zona, selecciónala y vuelve a intentarlo.',
      emptyArea: 'Dibuja una forma más grande o revisa la cuadrícula de la página.',
      tooMany: 'Rellena una zona más pequeña o divide la zona en varias formas.',
      noHexes:
        'Los hexágonos están en la capa de primer plano o en la de fichas; cambia a esa capa para seleccionarlos.',
      unknownCommand: 'Escribe !hexploration help para ver la lista de comandos.',
      unknownSetting: 'Escribe !hexploration set para ver todos los ajustes.',
      calibrateNeedsTokens:
        'Ajusta una ficha al centro de un hexágono y selecciónala. Para corregir también el tamaño de los hexágonos, selecciona una segunda ficha ajustada a un hexágono vecino de la misma fila (Hex V) o columna (Hex H).',
      calibrateFailed:
        'Las dos fichas deben estar en la misma fila (Hex V) o en la misma columna (Hex H), separadas al menos por un hexágono.',
      unexpected: 'Los detalles están en el registro de la consola de la API.',
    },
    help: {
      menu: 'Mostrar el menú.',
      fill: 'Cubrir de hexágonos las formas dibujadas seleccionadas.',
      fillInverse: 'Cubrir toda la página salvo el interior de las formas seleccionadas.',
      undo: 'Deshacer el último relleno, relleno inverso u ocultación, y restaurar las formas que usó.',
      reveal:
        'Revelar los hexágonos seleccionados y los hexágonos bajo las formas y fichas seleccionadas.',
      revealPage: 'Revelar todos los hexágonos de la página sin anuncios.',
      conceal: 'Volver a cubrir de hexágonos la zona bajo las formas y fichas seleccionadas.',
      explore: 'Revelar alrededor de las fichas seleccionadas como si acabaran de llegar allí.',
      resetPage: 'Eliminar todos los hexágonos de la página (pide confirmación).',
      name: 'Poner nombre a los hexágonos seleccionados o a los que están bajo las fichas seleccionadas. Deja el nombre vacío para borrarlo.',
      mark: 'Convertir las fichas seleccionadas en lugares ocultos.',
      unmark: 'Hacer que las fichas seleccionadas dejen de ser lugares ocultos.',
      place:
        'Convertir los hexágonos seleccionados (o los que están bajo las fichas o chinchetas seleccionadas) en sitios ocultos, marcados con una retícula en la capa del DJ. Deja el nombre vacío para eliminarlos.',
      explorer:
        'Permitir que las fichas seleccionadas revelen hexágonos representen lo que representen: una casa, un carro, un barco o un marcador de grupo.',
      explorerOff: 'Hacer que las fichas seleccionadas dejen de ser exploradoras.',
      set: 'Cambiar un ajuste o mostrar todos los ajustes.',
      pageSet: 'Cambiar un ajuste de revelado solo en la página actual.',
      pageClear: 'Quitar las excepciones de la página actual.',
      rescan:
        'Reconstruir la lista de hexágonos de la página, por ejemplo tras copiar una página o una partida.',
      calibrate:
        'Alinear la cuadrícula de hexágonos con una o dos fichas seleccionadas ajustadas al centro de hexágonos.',
      calibrateReset: 'Quitar la calibración de la página actual.',
      status: 'Mostrar lo que Hexploration sabe de la página actual.',
      journal: 'Volver a crear los folletos Ayuda y Panel de comandos.',
      help: 'Mostrar esta lista.',
      handout: 'Las instrucciones completas están en el folleto «{name}».',
    },
    deck: {
      drawDesc:
        'Dibuja formas alrededor de una zona, selecciónalas y rellena. Deshacer relleno anula el último relleno.',
      revealDesc:
        'Selecciona hexágonos, formas o fichas para revelarlos o volver a cubrirlos. Explorar revela alrededor de las fichas seleccionadas como si se hubieran movido.',
      placesDesc:
        'Selecciona fichas o chinchetas para ocultarlas como lugares; hexágonos para un sitio oculto con retícula del DJ; o una ficha de casa o barco para convertirla en exploradora.',
      toolsDesc:
        'Configuración, excepciones de página, estado, reescaneo de páginas copiadas y calibración de la cuadrícula.',
      footer: 'Las instrucciones completas están en el folleto «{help}».',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Exploración hexágono a hexágono para Roll20',
      footer: 'Usa el folleto «{deck}» para tener todo a un clic.',
      overview: {
        heading: 'Descripción general',
        body: 'Hexploration cubre un mapa de hexágonos con hexágonos opacos. A medida que el grupo avanza, los hexágonos por los que pasa (y, si quieres, los que lo rodean) desaparecen, y el mapa se va descubriendo hexágono a hexágono. Puedes esconder lugares bajo los hexágonos, que se anuncian cuando alguien los encuentra. Funciona en partidas de Jumpgate y Legacy, sobre cuadrículas Hex (V) y Hex (H) de cualquier tamaño.',
        demo: 'Ver una demo breve (de la versión 1)',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Abre una página con la cuadrícula en Hex (V) o Hex (H).',
          'Dibuja una o más formas (polígono, rectángulo, elipse o mano alzada) alrededor de la zona que quieres ocultar.',
          'Selecciona las formas y haz clic en Rellenar en el Panel de comandos (o escribe !hexploration fill). Las formas se sustituyen por hexágonos.',
          'Opcional: antes de rellenar, selecciona las fichas de los lugares importantes y haz clic en Marcar lugar. Quedan ocultas bajo los hexágonos y se anuncian cuando se descubren.',
          'Mueve una ficha de jugador. Se revela cada hexágono por el que pasa y los hexágonos dentro de su Distancia de visión.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Solo el DJ puede usar estos comandos. La mayoría actúan sobre los objetos seleccionados; el resto, sobre la página que estás viendo.',
        mods: 'Otros mods, como ScriptCards, también pueden enviar estos comandos. Sus respuestas se susurran al DJ.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      revealing: {
        heading: 'Cómo funciona el revelado',
        points: [
          'Solo las fichas de la capa de fichas revelan hexágonos. Cuáles cuentan lo decide Fichas que revelan: por defecto, las fichas de jugador, para que el DJ pueda mover monstruos sin descubrir el mapa.',
          'Una ficha revela cada hexágono que ocupa (las fichas grandes ocupan varios) y, con Revelar el recorrido activado, cada hexágono del camino por el que se arrastró, incluidos los puntos de paso.',
          'La Distancia de visión revela los hexágonos alrededor de cada uno de esos hexágonos, empezando por los más cercanos. Con Línea de visión activada, un hexágono no se revela mientras haya un hexágono cubierto entre él y la ficha. Como los hexágonos cercanos suelen revelarse primero, en campo abierto Línea de visión no cambia nada: solo importa con una Distancia de visión de 2 o más y con hexágonos que siguen cubiertos, como un terreno rellenado con una Distancia de revelado.',
          'La Distancia de revelado se guarda en cada hexágono al rellenarlo, así que ajústala antes de rellenar; cambiarla después no afecta a los hexágonos que ya están en el mapa. Una ficha tiene que estar a esa cantidad de hexágonos como mucho para revelarlos, por lejos que pueda ver, y con 0 solo se revelan al entrar en ellos. Para una cordillera: pon la Distancia de revelado en 0, rellena las montañas, vuelve a dejarla vacía y luego rellena las tierras de más allá. Con Distancia de visión 3 y Línea de visión activada, el grupo ve el terreno abierto a su alrededor, pero no las montañas ni lo que hay detrás. Cada hexágono de montaña se revela cuando una ficha entra en él.',
          'En el modo Vislumbrar, los hexágonos a la vista se vuelven translúcidos en lugar de desaparecer, y se eliminan cuando una ficha entra en ellos. Los hexágonos vislumbrados no bloquean la Línea de visión.',
          'Roll20 dibuja los nombres, barras y auras de las fichas por encima de los hexágonos. Con Ocultar fichas cubiertas activado, a una ficha bajo un hexágono cubierto se le desactivan el nombre visible para los jugadores, las barras y las auras hasta que queda al descubierto, para que los monstruos ocultos no se delaten. Si activas alguno mientras la ficha está cubierta, sigue oculto y se activa cuando la ficha queda al descubierto.',
          'La API no informa de los movimientos que hacen otros mods. Los de TokenMod se detectan automáticamente; para otros mods, selecciona las fichas y haz clic en Explorar, o llama a Hexploration.revealAround(token) desde tu propio mod.',
        ],
      },
      locations: {
        heading: 'Hexágonos con nombre y lugares',
        points: [
          'Marcar lugar convierte las fichas seleccionadas en lugares ocultos. Una ficha que ya está bajo un hexágono se oculta en el acto; si no, la ocultará el siguiente relleno que la cubra.',
          'Las fichas con el marcador de estado de torre blanca también se tratan como lugares al rellenar, como en la versión 1.',
          'Las fichas de lugar ocultas se mueven a la capa del DJ. Cuando se revela su hexágono, vuelven a su propia capa (fichas o mapa) mostrando su nombre, y se anuncia su descubrimiento.',
          'Nombrar hexágono pone nombre a un hexágono sin necesidad de ficha. El DJ ve el nombre como una etiqueta en la capa del DJ, y se anuncia cuando se revela el hexágono. Jumpgate dibuja la capa del DJ por debajo de la de primer plano, así que en Jumpgate las etiquetas solo se ven si Capa de hexágonos está en la capa de fichas.',
          'Anunciar descubrimientos decide si ven el anuncio todos, solo el DJ o nadie. Ping a descubrimientos además lleva la vista de los jugadores al lugar.',
        ],
      },
      places: {
        heading: 'Chinchetas, áreas, sitios ocultos y exploradores',
        points: [
          'Marcar lugar también funciona con las chinchetas del mapa. Mientras su hexágono está cubierto, solo el DJ ve la chincheta; cuando se revela el hexágono, la chincheta vuelve a mostrarse y se anuncia su título.',
          'Una ficha de lugar que ocupa varios hexágonos es un lugar de área, como un pueblo o un bosque. Se oculta bajo todos esos hexágonos, y al revelar cualquiera de ellos se descubre toda el área.',
          'Sitio oculto pone nombre a los hexágonos seleccionados y dibuja una retícula roja sobre cada uno en la capa del DJ, para que veas dónde están los sitios ocultos. Cuando se encuentra un sitio, se anuncia, y su retícula se vuelve gris y queda a la vista del DJ. Sitio oculto con el nombre vacío elimina los sitios, encontrados o no. Igual que las etiquetas de nombre, en Jumpgate las retículas solo se ven sobre hexágonos cubiertos si Capa de hexágonos está en la capa de fichas.',
          'Explorador permite que las fichas seleccionadas revelen hexágonos representen lo que representen y las controle quien las controle, de modo que una casa, un carro, un barco o un marcador de grupo pueda explorar en lugar de una ficha de personaje. Los exploradores pueden estar en la capa de fichas o en la capa de mapa.',
        ],
      },
      settings: {
        heading: 'Configuración',
        intro:
          'Cambia los ajustes con !hexploration set (o con el botón Configuración). Capa de hexágonos, Fichas que revelan e Idioma también se pueden fijar en la página de configuración del mod.',
        colKey: 'Clave',
        colName: 'Ajuste',
        colDesc: 'Descripción',
        perPage: '(Se puede fijar por página.)',
      },
      jumpgate: {
        heading: 'Jumpgate y Legacy',
        points: [
          'Hexploration detecta qué motor usa la partida y dibuja el tipo de forma correspondiente. Se pueden rellenar formas dibujadas en cualquiera de los dos editores.',
          'Con Capa de hexágonos en Auto, los hexágonos se dibujan en la capa de primer plano, por encima de las fichas, para que los jugadores no vean lo que hay debajo. Si la capa de primer plano no está disponible, se usa la capa de fichas.',
          'Jumpgate dibuja hexágonos matemáticamente regulares, con una forma algo distinta de los de Legacy. Si los hexágonos no encajan con la cuadrícula de una página, ajusta una ficha al centro de un hexágono, selecciónala y haz clic en Calibrar. Selecciona dos fichas en hexágonos vecinos de la misma fila (Hex V) o columna (Hex H) para corregir también el tamaño de los hexágonos.',
          'Al copiar una página o una partida, sus hexágonos reciben ID nuevos. Usa Reescanear en la página para recuperarlos, junto con sus etiquetas de nombre y fichas de lugar.',
        ],
      },
      upgrading: {
        heading: 'Actualizar desde la versión 1',
        points: [
          'La versión 2 ya no necesita PathMath, MatrixMath, Vector Math ni HTML Builder. Puedes quitarlos, salvo que otro mod los use.',
          'Los mapas de hexágonos, nombres, fichas de lugar y ajustes existentes se actualizan automáticamente en el primer inicio.',
          'Los comandos de la versión 1, incluida la macro Hexploration_menu, siguen funcionando.',
          'En la versión 1, cualquier ficha que representara a un personaje revelaba hexágonos. Pon Fichas que revelan en Fichas de personaje para mantener ese comportamiento.',
        ],
        colV1: 'Comando de la versión 1',
        colV2: 'Comando de la versión 2',
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'No pasa nada al mover una ficha: comprueba que la ficha está en la capa de fichas y encaja con Fichas que revelan, y que la página tiene hexágonos (!hexploration status).',
          'Los hexágonos están desplazados respecto a la cuadrícula: usa Calibrar y luego compruébalo con una ficha en varios hexágonos repartidos por el mapa.',
          'Los hexágonos dejaron de revelarse tras copiar una página o una partida: usa Reescanear en la página.',
          'Rellenar dice que la zona no tiene centros de hexágono: la forma debe contener el centro de al menos un hexágono.',
          'Para cualquier otra cosa, revisa el registro de la consola de la API e incluye sus mensajes al pedir ayuda.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Elige un idioma con !hexploration set language. Idiomas disponibles:',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colLanguage: 'Idioma',
        colNative: 'Nombre nativo',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Versión 2 mantenida por',
        marketplace: 'Los packs de arte de Ada en el Marketplace de Roll20',
        support:
          'Si encuentras un error o tienes una idea, publica en el foro de mods de Roll20 o abre una incidencia en GitHub, e incluye los mensajes del registro de la consola de la API.',
      },
    },
  };

  const TRANSLATION$2 = {
    welcome: {
      body: '**Hexploration {version}** är redo. Rita former över området som ska döljas, markera dem och klicka på Fyll. Handouten "{deck}" har en knapp för varje kommando.',
    },
    ready: {
      body: '**Hexploration {version}** är redo.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett kort klar-kort varje gång API-sandlådan startar.',
    },
    titles: {
      ready: 'Hexploration är redo.',
      settings: 'Hexploration-inställningar',
      languages: 'Välj ett språk',
      pageSettings: 'Sidinställningar: {page}',
      status: 'Hexploration-status: {page}',
      help: 'Hexploration-kommandon',
      confirm: 'Bekräfta',
    },
    discovery: {
      title: 'Plats upptäckt',
    },
    menu: {
      draw: 'Rita',
      reveal: 'Avslöja och dölj',
      locations: 'Platser',
      tools: 'Verktyg',
      layerInUse: 'Nya hexar ritas på {layer}.',
      pageSettingsHelp:
        'Dessa inställningar gäller endast för denna sida. Inställningar markerade med ★ är undantag från de globala inställningarna.',
    },
    buttons: {
      fill: 'Fyll',
      fillInverse: 'Omvänd fyllning',
      undo: 'Ångra fyllning',
      reveal: 'Avslöja',
      conceal: 'Dölj',
      explore: 'Utforska',
      revealPage: 'Avslöja sida',
      resetPage: 'Återställ sida',
      mark: 'Markera plats',
      unmark: 'Avmarkera',
      name: 'Namnge hex',
      place: 'Dold plats',
      explorer: 'Utforskare',
      explorerOff: 'Ej utforskare',
      settings: 'Inställningar',
      pageSettings: 'Sidans inställningar',
      status: 'Status',
      rescan: 'Skanna igen',
      calibrate: 'Kalibrera',
      calibrateReset: 'Återställ kalibrering',
      help: 'Hjälp',
      menu: 'Meny',
      clearOverrides: 'Rensa undantag',
      confirmReset: 'Ja, ta bort alla hexar',
      hideReady: 'Dölj vid laddning',
      deck: 'Kommandopanel',
    },
    prompts: {
      name: 'Platsnamn (lämna tomt för att rensa namnet)',
      place: 'Platsens namn (lämna tomt för att ta bort platsen)',
    },
    values: {
      on: 'På',
      off: 'Av',
      none: 'Ingen',
      hexLayer: {
        auto: 'Auto (förgrund om tillgängligt)',
        foreground: 'förgrundslagret',
        objects: 'tokenlagret',
      },
      revealBy: {
        players: 'Spelartokens',
        characters: 'Rollpersonstokens',
        all: 'Alla tokens',
      },
      revealMode: {
        clear: 'Rensa',
        glimpse: 'Glimt',
      },
      announce: {
        all: 'Alla',
        gm: 'Endast SL',
        off: 'Av',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Fyll',
        fillInverse: 'Omvänd fyllning',
        conceal: 'Dölj',
      },
    },
    settings: {
      language: {
        label: 'Språk',
        desc: 'Språk för menyer, meddelanden och handouts.',
      },
      hexLayer: {
        label: 'Lager för hexar',
        desc: 'Var nya hexar ritas. Auto provar förgrundslagret (ovanför tokens) och faller tillbaka till tokenlagret om spelet inte stöder det.',
      },
      fillColor: {
        label: 'Fyllningsfärg',
        desc: 'Färg på nya hexar. Använd rgba() för genomskinliga hexar, till exempel rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Kantfärg',
        desc: 'Färg på konturerna av nya hexar.',
      },
      labelColor: {
        label: 'Etikettfärg',
        desc: 'Färgen på namnetiketterna, som bara SL ser, på namngivna hexar.',
      },
      glimpseColor: {
        label: 'Glimtfärg',
        desc: 'Färgen som hexar byter till när de skymtas (avslöjandeläget Glimt). Använd en genomskinlig rgba()-färg.',
      },
      strokeWidth: {
        label: 'Kantbredd',
        desc: 'Bredden på konturerna av nya hexar, i pixlar (0 till 20).',
      },
      maxDistance: {
        label: 'Avslöjandeavstånd för hexar',
        desc: 'Lagras på hexarna när de fylls, så ställ in det innan du fyller: att ändra det senare påverkar inte hexar som redan finns på kartan. En token måste vara inom så många hexar för att avslöja dem, hur långt den än kan se; med 0 avslöjas de bara när man går in i dem. Använd det för berg eller skogar. Lämna tomt för ingen gräns.',
      },
      revealDistance: {
        label: 'Siktavstånd',
        desc: 'Hur många hexar runt en rörlig token som avslöjas (0 till 20). 0 avslöjar endast de hexar som token passerar igenom.',
      },
      lineOfSight: {
        label: 'Siktlinje',
        desc: 'När den är på döljer hexar som förblir täckta, till exempel berg som fyllts med ett Avslöjandeavstånd för hexar, hexarna bakom dem. Det gör bara skillnad med ett Siktavstånd på 2 eller mer.',
      },
      revealPath: {
        label: 'Avslöja längs vägen',
        desc: 'När den är på avslöjas varje hex som en token passerar genom medan den dras (inklusive mellanpunkter), inte bara där den stannar.',
      },
      revealBy: {
        label: 'Tokens som avslöjar',
        desc: 'Vilka tokens på tokenlagret som avslöjar hexar: tokens som kontrolleras av en spelare, tokens som representerar vilken rollperson som helst eller alla tokens.',
      },
      revealMode: {
        label: 'Avslöjandeläge',
        desc: 'Rensa tar bort hexar inom synhåll. Glimt gör dem i stället genomskinliga; de tas bort när en token går in i dem.',
      },
      announce: {
        label: 'Tillkännage upptäckter',
        desc: 'Vem ser chattmeddelandet när en namngiven plats upptäcks.',
      },
      pingDiscoveries: {
        label: 'Pinga upptäckter',
        desc: 'När den är på pingas spelare till en namngiven plats när den upptäcks.',
      },
      showReadyMessage: {
        label: 'Visa klar-meddelandet vid laddning',
        desc: 'Viskar ett litet kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
      },
      hideCoveredTokens: {
        label: 'Dölj täckta tokens',
        desc: 'Roll20 ritar namn, staplar och auror ovanför hexarna. När den är på stängs det namn, de staplar och de auror som spelarna kan se av för tokens under en täckt hex, och slås på igen när de avtäcks.',
      },
    },
    status: {
      engine: 'Spelmotor',
      grid: 'Rutnät',
      layer: 'Hexlager',
      hexes: 'Hexar',
      named: 'Namngivna hexar',
      icons: 'Platstokens',
      areas: 'Områdesplatser',
      places: 'Dolda platser',
      foundPlaces: 'Hittade platser',
      explorers: 'Utforskartokens',
      glimpsed: 'Genomskinliga hexar',
      pending: 'Platser som väntar på fyllning',
      calibrated: 'Kalibrerad',
      overrides: 'Sidundantag',
      undo: 'Ångra tillgängligt',
    },
    messages: {
      filled:
        'Fyllning klar. Ritade hexar: {created}. Omformaterade: {restyled}. Dolda platser: {icons}.',
      revealed: 'Avslöjade hexar: {count}.',
      revealedPage: 'Alla hexar på sidan avslöjade ({count}).',
      confirmReset:
        'Ta bort alla hexar från "{page}" ({count})? Dolda platser återgår till sitt eget lager. Ångra fyllning kan inte ångra detta.',
      resetPage: 'Hexar som tagits bort från sidan: {count}.',
      undone:
        'Senaste fyllningen ångrad. Borttagna hexar: {removed}. Omformaterade hexar som återställts: {restored}.',
      named: 'Hexar med namnet "{name}": {count}.',
      unnamed: 'Namn raderade: {count}.',
      marked:
        'Platser dolda i befintliga hexar: {attached}. Väntar på nästa fyllning som täcker dem: {pending}.',
      unmarked: 'Tokens som inte längre är platser: {count}.',
      placed: 'Dolda platser med namnet "{name}": {count}. Deras sikten ligger på SL-lagret.',
      placesRemoved: 'Dolda platser borttagna: {count}.',
      explorersSet: 'Utforskartokens: {count}. Avslöjade hexar: {revealed}.',
      explorersCleared: 'Tokens som inte längre är utforskare: {count}.',
      settingChanged: '{setting} inställd på {value}.',
      rescanned:
        'Skanningen är klar. Behållna: {kept}. Övertagna: {adopted}. Omplacerade: {moved}. Saknade och bortglömda: {dropped}. Etiketter återlänkade: {labels}. Platstokens återlänkade: {icons}.',
      calibrated:
        'Rutnät kalibrerat (kolumnsteg {colStep}px, radsteg {rowStep}px). Ny skanning: behöll {kept}, omplacerade {moved}, tog över {adopted}.',
      calibrationReset:
        'Kalibrering har tagits bort. Ny skanning: behöll {kept}, omplacerade {moved}, tog över {adopted}.',
      journalRebuilt: 'Handouterna "{help}" och "{deck}" har byggts om.',
      migrated:
        'Dina hexkartor från Hexploration 1.x har uppgraderats. Om det här spelet kopierades från ett Legacy-spel kör du Skanna igen på varje sida med en hexkarta.',
      pruned:
        'Sparade hexar som inte längre finns och har glömts bort: {dropped}. Om det här spelet eller sidan kopierades kör du Skanna igen på sidan för att hitta dess hexar igen.',
    },
    warnings: {
      foregroundUnavailable:
        'Det här spelet stöder inte ritning på förgrundslagret, så hexarna ritades på tokenlagret.',
      someFailed: 'Hexar som inte kunde ritas: {count}. Kontrollera API-konsolen för detaljer.',
    },
    errors: {
      noPage: 'Kunde inte hitta sidan att arbeta på.',
      notHex: 'Den här sidan använder inte ett hex-rutnät.',
      noPolygons: 'Välj en eller flera ritade former att fylla.',
      emptyArea: 'Det valda området innehåller inga hexmittpunkter.',
      tooMany: 'Det skulle skapa för många hexar på en gång ({count}).',
      nothingToConceal: 'Välj ritade former eller tokens att dölja.',
      nothingToReveal: 'Välj hexar, ritade former eller tokens att avslöja.',
      noTokens: 'Välj först en eller flera tokens.',
      noLocations: 'Välj först en eller flera tokens eller kartnålar.',
      noHexes: 'Välj en eller flera hexar (eller tokens som står på hexar) först.',
      nothingToUndo: 'Det finns ingen fyllning att ångra.',
      unknownCommand: 'Okänt kommando: {command}',
      unknownSetting: 'Okänd inställning: {key}',
      unknownPageSetting: 'Inställningar som kan ställas in per sida: {keys}',
      invalidValue: '"{value}" är inte ett giltigt värde för {key}.',
      calibrateNeedsTokens: 'Välj en eller två tokens som är fästa i hexmittpunkter.',
      calibrateFailed: 'Dessa tokens kan inte användas för att kalibrera.',
      unexpected: 'Något gick fel: {message}',
    },
    hints: {
      noPage: 'Öppna sidan du vill arbeta på eller välj något på den.',
      notHex: 'Ställ in sidrutnätet på Hex (V) eller Hex (H) i Sidinställningar.',
      noPolygons:
        'Rita en polygon, rektangel, ellips eller frihandsform runt området, markera det och försök sedan igen.',
      emptyArea: 'Rita en större form eller kontrollera inställningarna för sidrutnätet.',
      tooMany: 'Fyll ett mindre område, eller dela området i flera former.',
      noHexes:
        'Hexarna ligger på förgrundslagret eller tokenlagret; växla till det lagret för att välja dem.',
      unknownCommand: 'Skriv !hexploration help för att lista kommandona.',
      unknownSetting: 'Skriv !hexploration set för att se alla inställningar.',
      calibrateNeedsTokens:
        'Fäst en token i mitten av en hex och välj den. Välj en andra token som fästs på en intilliggande hex i samma rad (Hex V) eller kolumn (Hex H) för att korrigera hexstorleken också.',
      calibrateFailed:
        'Två tokens måste ligga i samma rad (Hex V) eller samma kolumn (Hex H), minst en hex från varandra.',
      unexpected: 'Detaljer finns i API-konsolloggen.',
    },
    help: {
      menu: 'Visa menyn.',
      fill: 'Täck de valda ritade formerna med hexar.',
      fillInverse: 'Täck hela sidan utom inuti de valda formerna.',
      undo: 'Ångra den senaste fyllningen, omvända fyllningen eller döljningen och återställ formerna den använde.',
      reveal: 'Avslöja de valda hexarna och hexarna under de valda formerna och tokens.',
      revealPage: 'Avslöja alla hexar på sidan utan tillkännagivanden.',
      conceal: 'Täck området under de valda formerna och tokens med hexar igen.',
      explore: 'Avslöja runt de valda tokens som om de precis hade flyttat dit.',
      resetPage: 'Ta bort alla hexar på sidan (frågar först).',
      name: 'Namnge de valda hexarna, eller hexarna under de valda tokens. Lämna namnet tomt för att rensa det.',
      mark: 'Förvandla de valda tokens till dolda platser.',
      unmark: 'Stoppa de valda tokens från att vara dolda platser.',
      place:
        'Gör de valda hexarna (eller hexarna under de valda tokens eller nålarna) till dolda platser, markerade med ett sikte på SL-lagret. Lämna namnet tomt för att ta bort dem.',
      explorer:
        'Låt de valda tokens avslöja hexar, vad de än föreställer, till exempel ett hus, en vagn, ett skepp eller en gruppmarkör.',
      explorerOff: 'De valda tokens är inte längre utforskare.',
      set: 'Ändra en inställning eller visa alla inställningar.',
      pageSet: 'Gör ett undantag för en avslöjandeinställning, endast på den aktuella sidan.',
      pageClear: 'Ta bort den aktuella sidans undantag.',
      rescan:
        'Bygg om sidans hex-lista, till exempel efter att du kopierat en sida eller ett spel.',
      calibrate:
        'Rikta in hex-rutnätet efter en eller två valda tokens som är fästa i hexmittpunkter.',
      calibrateReset: 'Ta bort den aktuella sidans kalibrering.',
      status: 'Visa vad Hexploration vet om den aktuella sidan.',
      journal: 'Bygg om handouterna Hjälp och Kommandopanel.',
      help: 'Visa den här listan.',
      handout: 'Fullständiga instruktioner finns i handouten "{name}".',
    },
    deck: {
      drawDesc:
        'Rita former runt ett område, markera dem och fyll sedan. Ångra fyllning tar bort den senaste fyllningen.',
      revealDesc:
        'Välj hexar, former eller tokens för att avslöja dem eller täcka dem igen. Utforska avslöjar runt valda tokens som om de hade flyttats dit.',
      placesDesc:
        'Välj tokens eller nålar för att dölja dem som platser; välj hexar för en dold plats med ett SL-sikte; välj en hus- eller skeppstoken för att göra den till utforskare.',
      toolsDesc:
        'Inställningar, sidundantag, status, ny skanning av kopierade sidor och kalibrering av rutnätet.',
      footer: 'Se handouten "{help}" för fullständiga instruktioner.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Utforskning hex för hex i Roll20',
      footer: 'Använd handouten "{deck}" för knappar med ett klick.',
      overview: {
        heading: 'Översikt',
        body: 'Hexploration täcker en hexkarta med ogenomskinliga hexar. När gruppen rör sig tas hexarna den passerar igenom (och, om du vill, hexarna runt den) bort, så att kartan avslöjas en hex i taget. Dolda platser kan placeras under hexar och tillkännages när de hittas. Det fungerar i Jumpgate- och Legacy-spel, på Hex (V)- och Hex (H)-rutnät av alla storlekar.',
        demo: 'Se en kort demo (från version 1)',
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Öppna en sida vars rutnät är inställt på Hex (V) eller Hex (H).',
          'Rita en eller flera former (polygon, rektangel, ellips eller frihand) runt området som ska döljas.',
          'Markera formerna och klicka på Fyll i Kommandopanel (eller skriv !hexploration fill). Formerna ersätts av hexar.',
          'Valfritt: välj innan fyllningen tokens för viktiga platser och klicka på Markera plats. De döljs under hexarna och tillkännages när de upptäcks.',
          'Flytta en spelartoken. Varje hex den passerar, och hexarna inom dess Siktavstånd, avslöjas.',
        ],
      },
      commands: {
        heading: 'Kommandon',
        intro:
          'Endast SL kan använda dessa kommandon. De flesta agerar på de valda objekten; resten agerar på sidan du tittar på.',
        mods: 'Andra Mods, som ScriptCards, kan också skicka dessa kommandon. Deras svar viskas till SL.',
        colCommand: 'Kommando',
        colDesc: 'Vad den gör',
      },
      revealing: {
        heading: 'Hur avslöjande fungerar',
        points: [
          'Endast tokens på tokenlagret avslöjar hexar. Vilka tokens som räknas bestäms av Tokens som avslöjar: spelartokens som standard, så att SL kan flytta monster utan att avslöja kartan.',
          'En token avslöjar varje hex den täcker (stora tokens täcker flera) och, med Avslöja längs vägen på, varje hex på rutten den drogs längs, inklusive mellanpunkter.',
          'Siktavstånd avslöjar hexarna runt var och en av dessa hexar, de närmaste först. Med Siktlinje på avslöjas en hex inte så länge en täckt hex ligger mellan den och token. Närmare hexar avslöjas oftast först, så i öppen terräng ändrar Siktlinje ingenting: den spelar bara roll med ett Siktavstånd på 2 eller mer och hexar som förblir täckta, till exempel terräng som fyllts med ett Avslöjandeavstånd för hexar.',
          'Avslöjandeavstånd för hexar lagras på varje hex när den fylls, så ställ in det innan du fyller; att ändra det senare påverkar inte hexar som redan finns på kartan. En token måste vara inom så många hexar för att avslöja dem, hur långt den än kan se, och med 0 avslöjas de bara när man går in i dem. För en bergskedja: ställ in Avslöjandeavstånd för hexar på 0, fyll bergen, återställ det till inget och fyll sedan landet bortom. Med Siktavstånd 3 och Siktlinje på ser gruppen den öppna marken runt sig, men inte bergen eller det som ligger bakom dem. Varje berghex avslöjas när en token går in i den.',
          'I läget Glimt blir hexar inom synhåll genomskinliga i stället för att försvinna, och de tas bort när en token går in i dem. Genomskinliga Glimt-hexar blockerar inte Siktlinje.',
          'Roll20 ritar tokennamn, staplar och auror ovanpå hexarna. Med Dölj täckta tokens på stängs det namn, de staplar och de auror som spelarna kan se av för en token under en täckt hex tills den avtäcks, så att dolda monster inte avslöjar sig. Om du slår på något av dem medan token är täckt förblir det dolt och slås på när token avtäcks.',
          'API:et rapporterar inte förflyttningar som görs av andra Mods. TokenMod-förflyttningar fångas upp automatiskt; för andra Mods markerar du tokens och klickar på Utforska, eller anropar Hexploration.revealAround(token) från din egen Mod.',
        ],
      },
      locations: {
        heading: 'Namngivna hexar och platser',
        points: [
          'Markera plats förvandlar de valda tokens till dolda platser. En token redan under en hex döljs direkt; annars döljs den av nästa fyllning som täcker den.',
          'Tokens med statusmarkören white-tower (det vita tornet) behandlas också som platser när du fyller, som i version 1.',
          'Dolda platstokens flyttas till SL-lagret. När deras hex avslöjas återvänder de till sitt eget lager (tokenlagret eller kartlagret) med sitt namn visat, och deras upptäckt tillkännages.',
          'Namnge hex ger en hex ett namn utan token. Namnet visas för SL som en etikett på SL-lagret och tillkännages när hexen avslöjas. Jumpgate ritar SL-lagret under förgrundslagret, så i Jumpgate syns etiketterna bara när Lager för hexar är inställt på tokenlagret.',
          'Tillkännage upptäckter avgör om alla, bara SL eller ingen ser tillkännagivandet. Pinga upptäckter flyttar också spelarnas vy till platsen.',
        ],
      },
      places: {
        heading: 'Nålar, områden, dolda platser och utforskare',
        points: [
          'Markera plats fungerar även på kartnålar. Medan dess hex är täckt syns nålen bara för SL; när hexen avslöjas visas nålen igen och dess titel tillkännages.',
          'En platstoken som täcker flera hexar är en områdesplats, till exempel en by eller en skog. Den döljs under alla de hexarna, och om någon av dem avslöjas blottas hela området.',
          'Dold plats namnger de valda hexarna och ritar ett rött sikte över var och en på SL-lagret, så att du ser var de dolda platserna är. När en plats hittas tillkännages den, och dess sikte blir grått och står kvar för SL. Dold plats med ett tomt namn tar bort platserna, hittade eller inte. Precis som namnetiketter syns sikten i Jumpgate över täckta hexar bara när Lager för hexar är satt till tokenlagret.',
          'Utforskare låter de valda tokens avslöja hexar, vad de än föreställer och vem som än styr dem, så att ett hus, en vagn, ett skepp eller en gruppmarkör kan utforska i stället för en rollpersonstoken. Utforskare kan ligga på tokenlagret eller kartlagret.',
        ],
      },
      settings: {
        heading: 'Inställningar',
        intro:
          'Ändra inställningar med !hexploration set (eller knappen Inställningar). Lager för hexar, Tokens som avslöjar och Språk kan också ställas in på Modens inställningssida.',
        colKey: 'Nyckel',
        colName: 'Inställning',
        colDesc: 'Beskrivning',
        perPage: '(Kan ställas in per sida.)',
      },
      jumpgate: {
        heading: 'Jumpgate och Legacy',
        points: [
          'Hexploration tar reda på vilken motor spelet använder och ritar motsvarande typ av form. Former ritade i någon av editorerna kan fyllas.',
          'När Lager för hexar är inställt på Auto ritas hexar på förgrundslagret, ovanför tokens, så att spelarna inte kan se vad som finns under. Om förgrundslagret inte är tillgängligt används tokenlagret i stället.',
          'Jumpgate ritar matematiskt regelbundna hexar, som har en något annan form än Legacy-hexar. Om hexarna inte stämmer med en sidas rutnät, fäst en token i mitten av en hex, markera den och klicka på Kalibrera. Markera två tokens i angränsande hexar i samma rad (Hex V) eller kolumn (Hex H) för att även korrigera hexstorleken.',
          'När en sida eller ett spel kopieras får dess hexar nya ID:n. Kör Skanna igen på sidan för att hitta dem igen, tillsammans med deras namnetiketter och platstokens.',
        ],
      },
      upgrading: {
        heading: 'Uppgradera från version 1',
        points: [
          'Version 2 behöver inte längre PathMath, MatrixMath, Vector Math eller HTML Builder. Du kan ta bort dem om inte en annan Mod använder dem.',
          'Befintliga hexkartor, namn, platstokens och inställningar uppgraderas automatiskt vid första starten.',
          'Version 1-kommandona, inklusive makrot Hexploration_menu, fungerar fortfarande.',
          'I version 1 kunde varje token som representerade en rollperson avslöja hexar. Ställ in Tokens som avslöjar på Rollpersonstokens för att behålla det beteendet.',
        ],
        colV1: 'Kommando i version 1',
        colV2: 'Kommando i version 2',
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'Ingenting händer när en token flyttas: kontrollera att token ligger på tokenlagret och matchar Tokens som avslöjar, och att sidan har hexar (!hexploration status).',
          'Hexarna är förskjutna från rutnätet: använd Kalibrera och kontrollera sedan med en token på några hexar över kartan.',
          'Hexar slutade avslöjas efter att en sida eller ett spel kopierats: kör Skanna igen på sidan.',
          'Fyll säger att området inte innehåller några hexmittpunkter: formen måste innehålla mittpunkten på minst en hex.',
          'För allt annat, kontrollera API-konsolloggen och inkludera dess meddelanden när du ber om hjälp.',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Välj ett språk med !hexploration set language. Tillgängliga språk:',
        switch: 'Klicka på en kod för att byta till det språket.',
        colLanguage: 'Språk',
        colNative: 'Eget namn',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Medverkande',
        original: 'Original-Mod av',
        maintainer: 'Version 2 underhålls av',
        marketplace: 'Adas konstpaket på Roll20 Marketplace',
        support:
          'Om du hittar en bugg eller har en idé, posta i Roll20 Mod-forumet eller öppna ett issue på GitHub och inkludera eventuella meddelanden från API-konsolloggen.',
      },
    },
  };

  const TRANSLATION$1 = {
    welcome: {
      body: '**Hexploration {version}** hazır. Gizlenecek alanın üzerine şekiller çizin, onları seçin ve Doldur\'a tıklayın. "{deck}" belgesinde her komut için bir düğme var.',
    },
    ready: {
      body: '**Hexploration {version}** hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için ayarlarda "{setting}" seçeneğini açın.',
    },
    titles: {
      ready: 'Hexploration hazır.',
      settings: 'Hexploration Ayarları',
      languages: 'Dil Seçin',
      pageSettings: 'Sayfa Ayarları: {page}',
      status: 'Hexploration Durumu: {page}',
      help: 'Hexploration Komutları',
      confirm: 'Lütfen Onaylayın',
    },
    discovery: {
      title: 'Konum Keşfedildi',
    },
    menu: {
      draw: 'Çizim',
      reveal: 'Açığa Çıkarma ve Örtme',
      locations: 'Konumlar',
      tools: 'Araçlar',
      layerInUse: 'Yeni altıgenler şu katmana çiziliyor: {layer}.',
      pageSettingsHelp:
        'Bu ayarlar yalnızca bu sayfa için geçerlidir. ★ işaretli ayarlar genel ayarları geçersiz kılar.',
    },
    buttons: {
      fill: 'Doldur',
      fillInverse: 'Ters Doldur',
      undo: 'Doldurmayı Geri Al',
      reveal: 'Açığa Çıkar',
      conceal: 'Ört',
      explore: 'Keşfet',
      revealPage: 'Sayfayı Açığa Çıkar',
      resetPage: 'Sayfayı Temizle',
      mark: 'Konum Olarak İşaretle',
      unmark: 'İşareti Kaldır',
      name: 'Altıgeni Adlandır',
      place: 'Gizli Yer',
      explorer: 'Kâşif',
      explorerOff: 'Kâşif Değil',
      settings: 'Ayarlar',
      pageSettings: 'Sayfa Ayarları',
      status: 'Durum',
      rescan: 'Yeniden Tara',
      calibrate: 'Kalibre Et',
      calibrateReset: 'Kalibrasyonu Sıfırla',
      help: 'Yardım',
      menu: 'Menü',
      clearOverrides: 'Geçersiz Kılmaları Temizle',
      confirmReset: 'Evet, Tüm Altıgenleri Kaldır',
      hideReady: 'Yüklemede gizle',
      deck: 'Komut Paneli',
    },
    prompts: {
      name: 'Konum adı (adı silmek için boş bırakın)',
      place: 'Yer adı (yeri kaldırmak için boş bırakın)',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
      none: 'Yok',
      hexLayer: {
        auto: 'Otomatik (varsa ön plan)',
        foreground: 'ön plan katmanı',
        objects: 'jeton katmanı',
      },
      revealBy: {
        players: 'Oyuncu jetonları',
        characters: 'Karakter jetonları',
        all: 'Tüm jetonlar',
      },
      revealMode: {
        clear: 'Temizleme',
        glimpse: 'Bakış',
      },
      announce: {
        all: 'Herkes',
        gm: 'Yalnızca GM',
        off: 'Kapalı',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Doldurma',
        fillInverse: 'Ters Doldurma',
        conceal: 'Örtme',
      },
    },
    settings: {
      language: {
        label: 'Dil',
        desc: 'Menülerin, mesajların ve belgelerin dili.',
      },
      hexLayer: {
        label: 'Altıgen Katmanı',
        desc: 'Yeni altıgenlerin çizildiği katman. Otomatik, önce ön plan katmanını (jetonların üstünde) dener; oyun bunu desteklemiyorsa jeton katmanını kullanır.',
      },
      fillColor: {
        label: 'Dolgu Rengi',
        desc: 'Yeni altıgenlerin rengi. Yarı saydam altıgenler için rgba() kullanın, örneğin rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Kenarlık Rengi',
        desc: 'Yeni altıgenlerin kenarlık rengi.',
      },
      labelColor: {
        label: 'Etiket Rengi',
        desc: "Adlandırılmış altıgenlerdeki, yalnızca GM'nin gördüğü ad etiketlerinin rengi.",
      },
      glimpseColor: {
        label: 'Bakış Rengi',
        desc: 'Altıgenlerin Bakış açığa çıkarma modunda aldığı renk. Yarı saydam bir rgba() rengi kullanın.',
      },
      strokeWidth: {
        label: 'Kenarlık Kalınlığı',
        desc: 'Yeni altıgenlerin kenarlık kalınlığı, piksel cinsinden (0 ile 20 arası).',
      },
      maxDistance: {
        label: 'Altıgen Açığa Çıkarma Mesafesi',
        desc: 'Altıgenlere doldurma sırasında kaydedilir, bu yüzden doldurmadan önce ayarlayın: sonradan değiştirmek haritada zaten bulunan altıgenleri etkilemez. Bir jeton ne kadar uzağı görürse görsün, bu altıgenleri açığa çıkarmak için en fazla bu kadar altıgen uzakta olmalıdır; 0 olduğunda yalnızca bir jeton içlerine girince açığa çıkarlar. Dağlar veya ormanlar için kullanışlıdır. Sınır istemiyorsanız boş bırakın.',
      },
      revealDistance: {
        label: 'Görüş Mesafesi',
        desc: 'Hareket eden bir jetonun çevresinde kaç altıgenin açığa çıkacağı (0 ile 20 arası). 0 olduğunda yalnızca jetonun içinden geçtiği altıgenler açığa çıkar.',
      },
      lineOfSight: {
        label: 'Görüş Hattı',
        desc: 'Açıkken, örtülü kalan altıgenler (örneğin Altıgen Açığa Çıkarma Mesafesi ile doldurulmuş dağlar) arkalarındaki altıgenleri gizler. Yalnızca Görüş Mesafesi 2 veya daha fazlaysa fark yaratır.',
      },
      revealPath: {
        label: 'Yol Boyunca Açığa Çıkar',
        desc: 'Açıkken, yalnızca jetonun durduğu yer değil, sürüklenirken içinden geçtiği her altıgen de (ara noktalar dahil) açığa çıkar.',
      },
      revealBy: {
        label: 'Açığa Çıkaran Jetonlar',
        desc: 'Jeton katmanındaki hangi jetonların altıgenleri açığa çıkardığı: bir oyuncunun kontrol ettiği jetonlar, herhangi bir karakteri temsil eden jetonlar ya da tüm jetonlar.',
      },
      revealMode: {
        label: 'Açığa Çıkarma Modu',
        desc: 'Temizleme modunda görüş alanındaki altıgenler kaldırılır. Bakış modunda ise yarı saydam olurlar ve ancak bir jeton içlerine girince kaldırılırlar.',
      },
      announce: {
        label: 'Keşifleri Duyur',
        desc: 'Adlandırılmış bir konum keşfedildiğinde sohbet mesajını kimin göreceği.',
      },
      pingDiscoveries: {
        label: 'Keşifleri Pingle',
        desc: 'Açıkken, adlandırılmış bir konum keşfedildiğinde oyuncuların görünümü ping ile o konuma taşınır.',
      },
      showReadyMessage: {
        label: 'Yüklemede hazır mesajını göster',
        desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmelerini içeren kısa bir kart fısıldanır.",
      },
      hideCoveredTokens: {
        label: 'Örtülü Jetonları Gizle',
        desc: 'Roll20 adları, çubukları ve auraları altıgenlerin üzerine çizer. Açıkken, örtülü bir altıgenin altındaki jetonların oyunculara görünen adı, çubukları ve auraları kapatılır; altıgen açığa çıkınca yeniden açılır.',
      },
    },
    status: {
      engine: 'Oyun motoru',
      grid: 'Izgara',
      layer: 'Altıgen katmanı',
      hexes: 'Altıgenler',
      named: 'Adlandırılmış altıgenler',
      icons: 'Konum jetonları',
      areas: 'Alan konumları',
      places: 'Gizli yerler',
      foundPlaces: 'Bulunan yerler',
      explorers: 'Kâşif jetonları',
      glimpsed: 'Bakış altındaki altıgenler',
      pending: 'Doldurma bekleyen konumlar',
      calibrated: 'Kalibre edildi',
      overrides: 'Sayfa geçersiz kılmaları',
      undo: 'Geri alınabilir',
    },
    messages: {
      filled:
        'Doldurma tamamlandı. Çizilen altıgenler: {created}. Stili yenilenen: {restyled}. Gizlenen konumlar: {icons}.',
      revealed: 'Açığa çıkan altıgenler: {count}.',
      revealedPage: 'Sayfadaki tüm altıgenler açığa çıkarıldı ({count}).',
      confirmReset:
        '"{page}" sayfasındaki tüm altıgenler ({count}) kaldırılsın mı? Gizli konumlar kendi katmanlarına döner. Doldurmayı Geri Al bunu geri alamaz.',
      resetPage: 'Sayfadan kaldırılan altıgenler: {count}.',
      undone:
        'Son doldurma geri alındı. Kaldırılan altıgenler: {removed}. Stili geri yüklenen altıgenler: {restored}.',
      named: '"{name}" adlı altıgenler: {count}.',
      unnamed: 'Silinen adlar: {count}.',
      marked:
        'Mevcut altıgenlere gizlenen konumlar: {attached}. Kendilerini kaplayacak bir sonraki doldurmayı bekleyenler: {pending}.',
      unmarked: 'Artık konum olmayan jetonlar: {count}.',
      placed: '"{name}" adlı gizli yerler: {count}. Nişangâhları GM katmanında.',
      placesRemoved: 'Kaldırılan gizli yerler: {count}.',
      explorersSet: 'Kâşif jetonları: {count}. Açığa çıkan altıgenler: {revealed}.',
      explorersCleared: 'Artık kâşif olmayan jetonlar: {count}.',
      settingChanged: '{setting}: {value} olarak ayarlandı.',
      rescanned:
        'Yeniden tarama tamamlandı. Tutulan: {kept}. Sahiplenilen: {adopted}. Yeniden kaydedilen: {moved}. Eksik ve unutulan: {dropped}. Yeniden bağlanan etiketler: {labels}. Yeniden bağlanan konum jetonları: {icons}.',
      calibrated:
        'Izgara kalibre edildi (sütun adımı {colStep}px, satır adımı {rowStep}px). Yeniden tarama: {kept} tutuldu, {moved} yeniden kaydedildi, {adopted} sahiplenildi.',
      calibrationReset:
        'Kalibrasyon kaldırıldı. Yeniden tarama: {kept} tutuldu, {moved} yeniden kaydedildi, {adopted} sahiplenildi.',
      journalRebuilt: '"{help}" ve "{deck}" belgeleri yeniden oluşturuldu.',
      migrated:
        "Hexploration 1.x altıgen haritalarınız yükseltildi. Bu oyun bir Legacy oyunundan kopyalandıysa, her altıgen harita sayfasında Yeniden Tara'yı çalıştırın.",
      pruned:
        "Artık var olmayan ve unutulan kayıtlı altıgenler: {dropped}. Bu oyun veya sayfa kopyalandıysa, altıgenlerini yeniden bulmak için sayfada Yeniden Tara'yı çalıştırın.",
    },
    warnings: {
      foregroundUnavailable:
        'Bu oyun ön plan katmanına çizimi desteklemediği için altıgenler jeton katmanına çizildi.',
      someFailed: 'Çizilemeyen altıgenler: {count}. Ayrıntılar için API konsoluna bakın.',
    },
    errors: {
      noPage: 'Üzerinde çalışılacak sayfa bulunamadı.',
      notHex: 'Bu sayfa altıgen ızgara kullanmıyor.',
      noPolygons: 'Doldurulacak bir veya daha fazla çizilmiş şekil seçin.',
      emptyArea: 'Seçilen alanda hiç altıgen merkezi yok.',
      tooMany: 'Bu, tek seferde çok fazla altıgen oluştururdu ({count}).',
      nothingToConceal: 'Örtülecek çizilmiş şekilleri veya jetonları seçin.',
      nothingToReveal: 'Açığa çıkarılacak altıgenleri, çizilmiş şekilleri veya jetonları seçin.',
      noTokens: 'Önce bir veya daha fazla jeton seçin.',
      noLocations: 'Önce bir veya daha fazla jeton ya da harita iğnesi seçin.',
      noHexes:
        'Önce bir veya daha fazla altıgen (ya da altıgenlerin üzerinde duran jetonlar) seçin.',
      nothingToUndo: 'Geri alınacak bir doldurma yok.',
      unknownCommand: 'Bilinmeyen komut: {command}',
      unknownSetting: 'Bilinmeyen ayar: {key}',
      unknownPageSetting: 'Sayfa bazında ayarlanabilen ayarlar: {keys}',
      invalidValue: '"{value}", {key} için geçerli bir değer değil.',
      calibrateNeedsTokens: 'Altıgen merkezlerine yapıştırılmış bir veya iki jeton seçin.',
      calibrateFailed: 'Bu jetonlar kalibrasyon için kullanılamaz.',
      unexpected: 'Bir şeyler ters gitti: {message}',
    },
    hints: {
      noPage: 'Üzerinde çalışmak istediğiniz sayfayı açın veya o sayfada bir şey seçin.',
      notHex: 'Sayfa ayarlarında sayfa ızgarasını Hex (V) veya Hex (H) olarak ayarlayın.',
      noPolygons:
        'Alanın çevresine çokgen, dikdörtgen, elips veya serbest şekil çizin, seçin ve tekrar deneyin.',
      emptyArea: 'Daha büyük bir şekil çizin veya sayfanın ızgara ayarlarını kontrol edin.',
      tooMany: 'Daha küçük bir alanı doldurun veya alanı birkaç şekle bölün.',
      noHexes:
        'Altıgenler ön plan katmanında veya jeton katmanında; onları seçmek için o katmana geçin.',
      unknownCommand: 'Komutların listesi için !hexploration help yazın.',
      unknownSetting: 'Tüm ayarları görmek için !hexploration set yazın.',
      calibrateNeedsTokens:
        'Bir jetonu bir altıgenin merkezine yapıştırın ve seçin. Altıgen boyutunu da düzeltmek için aynı satırdaki (Hex V) veya sütundaki (Hex H) komşu altıgene yapıştırılmış ikinci bir jeton seçin.',
      calibrateFailed:
        'İki jeton aynı satırda (Hex V) veya aynı sütunda (Hex H) olmalı ve aralarında en az bir altıgen mesafe bulunmalıdır.',
      unexpected: 'Ayrıntılar API konsolu günlüğünde.',
    },
    help: {
      menu: 'Menüyü gösterir.',
      fill: 'Seçili çizilmiş şekilleri altıgenlerle kaplar.',
      fillInverse: 'Seçili şekillerin içi hariç tüm sayfayı kaplar.',
      undo: 'Son doldurmayı, ters doldurmayı veya örtmeyi geri alır ve kullandığı şekilleri geri getirir.',
      reveal:
        'Seçili altıgenleri ve seçili şekillerle jetonların altındaki altıgenleri açığa çıkarır.',
      revealPage: 'Sayfadaki tüm altıgenleri duyuru yapmadan açığa çıkarır.',
      conceal: 'Seçili şekillerin ve jetonların altındaki alanı yeniden altıgenlerle örter.',
      explore: 'Seçili jetonların çevresini, sanki oraya yeni gitmişler gibi açığa çıkarır.',
      resetPage: 'Sayfadaki tüm altıgenleri kaldırır (önce onay ister).',
      name: 'Seçili altıgenleri veya seçili jetonların altındaki altıgenleri adlandırır. Adı silmek için boş bırakın.',
      mark: 'Seçili jetonları gizli konumlara dönüştürür.',
      unmark: 'Seçili jetonları gizli konum olmaktan çıkarır.',
      place:
        'Seçili altıgenleri (ya da seçili jetonların veya iğnelerin altındaki altıgenleri) GM katmanında bir nişangâhla işaretlenen gizli yerlere dönüştürür. Kaldırmak için adı boş bırakın.',
      explorer:
        'Seçili jetonların, neyi temsil ederlerse etsinler altıgenleri açığa çıkarmasını sağlar: ev, araba, gemi ya da grup işareti.',
      explorerOff: 'Seçili jetonları kâşif olmaktan çıkarır.',
      set: 'Bir ayarı değiştirir veya tüm ayarları gösterir.',
      pageSet: 'Bir açığa çıkarma ayarını yalnızca geçerli sayfada geçersiz kılar.',
      pageClear: 'Geçerli sayfanın geçersiz kılmalarını kaldırır.',
      rescan:
        'Sayfanın altıgen listesini yeniden oluşturur; örneğin bir sayfayı veya oyunu kopyaladıktan sonra.',
      calibrate:
        'Altıgen ızgarayı, altıgen merkezlerine yapıştırılmış bir veya iki seçili jetona göre hizalar.',
      calibrateReset: 'Geçerli sayfanın kalibrasyonunu kaldırır.',
      status: "Hexploration'ın geçerli sayfa hakkında bildiklerini gösterir.",
      journal: 'Yardım ve Komut Paneli belgelerini yeniden oluşturur.',
      help: 'Bu listeyi gösterir.',
      handout: 'Talimatların tamamı "{name}" belgesinde.',
    },
    deck: {
      drawDesc:
        "Bir alanın çevresine şekiller çizin, onları seçin ve Doldur'a tıklayın. Doldurmayı Geri Al, son doldurmayı geri alır.",
      revealDesc:
        'Altıgenleri, şekilleri veya jetonları açığa çıkarmak ya da yeniden örtmek için seçin. Keşfet, seçili jetonların çevresini sanki oraya yeni gitmişler gibi açığa çıkarır.',
      placesDesc:
        'Jetonları veya iğneleri konum olarak gizlemek için seçin; GM nişangâhlı bir gizli yer için altıgenleri seçin; kâşif yapmak için bir ev ya da gemi jetonu seçin.',
      toolsDesc:
        'Ayarlar, sayfa geçersiz kılmaları, durum, kopyalanan sayfaları yeniden tarama ve ızgara kalibrasyonu.',
      footer: 'Talimatların tamamı için "{help}" belgesine bakın.',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Roll20 için altıgen altıgen keşif',
      footer: 'Tek tıklamayla kontrol için "{deck}" belgesini kullanın.',
      overview: {
        heading: 'Genel Bakış',
        body: 'Hexploration, altıgen bir haritayı opak altıgenlerle kaplar. Grup ilerledikçe içinden geçtiği altıgenler (ve isterseniz çevresindekiler) kaldırılır; böylece harita altıgen altıgen açılır. Altıgenlerin altına gizli konumlar yerleştirebilirsiniz; bunlar bulunduğunda duyurulur. Mod, Jumpgate ve Legacy oyunlarında, her boyuttaki Hex (V) ve Hex (H) ızgaralarında çalışır.',
        demo: "Kısa bir tanıtım videosu izleyin (sürüm 1'den)",
      },
      quickStart: {
        heading: 'Hızlı Başlangıç',
        steps: [
          'Izgarası Hex (V) veya Hex (H) olarak ayarlanmış bir sayfa açın.',
          'Gizlenecek alanın çevresine bir veya daha fazla şekil (çokgen, dikdörtgen, elips veya serbest şekil) çizin.',
          "Şekilleri seçin ve Komut Paneli'nde Doldur'a tıklayın (veya !hexploration fill yazın). Şekillerin yerini altıgenler alır.",
          "İsteğe bağlı: doldurmadan önce önemli yerlerin jetonlarını seçin ve Konum Olarak İşaretle'ye tıklayın. Bu jetonlar altıgenlerin altına gizlenir ve keşfedildiklerinde duyurulur.",
          'Bir oyuncu jetonunu taşıyın. İçinden geçtiği her altıgen ve Görüş Mesafesi içindeki altıgenler açığa çıkar.',
        ],
      },
      commands: {
        heading: 'Komutlar',
        intro:
          'Bu komutları yalnızca GM kullanabilir. Çoğu seçili nesneler üzerinde, geri kalanı görüntülediğiniz sayfa üzerinde çalışır.',
        mods: "ScriptCards gibi diğer modlar da bu komutları gönderebilir. Yanıtlar GM'ye fısıldanır.",
        colCommand: 'Komut',
        colDesc: 'Ne işe yarar',
      },
      revealing: {
        heading: 'Açığa Çıkarma Nasıl Çalışır?',
        points: [
          'Altıgenleri yalnızca jeton katmanındaki jetonlar açığa çıkarır. Hangi jetonların sayılacağını Açığa Çıkaran Jetonlar ayarı belirler: varsayılan olarak oyuncu jetonları; böylece GM haritayı açmadan canavarları hareket ettirebilir.',
          'Bir jeton kapladığı her altıgeni (büyük jetonlar birkaç altıgen kaplar) ve Yol Boyunca Açığa Çıkar açıkken, sürüklendiği rotadaki her altıgeni ara noktalar dahil açığa çıkarır.',
          'Görüş Mesafesi, bu altıgenlerin her birinin çevresindeki altıgenleri en yakından başlayarak açığa çıkarır. Görüş Hattı açıkken, bir altıgen ile jeton arasında örtülü bir altıgen bulunduğu sürece o altıgen açığa çıkmaz. Yakın altıgenler genellikle önce açığa çıktığından açık arazide Görüş Hattı hiçbir şeyi değiştirmez: yalnızca Görüş Mesafesi 2 veya daha fazlaysa ve örtülü kalan altıgenler varsa (örneğin Altıgen Açığa Çıkarma Mesafesi ile doldurulmuş arazi) önem taşır.',
          "Altıgen Açığa Çıkarma Mesafesi her altıgene doldurma sırasında kaydedilir, bu yüzden doldurmadan önce ayarlayın; sonradan değiştirmek haritada zaten bulunan altıgenleri etkilemez. Bir jeton ne kadar uzağı görürse görsün, bu altıgenleri açığa çıkarmak için en fazla o kadar altıgen uzakta olmalıdır; 0 olduğunda yalnızca bir jeton içlerine girince açığa çıkarlar. Bir sıradağ için: Altıgen Açığa Çıkarma Mesafesi'ni 0 yapın, dağları doldurun, ayarı yeniden boşaltın (sınırsız), ardından ötedeki araziyi doldurun. Görüş Mesafesi 3 ve Görüş Hattı açıkken grup çevresindeki açık araziyi görür, ama dağları ya da arkalarında olanları göremez. Her dağ altıgeni, bir jeton içine girdiğinde açığa çıkar.",
          "Bakış modunda görüş alanındaki altıgenler kaybolmak yerine yarı saydam olur ve bir jeton içlerine girince kaldırılır. Bakış altındaki altıgenler Görüş Hattı'nı engellemez.",
          'Roll20, jeton adlarını, çubuklarını ve auralarını altıgenlerin üzerine çizer. Örtülü Jetonları Gizle açıkken, örtülü bir altıgenin altındaki jetonun oyunculara görünen adı, çubukları ve auraları jeton açığa çıkana kadar kapatılır; böylece gizli canavarlar kendilerini belli etmez. Jeton örtülüyken bunlardan birini açarsanız gizli kalır ve jeton açığa çıktığında açılır.',
          "API, diğer modların yaptığı hareketleri bildirmez. TokenMod hareketleri otomatik olarak algılanır; diğer modlar için jetonları seçip Keşfet'e tıklayın veya kendi modunuzdan Hexploration.revealAround(token) çağırın.",
        ],
      },
      locations: {
        heading: 'Adlandırılmış Altıgenler ve Konumlar',
        points: [
          'Konum Olarak İşaretle, seçili jetonları gizli konumlara dönüştürür. Zaten bir altıgenin altında olan jeton hemen gizlenir; diğerlerini onları kaplayan bir sonraki doldurma gizler.',
          "white-tower (beyaz kule) durum işaretçisi olan jetonlar da sürüm 1'de olduğu gibi doldurma sırasında konum sayılır.",
          'Gizli konum jetonları GM katmanına taşınır. Altıgenleri açığa çıktığında adları görünür şekilde kendi katmanlarına (jeton ya da harita katmanı) dönerler ve keşifleri duyurulur.',
          "Altıgeni Adlandır, bir altıgene jeton olmadan ad verir. GM, adı GM katmanında bir etiket olarak görür; altıgen açığa çıktığında ad duyurulur. Jumpgate, GM katmanını ön plan katmanının altına çizer; bu nedenle Jumpgate'te etiketler yalnızca Altıgen Katmanı jeton katmanına ayarlıyken görünür.",
          "Keşifleri Duyur, duyuruyu herkesin mi, yalnızca GM'nin mi yoksa hiç kimsenin mi göreceğini belirler. Keşifleri Pingle ayrıca oyuncuların görünümünü konuma taşır.",
        ],
      },
      places: {
        heading: 'İğneler, Alanlar, Gizli Yerler ve Kâşifler',
        points: [
          'Konum Olarak İşaretle harita iğnelerinde de çalışır. İğnenin altıgeni örtülüyken iğneyi yalnızca GM görür; altıgen açığa çıktığında iğne yeniden görünür ve başlığı duyurulur.',
          'Birden çok altıgeni kaplayan bir konum jetonu, köy ya da orman gibi bir alan konumudur. Bu altıgenlerin hepsinin altına gizlenir ve herhangi birinin açığa çıkması tüm alanı açığa çıkarır.',
          "Gizli Yer, seçili altıgenleri adlandırır ve gizli yerlerin nerede olduğunu görebilmeniz için GM katmanında her birinin üzerine kırmızı bir nişangâh çizer. Bir yer bulunduğunda duyurulur; nişangâhı griye döner ve GM için kalır. Adı boş bir Gizli Yer, bulunmuş olsun olmasın yerleri kaldırır. Ad etiketlerinde olduğu gibi, Jumpgate'te nişangâhlar örtülü altıgenlerin üzerinde yalnızca Altıgen Katmanı jeton katmanına ayarlıyken görünür.",
          'Kâşif, seçili jetonların neyi temsil ederlerse etsinler ve onları kim kontrol ederse etsin altıgenleri açığa çıkarmasını sağlar; böylece karakter jetonu yerine bir ev, araba, gemi ya da grup işareti keşif yapabilir. Kâşifler jeton katmanında ya da harita katmanında olabilir.',
        ],
      },
      settings: {
        heading: 'Ayarlar',
        intro:
          'Ayarları !hexploration set ile (veya Ayarlar düğmesiyle) değiştirin. Altıgen Katmanı, Açığa Çıkaran Jetonlar ve Dil, modun ayarlar sayfasından da ayarlanabilir.',
        colKey: 'Anahtar',
        colName: 'Ayar',
        colDesc: 'Açıklama',
        perPage: '(Sayfa bazında ayarlanabilir.)',
      },
      jumpgate: {
        heading: 'Jumpgate ve Legacy',
        points: [
          'Hexploration, oyunun hangi motoru kullandığını belirler ve uygun türde şekil çizer. İki düzenleyiciden herhangi birinde çizilen şekiller doldurulabilir.',
          'Altıgen Katmanı Otomatik olarak ayarlandığında altıgenler ön plan katmanına, jetonların üzerine çizilir; böylece oyuncular altında ne olduğunu göremez. Ön plan katmanı kullanılamıyorsa onun yerine jeton katmanı kullanılır.',
          "Jumpgate matematiksel olarak düzgün altıgenler çizer; bunların şekli Legacy altıgenlerinden biraz farklıdır. Altıgenler sayfanın ızgarasıyla hizalı değilse bir jetonu bir altıgenin merkezine yapıştırın, seçin ve Kalibre Et'e tıklayın. Altıgen boyutunu da düzeltmek için aynı satırdaki (Hex V) veya sütundaki (Hex H) komşu altıgenlerde iki jeton seçin.",
          "Bir sayfa veya oyun kopyalandığında altıgenleri yeni kimlikler alır. Onları ad etiketleri ve konum jetonlarıyla birlikte yeniden bulmak için sayfada Yeniden Tara'yı çalıştırın.",
        ],
      },
      upgrading: {
        heading: "Sürüm 1'den Yükseltme",
        points: [
          "Sürüm 2'nin artık PathMath, MatrixMath, Vector Math veya HTML Builder'a ihtiyacı yok. Başka bir mod kullanmıyorsa bunları kaldırabilirsiniz.",
          'Mevcut altıgen haritalar, adlar, konum jetonları ve ayarlar ilk başlangıçta otomatik olarak yükseltilir.',
          'Hexploration_menu makrosu dahil sürüm 1 komutları hâlâ çalışır.',
          "Sürüm 1, bir karakteri temsil eden her jetonun altıgenleri açığa çıkarmasına izin veriyordu. Bu davranışı korumak için Açığa Çıkaran Jetonlar'ı Karakter jetonları olarak ayarlayın.",
        ],
        colV1: 'Sürüm 1 komutu',
        colV2: 'Sürüm 2 komutu',
      },
      troubleshooting: {
        heading: 'Sorun Giderme',
        points: [
          'Bir jeton hareket ettiğinde hiçbir şey olmuyor: jetonun jeton katmanında olduğunu ve Açığa Çıkaran Jetonlar ayarına uyduğunu, sayfada da altıgenler bulunduğunu (!hexploration status) kontrol edin.',
          "Altıgenler ızgaradan kaymış: Kalibre Et'i kullanın, ardından haritanın farklı yerlerindeki birkaç altıgeni bir jetonla kontrol edin.",
          "Bir sayfayı veya oyunu kopyaladıktan sonra altıgenler açığa çıkmıyor: sayfada Yeniden Tara'yı çalıştırın.",
          'Doldur, alanda altıgen merkezi olmadığını söylüyor: şekil en az bir altıgenin merkezini içermelidir.',
          'Diğer her durumda API konsolu günlüğünü kontrol edin ve yardım isterken oradaki mesajları ekleyin.',
        ],
      },
      languages: {
        heading: 'Diller',
        body: '!hexploration set language ile bir dil seçin. Mevcut diller:',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colLanguage: 'Dil',
        colNative: 'Yerel ad',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Emeği Geçenler',
        original: 'Orijinal modun yapımcısı:',
        maintainer: 'Sürüm 2 bakımcısı:',
        marketplace: "Ada'nın sanat paketleri Roll20 Marketplace'te",
        support:
          "Bir hata bulursanız ya da bir fikriniz varsa Roll20 forumunun Mods bölümüne yazın veya GitHub'da bir issue açın ve API konsolu günlüğündeki tüm mesajları ekleyin.",
      },
    },
  };

  const TRANSLATION = {
    welcome: {
      body: '**Hexploration {version}** готовий. Намалюйте фігури над областю, яку треба приховати, виділіть їх і натисніть «Залити». У роздатковому матеріалі «{deck}» є кнопка для кожної команди.',
    },
    ready: {
      body: '**Hexploration {version}** готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у налаштуваннях.',
    },
    titles: {
      ready: 'Hexploration готовий.',
      settings: 'Налаштування Hexploration',
      languages: 'Виберіть мову',
      pageSettings: 'Налаштування сторінки: {page}',
      status: 'Статус Hexploration: {page}',
      help: 'Команди Hexploration',
      confirm: 'Підтвердьте',
    },
    discovery: {
      title: 'Локацію виявлено',
    },
    menu: {
      draw: 'Малювання',
      reveal: 'Розкриття і приховування',
      locations: 'Локації',
      tools: 'Інструменти',
      layerInUse: 'Нові гекси малюються на цьому шарі: {layer}.',
      pageSettingsHelp:
        'Ці налаштування діють лише на цій сторінці. Налаштування, позначені ★, перевизначають загальні налаштування.',
    },
    buttons: {
      fill: 'Залити',
      fillInverse: 'Зворотна заливка',
      undo: 'Скасувати заливку',
      reveal: 'Розкрити',
      conceal: 'Приховати',
      explore: 'Дослідити',
      revealPage: 'Розкрити сторінку',
      resetPage: 'Очистити сторінку',
      mark: 'Позначити локацію',
      unmark: 'Зняти позначку',
      name: 'Назвати гекс',
      place: 'Приховане місце',
      explorer: 'Дослідник',
      explorerOff: 'Не дослідник',
      settings: 'Налаштування',
      pageSettings: 'Налаштування сторінки',
      status: 'Статус',
      rescan: 'Пересканувати',
      calibrate: 'Калібрувати',
      calibrateReset: 'Скинути калібрування',
      help: 'Довідка',
      menu: 'Меню',
      clearOverrides: 'Скинути перевизначення',
      confirmReset: 'Так, видалити всі гекси',
      hideReady: 'Не показувати під час запуску',
      deck: 'Панель команд',
    },
    prompts: {
      name: 'Назва локації (залиште порожньою, щоб видалити назву)',
      place: 'Назва місця (залиште порожньою, щоб видалити місце)',
    },
    values: {
      on: 'Увімкнено',
      off: 'Вимкнено',
      none: 'Немає',
      hexLayer: {
        auto: 'Авто (передній план, якщо доступний)',
        foreground: 'шар переднього плану',
        objects: 'шар токенів',
      },
      revealBy: {
        players: 'Токени гравців',
        characters: 'Токени персонажів',
        all: 'Усі токени',
      },
      revealMode: {
        clear: 'Очищення',
        glimpse: 'Проблиск',
      },
      announce: {
        all: 'Усі',
        gm: 'Лише Майстер',
        off: 'Вимкнено',
      },
      orientation: {
        vertical: 'Hex (V)',
        horizontal: 'Hex (H)',
      },
      fillKind: {
        fill: 'Заливка',
        fillInverse: 'Зворотна заливка',
        conceal: 'Приховування',
      },
    },
    settings: {
      language: {
        label: 'Мова',
        desc: 'Мова меню, повідомлень і роздаткових матеріалів.',
      },
      hexLayer: {
        label: 'Шар гексів',
        desc: 'Шар, на якому малюються нові гекси. «Авто» пробує шар переднього плану (над токенами), а якщо гра його не підтримує, використовує шар токенів.',
      },
      fillColor: {
        label: 'Колір заливки',
        desc: 'Колір нових гексів. Для напівпрозорих гексів використовуйте rgba(), наприклад rgba(0,0,0,0.8).',
      },
      strokeColor: {
        label: 'Колір контуру',
        desc: 'Колір контуру нових гексів.',
      },
      labelColor: {
        label: 'Колір підписів',
        desc: 'Колір підписів із назвами на іменованих гексах, які бачить лише Майстер.',
      },
      glimpseColor: {
        label: 'Колір проблиску',
        desc: 'Колір, якого набувають гекси в режимі розкриття «Проблиск». Використовуйте напівпрозорий колір rgba().',
      },
      strokeWidth: {
        label: 'Товщина контуру',
        desc: 'Товщина контуру нових гексів у пікселях (від 0 до 20).',
      },
      maxDistance: {
        label: 'Відстань розкриття гексів',
        desc: 'Записується в гекси під час заливки, тому задайте її до заливки: якщо змінити її пізніше, гекси, що вже є на мапі, не зміняться. Щоб розкрити такі гекси, токен має бути не далі за цю кількість гексів від них, хоч би як далеко він бачив; при 0 вони розкриваються, лише коли токен на них заходить. Підходить для гір і лісів. Залиште порожнім, щоб не було обмеження.',
      },
      revealDistance: {
        label: 'Дальність огляду',
        desc: 'Скільки гексів навколо рухомого токена розкривається (від 0 до 20). При 0 розкриваються лише гекси, через які проходить токен.',
      },
      lineOfSight: {
        label: 'Лінія видимості',
        desc: 'Якщо ввімкнено, гекси, що залишаються закритими (наприклад, гори, залиті з «Відстанню розкриття гексів»), затуляють гекси за ними. Це важливо, лише коли «Дальність огляду» становить 2 або більше.',
      },
      revealPath: {
        label: 'Розкривати вздовж шляху',
        desc: 'Якщо ввімкнено, розкривається кожен гекс, через який проходить токен під час перетягування (включно з проміжними точками), а не лише той, де він зупинився.',
      },
      revealBy: {
        label: 'Токени, що розкривають',
        desc: 'Які токени на шарі токенів розкривають гекси: токени, якими керує гравець, токени будь-якого персонажа або всі токени.',
      },
      revealMode: {
        label: 'Режим розкриття',
        desc: 'У режимі «Очищення» гекси в межах огляду видаляються. У режимі «Проблиск» вони стають напівпрозорими й видаляються, лише коли на них заходить токен.',
      },
      announce: {
        label: 'Оголошувати знахідки',
        desc: 'Хто бачить повідомлення в чаті, коли виявлено іменовану локацію.',
      },
      pingDiscoveries: {
        label: 'Пінгувати знахідки',
        desc: 'Якщо ввімкнено, під час виявлення іменованої локації погляд гравців переноситься до неї пінгом.',
      },
      showReadyMessage: {
        label: 'Показувати повідомлення про готовність під час запуску',
        desc: 'Під час кожного запуску пісочниці API Майстер пошепки отримує коротку картку з кнопками «Меню», «Довідка» й «Налаштування».',
      },
      hideCoveredTokens: {
        label: 'Ховати токени під гексами',
        desc: 'Roll20 малює імена, смуги й аури поверх гексів. Якщо ввімкнено, у токенів під закритим гексом вимикаються видимі гравцям ім’я, смуги й аури, а коли гекс розкривається, вони знову вмикаються.',
      },
    },
    status: {
      engine: 'Ігровий рушій',
      grid: 'Сітка',
      layer: 'Шар гексів',
      hexes: 'Гекси',
      named: 'Іменовані гекси',
      icons: 'Токени локацій',
      areas: 'Локації-області',
      places: 'Приховані місця',
      foundPlaces: 'Знайдені місця',
      explorers: 'Токени-дослідники',
      glimpsed: 'Гекси в проблиску',
      pending: 'Локації, що чекають на заливку',
      calibrated: 'Відкалібровано',
      overrides: 'Перевизначення сторінки',
      undo: 'Можна скасувати',
    },
    messages: {
      filled:
        'Заливку завершено. Намальовано гексів: {created}. Змінено стиль: {restyled}. Приховано локацій: {icons}.',
      revealed: 'Розкрито гексів: {count}.',
      revealedPage: 'Розкрито всі гекси на сторінці ({count}).',
      confirmReset:
        'Видалити всі гекси зі сторінки «{page}» ({count})? Приховані локації повернуться на свій шар. «Скасувати заливку» не зможе цього скасувати.',
      resetPage: 'Видалено гексів зі сторінки: {count}.',
      undone:
        'Останню заливку скасовано. Видалено гексів: {removed}. Відновлено стиль гексів: {restored}.',
      named: 'Гекси з назвою «{name}»: {count}.',
      unnamed: 'Видалено назв: {count}.',
      marked:
        'Локації, приховані в наявних гексах: {attached}. Чекають на наступну заливку, яка їх накриє: {pending}.',
      unmarked: 'Токени, які більше не є локаціями: {count}.',
      placed: 'Приховані місця з назвою «{name}»: {count}. Їхні приціли на шарі Майстра.',
      placesRemoved: 'Видалено прихованих місць: {count}.',
      explorersSet: 'Токени-дослідники: {count}. Розкрито гексів: {revealed}.',
      explorersCleared: 'Токени, які більше не є дослідниками: {count}.',
      settingChanged: '«{setting}»: встановлено значення {value}.',
      rescanned:
        'Повторне сканування завершено. Збережено: {kept}. Підхоплено: {adopted}. Переміщено: {moved}. Зниклих і забутих: {dropped}. Повторно пов’язано підписів: {labels}. Повторно пов’язано токенів локацій: {icons}.',
      calibrated:
        'Сітку відкалібровано (крок стовпця {colStep}px, крок рядка {rowStep}px). Повторне сканування: збережено {kept}, переміщено {moved}, підхоплено {adopted}.',
      calibrationReset:
        'Калібрування видалено. Повторне сканування: збережено {kept}, переміщено {moved}, підхоплено {adopted}.',
      journalRebuilt: 'Роздаткові матеріали «{help}» і «{deck}» створено заново.',
      migrated:
        'Ваші гексові мапи Hexploration 1.x оновлено. Якщо цю гру скопійовано з гри Legacy, виконайте «Пересканувати» на кожній сторінці з гексовою мапою.',
      pruned:
        'Забуто збережених гексів, яких більше не існує: {dropped}. Якщо цю гру чи сторінку було скопійовано, виконайте «Пересканувати» на сторінці, щоб знову знайти її гекси.',
    },
    warnings: {
      foregroundUnavailable:
        'Ця гра не підтримує малювання на шарі переднього плану, тому гекси намальовано на шарі токенів.',
      someFailed: 'Не вдалося намалювати гексів: {count}. Подробиці дивіться в консолі API.',
    },
    errors: {
      noPage: 'Не вдалося знайти сторінку для роботи.',
      notHex: 'На цій сторінці не використовується гексова сітка.',
      noPolygons: 'Виділіть одну або кілька намальованих фігур для заливки.',
      emptyArea: 'У виділеній області немає жодного центру гекса.',
      tooMany: 'За один раз вийшло б забагато гексів ({count}).',
      nothingToConceal: 'Виділіть намальовані фігури або токени, які треба приховати.',
      nothingToReveal: 'Виділіть гекси, намальовані фігури або токени, які треба розкрити.',
      noTokens: 'Спочатку виділіть один або кілька токенів.',
      noLocations: 'Спочатку виділіть один або кілька токенів чи пінів на мапі.',
      noHexes: 'Спочатку виділіть один або кілька гексів (або токенів, що стоять на гексах).',
      nothingToUndo: 'Немає заливки, яку можна скасувати.',
      unknownCommand: 'Невідома команда: {command}',
      unknownSetting: 'Невідоме налаштування: {key}',
      unknownPageSetting: 'Налаштування, які можна задати для окремої сторінки: {keys}',
      invalidValue: '«{value}» — неприпустиме значення для {key}.',
      calibrateNeedsTokens: 'Виділіть один або два токени, прив’язані до центрів гексів.',
      calibrateFailed: 'Ці токени не можна використати для калібрування.',
      unexpected: 'Щось пішло не так: {message}',
    },
    hints: {
      noPage: 'Відкрийте сторінку, з якою хочете працювати, або виділіть щось на ній.',
      notHex: 'Установіть сітку сторінки на Hex (V) або Hex (H) у налаштуваннях сторінки.',
      noPolygons:
        'Намалюйте навколо області багатокутник, прямокутник, еліпс або фігуру від руки, виділіть її та спробуйте знову.',
      emptyArea: 'Намалюйте більшу фігуру або перевірте налаштування сітки сторінки.',
      tooMany: 'Залийте меншу область або розділіть її на кілька фігур.',
      noHexes:
        'Гекси лежать на шарі переднього плану або на шарі токенів; перейдіть на цей шар, щоб виділити їх.',
      unknownCommand: 'Введіть !hexploration help, щоб побачити список команд.',
      unknownSetting: 'Введіть !hexploration set, щоб побачити всі налаштування.',
      calibrateNeedsTokens:
        'Прив’яжіть токен до центру гекса й виділіть його. Щоб заодно виправити розмір гекса, виділіть другий токен, прив’язаний до сусіднього гекса в тому ж рядку (Hex V) або стовпці (Hex H).',
      calibrateFailed:
        'Два токени мають бути в одному рядку (Hex V) або в одному стовпці (Hex H), щонайменше за один гекс один від одного.',
      unexpected: 'Подробиці в журналі консолі API.',
    },
    help: {
      menu: 'Показати меню.',
      fill: 'Залити гексами виділені намальовані фігури.',
      fillInverse: 'Залити гексами всю сторінку, крім області всередині виділених фігур.',
      undo: 'Скасувати останню заливку, зворотну заливку чи приховування й повернути використані фігури.',
      reveal: 'Розкрити виділені гекси, а також гекси під виділеними фігурами й токенами.',
      revealPage: 'Розкрити всі гекси на сторінці без оголошень.',
      conceal: 'Знову закрити гексами область під виділеними фігурами й токенами.',
      explore: 'Розкрити гекси навколо виділених токенів так, ніби вони щойно туди перемістилися.',
      resetPage: 'Видалити всі гекси на сторінці (з підтвердженням).',
      name: 'Назвати виділені гекси або гекси під виділеними токенами. Залиште назву порожньою, щоб видалити її.',
      mark: 'Перетворити виділені токени на приховані локації.',
      unmark: 'Виділені токени перестають бути прихованими локаціями.',
      place:
        'Зробити виділені гекси (або гекси під виділеними токенами чи пінами) прихованими місцями, позначеними прицілом на шарі Майстра. Залиште назву порожньою, щоб видалити їх.',
      explorer:
        'Дозволити виділеним токенам розкривати гекси, хай що вони зображують: будинок, віз, корабель чи маркер загону.',
      explorerOff: 'Виділені токени перестають бути дослідниками.',
      set: 'Змінити налаштування або показати всі налаштування.',
      pageSet: 'Перевизначити налаштування розкриття лише для поточної сторінки.',
      pageClear: 'Видалити перевизначення поточної сторінки.',
      rescan: 'Заново скласти список гексів сторінки, наприклад після копіювання сторінки чи гри.',
      calibrate:
        'Вирівняти гексову сітку за одним або двома виділеними токенами, прив’язаними до центрів гексів.',
      calibrateReset: 'Видалити калібрування поточної сторінки.',
      status: 'Показати, що Hexploration знає про поточну сторінку.',
      journal: 'Заново створити роздаткові матеріали «Довідка» й «Панель команд».',
      help: 'Показати цей список.',
      handout: 'Повна інструкція — у роздатковому матеріалі «{name}».',
    },
    deck: {
      drawDesc:
        'Обведіть область фігурами, виділіть їх і натисніть «Залити». «Скасувати заливку» скасовує останню заливку.',
      revealDesc:
        'Виділіть гекси, фігури або токени, щоб розкрити їх або знову приховати. «Дослідити» розкриває гекси навколо виділених токенів, ніби вони туди перемістилися.',
      placesDesc:
        'Виділіть токени або піни, щоб приховати їх як локації; виділіть гекси, щоб зробити приховане місце з прицілом Майстра; виділіть токен будинку чи корабля, щоб зробити його дослідником.',
      toolsDesc:
        'Налаштування, перевизначення сторінок, статус, повторне сканування скопійованих сторінок і калібрування сітки.',
      footer: 'Повна інструкція — у роздатковому матеріалі «{help}».',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Дослідження гекс за гексом для Roll20',
      footer: 'Роздатковий матеріал «{deck}» дає змогу керувати всім одним натисканням.',
      overview: {
        heading: 'Огляд',
        body: 'Hexploration накриває гексову мапу непрозорими гексами. Коли загін рухається, гекси, якими він проходить (і, якщо хочете, гекси навколо), видаляються, і мапа відкривається гекс за гексом. Під гексами можна сховати локації — коли їх знайдуть, про це буде оголошено. Мод працює в іграх Jumpgate і Legacy, на сітках Hex (V) і Hex (H) будь-якого розміру.',
        demo: 'Переглянути коротке демо (версії 1)',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Відкрийте сторінку із сіткою Hex (V) або Hex (H).',
          'Намалюйте навколо області, яку треба сховати, одну або кілька фігур (багатокутник, прямокутник, еліпс або фігуру від руки).',
          'Виділіть фігури й натисніть «Залити» в «Панелі команд» (або введіть !hexploration fill). Фігури буде замінено гексами.',
          'За бажанням: перед заливкою виділіть токени важливих місць і натисніть «Позначити локацію». Вони сховаються під гексами, а коли їх знайдуть, про це буде оголошено.',
          'Перемістіть токен гравця. Кожен гекс, через який він проходить, і гекси в межах його «Дальності огляду» розкриваються.',
        ],
      },
      commands: {
        heading: 'Команди',
        intro:
          'Ці команди доступні лише Майстрові. Більшість із них діє на виділені об’єкти, решта — на сторінку, яку ви переглядаєте.',
        mods: 'Інші моди, наприклад ScriptCards, теж можуть надсилати ці команди. Відповіді надходять Майстрові пошепки.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      revealing: {
        heading: 'Як працює розкриття',
        points: [
          'Гекси розкривають лише токени на шарі токенів. Які саме, визначає налаштування «Токени, що розкривають»: типово це токени гравців, тож Майстер може пересувати монстрів, не відкриваючи мапу.',
          'Токен розкриває кожен гекс, який займає (великі токени займають кілька), а з увімкненим налаштуванням «Розкривати вздовж шляху» — і кожен гекс на маршруті, яким його перетягували, включно з проміжними точками.',
          '«Дальність огляду» розкриває гекси навколо кожного з цих гексів, починаючи з найближчих. Коли «Лінія видимості» ввімкнена, гекс не розкривається, доки між ним і токеном лежить закритий гекс. Ближчі гекси зазвичай розкриваються першими, тож на відкритій місцевості «Лінія видимості» нічого не змінює: вона важлива лише тоді, коли «Дальність огляду» становить 2 або більше і є гекси, що залишаються закритими, наприклад місцевість, залита з «Відстанню розкриття гексів».',
          '«Відстань розкриття гексів» записується в кожен гекс під час заливки, тому задайте її до заливки: якщо змінити її пізніше, гекси, що вже є на мапі, не зміняться. Щоб розкрити такі гекси, токен має бути не далі за цю кількість гексів від них, хоч би як далеко він бачив, а при 0 вони розкриваються, лише коли токен на них заходить. Гірський хребет: встановіть «Відстань розкриття гексів» на 0, залийте гори, знову очистьте значення (без обмеження), а потім залийте землі за ними. З «Дальністю огляду» 3 і ввімкненою «Лінією видимості» загін бачить відкриту місцевість навколо себе, але не гори й не те, що за ними. Кожен гірський гекс розкривається, коли на нього заходить токен.',
          'У режимі «Проблиск» гекси в межах огляду не зникають, а стають напівпрозорими й видаляються, коли на них заходить токен. Гекси в проблиску не затуляють огляд для «Лінії видимості».',
          'Roll20 малює імена, смуги й аури токенів поверх гексів. З увімкненим налаштуванням «Ховати токени під гексами» у токена під закритим гексом вимикаються видимі гравцям ім’я, смуги й аури, доки гекс не розкриється, тож сховані монстри себе не видають. Якщо ввімкнути щось із цього, поки токен закритий, воно лишиться прихованим і ввімкнеться, коли токен відкриється.',
          'API не повідомляє про переміщення, зроблені іншими модами. Переміщення через TokenMod підхоплюються автоматично; для інших модів виділіть токени й натисніть «Дослідити» або викличте Hexploration.revealAround(token) зі свого мода.',
        ],
      },
      locations: {
        heading: 'Іменовані гекси та локації',
        points: [
          '«Позначити локацію» перетворює виділені токени на приховані локації. Токен, який уже лежить під гексом, ховається відразу; решту сховає наступна заливка, що їх накриє.',
          'Токени з маркером стану «біла вежа» (white-tower) під час заливки теж вважаються локаціями, як у версії 1.',
          'Токени прихованих локацій переносяться на шар Майстра. Коли їхній гекс розкривається, вони повертаються на свій шар (токенів або мапи) з видимим ім’ям, а про їхнє виявлення оголошується.',
          '«Назвати гекс» дає гексу назву без токена. Майстер бачить назву як підпис на шарі Майстра, а коли гекс розкривається, її оголошують. Jumpgate малює шар Майстра під шаром переднього плану, тому в Jumpgate підписи видно лише тоді, коли «Шар гексів» установлено на шар токенів.',
          '«Оголошувати знахідки» визначає, чи бачитимуть оголошення всі, лише Майстер чи ніхто. «Пінгувати знахідки» ще й переносить погляд гравців до локації.',
        ],
      },
      places: {
        heading: 'Піни, області, приховані місця й дослідники',
        points: [
          '«Позначити локацію» працює і з пінами на мапі. Поки гекс піна закритий, пін бачить лише Майстер; коли гекс розкривається, пін знову з’являється, а його заголовок оголошується.',
          'Токен локації, що займає кілька гексів, — це локація-область, наприклад село чи ліс. Він схований під усіма цими гексами, і розкриття будь-якого з них відкриває всю область.',
          '«Приховане місце» дає назву виділеним гексам і малює над кожним червоний приціл на шарі Майстра, щоб було видно, де приховані місця. Коли місце знайдено, про нього оголошується, а його приціл сіріє й лишається для Майстра. «Приховане місце» з порожньою назвою видаляє місця, знайдені чи ні. Як і підписи, у Jumpgate приціли видно над закритими гексами, лише коли «Шар гексів» установлено на шар токенів.',
          '«Дослідник» дозволяє виділеним токенам розкривати гекси, хай що вони зображують і хто б ними не керував, тож замість токена персонажа досліджувати може будинок, віз, корабель чи маркер загону. Дослідники можуть бути на шарі токенів або на шарі мапи.',
        ],
      },
      settings: {
        heading: 'Налаштування',
        intro:
          'Налаштування змінюються командою !hexploration set (або кнопкою «Налаштування»). «Шар гексів», «Токени, що розкривають» і «Мова» можна також задати на сторінці налаштувань мода.',
        colKey: 'Ключ',
        colName: 'Налаштування',
        colDesc: 'Опис',
        perPage: '(Можна задати для окремої сторінки.)',
      },
      jumpgate: {
        heading: 'Jumpgate і Legacy',
        points: [
          'Hexploration визначає, який рушій використовує гра, і малює відповідний вид фігур. Залити можна фігури, намальовані в будь-якому з редакторів.',
          'Якщо «Шар гексів» установлено на «Авто», гекси малюються на шарі переднього плану, над токенами, тож гравці не бачать, що під ними. Якщо шар переднього плану недоступний, використовується шар токенів.',
          'Jumpgate малює математично правильні гекси, форма яких трохи відрізняється від гексів Legacy. Якщо гекси не збігаються із сіткою сторінки, прив’яжіть токен до центру гекса, виділіть його й натисніть «Калібрувати». Щоб заодно виправити розмір гекса, виділіть два токени в сусідніх гексах одного рядка (Hex V) або стовпця (Hex H).',
          'Коли сторінку чи гру копіюють, її гекси отримують нові ідентифікатори. Виконайте «Пересканувати» на сторінці, щоб знову знайти їх разом із підписами й токенами локацій.',
        ],
      },
      upgrading: {
        heading: 'Оновлення з версії 1',
        points: [
          'Версії 2 більше не потрібні PathMath, MatrixMath, Vector Math і HTML Builder. Їх можна видалити, якщо вони не потрібні іншому моду.',
          'Наявні гексові мапи, назви, токени локацій і налаштування оновлюються автоматично під час першого запуску.',
          'Команди версії 1, зокрема макрос Hexploration_menu, і далі працюють.',
          'У версії 1 гекси міг розкривати будь-який токен, що представляв персонажа. Щоб зберегти таку поведінку, встановіть «Токени, що розкривають» на «Токени персонажів».',
        ],
        colV1: 'Команда версії 1',
        colV2: 'Команда версії 2',
      },
      troubleshooting: {
        heading: 'Розв’язання проблем',
        points: [
          'Коли токен рухається, нічого не відбувається: перевірте, чи токен на шарі токенів і чи відповідає налаштуванню «Токени, що розкривають», а також чи є на сторінці гекси (!hexploration status).',
          'Гекси зміщені відносно сітки: натисніть «Калібрувати», а потім перевірте токеном кілька гексів у різних частинах мапи.',
          'Гекси перестали розкриватися після копіювання сторінки або гри: виконайте «Пересканувати» на сторінці.',
          '«Залити» повідомляє, що в області немає центрів гексів: фігура має містити центр принаймні одного гекса.',
          'В інших випадках перевірте журнал консолі API й додайте його повідомлення, коли звертаєтеся по допомогу.',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Виберіть мову командою !hexploration set language. Доступні мови:',
        switch: 'Натисніть код, щоб перейти на цю мову.',
        colLanguage: 'Мова',
        colNative: 'Самоназва',
        colCode: 'Код',
      },
      credits: {
        heading: 'Автори',
        original: 'Автор оригінального мода:',
        maintainer: 'Версію 2 підтримує',
        marketplace: 'Художні набори Ади на Roll20 Marketplace',
        support:
          'Якщо ви знайшли помилку або маєте ідею, напишіть на форумі Roll20 у розділі Mods або створіть issue на GitHub і додайте повідомлення з журналу консолі API.',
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
    af: TRANSLATION$m,
    ca: TRANSLATION$l,
    'zh-TW': TRANSLATION$k,
    cs: TRANSLATION$j,
    da: TRANSLATION$i,
    nl: TRANSLATION$h,
    'en-US': localeEnUS,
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

  /**
   * Says whether text has to be kept left to right in a locale: a colour, a
   * name in English or a number in a right-to-left language, which would
   * otherwise have its "#" or "!" moved to the other end.
   *
   * @param {string} text Plain text.
   * @param {string} locale Locale code.
   * @returns {boolean} True when the text has no right-to-left letters.
   */
  function needsLtr(text, locale) {
    return isRtl(locale) && !/[\u0590-\u08ff]/.test(text);
  }

  // Keeps code left to right inside right-to-left text.
  const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

  // A chat command with the plain words after it, or a colour such as rgba(0,0,0,0.8).
  const CODE_IN_TEXT = /![a-z]\w*(?: [a-z]\w*)*|rgba\([^)]*\)/gi;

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
   * Keeps the chat commands and colours shown in a message or handout left to
   * right, so a right-to-left language does not move a command's "!" to its far
   * end. Other languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) {
      return html;
    }
    const spans = (text) =>
      text.replaceAll(CODE_IN_TEXT, (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`);
    // Only text is searched: a tag holds the commands of links
    const [start, ...rest] = html.split('<');
    const parts = rest.map((part) => {
      const end = part.indexOf('>') + 1;
      return `<${part.slice(0, end)}${spans(part.slice(end))}`;
    });
    return spans(start) + parts.join('');
  }

  /**
   * Returns a placeholder's value ready to put in a sentence. In a
   * right-to-left language, English text goes between invisible left-to-right
   * marks, which keep its punctuation in place.
   *
   * @param {*} value Value.
   * @param {string} locale Locale code.
   * @returns {string} Text.
   */
  function placeholderText(value, locale) {
    const text = String(value);
    const mark = /[a-z]/i.test(text) && needsLtr(text, locale) ? String.fromCodePoint(0x200e) : '';
    return mark + text + mark;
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

    return value.replaceAll(/\{(\w+)\}/g, (_, k) =>
      k in vars ? placeholderText(vars[k], lang) : `{${k}}`
    );
  }

  // Hex grid geometry. Pure functions only: nothing here touches the Roll20 API,
  // so the whole module can be unit tested in Node.
  //
  // Hexes are addressed by offset coordinates [row, col], matching the keys v1
  // stored in state. "vertical" is Roll20's Hex (V) grid (pointy-top hexes, odd
  // rows shifted right by half a hex). "horizontal" is Hex (H) (flat-top hexes,
  // odd columns shifted down by half a hex). Internally the maths converts to
  // cube coordinates, which make distance, rounding and line drawing exact.

  const SQRT3 = Math.sqrt(3);

  const ORIENTATION_VERTICAL = 'vertical';
  const ORIENTATION_HORIZONTAL = 'horizontal';

  // Pixel spacing of a 1-unit hex grid.
  //
  // Legacy values were measured from the Legacy editor's grid by the v1 author
  // and are kept exactly so existing v1 hexes stay aligned. Legacy hexes are
  // slightly stretched rather than regular.
  //
  // Jumpgate draws mathematically regular hexes from the 70 px grid unit: the
  // distance across the flats is one unit, so the corner radius is 70/√3. The
  // first hex's bounding box sits at the page's top-left corner. (Taken from the
  // Jumpgate client's hex grid, which builds cells with radius gridCellSize/√3.)
  // Pages that still do not line up can be corrected with `!hexploration calibrate`.
  const LEGACY_V = {
    colStep: 75.19856198446,
    rowStep: 66.965827824268,
    originX: 37.5,
    originY: 44,
  };
  const LEGACY_H = {
    colStep: 69.585127490377,
    rowStep: 79.688789983504,
    originX: 47,
    originY: 40.5,
  };
  const JUMPGATE_UNIT = 70;

  const GRID_PROFILES = {
    legacy: {
      [ORIENTATION_VERTICAL]: LEGACY_V,
      [ORIENTATION_HORIZONTAL]: LEGACY_H,
    },
    jumpgate: {
      [ORIENTATION_VERTICAL]: {
        colStep: JUMPGATE_UNIT,
        rowStep: (JUMPGATE_UNIT * SQRT3) / 2,
        originX: JUMPGATE_UNIT / 2,
        originY: JUMPGATE_UNIT / SQRT3,
      },
      [ORIENTATION_HORIZONTAL]: {
        colStep: (JUMPGATE_UNIT * SQRT3) / 2,
        rowStep: JUMPGATE_UNIT,
        originX: JUMPGATE_UNIT / SQRT3,
        originY: JUMPGATE_UNIT / 2,
      },
    },
  };

  /**
   * Maps a Roll20 page grid_type to a hex orientation.
   *
   * @param {string} gridType Page grid_type ('hex' or 'hexr').
   * @returns {string|null} Orientation, or null when the grid is not hexagonal.
   */
  function orientationForGridType(gridType) {
    if (gridType === 'hex') {
      return ORIENTATION_VERTICAL;
    }
    if (gridType === 'hexr') {
      return ORIENTATION_HORIZONTAL;
    }
    return null;
  }

  /**
   * Builds a grid description for a page.
   *
   * @param {object} options Grid options.
   * @param {string} options.gridType Page grid_type.
   * @param {number} [options.scale=1] Page snapping_increment (cell size in units).
   * @param {boolean} [options.jumpgate=false] True for Jumpgate geometry.
   * @param {number} [options.offsetX=0] Jumpgate page grid_offset_x, in pixels.
   * @param {number} [options.offsetY=0] Jumpgate page grid_offset_y, in pixels. Jumpgate
   *        measures it upwards, so a positive value moves the grid up the page.
   * @param {object|null} [options.calibration] Per-page pixel overrides from calibrate.
   * @returns {object|null} Grid object, or null when the page has no hex grid.
   */
  function createGrid({
    gridType,
    scale = 1,
    jumpgate = false,
    offsetX = 0,
    offsetY = 0,
    calibration = null,
  }) {
    const orientation = orientationForGridType(gridType);
    if (!orientation) {
      return null;
    }

    const unit = Number(scale) > 0 ? Number(scale) : 1;
    const profile = GRID_PROFILES[jumpgate ? 'jumpgate' : 'legacy'][orientation];
    const grid = {
      orientation,
      colStep: profile.colStep * unit,
      rowStep: profile.rowStep * unit,
      originX: profile.originX * unit + (jumpgate ? Number(offsetX) || 0 : 0),
      originY: profile.originY * unit - (jumpgate ? Number(offsetY) || 0 : 0),
    };

    if (calibration) {
      for (const key of ['colStep', 'rowStep', 'originX', 'originY']) {
        if (
          Number.isFinite(calibration[key]) &&
          (key.startsWith('origin') || calibration[key] > 0)
        ) {
          grid[key] = calibration[key];
        }
      }
    }

    return grid;
  }

  /**
   * Returns true when an integer is odd, including negative values.
   *
   * @param {number} n Integer.
   * @returns {boolean} True when odd.
   */
  function isOdd(n) {
    return (n & 1) === 1;
  }

  /**
   * Builds the state key for a hex.
   *
   * @param {number} row Hex row.
   * @param {number} col Hex column.
   * @returns {string} Key in "row,col" form.
   */
  function hexKey(row, col) {
    return `${row},${col}`;
  }

  /**
   * Parses a "row,col" hex key.
   *
   * @param {string} key Hex key.
   * @returns {number[]|null} [row, col], or null when malformed.
   */
  function parseHexKey(key) {
    const parts = String(key).split(',');
    if (parts.length !== 2) {
      return null;
    }
    const row = Number(parts[0]);
    const col = Number(parts[1]);
    return Number.isInteger(row) && Number.isInteger(col) ? [row, col] : null;
  }

  /**
   * Converts offset coordinates to cube coordinates.
   *
   * @param {object} grid Grid object.
   * @param {number} row Hex row.
   * @param {number} col Hex column.
   * @returns {number[]} [q, r, s].
   */
  function offsetToCube(grid, row, col) {
    let q;
    let r;
    if (grid.orientation === ORIENTATION_VERTICAL) {
      q = col - (row - (row & 1)) / 2;
      r = row;
    } else {
      q = col;
      r = row - (col - (col & 1)) / 2;
    }
    return [q, r, -q - r];
  }

  /**
   * Converts cube coordinates to offset coordinates.
   *
   * @param {object} grid Grid object.
   * @param {number[]} cube [q, r, s].
   * @returns {number[]} [row, col].
   */
  function cubeToOffset(grid, cube) {
    const [q, r] = cube;
    if (grid.orientation === ORIENTATION_VERTICAL) {
      return [r, q + (r - (r & 1)) / 2];
    }
    return [r + (q - (q & 1)) / 2, q];
  }

  /**
   * Rounds fractional cube coordinates to the nearest hex.
   *
   * @param {number[]} cube Fractional [q, r, s].
   * @returns {number[]} Integer [q, r, s].
   */
  function cubeRound(cube) {
    let q = Math.round(cube[0]);
    let r = Math.round(cube[1]);
    let s = Math.round(cube[2]);
    const dq = Math.abs(q - cube[0]);
    const dr = Math.abs(r - cube[1]);
    const ds = Math.abs(s - cube[2]);

    if (dq > dr && dq > ds) {
      q = -r - s;
    } else if (dr > ds) {
      r = -q - s;
    } else {
      s = -q - r;
    }
    // Normalise -0 so keys never contain "-0".
    return [q + 0, r + 0, s + 0];
  }

  /**
   * Returns the pixel centre of a hex.
   *
   * @param {object} grid Grid object.
   * @param {number} row Hex row.
   * @param {number} col Hex column.
   * @returns {number[]} [x, y].
   */
  function hexToPixel(grid, row, col) {
    if (grid.orientation === ORIENTATION_VERTICAL) {
      return [
        grid.originX + (col + (isOdd(row) ? 0.5 : 0)) * grid.colStep,
        grid.originY + row * grid.rowStep,
      ];
    }
    return [
      grid.originX + col * grid.colStep,
      grid.originY + (row + (isOdd(col) ? 0.5 : 0)) * grid.rowStep,
    ];
  }

  /**
   * Returns the hex containing a pixel position.
   *
   * The grid is treated as a regular hex lattice scaled by colStep and rowStep,
   * so this is exact for both regular (Jumpgate) and stretched (Legacy) hexes.
   *
   * @param {object} grid Grid object.
   * @param {number} x Pixel x.
   * @param {number} y Pixel y.
   * @returns {number[]} [row, col].
   */
  function pixelToHex(grid, x, y) {
    const colF = (x - grid.originX) / grid.colStep;
    const rowF = (y - grid.originY) / grid.rowStep;
    let q;
    let r;
    if (grid.orientation === ORIENTATION_VERTICAL) {
      q = colF - rowF / 2;
      r = rowF;
    } else {
      q = colF;
      r = rowF - colF / 2;
    }
    return cubeToOffset(grid, cubeRound([q, r, -q - r]));
  }

  /**
   * Returns the number of hex steps between two hexes.
   *
   * @param {object} grid Grid object.
   * @param {number[]} a [row, col].
   * @param {number[]} b [row, col].
   * @returns {number} Distance in hexes.
   */
  function hexDistance(grid, a, b) {
    const ca = offsetToCube(grid, a[0], a[1]);
    const cb = offsetToCube(grid, b[0], b[1]);
    return Math.max(Math.abs(ca[0] - cb[0]), Math.abs(ca[1] - cb[1]), Math.abs(ca[2] - cb[2]));
  }

  /**
   * Returns every hex within a distance of a hex (excluding the hex itself),
   * nearest first.
   *
   * @param {object} grid Grid object.
   * @param {number} row Hex row.
   * @param {number} col Hex column.
   * @param {number} radius Distance in hexes.
   * @returns {number[][]} Array of [row, col].
   */
  function hexesWithin(grid, row, col, radius) {
    const result = [];
    const [q, r] = offsetToCube(grid, row, col);
    for (let dist = 1; dist <= radius; dist++) {
      for (let dq = -dist; dq <= dist; dq++) {
        for (let dr = Math.max(-dist, -dq - dist); dr <= Math.min(dist, -dq + dist); dr++) {
          const ds = -dq - dr;
          if (Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds)) === dist) {
            result.push(cubeToOffset(grid, [q + dq, r + dr, -(q + dq) - (r + dr)]));
          }
        }
      }
    }
    return result;
  }

  /**
   * Returns the hexes on a straight line between two hexes, both ends included.
   *
   * @param {object} grid Grid object.
   * @param {number[]} a [row, col].
   * @param {number[]} b [row, col].
   * @returns {number[][]} Array of [row, col].
   */
  function hexLine(grid, a, b) {
    const n = hexDistance(grid, a, b);
    const ca = offsetToCube(grid, a[0], a[1]);
    const cb = offsetToCube(grid, b[0], b[1]);
    if (n === 0) {
      return [[a[0], a[1]]];
    }

    // A tiny nudge stops the line landing exactly on hex edges, where rounding
    // would otherwise pick a side inconsistently.
    const nudge = [1e-6, 2e-6, -3e-6];
    const result = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cube = [0, 1, 2].map((k) => ca[k] + nudge[k] + (cb[k] - ca[k]) * t);
      result.push(cubeToOffset(grid, cubeRound(cube)));
    }
    return result;
  }

  /**
   * Returns the hexes strictly between two hexes on a straight line.
   *
   * @param {object} grid Grid object.
   * @param {number[]} a [row, col].
   * @param {number[]} b [row, col].
   * @returns {number[][]} Array of [row, col].
   */
  function hexesBetween(grid, a, b) {
    return hexLine(grid, a, b).slice(1, -1);
  }

  /**
   * Returns the hexes crossed by a pixel-space line segment, in travel order.
   *
   * @param {object} grid Grid object.
   * @param {number[]} from [x, y].
   * @param {number[]} to [x, y].
   * @returns {number[][]} Array of [row, col].
   */
  function hexesAlongSegment(grid, from, to) {
    return hexLine(grid, pixelToHex(grid, from[0], from[1]), pixelToHex(grid, to[0], to[1]));
  }

  /**
   * Returns the six corner points of a hex in pixels.
   *
   * @param {object} grid Grid object.
   * @param {number} row Hex row.
   * @param {number} col Hex column.
   * @returns {number[][]} Array of six [x, y] points, clockwise.
   */
  function hexCorners(grid, row, col) {
    const [cx, cy] = hexToPixel(grid, row, col);
    const corners = [];
    for (let i = 0; i < 6; i++) {
      if (grid.orientation === ORIENTATION_VERTICAL) {
        const angle = ((30 + 60 * i) * Math.PI) / 180;
        corners.push([
          cx + (Math.cos(angle) / SQRT3) * grid.colStep,
          cy + ((Math.sin(angle) * 2) / 3) * grid.rowStep,
        ]);
      } else {
        const angle = (60 * i * Math.PI) / 180;
        corners.push([
          cx + ((Math.cos(angle) * 2) / 3) * grid.colStep,
          cy + (Math.sin(angle) / SQRT3) * grid.rowStep,
        ]);
      }
    }
    return corners;
  }

  /**
   * Returns every hex whose centre lies inside a bounding box.
   *
   * @param {object} grid Grid object.
   * @param {object} box Box with left, top, right and bottom in pixels.
   * @returns {number[][]} Array of [row, col].
   */
  function hexesInBox(grid, box) {
    const [r0, c0] = pixelToHex(grid, box.left, box.top);
    const [r1, c1] = pixelToHex(grid, box.right, box.bottom);
    const result = [];
    for (let row = Math.min(r0, r1) - 1; row <= Math.max(r0, r1) + 1; row++) {
      for (let col = Math.min(c0, c1) - 1; col <= Math.max(c0, c1) + 1; col++) {
        const [x, y] = hexToPixel(grid, row, col);
        if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
          result.push([row, col]);
        }
      }
    }
    return result;
  }

  /**
   * Returns every hex needed to cover a page completely, including the partial
   * hexes along its edges.
   *
   * @param {object} grid Grid object.
   * @param {number} widthPx Page width in pixels.
   * @param {number} heightPx Page height in pixels.
   * @returns {number[][]} Array of [row, col].
   */
  function hexesCoveringPage(grid, widthPx, heightPx) {
    // A hex overlaps the page when its centre is within its own half-size of
    // the page edge. Slivers thinner than a quarter pixel are ignored.
    const vertical = grid.orientation === ORIENTATION_VERTICAL;
    const padX = (vertical ? grid.colStep / 2 : (grid.colStep * 2) / 3) - 0.25;
    const padY = (vertical ? (grid.rowStep * 2) / 3 : grid.rowStep / 2) - 0.25;
    return hexesInBox(grid, {
      left: -padX,
      top: -padY,
      right: widthPx + padX,
      bottom: heightPx + padY,
    });
  }

  /**
   * Returns the hexes a token covers: every hex whose centre lies under the
   * token, plus the hex under its centre.
   *
   * @param {object} grid Grid object.
   * @param {number} x Token centre x.
   * @param {number} y Token centre y.
   * @param {number} width Token width in pixels.
   * @param {number} height Token height in pixels.
   * @returns {number[][]} Array of [row, col], centre hex first.
   */
  function hexesUnderToken(grid, x, y, width, height) {
    const centre = pixelToHex(grid, x, y);
    // Shrink slightly so a token that only touches a neighbour's centre does not claim it.
    const halfW = Math.max(0, width / 2 - 2);
    const halfH = Math.max(0, height / 2 - 2);
    const covered = hexesInBox(grid, {
      left: x - halfW,
      top: y - halfH,
      right: x + halfW,
      bottom: y + halfH,
    });
    const centreKey = hexKey(centre[0], centre[1]);
    return [centre, ...covered.filter(([r, c]) => hexKey(r, c) !== centreKey)];
  }

  /**
   * Derives a calibration from tokens the GM has snapped to hex centres.
   *
   * One token corrects the grid origin. Two tokens in neighbouring cells of the
   * same row (Hex V) or column (Hex H) also correct the hex spacing, keeping the
   * current ratio between column and row spacing.
   *
   * @param {object} grid Current grid object.
   * @param {number[][]} points Token centres [[x, y], ...].
   * @returns {object|null} Calibration, or null when the points cannot be used.
   */
  function calibrateGrid(grid, points) {
    if (!Array.isArray(points) || points.length === 0) {
      return null;
    }

    let { colStep, rowStep } = grid;
    if (points.length >= 2) {
      const [a, b] = points;
      const vertical = grid.orientation === ORIENTATION_VERTICAL;
      const along = vertical ? Math.abs(b[0] - a[0]) : Math.abs(b[1] - a[1]);
      const across = vertical ? Math.abs(b[1] - a[1]) : Math.abs(b[0] - a[0]);
      const currentStep = vertical ? colStep : rowStep;
      const steps = Math.round(along / currentStep);
      if (steps < 1 || across > currentStep / 4) {
        return null;
      }
      const ratio = rowStep / colStep;
      if (vertical) {
        colStep = along / steps;
        rowStep = colStep * ratio;
      } else {
        rowStep = along / steps;
        colStep = rowStep / ratio;
      }
    }

    const scaled = { ...grid, colStep, rowStep };
    const [px, py] = points[0];
    const [row, col] = pixelToHex(scaled, px, py);
    const [cx, cy] = hexToPixel(scaled, row, col);
    // Leave the origin where it falls, even off the page. Wrapping it into the
    // first cell would give every hex on the page a new row and column.
    return {
      colStep,
      rowStep,
      originX: grid.originX + (px - cx),
      originY: grid.originY + (py - cy),
    };
  }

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
   * Parses a whole number, rejecting anything that is not entirely digits
   * (with an optional leading minus sign).
   *
   * @param {*} raw Raw input.
   * @returns {number|null} Parsed integer, or null when invalid.
   */
  function parseStrictInt(raw) {
    const text = toText(raw);
    return /^-?\d+$/.test(text) ? Number(text) : null;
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
   * Splits an rgb() or rgba() colour into its three or four channel texts.
   * Each channel is a number, optionally followed by %.
   *
   * @param {string} text Colour text.
   * @returns {string[]|null} Channel texts, or null when the text is not rgb()/rgba().
   */
  function splitRgbFunction(text) {
    const fn = /^rgba?\(([^()]*)\)$/i.exec(text);
    if (!fn) {
      return null;
    }
    const channels = fn[1].split(',').map((part) => part.trim());
    const valid =
      (channels.length === 3 || channels.length === 4) &&
      channels.every((part) => /^[\d.]+%?$/.test(part));
    return valid ? channels : null;
  }

  /**
   * Returns true when a value is a colour Roll20 accepts for path fill and stroke:
   * #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba(), transparent, or a CSS colour name.
   *
   * @param {*} raw Colour text.
   * @returns {boolean} True when valid.
   */
  function isValidColor(raw) {
    const text = toText(raw);
    return (
      /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text) ||
      splitRgbFunction(text) !== null ||
      /^[a-z]{3,20}$/i.test(text)
    );
  }

  /**
   * Parses a colour channel: a number, or a percentage of `full`.
   *
   * @param {string} text Channel text, such as "128" or "50%".
   * @param {number} full The value 100% stands for.
   * @returns {number} Channel value.
   */
  function parsePercent(text, full) {
    return text.endsWith('%') ? (Number.parseFloat(text) * full) / 100 : Number.parseFloat(text);
  }

  /**
   * Parses a hex, rgb() or rgba() colour into its channels.
   *
   * @param {*} raw Colour text.
   * @returns {{r: number, g: number, b: number, a: number}|null} Channels 0–255 and alpha 0–1, or null for other colours such as names.
   */
  function parseColor(raw) {
    const text = toText(raw);

    const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text);
    if (hex) {
      const digits = hex[1].length <= 4 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
      const [r, g, b, a = 255] = digits.match(/../g).map((pair) => Number.parseInt(pair, 16));
      return { r, g, b, a: a / 255 };
    }

    const channels = splitRgbFunction(text);
    if (!channels) {
      return null;
    }
    const [red, green, blue, opacity] = channels;
    const channel = (v) => clamp(parsePercent(v, 255), 0, 255);
    const alpha = opacity === undefined ? 1 : parsePercent(opacity, 1);
    return { r: channel(red), g: channel(green), b: channel(blue), a: clamp(alpha, 0, 1) };
  }

  /**
   * Converts a colour to the #rrggbb or #rrggbbaa form Jumpgate's pathv2 objects
   * accept. Jumpgate silently ignores rgb(), rgba() and short hex colours, so a
   * hex keeps its old colour. Colour names are returned unchanged.
   *
   * @param {*} raw Colour text.
   * @returns {string} Colour for a pathv2 fill or stroke.
   */
  function toPathV2Color(raw) {
    const color = parseColor(raw);
    if (!color) {
      return toText(raw);
    }
    const hex = (n) => Math.round(n).toString(16).padStart(2, '0');
    const rgb = `#${hex(color.r)}${hex(color.g)}${hex(color.b)}`;
    return color.a >= 1 ? rgb : `${rgb}${hex(color.a * 255)}`;
  }

  /**
   * Converts a colour to a form Roll20 chat keeps in inline styles. Chat drops
   * #rrggbbaa colours and rgb() with an alpha value, leaving the style empty;
   * #rrggbb and rgba() survive. Colour names are returned unchanged.
   *
   * @param {*} raw Colour text.
   * @returns {string} Colour for chat HTML.
   */
  function toChatColor(raw) {
    const color = parseColor(raw);
    if (!color) {
      return toText(raw);
    }
    if (color.a >= 1) {
      return toPathV2Color(raw);
    }
    const [r, g, b] = [color.r, color.g, color.b].map(Math.round);
    return `rgba(${r},${g},${b},${Math.round(color.a * 100) / 100})`;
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

  let jumpgateCache = null;

  /**
   * Returns true when the game runs on Jumpgate. Roll20 has exposed this as
   * both `_release` and `release`, so both are checked.
   *
   * @returns {boolean} True for Jumpgate games.
   */
  function isJumpgate() {
    if (jumpgateCache === null) {
      const campaign = Campaign();
      const release = toText(campaign.get('_release') || campaign.get('release')).toLowerCase();
      jumpgateCache = release === 'jumpgate';
    }
    return jumpgateCache;
  }

  /**
   * Returns the page a player is viewing: their own page when split from the
   * party, otherwise the player ribbon page.
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {string} Page ID.
   */
  function getPlayerPageId(playerId) {
    const campaign = Campaign();
    if (playerIsGM(playerId)) {
      const player = getObj('player', playerId);
      const lastPage = player?.get('_lastpage');
      if (lastPage) {
        return lastPage;
      }
    }
    const specific = campaign.get('playerspecificpages');
    if (isRecord(specific) && specific[playerId]) {
      return specific[playerId];
    }
    return campaign.get('playerpageid');
  }

  /**
   * Returns the player IDs who control a token, directly or through the
   * character it represents.
   *
   * @param {Graphic} token Roll20 token.
   * @returns {string[]} Controller IDs (may include 'all').
   */
  function getTokenControllers(token) {
    const ids = new Set();
    const add = (list) => {
      for (const id of toText(list).split(',')) {
        if (id.trim()) {
          ids.add(id.trim());
        }
      }
    };
    add(token.get('controlledby'));
    const characterId = token.get('represents');
    if (characterId) {
      add(getObj('character', characterId)?.get('controlledby'));
    }
    return [...ids];
  }

  /**
   * Returns true when a token carries a status marker, matching both plain
   * markers ("white-tower") and numbered ones ("white-tower@2").
   *
   * @param {Graphic} token Roll20 token.
   * @param {string} marker Marker tag.
   * @returns {boolean} True when the marker is present.
   */
  function tokenHasMarker(token, marker) {
    return toText(token.get('statusmarkers'))
      .split(',')
      .some((tag) => tag.split('@')[0] === marker);
  }

  /**
   * Splits work into batches run on successive event-loop turns, so large jobs
   * do not trip the API sandbox's long-running script watchdog.
   *
   * @param {Array} items Items to process.
   * @param {number} size Batch size.
   * @param {(item: *, index: number) => void} work Called for each item.
   * @param {(errors: number) => void} [done] Called once every item has been
   *        processed, with the number of items whose work threw.
   * @returns {void}
   */
  function runInBatches(items, size, work, done) {
    let index = 0;
    let errors = 0;
    // Errors are caught per item: an exception thrown from a timer callback
    // would otherwise stop the whole API sandbox.
    const step = () => {
      const end = Math.min(items.length, index + size);
      for (; index < end; index++) {
        try {
          work(items[index], index);
        } catch (err) {
          errors++;
          log(`Hexploration: batch item failed: ${err?.message || err}`);
        }
      }
      if (index < items.length) {
        setTimeout(step, 0);
      } else if (done) {
        try {
          done(errors);
        } catch (err) {
          log(`Hexploration: batch completion failed: ${err?.message || err}`);
        }
      }
    };
    step();
  }

  // ---------------------------------------------------------------------------
  // Config validation (pure)
  // ---------------------------------------------------------------------------

  const invalid = () => ({ valid: false });
  const valid = (value) => ({ valid: true, value });

  /**
   * Returns a validator that accepts one of a list of options.
   *
   * @param {string[]} options Allowed values.
   * @returns {(raw: *) => {valid: boolean, value?: *}} Validator.
   */
  function optionValidator(options) {
    return (raw) => (options.includes(raw) ? valid(raw) : invalid());
  }

  /**
   * Returns a validator for a whole number from 0 to `max` (larger numbers are capped).
   *
   * @param {number} max Largest value.
   * @returns {(raw: *) => {valid: boolean, value?: *}} Validator.
   */
  function countValidator(max) {
    return (raw) => {
      const n = typeof raw === 'number' ? Math.trunc(raw) : parseStrictInt(raw);
      return n === null || !Number.isFinite(n) || n < 0 ? invalid() : valid(clamp(n, 0, max));
    };
  }

  /**
   * Validates a colour.
   *
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: string}} Result.
   */
  function validateColor(raw) {
    return isValidColor(raw) ? valid(toText(raw)) : invalid();
  }

  /**
   * Validates an on/off value.
   *
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: boolean}} Result.
   */
  function validateBoolean(raw) {
    const b = parseBoolean(raw);
    return b === null ? invalid() : valid(b);
  }

  const validateRevealCount = countValidator(MAX_REVEAL_DISTANCE);

  // How each setting's value is checked and normalised.
  const CONFIG_VALIDATORS = {
    language: (raw) => {
      const lang = normalizeLocale(raw);
      return lang ? valid(lang) : invalid();
    },
    hexLayer: optionValidator(HEX_LAYER_OPTIONS),
    revealBy: optionValidator(REVEAL_BY_OPTIONS),
    revealMode: optionValidator(REVEAL_MODE_OPTIONS),
    announce: optionValidator(ANNOUNCE_OPTIONS),
    fillColor: validateColor,
    strokeColor: validateColor,
    labelColor: validateColor,
    glimpseColor: validateColor,
    strokeWidth: countValidator(MAX_STROKE_WIDTH),
    revealDistance: validateRevealCount,
    maxDistance: (raw) =>
      raw === null || raw === undefined || ['', '-', 'none', 'off'].includes(toText(raw))
        ? valid(null)
        : validateRevealCount(raw),
    lineOfSight: validateBoolean,
    revealPath: validateBoolean,
    pingDiscoveries: validateBoolean,
    hideCoveredTokens: validateBoolean,
    showReadyMessage: validateBoolean,
  };

  /**
   * Validates one configuration value.
   *
   * @param {string} key Config key.
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: *}} Result; `value` is the normalised value when valid.
   */
  function validateConfigValue(key, raw) {
    return Object.hasOwn(CONFIG_VALIDATORS, key) ? CONFIG_VALIDATORS[key](raw) : invalid();
  }

  /**
   * Merges a possibly incomplete or invalid config with defaults.
   *
   * @param {object} config Config to merge.
   * @param {object} [defaults] Defaults to fall back on.
   * @returns {object} Complete config.
   */
  function mergeConfig(config, defaults = DEFAULT_CONFIG) {
    const c = isRecord(config) ? config : {};
    const merged = {};
    for (const key of Object.keys(DEFAULT_CONFIG)) {
      const result = key in c ? validateConfigValue(key, c[key]) : { valid: false };
      merged[key] = result.valid ? result.value : defaults[key];
    }
    return merged;
  }

  /**
   * Keeps only valid per-page overrides.
   *
   * @param {object} settings Raw page settings.
   * @returns {object} Clean page settings.
   */
  function mergePageSettings(settings) {
    const clean = {};
    if (!isRecord(settings)) {
      return clean;
    }
    for (const key of PAGE_SETTING_KEYS) {
      if (key in settings) {
        const result = validateConfigValue(key, settings[key]);
        if (result.valid) {
          clean[key] = result.value;
        }
      }
    }
    return clean;
  }

  // ---------------------------------------------------------------------------
  // State shape and migration (pure)
  // ---------------------------------------------------------------------------

  /**
   * Creates an empty v2 state object.
   *
   * @returns {object} Fresh state.
   */
  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: SCRIPT_VERSION,
      config: { ...DEFAULT_CONFIG },
      pages: {},
      pendingLocations: {},
      lastFill: null,
      coveredTokens: {},
      explorers: {},
      notices: {},
    };
  }

  /**
   * Returns a stored hex's icon fields that are valid.
   *
   * @param {object} raw Stored hex record.
   * @returns {object} iconId, and iconType, iconLayer or iconVisibleTo when set.
   */
  function normaliseIcon(raw) {
    if (!toText(raw.iconId)) {
      return {};
    }
    const icon = { iconId: toText(raw.iconId) };
    if (raw.iconType === OBJECT_PIN) {
      icon.iconType = OBJECT_PIN;
      if (toText(raw.iconVisibleTo)) {
        icon.iconVisibleTo = toText(raw.iconVisibleTo);
      }
    } else if (ICON_RETURN_LAYERS.includes(raw.iconLayer)) {
      icon.iconLayer = raw.iconLayer;
    }
    return icon;
  }

  /**
   * Returns a stored hex's area-location links that are well formed.
   *
   * @param {object} raw Stored hex record.
   * @returns {object} areaKey and/or area when set.
   */
  function normaliseArea(raw) {
    const links = {};
    if (parseHexKey(raw.areaKey)) {
      links.areaKey = raw.areaKey;
    }
    if (Array.isArray(raw.area)) {
      const area = raw.area.filter((key) => parseHexKey(key));
      if (area.length > 0) {
        links.area = area;
      }
    }
    return links;
  }

  /**
   * Keeps the found places (greyed reticles) that have a reticle.
   *
   * @param {*} raw Stored found places.
   * @returns {object} Map of "row,col" to { reticleId, labelId?, name? }.
   */
  function normaliseFoundPlaces(raw) {
    const clean = {};
    if (!isRecord(raw)) {
      return clean;
    }
    for (const [key, place] of Object.entries(raw)) {
      if (!parseHexKey(key) || !isRecord(place) || !toText(place.reticleId)) {
        continue;
      }
      clean[key] = { reticleId: toText(place.reticleId) };
      for (const field of ['labelId', 'name']) {
        if (toText(place[field])) {
          clean[key][field] = toText(place[field]);
        }
      }
    }
    return clean;
  }

  /**
   * Normalises one stored hex record.
   *
   * @param {string} key "row,col" key.
   * @param {object} raw Stored record.
   * @returns {object|null} Clean hex record, or null when unusable.
   */
  function normaliseHex(key, raw) {
    const coords = parseHexKey(key);
    if (!coords || !isRecord(raw) || !toText(raw.id)) {
      return null;
    }
    const hex = {
      id: toText(raw.id),
      type: PATH_TYPES.includes(raw.type) ? raw.type : null,
      row: coords[0],
      col: coords[1],
    };
    if (toText(raw.name)) {
      hex.name = toText(raw.name);
    }
    if (toText(raw.nameId)) {
      hex.nameId = toText(raw.nameId);
    }
    Object.assign(hex, normaliseIcon(raw), normaliseArea(raw));
    if (toText(raw.reticleId)) {
      hex.reticleId = toText(raw.reticleId);
    }
    const maxDistance = validateConfigValue('maxDistance', raw.maxDistance);
    if (maxDistance.valid && maxDistance.value !== null) {
      hex.maxDistance = maxDistance.value;
    }
    if (raw.glimpsed === true) {
      hex.glimpsed = true;
    }
    return hex;
  }

  /**
   * Normalises a page's stored data.
   *
   * @param {object} raw Stored page data.
   * @returns {object} Clean page data.
   */
  function normalisePage(raw) {
    const page = { hexes: {}, settings: {}, calibration: null, foundPlaces: {} };
    if (!isRecord(raw)) {
      return page;
    }
    page.foundPlaces = normaliseFoundPlaces(raw.foundPlaces);
    if (isRecord(raw.hexes)) {
      for (const [key, value] of Object.entries(raw.hexes)) {
        const hex = normaliseHex(key, value);
        if (hex) {
          page.hexes[`${hex.row},${hex.col}`] = hex;
        }
      }
    }
    page.settings = mergePageSettings(raw.settings);
    if (isRecord(raw.calibration)) {
      const cal = {};
      for (const k of ['colStep', 'rowStep', 'originX', 'originY']) {
        if (Number.isFinite(raw.calibration[k])) {
          cal[k] = raw.calibration[k];
        }
      }
      page.calibration = Object.keys(cal).length === 4 ? cal : null;
    }
    return page;
  }

  /**
   * Converts v1 state (hexes in `pageHexes[pageId]["row,col"]`, flat config).
   * v1's defaults differed (no reveal distance), so missing v1 values fall back
   * to v1 behaviour rather than the new defaults.
   *
   * @param {object} raw Stored v1 state.
   * @param {object} fresh Empty v2 state to fill.
   * @returns {object} The filled state.
   */
  function migrateV1(raw, fresh) {
    const v1Defaults = { ...DEFAULT_CONFIG, revealDistance: 0, strokeWidth: 0 };
    fresh.config = mergeConfig(raw.config, v1Defaults);
    for (const [pageId, hexes] of Object.entries(raw.pageHexes)) {
      const page = normalisePage({ hexes });
      if (Object.keys(page.hexes).length > 0) {
        fresh.pages[pageId] = page;
      }
    }
    return fresh;
  }

  /**
   * Keeps the pending locations that name a page.
   *
   * @param {*} raw Stored pending locations.
   * @returns {object} Map of token ID to page ID.
   */
  function cleanPendingLocations(raw) {
    const clean = {};
    if (isRecord(raw)) {
      for (const [tokenId, pageId] of Object.entries(raw)) {
        if (toText(pageId)) {
          clean[tokenId] = toText(pageId);
        }
      }
    }
    return clean;
  }

  /**
   * Keeps the covered-token entries that have a page and saved properties.
   *
   * @param {*} raw Stored covered tokens.
   * @returns {object} Map of token ID to { pageId, saved }.
   */
  function cleanCoveredTokens(raw) {
    const clean = {};
    if (isRecord(raw)) {
      for (const [tokenId, entry] of Object.entries(raw)) {
        if (isRecord(entry) && toText(entry.pageId) && isRecord(entry.saved)) {
          clean[tokenId] = { pageId: toText(entry.pageId), saved: { ...entry.saved } };
        }
      }
    }
    return clean;
  }

  /**
   * Converts any stored state (v1, v2 or damaged) into a clean v2 state.
   *
   * @param {*} raw Stored state.
   * @returns {{state: object, migratedFrom: number|null}} Clean state and the
   *          schema it was migrated from (null when no migration was needed).
   */
  function migrateState(raw) {
    const fresh = createDefaultState();
    if (!isRecord(raw)) {
      return { state: fresh, migratedFrom: null };
    }
    // Any stored state means Hexploration was installed before, so the
    // first-install welcome card is not shown.
    fresh.notices.installed = true;
    if (isRecord(raw.pageHexes) && !isRecord(raw.pages)) {
      return { state: migrateV1(raw, fresh), migratedFrom: 1 };
    }

    fresh.config = mergeConfig(raw.config);
    if (isRecord(raw.pages)) {
      for (const [pageId, page] of Object.entries(raw.pages)) {
        fresh.pages[pageId] = normalisePage(page);
      }
    }
    fresh.pendingLocations = cleanPendingLocations(raw.pendingLocations);
    fresh.lastFill = isRecord(raw.lastFill) ? raw.lastFill : null;
    fresh.coveredTokens = cleanCoveredTokens(raw.coveredTokens);
    fresh.explorers = cleanPendingLocations(raw.explorers);
    if (isRecord(raw.notices)) {
      fresh.notices = { ...raw.notices, installed: true };
    }
    return { state: fresh, migratedFrom: null };
  }

  // ---------------------------------------------------------------------------
  // Persistent state access (Roll20)
  // ---------------------------------------------------------------------------

  let pathIndex = null;

  /**
   * Loads, migrates and validates the persistent state. Call once on ready.
   *
   * @returns {number|null} The schema migrated from, or null.
   */
  function initialiseState() {
    const { state: clean, migratedFrom } = migrateState(state[STATE_KEY]);
    clean.version = SCRIPT_VERSION;
    state[STATE_KEY] = clean;
    pathIndex = null;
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
   * Returns the global configuration.
   *
   * @returns {object} Config.
   */
  function getConfig() {
    return getState().config;
  }

  /**
   * Sets one global configuration value.
   *
   * @param {string} key Config key.
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: *}} Validation result.
   */
  function setConfigValue(key, raw) {
    if (!Object.hasOwn(DEFAULT_CONFIG, key)) {
      return { valid: false };
    }
    const result = validateConfigValue(key, raw);
    if (result.valid) {
      getState().config[key] = result.value;
    }
    return result;
  }

  // Settings on the One-Click settings page.
  const USEROPTION_KEYS = ['hexLayer', 'revealBy', 'language', 'showReadyMessage'];

  /**
   * Converts a One-Click useroption value for setConfigValue. Roll20 sends an
   * unticked checkbox as an empty string, which means off.
   *
   * @param {string} key Setting key.
   * @param {*} raw Useroption value.
   * @returns {*} Value for setConfigValue.
   */
  function useroptionValue(key, raw) {
    return typeof DEFAULT_CONFIG[key] === 'boolean' && toText(raw) === '' ? false : raw;
  }

  /**
   * Imports Roll20 One-Click useroptions into the persisted config.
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
    // useroptions only change when the GM edits them, so remember what was last
    // applied and only re-apply on change; otherwise chat changes would be
    // overwritten on every restart.
    const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    for (const key of USEROPTION_KEYS) {
      if (key in options && options[key] !== applied[key]) {
        setConfigValue(key, useroptionValue(key, options[key]));
        applied[key] = options[key];
      }
    }
    s.notices.useroptions = applied;
  }

  /**
   * Returns a page's stored data.
   *
   * @param {string} pageId Page ID.
   * @param {boolean} [create=false] Create the record when missing.
   * @returns {object|null} Page data.
   */
  function getPageData(pageId, create = false) {
    const s = getState();
    if (!s.pages[pageId] && create) {
      s.pages[pageId] = { hexes: {}, settings: {}, calibration: null, foundPlaces: {} };
    }
    return s.pages[pageId] || null;
  }

  /**
   * Returns the IDs of every page with stored data.
   *
   * @returns {string[]} Page IDs.
   */
  function getPageIds() {
    return Object.keys(getState().pages);
  }

  /**
   * Removes a page's stored data entirely.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function deletePageData(pageId) {
    const s = getState();
    const page = s.pages[pageId];
    if (page && pathIndex) {
      for (const hex of Object.values(page.hexes)) {
        pathIndex.delete(hex.id);
      }
    }
    delete s.pages[pageId];
  }

  /**
   * Returns the settings in force on a page: global config plus page overrides.
   *
   * @param {string} pageId Page ID.
   * @returns {object} Effective settings.
   */
  function getPageSettings(pageId) {
    const page = getPageData(pageId);
    return { ...getConfig(), ...(page ? page.settings : {}) };
  }

  /**
   * Sets a per-page override.
   *
   * @param {string} pageId Page ID.
   * @param {string} key Setting key (must be in PAGE_SETTING_KEYS).
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: *}} Validation result.
   */
  function setPageSetting(pageId, key, raw) {
    if (!PAGE_SETTING_KEYS.includes(key)) {
      return { valid: false };
    }
    const result = validateConfigValue(key, raw);
    if (result.valid) {
      getPageData(pageId, true).settings[key] = result.value;
    }
    return result;
  }

  /**
   * Clears all per-page overrides.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function clearPageSettings(pageId) {
    const page = getPageData(pageId);
    if (page) {
      page.settings = {};
    }
  }

  /**
   * Stores or clears a page's grid calibration.
   *
   * @param {string} pageId Page ID.
   * @param {object|null} calibration Calibration, or null to clear.
   * @returns {void}
   */
  function setCalibration(pageId, calibration) {
    getPageData(pageId, true).calibration = calibration ? { ...calibration } : null;
  }

  // ---------------------------------------------------------------------------
  // Hex records
  // ---------------------------------------------------------------------------

  /**
   * Builds the in-memory path ID index on first use.
   *
   * @returns {Map<string, string[]>} Map of path ID to [pageId, key].
   */
  function getIndex() {
    if (!pathIndex) {
      pathIndex = new Map();
      for (const [pageId, page] of Object.entries(getState().pages)) {
        for (const [key, hex] of Object.entries(page.hexes)) {
          pathIndex.set(hex.id, [pageId, key]);
        }
      }
    }
    return pathIndex;
  }

  /**
   * Returns a hex record.
   *
   * @param {string} pageId Page ID.
   * @param {string} key "row,col" key.
   * @returns {object|null} Hex record.
   */
  function getHex(pageId, key) {
    return getPageData(pageId)?.hexes[key] || null;
  }

  /**
   * Returns every hex record on a page.
   *
   * @param {string} pageId Page ID.
   * @returns {object[]} Hex records.
   */
  function getPageHexes(pageId) {
    const page = getPageData(pageId);
    return page ? Object.values(page.hexes) : [];
  }

  /**
   * Returns the hex record drawn by a path, with its page.
   *
   * @param {string} pathId Path object ID.
   * @returns {{pageId: string, key: string, hex: object}|null} Lookup result.
   */
  function getHexByPathId(pathId) {
    const entry = getIndex().get(pathId);
    if (!entry) {
      return null;
    }
    const [pageId, key] = entry;
    const hex = getHex(pageId, key);
    return hex ? { pageId, key, hex } : null;
  }

  /**
   * Stores a hex record, replacing any record at the same cell.
   *
   * @param {string} pageId Page ID.
   * @param {object} hex Hex record with row and col.
   * @returns {object} The stored record.
   */
  function putHex(pageId, hex) {
    const key = `${hex.row},${hex.col}`;
    const page = getPageData(pageId, true);
    const old = page.hexes[key];
    if (old && old.id !== hex.id) {
      getIndex().delete(old.id);
    }
    page.hexes[key] = hex;
    getIndex().set(hex.id, [pageId, key]);
    return hex;
  }

  /**
   * Removes a hex record (not its Roll20 objects).
   *
   * @param {string} pageId Page ID.
   * @param {string} key "row,col" key.
   * @returns {object|null} The removed record.
   */
  function deleteHexRecord(pageId, key) {
    const page = getPageData(pageId);
    const hex = page?.hexes[key];
    if (!hex) {
      return null;
    }
    delete page.hexes[key];
    getIndex().delete(hex.id);
    return hex;
  }

  // ---------------------------------------------------------------------------
  // Pending locations and undo
  // ---------------------------------------------------------------------------

  /**
   * Returns pending location token IDs on a page (tokens marked as locations
   * before the area under them was filled).
   *
   * @param {string} pageId Page ID.
   * @returns {string[]} Token IDs.
   */
  function getPendingLocations(pageId) {
    return Object.entries(getState().pendingLocations)
      .filter(([, page]) => page === pageId)
      .map(([tokenId]) => tokenId);
  }

  /**
   * Adds or removes a pending location.
   *
   * @param {string} tokenId Token ID.
   * @param {string|null} pageId Page ID, or null to remove.
   * @returns {void}
   */
  function setPendingLocation(tokenId, pageId) {
    const pending = getState().pendingLocations;
    if (pageId) {
      pending[tokenId] = pageId;
    } else {
      delete pending[tokenId];
    }
  }

  /**
   * Returns the record of the last fill, used by undo.
   *
   * @returns {object|null} Last fill record.
   */
  function getLastFill() {
    return getState().lastFill;
  }

  /**
   * Stores or clears the record of the last fill.
   *
   * @param {object|null} record Fill record.
   * @returns {void}
   */
  function setLastFill(record) {
    getState().lastFill = record;
  }

  /**
   * Returns the saved player-visible properties of tokens hidden under hexes.
   *
   * @returns {object} Map of token ID to { pageId, saved }.
   */
  function getCoveredTokens() {
    return getState().coveredTokens;
  }

  /**
   * Returns a page's found places: reticles kept, greyed, after their hex was revealed.
   *
   * @param {string} pageId Page ID.
   * @param {boolean} [create=false] Create the page record when missing.
   * @returns {object} Map of "row,col" to { reticleId, labelId?, name? } (empty when none).
   */
  function getFoundPlaces(pageId, create = false) {
    const page = getPageData(pageId, create);
    if (!page) {
      return {};
    }
    page.foundPlaces ||= {};
    return page.foundPlaces;
  }

  /**
   * Returns the explorer tokens: tokens that reveal hexes whatever they represent.
   *
   * @returns {object} Map of token ID to page ID.
   */
  function getExplorers() {
    return getState().explorers;
  }

  /**
   * Makes a token an explorer, or stops it being one.
   *
   * @param {string} tokenId Token ID.
   * @param {string|null} pageId Page ID, or null to remove.
   * @returns {boolean} True when something changed.
   */
  function setExplorer(tokenId, pageId) {
    const explorers = getExplorers();
    if (pageId) {
      const changed = explorers[tokenId] !== pageId;
      explorers[tokenId] = pageId;
      return changed;
    }
    const had = tokenId in explorers;
    delete explorers[tokenId];
    return had;
  }

  // Aligned buttons (house rule, 2026-12-09), after Blood and Honor 1.1.0
  // (`Blood-and-Honor/src/chat.js`, commit 0fb6754b): every button in a grid or
  // a column of rows has the same width and height and lines up with its
  // neighbours. Each button is a one-cell table with a set height, inside a
  // cell of a fixed width: labels wrap instead of widening a button (never cut
  // short), the height is set once per table from the longest label so a
  // wrapped label does not leave the other buttons shorter, and a row made
  // taller by its label does not stretch the button (live-check fixes 48d4fe63
  // and 528f21ca).

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;

  /** Usable width of a handout, for grids in the Command Deck. */
  const HANDOUT_BODY_PX = 560;

  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  /** The width of the button column in rows of a label and a button. */
  const VALUE_BUTTON_PX = 120;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  // Roll20's handout CSS frames tables and cells, so the table and every cell
  // that is not a button say border:none.
  const BUTTON_TABLE_STYLE =
    'width:100%;border:none;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0';
  const INNER_TABLE_STYLE =
    'width:100%;border:none;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a flag or swatch).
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
    // A flag or swatch stays at the left of its label, with its gap
    const lang = getConfig().language;
    const ltr = needsLtr(b.label, lang) || (b.prefixHtml && isRtl(lang));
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
      ltr ? 'direction:ltr' : '',
    ]
      .filter(Boolean)
      .join(';');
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
      `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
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
        rows.push(`<tr>${buttonCell(row[0], { lines, px: widthPx, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, px: widthPx / columns, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Builds rows of a label with buttons in fixed-width columns at the far
   * edge, so the buttons of every row form straight columns of one
   * width and height. A row may leave a column empty.
   *
   * @param {Array<{label: string, labelHtml?: string, buttons?: Array<object|null|undefined>}>} rows
   *   Rows: label text (escaped), or trusted labelHtml; buttons from button().
   * @param {{widths?: number[], lines?: number}} [layout] Button column widths in pixels, and a
   *   height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const widths = layout.widths || [VALUE_BUTTON_PX];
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
    const side = isRtl(getConfig().language) ? 'left' : 'right';
    const body = rows.map((row) => {
      const label = row.labelHtml ?? escapeHtml(row.label);
      const cells = [
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-${side}:4px;border:none">${label}</td>`,
      ];
      widths.forEach((w, i) => {
        const b = (row.buttons || [])[i];
        cells.push(
          b
            ? buttonCell(b, { lines, px: w, width: `${w}px` })
            : `<td style="width:${w}px;padding:0;border:none"></td>`
        );
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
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

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

  /**
   * Finishes a message: gives its box the text direction of the language in
   * use, and keeps the commands in it left to right. The direction goes last in
   * the style, because it has to win over a card's own text-align.
   *
   * @param {string} style The box's CSS declarations.
   * @param {string} html What is in the box (trusted HTML).
   * @returns {string} HTML string.
   */
  function buildBox(style, html) {
    const lang = getConfig().language;
    const direction = getDirectionStyle(lang);
    const boxStyle = direction ? `${style};${direction}` : style;
    return keepCodeLtr(`<div style="${boxStyle}">${html}</div>`, lang);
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
   * Sends a one-line message whispered to a player (or every GM).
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
    const html = buildBox(style, escapeHtml(message));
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
    const html = buildBox(style, `<strong>${escapeHtml(message)}</strong>${hintHtml}`);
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
    return buildBox(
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
    return buildBox(style, html);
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
    // The whole command reads left to right, with its <name>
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
    const valueAlign = isRtl(getConfig().language) ? 'left' : 'right';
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
    return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds a small colour swatch, shown before a colour's value.
   *
   * @param {string} color CSS colour.
   * @returns {string} HTML string.
   */
  function buildSwatch(color) {
    return `<span style="display:inline-block;width:12px;height:12px;vertical-align:middle;margin-right:4px;border:1px solid #888;background:${escapeHtml(toChatColor(color))}"></span>`;
  }

  /**
   * Builds the hex grid for a page, including any calibration.
   *
   * @param {object} page Roll20 page.
   * @returns {object|null} Grid object, or null when the page has no hex grid.
   */
  function buildPageGrid(page) {
    const pageId = page.get('_id');
    return createGrid({
      gridType: page.get('grid_type'),
      // snapping_increment is 0 when snapping is off; the grid is still drawn at 1 unit.
      scale: Number(page.get('snapping_increment')) || 1,
      jumpgate: isJumpgate(),
      // Set by Jumpgate's map alignment tool.
      offsetX: Number(page.get('grid_offset_x')) || 0,
      offsetY: Number(page.get('grid_offset_y')) || 0,
      calibration: getPageData(pageId)?.calibration || null,
    });
  }

  /**
   * Returns everything needed to work on a page's hexes.
   *
   * @param {string} pageId Page ID.
   * @returns {{ok: true, pageId: string, page: object, grid: object}|{ok: false, reason: string}}
   *          Context, or the reason it is unavailable ('noPage' or 'notHex').
   */
  function getPageContext(pageId) {
    const page = pageId ? getObj('page', pageId) : null;
    if (!page) {
      return { ok: false, reason: 'noPage' };
    }
    const grid = buildPageGrid(page);
    if (!grid) {
      return { ok: false, reason: 'notHex' };
    }
    return { ok: true, pageId, page, grid };
  }

  // Hiding tokens' player-visible details while they are under a hex.
  //
  // Hexes hide the token image, but Roll20 draws nameplates, bars and auras
  // above the foreground layer, so a monster under a hex would still give its
  // position away. While a token's centre is under a covered (not glimpsed) hex,
  // its player-visible flags are switched off; the saved values are restored
  // when it is uncovered, moved out, or the setting is turned off.

  /**
   * Returns true when a token's centre is under a covered hex.
   *
   * @param {object} ctx Page context.
   * @param {object} token Roll20 graphic.
   * @returns {boolean} True when covered.
   */
  function isCovered(ctx, token) {
    if (token.get('layer') !== LAYER_TOKEN || token.get('_subtype') !== 'token') {
      return false;
    }
    const [row, col] = pixelToHex(ctx.grid, Number(token.get('left')), Number(token.get('top')));
    const hex = getHex(ctx.pageId, hexKey(row, col));
    return !!hex && !hex.glimpsed;
  }

  /**
   * Switches a token's player-visible details off, saving their values.
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function hideDetails(token) {
    const covered = getCoveredTokens();
    const id = token.get('_id');
    if (covered[id]) {
      return;
    }
    const saved = {};
    const updates = {};
    for (const prop of COVERED_TOKEN_PROPS) {
      saved[prop] = token.get(prop) === true;
      updates[prop] = false;
    }
    covered[id] = { pageId: token.get('_pageid'), saved };
    token.set(updates);
  }

  /**
   * Restores a token's saved player-visible details.
   *
   * @param {string} tokenId Token ID.
   * @returns {void}
   */
  function restoreDetails(tokenId) {
    const covered = getCoveredTokens();
    const entry = covered[tokenId];
    if (!entry) {
      return;
    }
    delete covered[tokenId];
    const token = getObj('graphic', tokenId);
    if (token) {
      token.set({ ...entry.saved });
    }
  }

  /**
   * Keeps a covered token's details hidden when the GM switches one on while it
   * is covered: the new value is saved for when the token is uncovered.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} prev Previous property values.
   * @returns {void}
   */
  function handleCoveredChange(token, prev) {
    const entry = getCoveredTokens()[token.get('_id')];
    if (!entry || !prev) {
      return;
    }
    const updates = {};
    for (const prop of COVERED_TOKEN_PROPS) {
      if (token.get(prop) === true && prev[prop] !== true) {
        entry.saved[prop] = true;
        updates[prop] = false;
      }
    }
    if (Object.keys(updates).length > 0) {
      token.set(updates);
    }
  }

  /**
   * Hides or restores one token's details to match whether it is covered.
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function refreshToken(token) {
    const ctx = getPageContext(token.get('_pageid'));
    if (getConfig().hideCoveredTokens && ctx.ok && isCovered(ctx, token)) {
      hideDetails(token);
    } else {
      restoreDetails(token.get('_id'));
    }
  }

  /**
   * Hides or restores the details of every token on a page.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function refreshPage(pageId) {
    const ctx = getPageContext(pageId);
    const enabled = getConfig().hideCoveredTokens && ctx.ok;
    const covered = getCoveredTokens();
    for (const token of findObjs({ _type: 'graphic', _pageid: pageId, _subtype: 'token' })) {
      if (enabled && isCovered(ctx, token)) {
        hideDetails(token);
      } else if (covered[token.get('_id')]) {
        restoreDetails(token.get('_id'));
      }
    }
    // Forget tokens that were deleted while hidden.
    for (const [tokenId, entry] of Object.entries(covered)) {
      if (entry.pageId === pageId && !getObj('graphic', tokenId)) {
        delete covered[tokenId];
      }
    }
  }

  /**
   * Restores every hidden token in the game (used when the setting is turned off).
   *
   * @returns {void}
   */
  function restoreAll() {
    for (const tokenId of Object.keys(getCoveredTokens())) {
      restoreDetails(tokenId);
    }
  }

  // Polygon maths for Roll20 drawn shapes. Pure functions only: callers pass
  // plain property objects, so the module can be unit tested in Node.
  //
  // Both kinds of Roll20 path store points relative to their own bounding box
  // and are placed by their centre:
  //   - Legacy `path`: `_path` is a JSON list of SVG-like commands (M, L, Q, C),
  //     placed by left/top, sized by width/height, scaled by scaleX/scaleY.
  //   - Jumpgate `pathv2`: `points` is a JSON list of [x, y] pairs interpreted by
  //     `shape` (pol, free, rec, eli) and placed by x/y. It has no scale.
  // Both can be rotated by `rotation` degrees about their centre.

  const UNIT_PX = 70;
  const ELLIPSE_SEGMENTS = 32;
  const CURVE_SEGMENTS = 8;

  /**
   * Returns the bounding box of a list of points.
   *
   * @param {number[][]} points Array of [x, y].
   * @returns {{left: number, top: number, right: number, bottom: number}} Bounding box.
   */
  function boundingBox(points) {
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const [x, y] of points) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
    return { left, top, right, bottom };
  }

  /**
   * Tests whether a point lies inside a polygon ring (even-odd rule). The ring
   * is treated as closed whether or not its last point repeats the first.
   *
   * @param {number[]} point [x, y].
   * @param {number[][]} ring Array of [x, y].
   * @returns {boolean} True when inside.
   */
  function pointInRing(point, ring) {
    const [x, y] = point;
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (crosses) {
        inside = !inside;
      }
    }
    return inside;
  }

  /**
   * Tests whether a point lies inside any of a shape's rings (even-odd across
   * rings, so a ring drawn inside another makes a hole).
   *
   * @param {number[]} point [x, y].
   * @param {number[][][]} rings Array of rings.
   * @returns {boolean} True when inside.
   */
  function pointInShape(point, rings) {
    let inside = false;
    for (const ring of rings) {
      if (ring.length >= 3 && pointInRing(point, ring)) {
        inside = !inside;
      }
    }
    return inside;
  }

  /**
   * Builds a transform from path-local coordinates to page pixels.
   *
   * @param {object} t Transform values.
   * @returns {(x: number, y: number) => number[]} Point transform.
   */
  function makeTransform({ width, height, cx, cy, scaleX = 1, scaleY = 1, rotation = 0 }) {
    const angle = ((Number(rotation) || 0) * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return (x, y) => {
      const lx = (x - width / 2) * scaleX;
      const ly = (y - height / 2) * scaleY;
      return [cx + lx * cos - ly * sin, cy + lx * sin + ly * cos];
    };
  }

  /**
   * Samples a quadratic Bezier curve.
   *
   * @param {number[]} p0 Start point.
   * @param {number[]} p1 Control point.
   * @param {number[]} p2 End point.
   * @returns {number[][]} Points after the start point.
   */
  function sampleQuadratic(p0, p1, p2) {
    const points = [];
    for (let i = 1; i <= CURVE_SEGMENTS; i++) {
      const t = i / CURVE_SEGMENTS;
      const u = 1 - t;
      points.push([
        u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
        u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
      ]);
    }
    return points;
  }

  /**
   * Samples a cubic Bezier curve.
   *
   * @param {number[]} p0 Start point.
   * @param {number[]} p1 First control point.
   * @param {number[]} p2 Second control point.
   * @param {number[]} p3 End point.
   * @returns {number[][]} Points after the start point.
   */
  function sampleCubic(p0, p1, p2, p3) {
    const points = [];
    for (let i = 1; i <= CURVE_SEGMENTS; i++) {
      const t = i / CURVE_SEGMENTS;
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      points.push([
        a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
        a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
      ]);
    }
    return points;
  }

  /**
   * Converts a Legacy path's command list into rings in path-local coordinates.
   *
   * @param {Array[]} commands Parsed `_path` commands.
   * @returns {number[][][]} Rings.
   */
  function legacyCommandsToRings(commands) {
    const rings = [];
    let ring = [];
    let prevType = null;
    for (const cmd of commands) {
      if (!Array.isArray(cmd)) {
        continue;
      }
      const [type, ...args] = cmd;
      const nums = args.map(Number);
      const prev = ring.at(-1);
      if (type === 'M' && prevType !== 'M') {
        if (ring.length > 0) {
          rings.push(ring);
        }
        ring = [[nums[0], nums[1]]];
      } else if (type === 'L' || type === 'M') {
        // Two consecutive Ms are drawn by Roll20 as a line, so treat the second as L.
        ring.push([nums[0], nums[1]]);
      } else if (type === 'Q' && prev) {
        ring.push(...sampleQuadratic(prev, [nums[0], nums[1]], [nums[2], nums[3]]));
      } else if (type === 'C' && prev) {
        ring.push(...sampleCubic(prev, [nums[0], nums[1]], [nums[2], nums[3]], [nums[4], nums[5]]));
      }
      prevType = type;
    }
    if (ring.length > 0) {
      rings.push(ring);
    }
    return rings;
  }

  /**
   * Returns points approximating an ellipse inside a box.
   *
   * @param {number} width Box width.
   * @param {number} height Box height.
   * @returns {number[][]} Points in box-local coordinates.
   */
  function ellipsePoints(width, height) {
    const points = [];
    for (let i = 0; i < ELLIPSE_SEGMENTS; i++) {
      const angle = (i / ELLIPSE_SEGMENTS) * Math.PI * 2;
      points.push([
        width / 2 + (Math.cos(angle) * width) / 2,
        height / 2 + (Math.sin(angle) * height) / 2,
      ]);
    }
    return points;
  }

  /**
   * Parses a JSON string, returning null on failure.
   *
   * @param {string} text JSON text.
   * @returns {*} Parsed value, or null.
   */
  function safeJson(text) {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  /**
   * Converts a Legacy path's properties into page-space rings.
   *
   * @param {object} props Path properties (_path, left, top, width, height, scaleX, scaleY, rotation).
   * @param {object} [page] Page size in units ({ width, height }) for mapWidth/mapHeight paths.
   * @returns {number[][][]} Rings in page pixels.
   */
  function legacyPathToRings(props, page = {}) {
    const raw = String(props._path || props.path || '')
      .replaceAll('mapWidth', String((Number(page.width) || 0) * UNIT_PX))
      .replaceAll('mapHeight', String((Number(page.height) || 0) * UNIT_PX));
    const commands = safeJson(raw);
    if (!Array.isArray(commands)) {
      return [];
    }
    const transform = makeTransform({
      width: Number(props.width) || 0,
      height: Number(props.height) || 0,
      cx: Number(props.left) || 0,
      cy: Number(props.top) || 0,
      scaleX: Number(props.scaleX) || 1,
      scaleY: Number(props.scaleY) || 1,
      rotation: props.rotation,
    });
    return legacyCommandsToRings(commands).map((ring) => ring.map(([x, y]) => transform(x, y)));
  }

  /**
   * Converts a Jumpgate pathv2's properties into page-space rings.
   *
   * @param {object} props Path properties (points, shape, x, y, rotation).
   * @returns {number[][][]} Rings in page pixels.
   */
  function pathV2ToRings(props) {
    const parsed = safeJson(props.points);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [];
    }
    const raw = parsed
      .filter((p) => Array.isArray(p) && p.length >= 2)
      .map(([x, y]) => [Number(x), Number(y)])
      .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    if (raw.length === 0) {
      return [];
    }

    // Points are normalised so the bounding box starts at 0,0.
    const box = boundingBox(raw);
    const local = raw.map(([x, y]) => [x - box.left, y - box.top]);
    const width = box.right - box.left;
    const height = box.bottom - box.top;

    let ring;
    if (props.shape === 'rec') {
      ring = [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
      ];
    } else if (props.shape === 'eli') {
      ring = ellipsePoints(width, height);
    } else {
      ring = local;
    }

    const transform = makeTransform({
      width,
      height,
      cx: Number(props.x) || 0,
      cy: Number(props.y) || 0,
      rotation: props.rotation,
    });
    return [ring.map(([x, y]) => transform(x, y))];
  }

  /**
   * Converts either kind of path into page-space rings.
   *
   * @param {object} props Path properties including `type` ('path' or 'pathv2').
   * @param {object} [page] Page size in units, for Legacy mapWidth/mapHeight paths.
   * @returns {number[][][]} Rings in page pixels.
   */
  function pathToRings(props, page) {
    if (props.type === 'pathv2') {
      return pathV2ToRings(props);
    }
    return legacyPathToRings(props, page);
  }

  /**
   * Builds the properties for a closed polygon as either kind of path.
   * Points are made relative to their bounding box, and the path is placed by
   * its centre, matching how Roll20 stores both path types.
   *
   * @param {number[][]} points Polygon corners in page pixels.
   * @param {boolean} jumpgate True to build a pathv2, false for a Legacy path.
   * @returns {object} Geometry properties for createObj.
   */
  function polygonPathProps(points, jumpgate) {
    const box = boundingBox(points);
    const width = box.right - box.left;
    const height = box.bottom - box.top;
    const cx = box.left + width / 2;
    const cy = box.top + height / 2;
    const round = (n) => Math.round(n * 1000) / 1000;
    const local = points.map(([x, y]) => [round(x - box.left), round(y - box.top)]);
    const closed = [...local, local[0]];

    if (jumpgate) {
      return {
        shape: 'pol',
        points: JSON.stringify(closed),
        x: cx,
        y: cy,
      };
    }

    const commands = closed.map(([x, y], i) => [i === 0 ? 'M' : 'L', x, y]);
    return {
      _path: JSON.stringify(commands),
      left: cx,
      top: cy,
      width,
      height,
    };
  }

  /**
   * Returns the centroid of a ring's distinct vertices.
   *
   * @param {number[][]} ring Array of [x, y].
   * @returns {number[]} [x, y].
   */
  function ringCentre(ring) {
    const pts = distinctVertices(ring);
    const sum = pts.reduce((acc, [x, y]) => [acc[0] + x, acc[1] + y], [0, 0]);
    return [sum[0] / pts.length, sum[1] / pts.length];
  }

  /**
   * Returns a ring's vertices with a repeated closing point removed.
   *
   * @param {number[][]} ring Array of [x, y].
   * @returns {number[][]} Distinct vertices.
   */
  function distinctVertices(ring) {
    if (ring.length > 1) {
      const first = ring[0];
      const last = ring.at(-1);
      if (Math.abs(first[0] - last[0]) < 0.01 && Math.abs(first[1] - last[1]) < 0.01) {
        return ring.slice(0, -1);
      }
    }
    return ring;
  }

  // Roll20 object access for drawn shapes. Jumpgate games draw `pathv2`
  // objects; Legacy games draw `path` objects. Everything that reads or writes a
  // path goes through this module so the rest of the mod never cares which.

  // Set when the foreground layer turns out to be unavailable, so later hexes
  // go straight to the token layer instead of failing one by one.
  let foregroundUnavailable = false;

  /**
   * Returns a path object of either type by ID.
   *
   * @param {string} id Object ID.
   * @param {string|null} [type] Known type, checked first.
   * @returns {object|null} Roll20 path or pathv2 object.
   */
  function getPathObject(id, type = null) {
    if (!id) {
      return null;
    }
    const types = activePathTypes();
    const order = type && types.includes(type) ? [type, ...types.filter((t) => t !== type)] : types;
    for (const t of order) {
      const obj = getObj(t, id);
      if (obj) {
        return obj;
      }
    }
    return null;
  }

  /**
   * Returns true when a Roll20 object is a path of either type.
   *
   * @param {object} obj Roll20 object.
   * @returns {boolean} True for path and pathv2.
   */
  function isPathObject(obj) {
    return !!obj && PATH_TYPES.includes(obj.get('_type'));
  }

  /**
   * Returns a colour in a form the given path type accepts.
   *
   * @param {string} color Colour from the settings.
   * @param {string} type Path type.
   * @returns {string} Colour to write.
   */
  function pathColor(color, type) {
    return type === PATH_TYPE_V2 ? toPathV2Color(color) : color;
  }

  /**
   * Sets a path's colours, converting them for Jumpgate pathv2 objects.
   *
   * @param {object} obj Roll20 path or pathv2.
   * @param {object} attrs Attributes to set; `fill` and `stroke` are converted.
   * @returns {void}
   */
  function setPathStyle(obj, attrs) {
    const type = obj.get('_type');
    const converted = { ...attrs };
    for (const key of ['fill', 'stroke']) {
      if (key in converted) {
        converted[key] = pathColor(converted[key], type);
      }
    }
    obj.set(converted);
  }

  /**
   * Copies the properties the polygon module needs from a path.
   *
   * @param {object} obj Roll20 path or pathv2.
   * @returns {object} Plain properties including `type`.
   */
  function readPathProps(obj) {
    const type = obj.get('_type');
    const base = {
      type,
      pageId: obj.get('_pageid'),
      layer: obj.get('layer'),
      rotation: obj.get('rotation'),
      fill: obj.get('fill'),
      stroke: obj.get('stroke'),
      stroke_width: obj.get('stroke_width'),
    };
    if (type === PATH_TYPE_V2) {
      return {
        ...base,
        shape: obj.get('shape'),
        points: obj.get('points'),
        x: obj.get('x'),
        y: obj.get('y'),
      };
    }
    return {
      ...base,
      _path: obj.get('_path'),
      left: obj.get('left'),
      top: obj.get('top'),
      width: obj.get('width'),
      height: obj.get('height'),
      scaleX: obj.get('scaleX'),
      scaleY: obj.get('scaleY'),
    };
  }

  /**
   * Returns a path's outline as page-space rings.
   *
   * @param {object} obj Roll20 path or pathv2.
   * @returns {number[][][]} Rings.
   */
  function getPathRings(obj) {
    const props = readPathProps(obj);
    const page = getObj('page', props.pageId);
    return pathToRings(props, page ? { width: page.get('width'), height: page.get('height') } : {});
  }

  /**
   * Recreates a path from properties saved by readPathProps (used by undo).
   *
   * @param {object} props Saved properties.
   * @returns {object|null} New Roll20 object.
   */
  function recreatePath(props) {
    const { type, pageId, ...rest } = props;
    const attrs = { _pageid: pageId };
    for (const [key, value] of Object.entries(rest)) {
      if (value !== undefined && value !== null) {
        attrs[key] = value;
      }
    }
    // A Legacy game cannot create pathv2 objects, and vice versa.
    const createType = type === PATH_TYPE_V2 && !isJumpgate() ? PATH_TYPE_LEGACY : type;
    return createObj(createType, attrs) || null;
  }

  /**
   * Returns the layer new hexes should be drawn on.
   *
   * @returns {string} Roll20 layer.
   */
  function getHexLayer() {
    const setting = getConfig().hexLayer;
    if (setting === 'objects' || foregroundUnavailable) {
      return LAYER_TOKEN;
    }
    return LAYER_FOREGROUND;
  }

  /**
   * Draws a hex outline as a path.
   *
   * The foreground layer is tried first (unless the GM chose the token layer);
   * if the game rejects it, the hex is drawn on the token layer instead and the
   * fallback is remembered for the rest of the session.
   *
   * @param {string} pageId Page ID.
   * @param {number[][]} corners Hex corners in page pixels.
   * @param {object} style Style with fill, stroke and strokeWidth.
   * @returns {{obj: object, fellBack: boolean}|null} New path, or null when it could not be created.
   */
  function createHexPath(pageId, corners, style) {
    const jumpgate = isJumpgate();
    const type = jumpgate ? PATH_TYPE_V2 : PATH_TYPE_LEGACY;
    const geometry = polygonPathProps(corners, jumpgate);
    const attrs = {
      ...geometry,
      _pageid: pageId,
      fill: pathColor(style.fill, type),
      stroke: pathColor(style.stroke, type),
      stroke_width: style.strokeWidth,
      controlledby: '',
    };

    const layer = getHexLayer();
    let obj = createObj(type, { ...attrs, layer });
    if (obj?.get('layer') === layer) {
      return { obj, fellBack: false };
    }

    if (layer === LAYER_FOREGROUND) {
      if (obj) {
        obj.remove();
      }
      foregroundUnavailable = true;
      obj = createObj(type, { ...attrs, layer: LAYER_TOKEN });
      return obj ? { obj, fellBack: true } : null;
    }
    return obj ? { obj, fellBack: false } : null;
  }

  /**
   * Draws a place reticle outline on the GM layer, with no fill.
   *
   * @param {string} pageId Page ID.
   * @param {number[][]} points Outline in page pixels.
   * @param {string} color Stroke colour.
   * @returns {object|null} New path, or null when it could not be created.
   */
  function createReticlePath(pageId, points, color) {
    const jumpgate = isJumpgate();
    const type = jumpgate ? PATH_TYPE_V2 : PATH_TYPE_LEGACY;
    return (
      createObj(type, {
        ...polygonPathProps(points, jumpgate),
        _pageid: pageId,
        layer: LAYER_GM,
        // Jumpgate ignores colour names on pathv2, so "no fill" is a clear #rrggbbaa.
        fill: jumpgate ? '#00000000' : 'transparent',
        stroke: pathColor(color, type),
        stroke_width: RETICLE_STROKE_WIDTH,
        controlledby: '',
      }) || null
    );
  }

  /**
   * Removes a Roll20 object if it still exists.
   *
   * @param {object|null} obj Roll20 object.
   * @returns {void}
   */
  function safeRemove(obj) {
    if (obj) {
      try {
        obj.remove();
      } catch (err) {
        log(`Hexploration: could not remove object: ${err?.message || err}`);
      }
    }
  }

  /**
   * Returns every path of either type on a page.
   *
   * @param {string} pageId Page ID.
   * @returns {object[]} Roll20 path objects.
   */
  function getPagePaths(pageId) {
    return activePathTypes().flatMap((type) => findObjs({ _type: type, _pageid: pageId }));
  }

  /**
   * Returns the path types that can exist in this game. Jumpgate games can
   * hold both (old API-made paths survive); Legacy games only have `path`.
   *
   * @returns {string[]} Path types.
   */
  function activePathTypes() {
    return isJumpgate() ? PATH_TYPES : [PATH_TYPE_LEGACY];
  }

  // Named hexes, hidden places and hidden location tokens or pins.
  //
  // A hex can carry:
  //  - a name, shown to the GM as a label on the GM layer;
  //  - a place reticle: a target drawn on the GM layer over a hidden place. It
  //    stays (greyed) after the place is found, so the GM can see where it was;
  //  - an icon: a token hidden on the GM layer, or a map pin hidden from the
  //    players. A token covering several hexes is an area location: the hexes
  //    around its centre hex link to it, and revealing any of them reveals them all.
  // Names and icons are announced when the hex is revealed, and the icon is
  // shown again.

  // ---------------------------------------------------------------------------
  // Location objects: tokens and pins
  // ---------------------------------------------------------------------------

  /**
   * Returns true when a Roll20 object is a map pin.
   *
   * @param {object} obj Roll20 object.
   * @returns {boolean} True for a pin.
   */
  function isPin(obj) {
    return obj?.get('_type') === OBJECT_PIN;
  }

  /**
   * Returns the page position of a token or pin.
   *
   * @param {object} obj Roll20 graphic or pin.
   * @returns {number[]} [x, y] in page pixels.
   */
  function objectCentre(obj) {
    return isPin(obj)
      ? [Number(obj.get('x')), Number(obj.get('y'))]
      : [Number(obj.get('left')), Number(obj.get('top'))];
  }

  /**
   * Returns the cell under a token's or pin's centre.
   *
   * @param {object} ctx Page context.
   * @param {object} obj Roll20 graphic or pin.
   * @returns {number[]} [row, col].
   */
  function cellOf(ctx, obj) {
    const [x, y] = objectCentre(obj);
    return pixelToHex(ctx.grid, x, y);
  }

  /**
   * Returns a location token or pin by ID.
   *
   * @param {string} id Object ID.
   * @returns {object|null} Roll20 graphic or pin.
   */
  function getLocationObject(id) {
    return getObj(OBJECT_GRAPHIC, id) || getObj(OBJECT_PIN, id) || null;
  }

  /**
   * Returns the token or pin attached to a hex as its icon, if it still exists.
   *
   * @param {object} hex Hex record.
   * @returns {object|null} Roll20 graphic or pin.
   */
  function getHexIcon(hex) {
    if (!hex.iconId) {
      return null;
    }
    return getObj(hex.iconType === OBJECT_PIN ? OBJECT_PIN : OBJECT_GRAPHIC, hex.iconId) || null;
  }

  /**
   * Returns true when a location is hidden from the players: a token on the GM
   * layer, or a pin only the GM sees.
   *
   * @param {object} icon Roll20 graphic or pin.
   * @returns {boolean} True when hidden.
   */
  function isIconHidden(icon) {
    return isPin(icon) ? !toText(icon.get('visibleTo')) : icon.get('layer') === LAYER_GM;
  }

  /**
   * Returns the name announced when a hex is discovered: the icon's name (a
   * pin's title), or the hex's own name.
   *
   * @param {object} hex Hex record.
   * @returns {string} Discovery name (empty when the hex is unnamed).
   */
  function getDiscoveryName(hex) {
    const icon = getHexIcon(hex);
    if (!icon) {
      return toText(hex.name);
    }
    const iconName = toText(icon.get(isPin(icon) ? 'title' : 'name'));
    return iconName || toText(hex.name);
  }

  // ---------------------------------------------------------------------------
  // Name labels
  // ---------------------------------------------------------------------------

  /**
   * Removes a hex's GM-layer name label.
   *
   * @param {object} hex Hex record.
   * @returns {void}
   */
  function removeLabel(hex) {
    if (hex.nameId) {
      getObj('text', hex.nameId)?.remove();
      delete hex.nameId;
    }
  }

  /**
   * Gives a name label a font Jumpgate can draw. A text created through the API
   * without one gets the font "unset", and Jumpgate stops drawing the whole
   * tabletop ("Something Went Wrong") when it meets it. Labels made by 2.0.0 and
   * 2.0.1 have that font.
   *
   * @param {object} text Roll20 text object.
   * @returns {boolean} Whether the font was changed.
   */
  function repairLabelFont(text) {
    const font = toText(text.get('font_family'));
    if (font && font !== 'unset') {
      return false;
    }
    text.set('font_family', LABEL_FONT_FAMILY);
    return true;
  }

  /**
   * Repairs the font of every name label Hexploration knows about.
   *
   * @param {string[]} pageIds Pages with hexes.
   * @returns {number} Number of labels repaired.
   */
  function repairLabelFonts(pageIds) {
    let count = 0;
    for (const pageId of pageIds) {
      const labelIds = [
        ...getPageHexes(pageId).map((hex) => hex.nameId),
        ...Object.values(getFoundPlaces(pageId)).map((place) => place.labelId),
      ];
      for (const id of labelIds) {
        const text = id ? getObj('text', id) : null;
        if (text && repairLabelFont(text)) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * Sets or clears a hex's name and redraws its GM-layer label. Clearing the
   * name also removes the hex's place reticle.
   *
   * @param {object} ctx Page context.
   * @param {object} hex Hex record.
   * @param {string} name New name (empty to clear).
   * @returns {void}
   */
  function setHexName(ctx, hex, name) {
    removeLabel(hex);
    const clean = toText(name).slice(0, MAX_NAME_LENGTH);
    if (!clean) {
      delete hex.name;
      removeReticle(hex);
      return;
    }
    hex.name = clean;
    const [x, y] = hexToPixel(ctx.grid, hex.row, hex.col);
    const label = createObj('text', {
      _pageid: ctx.pageId,
      layer: LAYER_GM,
      left: x,
      top: y,
      text: clean,
      color: getConfig().labelColor,
      font_family: LABEL_FONT_FAMILY,
      font_size: LABEL_FONT_SIZE,
    });
    if (label) {
      hex.nameId = label.get('_id');
    }
  }

  // ---------------------------------------------------------------------------
  // Place reticles
  // ---------------------------------------------------------------------------

  /**
   * Returns the outline of a place reticle: a ring with four ticks pointing in
   * towards the centre, leaving the middle clear for the name label.
   *
   * @param {number} cx Centre x.
   * @param {number} cy Centre y.
   * @param {number} radius Ring radius.
   * @returns {number[][]} Closed outline as [x, y] points.
   */
  function reticlePoints(cx, cy, radius) {
    const points = [];
    const quarter = RETICLE_POINTS / 4;
    for (let i = 0; i < RETICLE_POINTS; i++) {
      const angle = (2 * Math.PI * i) / RETICLE_POINTS;
      const onRing = [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
      points.push(onRing);
      if (i % quarter === 0) {
        const inner = radius * RETICLE_INNER;
        points.push([cx + inner * Math.cos(angle), cy + inner * Math.sin(angle)], onRing);
      }
    }
    return points;
  }

  /**
   * Draws a hex's place reticle on the GM layer, unless it already has one.
   *
   * @param {object} ctx Page context.
   * @param {object} hex Hex record.
   * @returns {boolean} True when a reticle was drawn.
   */
  function drawReticle(ctx, hex) {
    if (hex.reticleId && getPathObject(hex.reticleId)) {
      return false;
    }
    const [x, y] = hexToPixel(ctx.grid, hex.row, hex.col);
    const radius = (Math.min(ctx.grid.colStep, ctx.grid.rowStep) * RETICLE_SIZE) / 2;
    const reticle = createReticlePath(ctx.pageId, reticlePoints(x, y, radius), RETICLE_COLOR);
    if (!reticle) {
      return false;
    }
    hex.reticleId = reticle.get('_id');
    return true;
  }

  /**
   * Removes a hex's place reticle, if it has one.
   *
   * @param {object} hex Hex record.
   * @returns {void}
   */
  function removeReticle(hex) {
    if (hex.reticleId) {
      safeRemove(getPathObject(hex.reticleId));
      delete hex.reticleId;
    }
  }

  /**
   * Makes a hex a hidden place: names it and draws a reticle on the GM layer.
   * An empty name removes the place (and the name).
   *
   * @param {object} ctx Page context.
   * @param {object} hex Hex record.
   * @param {string} name Place name (empty to remove).
   * @returns {void}
   */
  function setHexPlace(ctx, hex, name) {
    setHexName(ctx, hex, name);
    if (hex.name) {
      drawReticle(ctx, hex);
    }
  }

  /**
   * Keeps a hex's place for the GM once the hex is revealed: the reticle turns
   * grey and it and the name label stay on the GM layer. Call before the hex is
   * removed (removing a hex removes its label).
   *
   * @param {string} pageId Page ID.
   * @param {string} key "row,col" key.
   * @param {object} hex Hex record.
   * @returns {boolean} True when the hex was a place.
   */
  function keepFoundPlace(pageId, key, hex) {
    const reticle = hex.reticleId ? getPathObject(hex.reticleId) : null;
    if (!reticle) {
      delete hex.reticleId;
      return false;
    }
    setPathStyle(reticle, { stroke: RETICLE_FOUND_COLOR });
    const place = { reticleId: hex.reticleId };
    if (hex.nameId) {
      place.labelId = hex.nameId;
      getObj('text', hex.nameId)?.set('color', RETICLE_FOUND_COLOR);
    }
    if (hex.name) {
      place.name = hex.name;
    }
    getFoundPlaces(pageId, true)[key] = place;
    delete hex.reticleId;
    delete hex.nameId;
    return true;
  }

  /**
   * Removes found places (reticle and label) from a page.
   *
   * @param {string} pageId Page ID.
   * @param {string[]|null} [keys] Cells to clear; null for every found place.
   * @returns {number} Number removed.
   */
  function removeFoundPlaces(pageId, keys = null) {
    const places = getFoundPlaces(pageId);
    let count = 0;
    for (const key of keys || Object.keys(places)) {
      const place = places[key];
      if (!place) {
        continue;
      }
      safeRemove(getPathObject(place.reticleId));
      if (place.labelId) {
        safeRemove(getObj('text', place.labelId));
      }
      delete places[key];
      count++;
    }
    return count;
  }

  // ---------------------------------------------------------------------------
  // Icons and areas
  // ---------------------------------------------------------------------------

  /**
   * Attaches a token or pin to a hex as its hidden icon. A token goes to the GM
   * layer; a pin is made visible to the GM only.
   *
   * @param {object} hex Hex record.
   * @param {object} obj Roll20 graphic or pin.
   * @returns {void}
   */
  function attachIcon(hex, obj) {
    hex.iconId = obj.get('_id');
    delete hex.iconType;
    delete hex.iconLayer;
    delete hex.iconVisibleTo;
    if (isPin(obj)) {
      hex.iconType = OBJECT_PIN;
      // A pin the players could not see is shown to everyone when found.
      const visibleTo = toText(obj.get('visibleTo'));
      if (visibleTo) {
        hex.iconVisibleTo = visibleTo;
      }
      obj.set('visibleTo', '');
    } else {
      // Remember a layer other than the token layer (such as the map layer), so
      // the token goes back there when it is found. A token already on the GM
      // layer (a v1 white-tower location) comes out on the token layer.
      const previousLayer = obj.get('layer');
      if (ICON_RETURN_LAYERS.includes(previousLayer) && previousLayer !== LAYER_TOKEN) {
        hex.iconLayer = previousLayer;
      }
      obj.set('layer', LAYER_GM);
    }
    setPendingLocation(hex.iconId, null);
  }

  /**
   * Returns the layer a hex's token icon goes back to when it is shown.
   *
   * @param {object} hex Hex record.
   * @returns {string} Roll20 layer.
   */
  function iconReturnLayer(hex) {
    return hex.iconLayer || LAYER_TOKEN;
  }

  /**
   * Shows a hex's icon again: a token returns to its layer, a pin gets its
   * visibility back.
   *
   * @param {object} hex Hex record.
   * @param {object} icon Roll20 graphic or pin.
   * @param {boolean} [found=false] The location was discovered: show the token's name too.
   * @returns {void}
   */
  function showIcon(hex, icon, found = false) {
    if (isPin(icon)) {
      icon.set('visibleTo', hex.iconVisibleTo || PIN_VISIBLE_ALL);
    } else if (found) {
      icon.set({ layer: iconReturnLayer(hex), showname: true });
    } else {
      icon.set('layer', iconReturnLayer(hex));
    }
  }

  /**
   * Links the hexes an area location token covers to the hex at its centre, so
   * revealing any of them reveals them all. Hexes that already belong to another
   * location are left alone. Pins are points and have no area.
   *
   * @param {object} ctx Page context.
   * @param {object} hex Centre hex record (holding the icon).
   * @param {object} obj Roll20 graphic or pin.
   * @returns {number} Number of hexes linked.
   */
  function linkArea(ctx, hex, obj) {
    if (isPin(obj)) {
      return 0;
    }
    const primaryKey = hexKey(hex.row, hex.col);
    const members = hexesUnderToken(
      ctx.grid,
      Number(obj.get('left')),
      Number(obj.get('top')),
      Number(obj.get('width')) || 0,
      Number(obj.get('height')) || 0
    )
      .map(([r, c]) => hexKey(r, c))
      .filter((key) => {
        const member = key === primaryKey ? null : getHex(ctx.pageId, key);
        return member && !member.iconId && !member.areaKey;
      });
    for (const key of members) {
      getHex(ctx.pageId, key).areaKey = primaryKey;
    }
    if (members.length > 0) {
      hex.area = members;
    } else {
      delete hex.area;
    }
    return members.length;
  }

  /**
   * Unlinks an area location's hexes from its centre hex.
   *
   * @param {string} pageId Page ID.
   * @param {object} hex Centre hex record.
   * @returns {void}
   */
  function unlinkArea(pageId, hex) {
    const primaryKey = hexKey(hex.row, hex.col);
    for (const key of hex.area || []) {
      const member = getHex(pageId, key);
      if (member?.areaKey === primaryKey) {
        delete member.areaKey;
      }
    }
    delete hex.area;
  }

  /**
   * Returns the key of the centre hex an area hex belongs to, when that hex
   * still holds a location. A stale link is removed.
   *
   * @param {string} pageId Page ID.
   * @param {object} hex Hex record.
   * @returns {string|null} Centre hex key.
   */
  function areaCentreKey(pageId, hex) {
    if (!hex.areaKey) {
      return null;
    }
    const primary = getHex(pageId, hex.areaKey);
    if (primary?.iconId && primary.area?.includes(hexKey(hex.row, hex.col))) {
      return hex.areaKey;
    }
    delete hex.areaKey;
    return null;
  }

  /**
   * Points a page's area links at the cells its hexes are filed under after a
   * rescan. Links to hexes that are gone are removed.
   *
   * @param {string} pageId Page ID.
   * @param {Map<string, string>} newKeys Old hex key to new hex key, for every hex kept.
   * @returns {void}
   */
  function moveAreaLinks(pageId, newKeys) {
    for (const hex of getPageHexes(pageId)) {
      if (newKeys.has(hex.areaKey)) {
        hex.areaKey = newKeys.get(hex.areaKey);
      } else {
        delete hex.areaKey;
      }
      if (hex.area) {
        hex.area = hex.area.filter((key) => newKeys.has(key)).map((key) => newKeys.get(key));
      }
    }
  }

  /**
   * Removes area links that no longer hold: hexes linked to a centre hex that
   * has gone or lost its location, and centre hexes listing hexes that are gone.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function checkAreaLinks(pageId) {
    for (const hex of getPageHexes(pageId)) {
      if (hex.area) {
        const primaryKey = hexKey(hex.row, hex.col);
        hex.area = hex.area.filter((key) => getHex(pageId, key)?.areaKey === primaryKey);
        if (hex.area.length === 0 || !hex.iconId) {
          unlinkArea(pageId, hex);
        }
      }
    }
    for (const hex of getPageHexes(pageId)) {
      areaCentreKey(pageId, hex);
    }
  }

  /**
   * Detaches a hex's icon and shows it again where it came from.
   *
   * @param {string} pageId Page ID.
   * @param {object} hex Hex record.
   * @param {boolean} [show=true] Show the icon again.
   * @returns {void}
   */
  function detachIcon(pageId, hex, show = true) {
    const icon = getHexIcon(hex);
    if (icon && show) {
      showIcon(hex, icon);
    }
    unlinkArea(pageId, hex);
    delete hex.iconId;
    delete hex.iconType;
    delete hex.iconLayer;
    delete hex.iconVisibleTo;
  }

  /**
   * Returns the hex records on a page keyed by the ID of their icon.
   *
   * @param {string} pageId Page ID.
   * @returns {Map<string, object>} Map of icon ID to hex record.
   */
  function hexesByIcon(pageId) {
    const map = new Map();
    for (const hex of getPageHexes(pageId)) {
      if (hex.iconId) {
        map.set(hex.iconId, hex);
      }
    }
    return map;
  }

  /**
   * Returns location tokens and pins waiting for a hex on a page, keyed by hex
   * cell: those marked with `mark`, plus (as in v1) tokens with the white-tower
   * status marker. Objects already attached to a hex are ignored.
   *
   * @param {object} ctx Page context.
   * @returns {Map<string, object>} Map of "row,col" to Roll20 graphic or pin.
   */
  function findLocationTokens(ctx) {
    const attached = hexesByIcon(ctx.pageId);
    const found = new Map();
    const consider = (obj) => {
      if (!obj || attached.has(obj.get('_id'))) {
        return;
      }
      const [row, col] = cellOf(ctx, obj);
      found.set(hexKey(row, col), obj);
    };

    for (const id of getPendingLocations(ctx.pageId)) {
      const obj = getLocationObject(id);
      if (obj) {
        consider(obj);
      } else {
        setPendingLocation(id, null);
      }
    }
    for (const token of findObjs({ _type: OBJECT_GRAPHIC, _pageid: ctx.pageId })) {
      if (tokenHasMarker(token, LOCATION_MARKER)) {
        consider(token);
      }
    }
    return found;
  }

  /**
   * Marks tokens and pins as hidden locations. One already under a hex is
   * attached immediately; otherwise it waits for the next fill that covers it.
   *
   * @param {object} ctx Page context.
   * @param {object[]} objects Roll20 graphics and pins.
   * @returns {{attached: number, pending: number}} Counts.
   */
  function markLocations(ctx, objects) {
    const attached = hexesByIcon(ctx.pageId);
    let attachedCount = 0;
    let pendingCount = 0;
    for (const obj of objects) {
      if (attached.has(obj.get('_id'))) {
        continue;
      }
      const [row, col] = cellOf(ctx, obj);
      const hex = getHex(ctx.pageId, hexKey(row, col));
      if (hex && !hex.iconId) {
        attachIcon(hex, obj);
        linkArea(ctx, hex, obj);
        attachedCount++;
      } else {
        setPendingLocation(obj.get('_id'), ctx.pageId);
        pendingCount++;
      }
    }
    return { attached: attachedCount, pending: pendingCount };
  }

  /**
   * Stops tokens and pins being hidden locations. Attached ones are shown again.
   *
   * @param {object} ctx Page context.
   * @param {object[]} objects Roll20 graphics and pins.
   * @returns {number} Number unmarked.
   */
  function unmarkLocations(ctx, objects) {
    const attached = hexesByIcon(ctx.pageId);
    const pending = new Set(getPendingLocations(ctx.pageId));
    let count = 0;
    for (const obj of objects) {
      const id = obj.get('_id');
      const hex = attached.get(id);
      if (hex) {
        detachIcon(ctx.pageId, hex);
        count++;
      } else if (pending.has(id)) {
        setPendingLocation(id, null);
        count++;
      }
    }
    return count;
  }

  // Creating, removing and maintaining hexes on a page: fill, inverse fill,
  // conceal, reset, rescan, calibrate and undo.

  /**
   * Returns the hex style from the current config.
   *
   * @returns {{fill: string, stroke: string, strokeWidth: number, maxDistance: number|null}} Style.
   */
  function currentStyle() {
    const config = getConfig();
    return {
      fill: config.fillColor,
      stroke: config.strokeColor,
      strokeWidth: config.strokeWidth,
      maxDistance: config.maxDistance,
    };
  }

  /**
   * Draws one hex and stores its record.
   *
   * @param {object} ctx Page context.
   * @param {number} row Hex row.
   * @param {number} col Hex column.
   * @param {object} style Hex style.
   * @param {object} [extra] Extra record fields (name, iconId…).
   * @returns {{hex: object, fellBack: boolean}|null} New record, or null on failure.
   */
  function drawHex(ctx, row, col, style, extra = {}) {
    const created = createHexPath(ctx.pageId, hexCorners(ctx.grid, row, col), style);
    if (!created) {
      return null;
    }
    const hex = { id: created.obj.get('_id'), type: created.obj.get('_type'), row, col, ...extra };
    if (Number.isInteger(style.maxDistance)) {
      hex.maxDistance = style.maxDistance;
    }
    putHex(ctx.pageId, hex);
    return { hex, fellBack: created.fellBack };
  }

  /**
   * Removes a hex: its record, its path, its name label and its place reticle.
   * Its icon is shown again when `show` is true, otherwise left hidden.
   *
   * @param {string} pageId Page ID.
   * @param {string} key "row,col" key.
   * @param {boolean} [show=false] Show the icon again where it came from.
   * @returns {object|null} The removed record.
   */
  function removeHex(pageId, key, show = false) {
    const hex = deleteHexRecord(pageId, key);
    if (!hex) {
      return null;
    }
    removeLabel(hex);
    removeReticle(hex);
    if (show) {
      detachIcon(pageId, hex);
    }
    safeRemove(getPathObject(hex.id, hex.type));
    return hex;
  }

  /**
   * Forgets a hex whose path is gone, and clears up after it: its name label
   * and place reticle are removed, and its location comes out of hiding. A
   * reticle or location another hex uses is left alone, and so is a location
   * the GM has already shown or moved to another layer.
   *
   * @param {string} pageId Page ID.
   * @param {string} key "row,col" key.
   * @returns {void}
   */
  function forgetHex(pageId, key) {
    const hex = deleteHexRecord(pageId, key);
    if (!hex) {
      return;
    }
    const others = getPageHexes(pageId);
    removeLabel(hex);
    if (!others.some((other) => other.reticleId === hex.reticleId)) {
      removeReticle(hex);
    }
    const icon = getHexIcon(hex);
    const inUse = others.some((other) => other.iconId === hex.iconId);
    detachIcon(pageId, hex, !!icon && isIconHidden(icon) && !inUse);
  }

  /**
   * Returns the cells whose centres lie inside any of the given paths.
   *
   * @param {object} ctx Page context.
   * @param {object[]} paths Roll20 path objects on the page.
   * @returns {number[][]} Array of [row, col], without duplicates.
   */
  function cellsInPaths(ctx, paths) {
    const seen = new Set();
    const cells = [];
    for (const path of paths) {
      const rings = getPathRings(path);
      if (rings.length === 0) {
        continue;
      }
      const box = boundingBox(rings.flat());
      for (const [row, col] of hexesInBox(ctx.grid, box)) {
        const key = hexKey(row, col);
        if (!seen.has(key) && pointInShape(hexToPixel(ctx.grid, row, col), rings)) {
          seen.add(key);
          cells.push([row, col]);
        }
      }
    }
    return cells;
  }

  /**
   * Returns every cell on the page except those inside the given paths.
   *
   * @param {object} ctx Page context.
   * @param {object[]} paths Roll20 path objects to leave uncovered.
   * @returns {number[][]} Array of [row, col].
   */
  function cellsOutsidePaths(ctx, paths) {
    const omit = new Set(cellsInPaths(ctx, paths).map(([r, c]) => hexKey(r, c)));
    const width = Number(ctx.page.get('width')) * 70;
    const height = Number(ctx.page.get('height')) * 70;
    return hexesCoveringPage(ctx.grid, width, height).filter(([r, c]) => !omit.has(hexKey(r, c)));
  }

  /**
   * Records what undo needs to show a location token or pin again.
   *
   * @param {string} pageId Page ID.
   * @param {object} obj Roll20 graphic or pin about to be hidden.
   * @returns {object} Undo entry.
   */
  function iconUndoRecord(pageId, obj) {
    const id = obj.get('_id');
    const pending = getPendingLocations(pageId).includes(id);
    return isPin(obj)
      ? { id, type: 'pin', visibleTo: obj.get('visibleTo') ?? '', pending }
      : { id, layer: obj.get('layer'), pending };
  }

  /**
   * Covers cells with hexes. Existing hexes are restyled rather than replaced,
   * so their names and icons are kept. Location tokens in a covered cell are
   * attached as icons. Work is batched; `onDone` receives a summary.
   *
   * @param {object} ctx Page context.
   * @param {number[][]} cells Cells to cover.
   * @param {object} options Fill options.
   * @param {object[]} [options.paths] Drawn shapes to use up, once the fill can start.
   * @param {string} options.kind Fill kind for undo ('fill', 'fillInverse', 'conceal').
   * @param {(summary: object) => void} options.onDone Completion callback.
   * @returns {{started: boolean, reason?: string}} Whether the fill started.
   */
  function fillCells(ctx, cells, { paths = [], kind, onDone }) {
    if (cells.length > MAX_FILL_HEXES) {
      return { started: false, reason: 'tooMany' };
    }

    const style = currentStyle();
    const locations = findLocationTokens(ctx);
    const record = {
      pageId: ctx.pageId,
      kind,
      time: Date.now(),
      created: [],
      restyled: [],
      icons: [],
      sources: consumeSourcePaths(paths),
    };
    const summary = { created: 0, restyled: 0, icons: 0, failed: 0, fellBack: false };
    // Area locations are linked once every hex of the fill exists.
    const attached = [];

    runInBatches(
      cells,
      BATCH_SIZE,
      ([row, col]) => {
        const key = hexKey(row, col);
        let hex = getHex(ctx.pageId, key);
        const existingPath = hex ? getPathObject(hex.id, hex.type) : null;

        if (hex && existingPath) {
          record.restyled.push({
            key,
            id: hex.id,
            fill: existingPath.get('fill'),
            stroke: existingPath.get('stroke'),
            strokeWidth: existingPath.get('stroke_width'),
            maxDistance: hex.maxDistance ?? null,
            glimpsed: hex.glimpsed === true,
          });
          setPathStyle(existingPath, {
            fill: style.fill,
            stroke: style.stroke,
            stroke_width: style.strokeWidth,
          });
          delete hex.glimpsed;
          if (Number.isInteger(style.maxDistance)) {
            hex.maxDistance = style.maxDistance;
          } else {
            delete hex.maxDistance;
          }
          summary.restyled++;
        } else {
          if (hex) {
            // The record outlived its path (deleted while the API was off).
            deleteHexRecord(ctx.pageId, key);
          }
          const drawn = drawHex(ctx, row, col, style);
          if (!drawn) {
            summary.failed++;
            return;
          }
          hex = drawn.hex;
          summary.fellBack = summary.fellBack || drawn.fellBack;
          record.created.push({ key, id: hex.id });
          summary.created++;
        }

        const obj = locations.get(key);
        if (obj && !hex.iconId) {
          // Remember a Mark Location token or pin so undo can mark it again
          record.icons.push(iconUndoRecord(ctx.pageId, obj));
          attachIcon(hex, obj);
          attached.push([hex, obj]);
          summary.icons++;
        }
      },
      (errors) => {
        for (const [hex, obj] of attached) {
          linkArea(ctx, hex, obj);
        }
        summary.failed += errors;
        setLastFill(record);
        onDone(summary);
      }
    );

    return { started: true };
  }

  /**
   * Removes every hex on a page, returning icons to their own layer. Page
   * settings and calibration are kept.
   *
   * @param {object} ctx Page context.
   * @param {(count: number) => void} onDone Completion callback.
   * @returns {void}
   */
  function clearPage(ctx, onDone) {
    const keys = getPageHexes(ctx.pageId).map((hex) => hexKey(hex.row, hex.col));
    for (const tokenId of getPendingLocations(ctx.pageId)) {
      setPendingLocation(tokenId, null);
    }
    const last = getLastFill();
    if (last?.pageId === ctx.pageId) {
      setLastFill(null);
    }
    removeFoundPlaces(ctx.pageId);
    runInBatches(
      keys,
      BATCH_SIZE,
      (key) => removeHex(ctx.pageId, key, true),
      () => onDone(keys.length)
    );
  }

  /**
   * Finds a hex a fill recorded. Hexes are found by their path, as a rescan can
   * file them under another cell. Fills saved by older versions recorded only
   * the cell of the hexes they restyled.
   *
   * @param {object} record Fill record.
   * @param {{key: string, id?: string}} entry Hex the fill recorded.
   * @returns {{key: string, hex: object}|null} The hex and the cell it is filed under now.
   */
  function findFilledHex(record, { key, id }) {
    if (!id) {
      const hex = getHex(record.pageId, key);
      return hex ? { key, hex } : null;
    }
    const found = getHexByPathId(id);
    return found?.pageId === record.pageId ? found : null;
  }

  /**
   * Removes the hexes a fill created, if they are still the same hexes.
   *
   * @param {object} record Fill record.
   * @returns {number} Number removed.
   */
  function undoCreatedHexes(record) {
    let removed = 0;
    for (const entry of record.created || []) {
      const found = findFilledHex(record, entry);
      if (found) {
        removeHex(record.pageId, found.key, false);
        removed++;
      }
    }
    return removed;
  }

  /**
   * Puts back the style of the hexes a fill restyled.
   *
   * @param {object} record Fill record.
   * @returns {number} Number restored.
   */
  function undoRestyledHexes(record) {
    let restored = 0;
    for (const prev of record.restyled || []) {
      const hex = findFilledHex(record, prev)?.hex;
      const path = hex ? getPathObject(hex.id, hex.type) : null;
      if (!path) {
        continue;
      }
      setPathStyle(path, { fill: prev.fill, stroke: prev.stroke, stroke_width: prev.strokeWidth });
      if (Number.isInteger(prev.maxDistance)) {
        hex.maxDistance = prev.maxDistance;
      } else {
        delete hex.maxDistance;
      }
      if (prev.glimpsed) {
        hex.glimpsed = true;
      }
      restored++;
    }
    return restored;
  }

  /**
   * Shows the location icons a fill hid, and marks them again when they were
   * waiting for a fill.
   *
   * @param {object} record Fill record.
   * @returns {void}
   */
  function undoHiddenIcons(record) {
    for (const { id, type, layer, visibleTo, pending } of record.icons || []) {
      const obj = getObj(type === 'pin' ? 'pin' : 'graphic', id);
      if (!obj) {
        continue;
      }
      for (const hex of getPageHexes(record.pageId)) {
        if (hex.iconId === id) {
          detachIcon(record.pageId, hex, false);
        }
      }
      if (type === 'pin') {
        obj.set('visibleTo', visibleTo ?? '');
      } else {
        obj.set('layer', layer || LAYER_TOKEN);
      }
      // Hiding it used up its Mark Location; mark it again so the next fill hides it
      if (pending) {
        setPendingLocation(id, record.pageId);
      }
    }
  }

  /**
   * Reverses the last fill: removes the hexes it created, restores the style
   * of hexes it restyled, returns icons it hid, and redraws the polygons it used.
   *
   * @returns {{ok: boolean, reason?: string, removed?: number, restored?: number, pageId?: string}} Result.
   */
  function undoLastFill() {
    const record = getLastFill();
    if (!record) {
      return { ok: false, reason: 'nothingToUndo' };
    }
    setLastFill(null);
    if (!getObj('page', record.pageId)) {
      return { ok: false, reason: 'noPage' };
    }
    const removed = undoCreatedHexes(record);
    const restored = undoRestyledHexes(record);
    undoHiddenIcons(record);
    for (const props of record.sources || []) {
      recreatePath(props);
    }
    return { ok: true, removed, restored, pageId: record.pageId };
  }

  /**
   * Captures the polygons used for a fill so undo can redraw them, then deletes them.
   *
   * @param {object[]} paths Roll20 path objects.
   * @returns {object[]} Saved properties.
   */
  function consumeSourcePaths(paths) {
    // A selected path may itself be a hex; only plain drawings are consumed.
    const drawings = paths.filter((path) => !getHexByPathId(path.get('_id')));
    const sources = drawings.map(readPathProps);
    for (const path of drawings) {
      safeRemove(path);
    }
    return sources;
  }

  /**
   * Returns the cell whose centre a point is on, or very near.
   *
   * @param {object} ctx Page context.
   * @param {number[]} point [x, y].
   * @returns {number[]|null} [row, col], or null when the point is off every centre.
   */
  function cellCentredOn(ctx, [x, y]) {
    const [row, col] = pixelToHex(ctx.grid, x, y);
    const [cx, cy] = hexToPixel(ctx.grid, row, col);
    const distance = Math.hypot(x - cx, y - cy);
    return distance <= ctx.grid.colStep * RESCAN_CENTRE_TOLERANCE ? [row, col] : null;
  }

  /**
   * Returns the hex a path draws, judged by its shape: a six-cornered polygon
   * centred on a hex cell and roughly the size of a hex.
   *
   * @param {object} ctx Page context.
   * @param {object} path Roll20 path object.
   * @returns {number[]|null} [row, col], or null when the path is not a hex.
   */
  function matchHexShape(ctx, path) {
    const rings = getPathRings(path);
    if (rings.length !== 1) {
      return null;
    }
    const vertices = distinctVertices(rings[0]);
    if (vertices.length !== 6) {
      return null;
    }
    const cell = cellCentredOn(ctx, ringCentre(vertices));
    if (!cell) {
      return null;
    }
    const [row, col] = cell;
    const actual = boundingBox(vertices);
    const expected = boundingBox(hexCorners(ctx.grid, row, col));
    const ratioW = (actual.right - actual.left) / (expected.right - expected.left);
    const ratioH = (actual.bottom - actual.top) / (expected.bottom - expected.top);
    if (ratioW < 0.75 || ratioW > 1.25 || ratioH < 0.75 || ratioH > 1.25) {
      return null;
    }
    return [row, col];
  }

  /**
   * Forgets a hex's label, icon and reticle when they were deleted by hand.
   *
   * @param {string} pageId Page ID.
   * @param {object} hex Hex record.
   * @returns {void}
   */
  function dropBrokenLinks(pageId, hex) {
    if (hex.nameId && !getObj('text', hex.nameId)) {
      delete hex.nameId;
    }
    if (hex.iconId && !getHexIcon(hex)) {
      detachIcon(pageId, hex, false);
    }
    if (hex.reticleId && !getPathObject(hex.reticleId)) {
      delete hex.reticleId;
    }
  }

  /**
   * Decides which cell everything filed on a page ends up under. Everything
   * moves at once, so a whole run can shift along and neighbours can swap. Only
   * something whose new cell is kept by another stays where it is.
   *
   * @param {Map<string, string>} wanted Current key to the key it should have.
   * @returns {Map<string, string>} Current key to the key it gets.
   */
  function settleKeys(wanted) {
    const movers = new Map();
    const staying = [];
    for (const [key, target] of wanted) {
      if (key === target || movers.has(target)) {
        staying.push(key);
      } else {
        movers.set(target, key);
      }
    }
    // Whatever wanted the cell of something that stays has to stay as well.
    const settled = new Map();
    while (staying.length > 0) {
      const key = staying.pop();
      settled.set(key, key);
      if (movers.has(key)) {
        staying.push(movers.get(key));
        movers.delete(key);
      }
    }
    for (const [target, key] of movers) {
      settled.set(key, target);
    }
    return settled;
  }

  /**
   * Rescan step 1: checks the stored records against the page. Drops records
   * whose path is gone and broken label/icon links, and re-files hexes whose
   * cell changed (after calibration), with the area links between them.
   *
   * @param {object} ctx Page context.
   * @param {object} counts Counts to update (kept, dropped, moved).
   * @returns {void}
   */
  function rescanRecords(ctx, counts) {
    const wanted = new Map();
    for (const hex of Object.values(getPageData(ctx.pageId, true).hexes)) {
      const key = hexKey(hex.row, hex.col);
      const path = getPathObject(hex.id, hex.type);
      if (!path) {
        forgetHex(ctx.pageId, key);
        counts.dropped++;
        continue;
      }
      hex.type = path.get('_type');
      dropBrokenLinks(ctx.pageId, hex);
      const cell = matchHexShape(ctx, path);
      wanted.set(key, cell ? hexKey(cell[0], cell[1]) : key);
    }

    const settled = settleKeys(wanted);
    const moves = [...settled].filter(([from, to]) => from !== to);
    const moving = moves.map(([from, to]) => [deleteHexRecord(ctx.pageId, from), to]);
    for (const [hex, to] of moving) {
      const [row, col] = parseHexKey(to);
      putHex(ctx.pageId, { ...hex, row, col });
    }
    moveAreaLinks(ctx.pageId, settled);
    counts.moved += moves.length;
    counts.kept += settled.size - moves.length;
  }

  /**
   * Rescan step 2: adopts hex-shaped paths the Mod does not know about
   * (duplicated pages, Legacy games copied to Jumpgate).
   *
   * @param {object} ctx Page context.
   * @returns {number} Number adopted.
   */
  function rescanAdoptPaths(ctx) {
    let adopted = 0;
    for (const path of getPagePaths(ctx.pageId)) {
      const id = path.get('_id');
      if (getHexByPathId(id)) {
        continue;
      }
      const cell = matchHexShape(ctx, path);
      if (!cell || getHex(ctx.pageId, hexKey(cell[0], cell[1]))) {
        continue;
      }
      putHex(ctx.pageId, { id, type: path.get('_type'), row: cell[0], col: cell[1] });
      adopted++;
    }
    return adopted;
  }

  /**
   * Returns the IDs a page's hexes link to in one field.
   *
   * @param {string} pageId Page ID.
   * @param {string} field 'nameId' or 'iconId'.
   * @returns {Set<string>} Linked IDs.
   */
  function linkedIds(pageId, field) {
    return new Set(
      getPageHexes(pageId)
        .map((hex) => hex[field])
        .filter(Boolean)
    );
  }

  /**
   * Rescan step 3: re-links GM-layer labels sitting on hex centres.
   *
   * @param {object} ctx Page context.
   * @returns {number} Number re-linked.
   */
  function rescanLabels(ctx) {
    const linked = linkedIds(ctx.pageId, 'nameId');
    for (const place of Object.values(getFoundPlaces(ctx.pageId))) {
      linked.add(place.labelId);
    }
    let count = 0;
    for (const text of findObjs({ _type: 'text', _pageid: ctx.pageId, layer: LAYER_GM })) {
      if (linked.has(text.get('_id'))) {
        continue;
      }
      const x = Number(text.get('left'));
      const y = Number(text.get('top'));
      const [row, col] = pixelToHex(ctx.grid, x, y);
      const [cx, cy] = hexToPixel(ctx.grid, row, col);
      const hex = getHex(ctx.pageId, hexKey(row, col));
      if (hex && !hex.nameId && Math.hypot(x - cx, y - cy) <= RESCAN_LABEL_TOLERANCE) {
        repairLabelFont(text);
        hex.nameId = text.get('_id');
        hex.name = String(text.get('text') || '').trim() || hex.name;
        count++;
      }
    }
    return count;
  }

  /**
   * Rescan step 4: re-links hidden white-tower icons.
   *
   * @param {object} ctx Page context.
   * @returns {number} Number re-linked.
   */
  function rescanIcons(ctx) {
    const linked = linkedIds(ctx.pageId, 'iconId');
    let count = 0;
    for (const token of findObjs({ _type: 'graphic', _pageid: ctx.pageId, layer: LAYER_GM })) {
      if (linked.has(token.get('_id')) || !tokenHasMarker(token, LOCATION_MARKER)) {
        continue;
      }
      const [row, col] = pixelToHex(ctx.grid, token.get('left'), token.get('top'));
      const hex = getHex(ctx.pageId, hexKey(row, col));
      if (hex && !hex.iconId) {
        hex.iconId = token.get('_id');
        count++;
      }
    }
    return count;
  }

  /**
   * Rescan step 5: forgets found places whose reticle was deleted by hand, and
   * re-files the others under the cells their reticles are in.
   *
   * @param {object} ctx Page context.
   * @returns {void}
   */
  function rescanFoundPlaces(ctx) {
    const places = getFoundPlaces(ctx.pageId);
    const wanted = new Map();
    for (const [key, place] of Object.entries(places)) {
      const reticle = getPathObject(place.reticleId);
      if (!reticle) {
        if (place.labelId) {
          safeRemove(getObj('text', place.labelId));
        }
        delete places[key];
        continue;
      }
      const box = boundingBox(getPathRings(reticle).flat());
      const cell = cellCentredOn(ctx, [(box.left + box.right) / 2, (box.top + box.bottom) / 2]);
      wanted.set(key, cell ? hexKey(cell[0], cell[1]) : key);
    }

    const settled = [...settleKeys(wanted)].map(([from, to]) => [places[from], to]);
    for (const key of wanted.keys()) {
      delete places[key];
    }
    for (const [place, to] of settled) {
      places[to] = place;
    }
  }

  /**
   * Rebuilds a page's hex list from what is actually on the page:
   *  - drops records whose path is gone, and label/icon links that are broken;
   *  - re-files hexes whose cell changed (after calibration);
   *  - adopts hex-shaped paths the mod does not know about (duplicated pages,
   *    Legacy games copied to Jumpgate);
   *  - re-links GM-layer labels and white-tower icons sitting on hexes.
   *
   * @param {object} ctx Page context.
   * @returns {{kept: number, dropped: number, moved: number, adopted: number, labels: number, icons: number}} Counts.
   */
  function rescanPage(ctx) {
    const counts = { kept: 0, dropped: 0, moved: 0, adopted: 0, labels: 0, icons: 0 };
    rescanRecords(ctx, counts);
    counts.adopted = rescanAdoptPaths(ctx);
    counts.labels = rescanLabels(ctx);
    counts.icons = rescanIcons(ctx);
    checkAreaLinks(ctx.pageId);
    rescanFoundPlaces(ctx);
    return counts;
  }

  /**
   * Calibrates a page's grid from tokens snapped to hex centres, then rescans
   * so existing hexes are filed under their corrected cells.
   *
   * @param {object} ctx Page context.
   * @param {object[]} tokens One or two Roll20 graphics.
   * @returns {{ok: boolean, calibration?: object, counts?: object}} Result.
   */
  function calibratePage(ctx, tokens) {
    const points = tokens.slice(0, 2).map((t) => [Number(t.get('left')), Number(t.get('top'))]);
    // Calibrate against the uncalibrated profile so repeated calibration does not drift.
    const previous = getPageData(ctx.pageId)?.calibration;
    setCalibration(ctx.pageId, null);
    const base = buildPageGrid(ctx.page);
    const calibration = calibrateGrid(base, points);
    if (!calibration) {
      setCalibration(ctx.pageId, previous);
      return { ok: false };
    }
    setCalibration(ctx.pageId, calibration);
    const fresh = { ...ctx, grid: buildPageGrid(ctx.page) };
    return { ok: true, calibration, counts: rescanPage(fresh) };
  }

  /**
   * Clears a page's calibration and rescans.
   *
   * @param {object} ctx Page context.
   * @returns {object} Rescan counts.
   */
  function resetCalibration(ctx) {
    setCalibration(ctx.pageId, null);
    return rescanPage({ ...ctx, grid: buildPageGrid(ctx.page) });
  }

  /**
   * Forgets stored hexes whose paths no longer exist, on every page. Run on
   * startup, since paths deleted while the API was off fire no events.
   *
   * @returns {{dropped: number, pages: number}} Counts.
   */
  function pruneMissingHexes() {
    let dropped = 0;
    let pages = 0;
    for (const pageId of getPageIds()) {
      if (!getObj('page', pageId)) {
        dropped += getPageHexes(pageId).length;
        deletePageData(pageId);
        pages++;
        continue;
      }
      for (const hex of getPageHexes(pageId)) {
        if (!getPathObject(hex.id, hex.type)) {
          forgetHex(pageId, hexKey(hex.row, hex.col));
          dropped++;
        }
      }
      checkAreaLinks(pageId);
    }
    return { dropped, pages };
  }

  // Journal handouts: the Help handout and the Command Deck.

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
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
    descRtl: `color:${COLOR_MUTED};font-size:0.85em;margin:0 8px 4px 0;`,
  };

  // The text that names each handout after "Hexploration - ".
  const HANDOUT_NAME_KEYS = { help: 'buttons.help', deck: 'buttons.deck' };
  const ENGLISH_HANDOUT_NAMES = { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME };

  /**
   * Returns a handout's name in a language, such as "Hexploration - Hilfe".
   *
   * @param {'help'|'deck'} kind Which handout.
   * @param {string} [locale] Locale code; the GM's language when left out.
   * @returns {string} Handout name.
   */
  function handoutName(kind, locale = getConfig().language) {
    return `${SCRIPT_NAME} - ${t(HANDOUT_NAME_KEYS[kind], getLocale(locale))}`;
  }

  /**
   * Returns every name a handout may have, in any language.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @returns {Set<string>} Handout names.
   */
  function knownHandoutNames(kind) {
    return new Set([
      ENGLISH_HANDOUT_NAMES[kind],
      ...SUPPORTED_LOCALES.map((locale) => handoutName(kind, locale)),
    ]);
  }

  /**
   * Builds a handout's header: the title and a line of small print under it
   * (both escaped). The Mod's icon is the handout's journal avatar, which Roll20
   * shows above the notes and in the Journal list, so the header does not repeat it.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML string.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  // Width of the Languages table's code column, used to size its buttons.
  const LOCALE_CODE_PX = 90;

  /**
   * Builds a language's code cell in the Languages table: a button that
   * switches to that language, highlighted for the language in use. Every
   * code button fills the column's width and has the same one-line height.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale in use.
   * @returns {string} HTML table holding the button.
   */
  function buildLocaleButton(locale, current) {
    const command = `${COMMAND} set language ${locale.code}`;
    const code = button(locale.code, command, {
      primary: locale.code === current,
      prefixHtml: buildLocaleFlag(locale),
    });
    return buildButtonGrid([code], 1, LOCALE_CODE_PX);
  }

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function table(headings, rows, lang) {
    // A heading starts the line, over its column
    const th = isRtl(lang) ? `${STYLE.th}text-align:right;` : STYLE.th;
    const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
    const body = rows
      .map((cells) => cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join(''))
      .map((cellsHtml) => `<tr>${cellsHtml}</tr>`)
      .join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a paragraph list from a translated array.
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
    const code = (text) =>
      `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
    const section = (key, body) => {
      const heading = h(`${key}.heading`);
      return `<h2 style="${STYLE.h2}">${heading}</h2>${body}`;
    };

    const commands = [
      ['', 'menu'],
      ['fill', 'fill'],
      ['fill inverse', 'fillInverse'],
      ['undo', 'undo'],
      ['reveal', 'reveal'],
      ['reveal page', 'revealPage'],
      ['conceal', 'conceal'],
      ['explore', 'explore'],
      ['reset page', 'resetPage'],
      ['name <text>', 'name'],
      ['mark', 'mark'],
      ['unmark', 'unmark'],
      ['place <name>', 'place'],
      ['explorer', 'explorer'],
      ['explorer off', 'explorerOff'],
      ['set <setting> <value>', 'set'],
      ['page set <setting> <value>', 'pageSet'],
      ['page clear', 'pageClear'],
      ['rescan', 'rescan'],
      ['calibrate', 'calibrate'],
      ['calibrate reset', 'calibrateReset'],
      ['status', 'status'],
      ['journal rebuild', 'journal'],
      ['help', 'help'],
    ].map(([cmd, key]) => [code(`${COMMAND} ${cmd}`.trim()), escapeHtml(t(`help.${key}`, lang))]);

    const settings = Object.keys(DEFAULT_CONFIG).map((key) => [
      code(key),
      escapeHtml(t(`settings.${key}.label`, lang)),
      escapeHtml(t(`settings.${key}.desc`, lang)) +
        (PAGE_SETTING_KEYS.includes(key) ? ` <em>${h('settings.perPage')}</em>` : ''),
    ]);

    const legacyCommands = [
      ['!hexploration_showMenuMain', `${COMMAND}`],
      ['!hexploration_fillPoly', `${COMMAND} fill`],
      ['!hexploration_fillInversePoly', `${COMMAND} fill inverse`],
      ['!hexploration_hexModifyProperty name&&…', `${COMMAND} name …`],
      ['!hexploration_configModifyProperty …', `${COMMAND} set …`],
    ].map(([v1, v2]) => [code(v1), code(v2)]);

    const locales = LOCALE_DEFINITIONS.map((locale) => [
      buildLocaleButton(locale, lang),
      escapeHtml(locale.name),
      escapeHtml(locale.nativeName || locale.name),
    ]);
    const { original, maintainer } = AUTHOR_LINKS;

    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(`⬢ ${SCRIPT_NAME} ⬢`, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p><p style="${STYLE.p}">${link(DEMO_GIF_URL, t('handout.overview.demo', lang))}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p><p style="${STYLE.p}">${h('commands.mods')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('revealing', list(raw('revealing.points')))}
    ${section('locations', list(raw('locations.points')))}
    ${section('places', list(raw('places.points')))}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('jumpgate', list(raw('jumpgate.points')))}
    ${section('upgrading', `${list(raw('upgrading.points'))}${table([t('handout.upgrading.colV1', lang), t('handout.upgrading.colV2', lang)], legacyCommands, lang)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')}</p><p style="${STYLE.p}">${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colLanguage', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.marketplace, t('handout.credits.marketplace', lang))}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       <p style="${STYLE.p}">${h('credits.support')}</p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: handoutName('deck', lang) })}</div>
  </div>`;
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
    const btn = (key, cmd, dark = false) =>
      button(tr(`buttons.${key}`), `${COMMAND} ${cmd}`.trim(), { primary: !dark });
    const namePrompt = `name ?{${tr('prompts.name')}}`;
    const placePrompt = `place ?{${tr('prompts.place')}}`;
    const descStyle = isRtl(lang) ? STYLE.descRtl : STYLE.desc;
    const group = (titleKey, descKey, buttons) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${descStyle}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, 3, HANDOUT_BODY_PX)}`;

    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(`⬢ ${SCRIPT_NAME} ⬢`, `${tr('buttons.deck')} • v${SCRIPT_VERSION}`)}
    ${group('menu.draw', 'deck.drawDesc', [btn('fill', 'fill'), btn('fillInverse', 'fill inverse'), btn('undo', 'undo', true)])}
    ${group('menu.reveal', 'deck.revealDesc', [btn('reveal', 'reveal'), btn('conceal', 'conceal'), btn('explore', 'explore'), btn('revealPage', 'reveal page', true), btn('resetPage', 'reset page', true)])}
    ${group('menu.locations', 'deck.placesDesc', [btn('mark', 'mark'), btn('unmark', 'unmark', true), btn('name', namePrompt), btn('place', placePrompt), btn('explorer', 'explorer'), btn('explorerOff', 'explorer off', true)])}
    ${group('menu.tools', 'deck.toolsDesc', [btn('settings', 'set', true), btn('pageSettings', 'page', true), btn('status', 'status', true), btn('rescan', 'rescan', true), btn('calibrate', 'calibrate', true), btn('calibrateReset', 'calibrate reset', true), btn('help', 'help', true), btn('menu', '', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: handoutName('help', lang) }))}</div>
  </div>`;
  }

  /**
   * Creates or updates a handout under its name in the GM's language. The
   * handout is found under its name in any language, and renamed; copies are
   * removed.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @param {string} html Handout notes HTML.
   * @param {string} lang Locale code.
   * @returns {void}
   */
  function upsertHandout(kind, html, lang) {
    const name = handoutName(kind, lang);
    const known = knownHandoutNames(kind);
    const existing = findObjs({ _type: 'handout' })
      .filter((handout) => known.has(handout.get('name')))
      .sort((a, b) => Number(b.get('name') === name) - Number(a.get('name') === name));
    const [primary, ...duplicates] = existing;
    const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
    if (!handout) {
      return;
    }
    handout.set('name', name);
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
   * Creates or refreshes the Help and Command Deck handouts in the current language.
   *
   * @returns {void}
   */
  function installHandouts() {
    const lang = getConfig().language;
    upsertHandout('help', buildHelpHtml(lang), lang);
    upsertHandout('deck', buildDeckHtml(lang), lang);
  }

  // Revealing hexes: when tokens move, from GM commands, and through the public API.

  /**
   * Returns true when a token should reveal hexes under the page's settings.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} settings Effective page settings.
   * @returns {boolean} True when the token reveals.
   */
  function tokenReveals(token, settings) {
    if (!token || token.get('_subtype') !== 'token') {
      return false;
    }
    // An explorer (a house, wagon or ship token) reveals whatever it represents.
    if (getExplorers()[token.get('_id')]) {
      return EXPLORER_LAYERS.includes(token.get('layer'));
    }
    if (token.get('layer') !== LAYER_TOKEN) {
      return false;
    }
    switch (settings.revealBy) {
      case 'all':
        return true;
      case 'characters':
        return !!token.get('represents');
      default:
        return getTokenControllers(token).some((id) => id === 'all' || !playerIsGM(id));
    }
  }

  /**
   * Announces a discovered location.
   *
   * @param {object} ctx Page context.
   * @param {object} hex Hex record (before removal).
   * @param {string} name Location name.
   * @param {string} imgsrc Icon image URL (may be empty).
   * @param {object} settings Effective page settings.
   * @returns {void}
   */
  function announceDiscovery(ctx, hex, name, imgsrc, settings) {
    if (name && settings.announce !== 'off') {
      const lang = getConfig().language;
      const img = imgsrc
        ? `<div style="text-align:center"><img src="${escapeHtml(imgsrc)}" style="max-height:48px;max-width:48px"></div>`
        : '';
      const direction = needsLtr(name, lang) ? ';direction:ltr' : '';
      const html = buildCard(
        t('discovery.title', lang),
        `${img}<div style="text-align:center;font-weight:bold;font-size:1.1em${direction}">${escapeHtml(name)}</div>`
      );
      const prefix = settings.announce === 'gm' ? '/w gm ' : '';
      sendChat(SCRIPT_NAME, `${prefix}${html}`);
    }
    if (name && settings.pingDiscoveries) {
      const [x, y] = hexToPixel(ctx.grid, hex.row, hex.col);
      sendPing(x, y, ctx.pageId, null, true);
    }
  }

  /**
   * Reveals one hex: removes it and its label, shows its icon, and announces
   * it when named.
   *
   * @param {object} ctx Page context.
   * @param {string} key "row,col" key.
   * @param {object} settings Effective page settings.
   * @param {object} [options] Options.
   * @param {number} [options.distance=0] Distance from the revealing token (for maxDistance).
   * @param {boolean} [options.announce=true] Announce named discoveries.
   * @returns {boolean} True when a hex was revealed.
   */
  function revealHex(ctx, key, settings, { distance = 0, announce = true } = {}) {
    const hit = getHex(ctx.pageId, key);
    if (!hit) {
      return false;
    }
    if (distance > 0 && Number.isInteger(hit.maxDistance) && distance > hit.maxDistance) {
      return false;
    }

    // A hex of an area location reveals the whole area, from its centre hex.
    const centreKey = areaCentreKey(ctx.pageId, hit) || key;
    const hex = getHex(ctx.pageId, centreKey);
    const name = getDiscoveryName(hex);
    const icon = getHexIcon(hex);
    const imgsrc = icon && !isPin(icon) ? toText(icon.get('imgsrc')) : '';
    for (const memberKey of hex.area || []) {
      const member = getHex(ctx.pageId, memberKey);
      if (member?.areaKey === centreKey) {
        keepFoundPlace(ctx.pageId, memberKey, member);
        removeHex(ctx.pageId, memberKey, false);
      }
    }
    keepFoundPlace(ctx.pageId, centreKey, hex);
    removeHex(ctx.pageId, centreKey, false);
    if (icon) {
      showIcon(hex, icon, true);
    }
    if (announce) {
      announceDiscovery(ctx, hex, name, imgsrc, settings);
    }
    return true;
  }

  /**
   * Turns a hex see-through (glimpse mode) without revealing it.
   *
   * @param {object} ctx Page context.
   * @param {string} key "row,col" key.
   * @param {number} distance Distance from the revealing token.
   * @returns {boolean} True when the hex changed.
   */
  function glimpseHex(ctx, key, distance) {
    const hex = getHex(ctx.pageId, key);
    if (!hex) {
      return false;
    }
    const path = getPathObject(hex.id, hex.type);
    if (!path) {
      return false;
    }
    const fill = pathColor(getConfig().glimpseColor, path.get('_type'));
    if (hex.glimpsed) {
      // Versions before this fix marked Jumpgate hexes as glimpsed without
      // changing their colour; repaint them when they are seen again.
      if (path.get('fill') !== fill) {
        path.set('fill', fill);
      }
      return false;
    }
    if (Number.isInteger(hex.maxDistance) && distance > hex.maxDistance) {
      return false;
    }
    path.set('fill', fill);
    hex.glimpsed = true;
    return true;
  }

  /**
   * Returns true when line of sight from one hex to another is blocked by a
   * covered hex. Glimpsed hexes have been seen through, so they do not block.
   *
   * @param {object} ctx Page context.
   * @param {number[]} from [row, col].
   * @param {number[]} to [row, col].
   * @returns {boolean} True when blocked.
   */
  function isBlocked(ctx, from, to) {
    return hexesBetween(ctx.grid, from, to).some(([r, c]) => {
      const hex = getHex(ctx.pageId, hexKey(r, c));
      return hex && !hex.glimpsed;
    });
  }

  /**
   * Parses a token's lastmove into points.
   *
   * @param {string} lastmove Roll20 lastmove ("x1,y1,x2,y2,…").
   * @returns {number[][]} Array of [x, y].
   */
  function parseLastMove(lastmove) {
    const nums = toText(lastmove)
      .split(',')
      .map(Number)
      .filter((n) => Number.isFinite(n));
    const points = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      points.push([nums[i], nums[i + 1]]);
    }
    return points;
  }

  /**
   * Returns the cells a token passed through on its last move, in order, plus
   * every cell it now covers.
   *
   * @param {object} ctx Page context.
   * @param {object} token Roll20 graphic.
   * @param {object|null} prev Previous token properties, when known.
   * @param {boolean} followPath Include the route travelled.
   * @returns {number[][]} Array of [row, col], without duplicates.
   */
  function travelledCells(ctx, token, prev, followPath) {
    const current = [Number(token.get('left')), Number(token.get('top'))];
    const cells = [];

    if (
      followPath &&
      prev &&
      Number.isFinite(Number(prev.left)) &&
      Number.isFinite(Number(prev.top))
    ) {
      const start = [Number(prev.left), Number(prev.top)];
      // lastmove holds the start point and any waypoints of the latest drag. It
      // is only trusted when it starts where the token was; moves made by other
      // mods leave a stale lastmove behind.
      const waypoints = parseLastMove(token.get('lastmove'));
      const startsHere =
        waypoints.length > 0 &&
        Math.abs(waypoints[0][0] - start[0]) < 1 &&
        Math.abs(waypoints[0][1] - start[1]) < 1;
      const route = startsHere ? [...waypoints, current] : [start, current];
      for (let i = 1; i < route.length; i++) {
        cells.push(...hexesAlongSegment(ctx.grid, route[i - 1], route[i]));
      }
    }

    cells.push(
      ...hexesUnderToken(
        ctx.grid,
        current[0],
        current[1],
        Number(token.get('width')) || 0,
        Number(token.get('height')) || 0
      )
    );

    const seen = new Set();
    return cells.filter(([r, c]) => {
      const key = hexKey(r, c);
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  /**
   * Reveals (or glimpses) a covered cell seen from an origin cell, when line of
   * sight allows.
   *
   * @param {object} ctx Page context.
   * @param {number[]} origin [row, col] the token is in.
   * @param {number[]} cell [row, col] to look at.
   * @param {object} settings Effective page settings.
   * @returns {boolean} True when the hex changed.
   */
  function seeCell(ctx, origin, cell, settings) {
    const key = hexKey(cell[0], cell[1]);
    if (!getHex(ctx.pageId, key)) {
      return false;
    }
    if (settings.lineOfSight && isBlocked(ctx, origin, cell)) {
      return false;
    }
    const distance = hexDistance(ctx.grid, origin, cell);
    return settings.revealMode === 'glimpse'
      ? glimpseHex(ctx, key, distance)
      : revealHex(ctx, key, settings, { distance });
  }

  /**
   * Reveals around a list of origin cells using the page's settings.
   *
   * @param {object} ctx Page context.
   * @param {number[][]} origins Cells the token occupied, in order.
   * @param {object} settings Effective page settings.
   * @returns {number} Number of hexes revealed or glimpsed.
   */
  function revealFromCells(ctx, origins, settings) {
    let changed = 0;
    for (const origin of origins) {
      if (revealHex(ctx, hexKey(origin[0], origin[1]), settings)) {
        changed++;
      }
      for (const cell of hexesWithin(ctx.grid, origin[0], origin[1], settings.revealDistance)) {
        if (seeCell(ctx, origin, cell, settings)) {
          changed++;
        }
      }
    }
    return changed;
  }

  /**
   * Reveals the hexes a token has moved through and can now see.
   *
   * @param {object} token Roll20 graphic.
   * @param {object|null} [prev] Previous token properties from a change event.
   * @param {boolean} [force=false] Skip the "which tokens reveal" check.
   * @returns {number} Number of hexes revealed or glimpsed.
   */
  function revealAroundToken(token, prev = null, force = false) {
    const pageId = token?.get('_pageid');
    if (!pageId || getPageHexes(pageId).length === 0) {
      return 0;
    }
    const ctx = getPageContext(pageId);
    if (!ctx.ok) {
      return 0;
    }
    const settings = getPageSettings(pageId);
    if (!force && !tokenReveals(token, settings)) {
      return 0;
    }
    return revealFromCells(ctx, travelledCells(ctx, token, prev, settings.revealPath), settings);
  }

  /**
   * Handles a graphic change event: reveals when a token moves or arrives on
   * the token layer.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} prev Previous property values.
   * @returns {void}
   */
  function handleTokenChange(token, prev) {
    const moved = prev && (prev.left !== token.get('left') || prev.top !== token.get('top'));
    const surfaced =
      prev && prev.layer !== token.get('layer') && token.get('layer') === LAYER_TOKEN;
    const resized =
      prev && (prev.width !== token.get('width') || prev.height !== token.get('height'));
    handleCoveredChange(token, prev);
    const layerChanged = prev && prev.layer !== token.get('layer');
    if (moved || surfaced || resized) {
      if (revealAroundToken(token, moved ? prev : null) > 0) {
        // Reveals may uncover other tokens as well as this one.
        refreshPage(token.get('_pageid'));
        return;
      }
    }
    if (moved || layerChanged) {
      refreshToken(token);
    }
  }

  /**
   * Reveals every hex on a page without announcements.
   *
   * @param {object} ctx Page context.
   * @param {(count: number) => void} onDone Completion callback.
   * @returns {void}
   */
  function revealPage(ctx, onDone) {
    const settings = getPageSettings(ctx.pageId);
    const keys = getPageHexes(ctx.pageId).map((hex) => hexKey(hex.row, hex.col));
    let count = 0;
    runInBatches(
      keys,
      BATCH_SIZE,
      (key) => {
        if (revealHex(ctx, key, settings, { announce: false })) {
          count++;
        }
      },
      () => {
        refreshPage(ctx.pageId);
        onDone(count);
      }
    );
  }

  // Settings shown in the menu, in order, with how to prompt for them.
  const SETTING_ROWS = [
    { key: 'hexLayer', options: HEX_LAYER_OPTIONS },
    { key: 'fillColor', color: true },
    { key: 'strokeColor', color: true },
    { key: 'labelColor', color: true },
    { key: 'glimpseColor', color: true },
    { key: 'strokeWidth' },
    { key: 'maxDistance' },
    { key: 'revealDistance' },
    { key: 'lineOfSight', options: ['on', 'off'] },
    { key: 'revealPath', options: ['on', 'off'] },
    { key: 'revealBy', options: REVEAL_BY_OPTIONS },
    { key: 'revealMode', options: REVEAL_MODE_OPTIONS },
    { key: 'announce', options: ANNOUNCE_OPTIONS },
    { key: 'pingDiscoveries', options: ['on', 'off'] },
    { key: 'hideCoveredTokens', options: ['on', 'off'] },
    { key: 'language' },
    { key: 'showReadyMessage', options: ['on', 'off'] },
  ];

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
  function tr$1(key, vars) {
    return t(key, lang(), vars);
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
    const hint = t(`hints.${key}`, lang(), vars);
    whisperError(playerId, tr$1(`errors.${key}`, vars), hint === `hints.${key}` ? '' : hint);
  }

  /**
   * Whispers a short translated confirmation.
   *
   * @param {string} playerId Player ID.
   * @param {string} key Key under `messages.`.
   * @param {object} [vars] Interpolation variables.
   * @returns {void}
   */
  function done(playerId, key, vars) {
    whisperLine(playerId, escapeHtml(tr$1(`messages.${key}`, vars)));
  }

  /**
   * Formats a setting value for display.
   *
   * @param {string} key Setting key.
   * @param {*} value Setting value.
   * @returns {string} Display text.
   */
  function formatValue(key, value) {
    if (typeof value === 'boolean') {
      return tr$1(value ? 'values.on' : 'values.off');
    }
    if (value === null || value === undefined) {
      return tr$1('values.none');
    }
    if (key === 'language') {
      return LOCALE_LABELS[value] || value;
    }
    if (['hexLayer', 'revealBy', 'revealMode', 'announce'].includes(key)) {
      return tr$1(`values.${key}.${value}`);
    }
    return String(value);
  }

  /**
   * Builds a Roll20 query prompting for a setting's new value.
   *
   * @param {object} row Setting row definition.
   * @param {*} current Current value.
   * @returns {string} Query text.
   */
  function settingQuery(row, current) {
    const label = tr$1(`settings.${row.key}.label`).replaceAll(/[|}]/g, '');
    if (row.options) {
      return `?{${label}|${row.options.join('|')}}`;
    }
    if (row.key === 'language') {
      return `?{${label}|${SUPPORTED_LOCALES.join('|')}}`;
    }
    const shown = current === null || current === undefined ? '' : String(current);
    return `?{${label}|${shown.replaceAll(/[|}]/g, '')}}`;
  }

  // ---------------------------------------------------------------------------
  // Selection and page helpers
  // ---------------------------------------------------------------------------

  /**
   * Sorts the selection into drawn shapes, hexes, tokens and map pins.
   *
   * @param {object} msg Chat message.
   * @returns {{paths: object[], hexes: object[], tokens: object[], pins: object[], pageId: string|null}} Selection.
   */
  function readSelection(msg) {
    const selection = { paths: [], hexes: [], tokens: [], pins: [], pageId: null };
    for (const sel of msg.selected || []) {
      const obj = getObj(sel._type, sel._id);
      if (!obj) {
        continue;
      }
      selection.pageId = selection.pageId || obj.get('_pageid');
      if (isPathObject(obj)) {
        const found = getHexByPathId(sel._id);
        if (found) {
          selection.hexes.push(found);
        } else {
          selection.paths.push(obj);
        }
      } else if (sel._type === 'graphic' && obj.get('_subtype') === 'token') {
        selection.tokens.push(obj);
      } else if (sel._type === 'pin') {
        selection.pins.push(obj);
      }
    }
    return selection;
  }

  /**
   * Returns the context for the selection's page, or the GM's current page.
   * Whispers an error when the page cannot be used.
   *
   * @param {object} msg Chat message.
   * @param {object} selection Selection from readSelection.
   * @returns {object|null} Page context.
   */
  function pageContextFor(msg, selection) {
    const ctx = getPageContext(selection.pageId || getPlayerPageId(msg.playerid));
    if (!ctx.ok) {
      fail(msg.playerid, ctx.reason);
      return null;
    }
    return ctx;
  }

  /**
   * Returns the cells under the selected tokens.
   *
   * @param {object} ctx Page context.
   * @param {object[]} tokens Roll20 graphics.
   * @returns {number[][]} Array of [row, col].
   */
  function cellsUnderTokens(ctx, tokens) {
    return tokens.flatMap((token) =>
      hexesUnderToken(
        ctx.grid,
        Number(token.get('left')),
        Number(token.get('top')),
        Number(token.get('width')) || 0,
        Number(token.get('height')) || 0
      )
    );
  }

  /**
   * Reports the end of a fill.
   *
   * @param {string} playerId Player ID.
   * @param {object} summary Fill summary.
   * @returns {void}
   */
  function reportFill(playerId, summary) {
    done(playerId, 'filled', summary);
    if (summary.fellBack) {
      whisperWarning(playerId, tr$1('warnings.foregroundUnavailable'));
    }
    if (summary.failed > 0) {
      whisperWarning(playerId, tr$1('warnings.someFailed', { count: summary.failed }));
    }
  }

  /**
   * Starts a fill and reports its outcome.
   *
   * @param {object} msg Chat message.
   * @param {object} ctx Page context.
   * @param {number[][]} allCells Cells to cover (duplicates are ignored).
   * @param {object[]} paths Drawn shapes the fill uses up.
   * @param {string} kind Fill kind.
   * @returns {void}
   */
  function startFill(msg, ctx, allCells, paths, kind) {
    const seen = new Set();
    const cells = allCells.filter(([r, c]) => {
      const key = hexKey(r, c);
      return seen.has(key) ? false : seen.add(key);
    });
    if (cells.length === 0) {
      fail(msg.playerid, 'emptyArea');
      return;
    }
    const result = fillCells(ctx, cells, {
      paths,
      kind,
      onDone: (summary) => {
        refreshPage(ctx.pageId);
        reportFill(msg.playerid, summary);
      },
    });
    if (!result.started) {
      fail(msg.playerid, result.reason, { count: cells.length });
    }
  }

  // ---------------------------------------------------------------------------
  // Command handlers
  // ---------------------------------------------------------------------------

  /**
   * `fill` and `fill inverse`: cover the selected polygons (or everything
   * outside them) with hexes.
   *
   * @param {object} msg Chat message.
   * @param {boolean} inverse Fill outside the polygons.
   * @returns {void}
   */
  function commandFill(msg, inverse) {
    const selection = readSelection(msg);
    if (selection.paths.length === 0) {
      fail(msg.playerid, 'noPolygons');
      return;
    }
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }
    const cells = inverse
      ? cellsOutsidePaths(ctx, selection.paths)
      : cellsInPaths(ctx, selection.paths);
    startFill(msg, ctx, cells, selection.paths, inverse ? 'fillInverse' : 'fill');
  }

  /**
   * `conceal`: cover the cells under the selected polygons and tokens again.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function commandConceal(msg) {
    const selection = readSelection(msg);
    if (selection.paths.length === 0 && selection.tokens.length === 0) {
      fail(msg.playerid, 'nothingToConceal');
      return;
    }
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }
    const cells = [
      ...cellsInPaths(ctx, selection.paths),
      ...cellsUnderTokens(ctx, selection.tokens),
    ];
    startFill(msg, ctx, cells, selection.paths, 'conceal');
  }

  /**
   * `reveal`: reveal the selected hexes and the hexes under selected polygons
   * and tokens. `reveal page` reveals everything on the page silently.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Arguments.
   * @returns {void}
   */
  function commandReveal(msg, args) {
    const selection = readSelection(msg);
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }

    if (args[0] === 'page') {
      revealPage(ctx, (count) => done(msg.playerid, 'revealedPage', { count }));
      return;
    }

    const keys = new Set(selection.hexes.filter((h) => h.pageId === ctx.pageId).map((h) => h.key));
    for (const [r, c] of [
      ...cellsInPaths(ctx, selection.paths),
      ...cellsUnderTokens(ctx, selection.tokens),
    ]) {
      keys.add(hexKey(r, c));
    }
    if (keys.size === 0) {
      fail(msg.playerid, 'nothingToReveal');
      return;
    }
    consumeSourcePaths(selection.paths);
    const settings = getPageSettings(ctx.pageId);
    let count = 0;
    for (const key of keys) {
      if (revealHex(ctx, key, settings)) {
        count++;
      }
    }
    refreshPage(ctx.pageId);
    done(msg.playerid, 'revealed', { count });
  }

  /**
   * `explore`: reveal around the selected tokens as if they had just moved
   * there. Useful after moving tokens with other mods.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function commandExplore(msg) {
    const selection = readSelection(msg);
    if (selection.tokens.length === 0) {
      fail(msg.playerid, 'noTokens');
      return;
    }
    const count = selection.tokens.reduce(
      (sum, token) => sum + revealAroundToken(token, null, true),
      0
    );
    refreshPage(selection.pageId);
    done(msg.playerid, 'revealed', { count });
  }

  /**
   * `reset page [confirm]`: remove every hex on the page.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Arguments.
   * @returns {void}
   */
  function commandReset(msg, args) {
    if (args[0] !== 'page') {
      fail(msg.playerid, 'unknownCommand', { command: `reset ${args.join(' ')}` });
      return;
    }
    const ctx = pageContextFor(msg, readSelection(msg));
    if (!ctx) {
      return;
    }
    const count = getPageHexes(ctx.pageId).length;
    if (args[1] !== 'confirm') {
      const confirmCommand = `${COMMAND} reset page confirm`;
      whisper(msg.playerid, tr$1('titles.confirm'), [
        `<div>${escapeHtml(tr$1('messages.confirmReset', { count, page: ctx.page.get('name') }))}</div>`,
        buildButtonGrid(
          [button(tr$1('buttons.confirmReset'), confirmCommand, { primary: true })],
          1
        ),
      ]);
      return;
    }
    clearPage(ctx, (removed) => {
      refreshPage(ctx.pageId);
      done(msg.playerid, 'resetPage', { count: removed });
    });
  }

  /**
   * `undo`: reverse the last fill.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function commandUndo(msg) {
    const result = undoLastFill();
    if (!result.ok) {
      fail(msg.playerid, result.reason);
      return;
    }
    refreshPage(result.pageId);
    done(msg.playerid, 'undone', result);
  }

  /**
   * `name <text>`: name the selected hexes (or the hexes under selected tokens).
   * An empty name clears it.
   *
   * @param {object} msg Chat message.
   * @param {string} rawName Name text.
   * @returns {void}
   */
  function commandName(msg, rawName) {
    const selection = readSelection(msg);
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }
    const hexes = [...selectedCellKeys(ctx, selection)]
      .map((key) => getHex(ctx.pageId, key))
      .filter(Boolean);
    if (hexes.length === 0) {
      fail(msg.playerid, 'noHexes');
      return;
    }
    for (const hex of hexes) {
      setHexName(ctx, hex, rawName);
    }
    done(msg.playerid, toText(rawName) ? 'named' : 'unnamed', {
      count: hexes.length,
      name: toText(rawName),
    });
  }

  /**
   * Returns the cells of the selected hexes, and the cells under the centres of
   * the selected tokens and pins.
   *
   * @param {object} ctx Page context.
   * @param {object} selection Selection from readSelection.
   * @returns {Set<string>} "row,col" keys.
   */
  function selectedCellKeys(ctx, selection) {
    const keys = new Set(selection.hexes.filter((h) => h.pageId === ctx.pageId).map((h) => h.key));
    for (const obj of [...selection.tokens, ...selection.pins]) {
      const [r, c] = cellOf(ctx, obj);
      keys.add(hexKey(r, c));
    }
    return keys;
  }

  /**
   * `place <name>`: make the selected hexes (or the hexes under the selected
   * tokens and pins) hidden places, with a reticle on the GM layer. An empty
   * name removes the places, and any found place in those cells.
   *
   * @param {object} msg Chat message.
   * @param {string} rawName Place name.
   * @returns {void}
   */
  function commandPlace(msg, rawName) {
    const selection = readSelection(msg);
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }
    const keys = [...selectedCellKeys(ctx, selection)];
    const name = toText(rawName);
    if (!name) {
      const hexes = keys.map((key) => getHex(ctx.pageId, key)).filter((hex) => hex?.reticleId);
      for (const hex of hexes) {
        setHexName(ctx, hex, '');
      }
      const found = removeFoundPlaces(ctx.pageId, keys);
      done(msg.playerid, 'placesRemoved', { count: hexes.length + found });
      return;
    }
    const hexes = keys.map((key) => getHex(ctx.pageId, key)).filter(Boolean);
    if (hexes.length === 0) {
      fail(msg.playerid, 'noHexes');
      return;
    }
    for (const hex of hexes) {
      setHexPlace(ctx, hex, name);
    }
    done(msg.playerid, 'placed', { count: hexes.length, name });
  }

  /**
   * `explorer [off]`: let the selected tokens reveal hexes whatever they
   * represent (a house, wagon or ship token), or stop them.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Arguments.
   * @returns {void}
   */
  function commandExplorer(msg, args) {
    const selection = readSelection(msg);
    if (selection.tokens.length === 0) {
      fail(msg.playerid, 'noTokens');
      return;
    }
    const off = ['off', 'remove', 'clear'].includes(String(args[0] || '').toLowerCase());
    for (const token of selection.tokens) {
      setExplorer(token.get('_id'), off ? null : token.get('_pageid'));
    }
    const count = selection.tokens.length;
    if (off) {
      done(msg.playerid, 'explorersCleared', { count });
      return;
    }
    const revealed = selection.tokens.reduce(
      (sum, token) => sum + revealAroundToken(token, null),
      0
    );
    refreshPage(selection.pageId);
    done(msg.playerid, 'explorersSet', { count, revealed });
  }

  /**
   * `mark` / `unmark`: turn the selected tokens into hidden locations, or back.
   *
   * @param {object} msg Chat message.
   * @param {boolean} mark True to mark, false to unmark.
   * @returns {void}
   */
  function commandMark(msg, mark) {
    const selection = readSelection(msg);
    const objects = [...selection.tokens, ...selection.pins];
    if (objects.length === 0) {
      fail(msg.playerid, 'noLocations');
      return;
    }
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }
    if (mark) {
      done(msg.playerid, 'marked', markLocations(ctx, objects));
    } else {
      done(msg.playerid, 'unmarked', { count: unmarkLocations(ctx, objects) });
    }
  }

  /**
   * `set [key] [value]`: change a global setting, or show the settings card.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Arguments.
   * @returns {void}
   */
  function commandSet(msg, args) {
    const [key, ...rest] = args;
    if (!key) {
      showSettings(msg.playerid);
      return;
    }
    if (!Object.hasOwn(DEFAULT_CONFIG, key)) {
      fail(msg.playerid, 'unknownSetting', { key });
      return;
    }
    const raw = rest.join(' ');
    if (key === 'language' && !raw) {
      showLanguages(msg.playerid);
      return;
    }
    const result = setConfigValue(key, raw);
    if (!result.valid) {
      fail(msg.playerid, 'invalidValue', { key, value: raw });
      return;
    }
    if (key === 'language') {
      installHandouts();
    }
    if (key === 'hideCoveredTokens') {
      if (result.value) {
        getPageIds().forEach(refreshPage);
      } else {
        restoreAll();
      }
    }
    done(msg.playerid, 'settingChanged', {
      setting: tr$1(`settings.${key}.label`),
      value: formatValue(key, result.value),
    });
    showSettings(msg.playerid);
  }

  /**
   * `page [set <key> <value> | clear]`: per-page overrides.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Arguments.
   * @returns {void}
   */
  function commandPage(msg, args) {
    const ctx = pageContextFor(msg, readSelection(msg));
    if (!ctx) {
      return;
    }
    const [action, key, ...rest] = args;
    if (action === 'set') {
      if (!PAGE_SETTING_KEYS.includes(key)) {
        fail(msg.playerid, 'unknownPageSetting', {
          key: key || '',
          keys: PAGE_SETTING_KEYS.join(', '),
        });
        return;
      }
      const raw = rest.join(' ');
      const result = setPageSetting(ctx.pageId, key, raw);
      if (!result.valid) {
        fail(msg.playerid, 'invalidValue', { key, value: raw });
        return;
      }
    } else if (action === 'clear') {
      clearPageSettings(ctx.pageId);
    } else if (action) {
      fail(msg.playerid, 'unknownCommand', { command: `page ${args.join(' ')}` });
      return;
    }
    showPageSettings(msg.playerid, ctx);
  }

  /**
   * `rescan`: rebuild the page's hex list from the objects on it.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function commandRescan(msg) {
    const ctx = pageContextFor(msg, readSelection(msg));
    if (ctx) {
      const counts = rescanPage(ctx);
      refreshPage(ctx.pageId);
      done(msg.playerid, 'rescanned', counts);
    }
  }

  /**
   * `calibrate [reset]`: line the grid up with tokens snapped to hex centres.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Arguments.
   * @returns {void}
   */
  function commandCalibrate(msg, args) {
    const selection = readSelection(msg);
    const ctx = pageContextFor(msg, selection);
    if (!ctx) {
      return;
    }
    if (args[0] === 'reset') {
      const counts = resetCalibration(ctx);
      refreshPage(ctx.pageId);
      done(msg.playerid, 'calibrationReset', counts);
      return;
    }
    if (selection.tokens.length === 0) {
      fail(msg.playerid, 'calibrateNeedsTokens');
      return;
    }
    const result = calibratePage(ctx, selection.tokens);
    if (!result.ok) {
      fail(msg.playerid, 'calibrateFailed');
      return;
    }
    refreshPage(ctx.pageId);
    done(msg.playerid, 'calibrated', {
      ...result.counts,
      colStep: result.calibration.colStep.toFixed(2),
      rowStep: result.calibration.rowStep.toFixed(2),
    });
  }

  /**
   * `journal rebuild`: recreate the help and Command Deck handouts.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function commandJournal(msg) {
    installHandouts();
    done(msg.playerid, 'journalRebuilt', {
      help: handoutName('help'),
      deck: handoutName('deck'),
    });
  }

  // ---------------------------------------------------------------------------
  // Cards
  // ---------------------------------------------------------------------------

  /**
   * Whispers the main menu.
   *
   * @param {string|null} playerId Player ID (null for every GM).
   * @returns {void}
   */
  function showMainMenu(playerId) {
    const b = (key, cmd) => button(tr$1(`buttons.${key}`), `${COMMAND} ${cmd}`, { primary: true });
    const s = (key, cmd) => button(tr$1(`buttons.${key}`), `${COMMAND} ${cmd}`);
    const namePrompt = `name ?{${tr$1('prompts.name')}}`;
    const placePrompt = `place ?{${tr$1('prompts.place')}}`;
    whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, [
      buildSectionLabel(tr$1('menu.draw')),
      buildButtonGrid([b('fill', 'fill'), b('fillInverse', 'fill inverse'), s('undo', 'undo')], 3),
      buildSectionLabel(tr$1('menu.reveal')),
      buildButtonGrid(
        [
          b('reveal', 'reveal'),
          b('conceal', 'conceal'),
          b('explore', 'explore'),
          s('revealPage', 'reveal page'),
          s('resetPage', 'reset page'),
        ],
        3
      ),
      buildSectionLabel(tr$1('menu.locations')),
      buildButtonGrid(
        [
          b('mark', 'mark'),
          s('unmark', 'unmark'),
          b('name', namePrompt),
          b('place', placePrompt),
          b('explorer', 'explorer'),
          s('explorerOff', 'explorer off'),
        ],
        3
      ),
      buildSectionLabel(tr$1('menu.tools')),
      buildButtonGrid(
        [
          s('settings', 'set'),
          s('pageSettings', 'page'),
          s('status', 'status'),
          s('rescan', 'rescan'),
          s('calibrate', 'calibrate'),
          s('help', 'help'),
        ],
        3
      ),
    ]);
  }

  /**
   * Returns the name of the layer new hexes are drawn on.
   *
   * @returns {string} Translated layer name.
   */
  function layerInUse() {
    const layer = getHexLayer() === LAYER_TOKEN ? 'objects' : 'foreground';
    return tr$1(`values.hexLayer.${layer}`);
  }

  /**
   * Whispers the global settings card.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function showSettings(playerId) {
    const config = getConfig();
    const rows = SETTING_ROWS.map((row) => {
      const value = config[row.key];
      const flag =
        row.key === 'language'
          ? buildLocaleFlag(LOCALE_DEFINITIONS.find(({ code }) => code === value))
          : '';
      // The value is the button: it shows the setting and asks for a new one.
      const change = button(
        row.color ? String(value) : formatValue(row.key, value),
        `${COMMAND} set ${row.key} ${settingQuery(row, value)}`,
        { prefixHtml: row.color ? buildSwatch(value) : flag }
      );
      return { label: tr$1(`settings.${row.key}.label`), buttons: [change] };
    });
    whisper(playerId, tr$1('titles.settings'), [
      buildButtonRows(rows),
      buildDivider(),
      buildNote(tr$1('menu.layerInUse', { layer: layerInUse() })),
      buildButtonGrid([button(tr$1('buttons.menu'), COMMAND)], 1),
    ]);
  }

  /**
   * Whispers the list of languages.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function showLanguages(playerId) {
    const buttons = LOCALE_DEFINITIONS.map((locale) =>
      button(LOCALE_LABELS[locale.code], `${COMMAND} set language ${locale.code}`, {
        prefixHtml: buildLocaleFlag(locale),
      })
    );
    whisper(playerId, tr$1('titles.languages'), buildButtonGrid(buttons, 2));
  }

  /**
   * Whispers a page's settings and overrides.
   *
   * @param {string} playerId Player ID.
   * @param {object} ctx Page context.
   * @returns {void}
   */
  function showPageSettings(playerId, ctx) {
    const overrides = getPageData(ctx.pageId)?.settings || {};
    const effective = getPageSettings(ctx.pageId);
    const rows = PAGE_SETTING_KEYS.map((key) => {
      const row = SETTING_ROWS.find((r) => r.key === key);
      const marker = key in overrides ? ' ★' : '';
      const change = button(
        formatValue(key, effective[key]),
        `${COMMAND} page set ${key} ${settingQuery(row, effective[key])}`
      );
      return { label: tr$1(`settings.${key}.label`) + marker, buttons: [change] };
    });
    const clearCommand = `${COMMAND} page clear`;
    whisper(playerId, tr$1('titles.pageSettings', { page: ctx.page.get('name') }), [
      buildNote(tr$1('menu.pageSettingsHelp')),
      buildButtonRows(rows),
      buildButtonGrid(
        [
          button(tr$1('buttons.clearOverrides'), clearCommand),
          button(tr$1('buttons.menu'), COMMAND),
        ],
        2
      ),
    ]);
  }

  /**
   * Whispers the status of the current page.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function showStatus(msg) {
    const ctx = pageContextFor(msg, readSelection(msg));
    if (!ctx) {
      return;
    }
    const hexes = getPageHexes(ctx.pageId);
    const data = getPageData(ctx.pageId);
    const last = getLastFill();
    const row = (key, value) => buildRow(tr$1(`status.${key}`), escapeHtml(String(value)));
    whisper(msg.playerid, tr$1('titles.status', { page: ctx.page.get('name') }), [
      row('engine', isJumpgate() ? 'Jumpgate' : 'Legacy'),
      row('grid', tr$1(`values.orientation.${ctx.grid.orientation}`)),
      row('layer', layerInUse()),
      row('hexes', hexes.length),
      row('named', hexes.filter((h) => h.name).length),
      row('icons', hexes.filter((h) => h.iconId).length),
      row('areas', hexes.filter((h) => h.area).length),
      row('places', hexes.filter((h) => h.reticleId).length),
      row('foundPlaces', Object.keys(getFoundPlaces(ctx.pageId)).length),
      row('explorers', Object.values(getExplorers()).filter((p) => p === ctx.pageId).length),
      row('glimpsed', hexes.filter((h) => h.glimpsed).length),
      row('pending', getPendingLocations(ctx.pageId).length),
      row('calibrated', tr$1(data?.calibration ? 'values.on' : 'values.off')),
      row('overrides', Object.keys(data?.settings || {}).length),
      row('undo', last ? tr$1(`values.fillKind.${last.kind}`) : tr$1('values.none')),
    ]);
  }

  /**
   * Whispers the help card.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function showHelp(playerId) {
    const lines = [
      ['', 'menu'],
      ['fill', 'fill'],
      ['fill inverse', 'fillInverse'],
      ['undo', 'undo'],
      ['reveal', 'reveal'],
      ['reveal page', 'revealPage'],
      ['conceal', 'conceal'],
      ['explore', 'explore'],
      ['reset page', 'resetPage'],
      ['name <text>', 'name'],
      ['mark', 'mark'],
      ['unmark', 'unmark'],
      ['place <name>', 'place'],
      ['explorer', 'explorer'],
      ['explorer off', 'explorerOff'],
      ['set <setting> <value>', 'set'],
      ['page set <setting> <value>', 'pageSet'],
      ['page clear', 'pageClear'],
      ['rescan', 'rescan'],
      ['calibrate', 'calibrate'],
      ['calibrate reset', 'calibrateReset'],
      ['status', 'status'],
      ['journal rebuild', 'journal'],
      ['help', 'help'],
    ];
    const html = lines
      .map(([cmd, key]) => buildCommandHelp(`${COMMAND} ${cmd}`.trim(), tr$1(`help.${key}`)))
      .join('');
    whisper(playerId, tr$1('titles.help'), [
      html,
      buildDivider(),
      buildNote(tr$1('help.handout', { name: handoutName('help') })),
    ]);
  }

  // ---------------------------------------------------------------------------
  // Routing
  // ---------------------------------------------------------------------------

  /**
   * Routes a parsed command.
   *
   * @param {object} msg Chat message.
   * @param {string} sub Subcommand.
   * @param {string[]} args Arguments.
   * @param {string} rest Raw text after the subcommand.
   * @returns {void}
   */
  function routeCommand(msg, sub, args, rest) {
    switch (sub) {
      case '':
      case 'menu':
        showMainMenu(msg.playerid);
        return;
      case 'help':
        showHelp(msg.playerid);
        return;
      case 'fill':
        commandFill(msg, args[0] === 'inverse');
        return;
      case 'conceal':
      case 'hide':
        commandConceal(msg);
        return;
      case 'reveal':
        commandReveal(msg, args);
        return;
      case 'explore':
        commandExplore(msg);
        return;
      case 'reset':
        commandReset(msg, args);
        return;
      case 'undo':
        commandUndo(msg);
        return;
      case 'name':
        commandName(msg, rest);
        return;
      case 'mark':
        commandMark(msg, true);
        return;
      case 'unmark':
        commandMark(msg, false);
        return;
      case 'place':
        commandPlace(msg, rest);
        return;
      case 'explorer':
        commandExplorer(msg, args);
        return;
      case 'set':
      case 'config':
        commandSet(msg, args);
        return;
      case 'page':
        commandPage(msg, args);
        return;
      case 'rescan':
        commandRescan(msg);
        return;
      case 'calibrate':
        commandCalibrate(msg, args);
        return;
      case 'status':
        showStatus(msg);
        return;
      case 'journal':
        commandJournal(msg);
        return;
      default:
        fail(msg.playerid, 'unknownCommand', { command: sub });
    }
  }

  /**
   * Maps a v1 command to the v2 handlers.
   *
   * @param {object} msg Chat message.
   * @param {string} action Legacy action from LEGACY_COMMANDS.
   * @param {string} rest Raw text after the command.
   * @returns {void}
   */
  function routeLegacy(msg, action, rest) {
    const params = rest.split(LEGACY_ARG_SEPARATOR).map((p) => p.trim());
    switch (action) {
      case 'fill':
        commandFill(msg, false);
        return;
      case 'fillInverse':
        commandFill(msg, true);
        return;
      case 'menu':
        showMainMenu(msg.playerid);
        return;
      case 'legacyHex':
        if (params[0] === 'name') {
          commandName(msg, params.slice(1).join(LEGACY_ARG_SEPARATOR));
        }
        return;
      case 'legacyConfig': {
        const [prop, ...values] = params;
        // v1 defaults when a colour prompt is left empty.
        const updates = {
          color: () => ({
            fillColor: values[0] || 'black',
            strokeColor: values[1] || 'transparent',
            labelColor: values[2] || 'white',
          }),
          strokeWidth: () => ({ strokeWidth: values[0] || '0' }),
          maxDistance: () => ({ maxDistance: values[0] || '' }),
          revealDistance: () => ({ revealDistance: values[0] || '0' }),
        }[prop];
        if (!updates) {
          fail(msg.playerid, 'unknownSetting', { key: prop || '' });
          return;
        }
        for (const [key, value] of Object.entries(updates())) {
          if (!setConfigValue(key, value).valid) {
            fail(msg.playerid, 'invalidValue', { key, value });
          }
        }
        showSettings(msg.playerid);
        return;
      }
    }
  }

  /**
   * Handles chat input: `!hexploration …` and the v1 commands. GM only.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleInput(msg) {
    if (msg.type !== 'api') {
      return;
    }
    const content = toText(msg.content);
    const [first] = content.split(/\s+/, 1);
    const isMain = first === COMMAND;
    const legacy = LEGACY_COMMANDS[first];
    if (!isMain && !legacy) {
      return;
    }
    // Commands sent by other Mods (ScriptCards, macros run by the API) come from
    // the player "API". Replies to them go to the GM.
    if (msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid)) {
      return;
    }

    try {
      const rest = content.slice(first.length).trim();
      if (legacy) {
        routeLegacy(msg, legacy, rest);
        return;
      }
      const [sub = '', ...args] = rest.split(/\s+/).filter(Boolean);
      const afterSub = rest.slice(sub.length).trim();
      routeCommand(msg, sub.toLowerCase(), args, afterSub);
    } catch (err) {
      log(`${SCRIPT_NAME} ERROR: ${err?.message || err}`);
      if (err?.stack) {
        log(err.stack);
      }
      fail(msg.playerid, 'unexpected', { message: err?.message || String(err) });
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern shared
  // by MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
  // Hide-at-load buttons.

  /**
   * Translates a key in the active language.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} Text.
   */
  function tr(key, vars) {
    return t(key, getConfig().language, vars);
  }

  /**
   * Translates a key and turns **bold** into <strong>, escaping everything else.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} HTML.
   */
  function rich(key, vars) {
    return escapeHtml(tr(key, vars)).replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  /**
   * Returns a button that opens a handout, or runs a command when the handout
   * is missing.
   *
   * @param {string} label Button label.
   * @param {'help'|'deck'} kind Which handout.
   * @param {string} fallback Command to run instead.
   * @param {boolean} [primary=false] Use the primary button look.
   * @returns {object} Button from button().
   */
  function handoutButton(label, kind, fallback, primary = false) {
    const handout = findObjs({ _type: 'handout', name: handoutName(kind) })[0];
    const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : fallback;
    return button(label, target, { primary });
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
          button(tr('buttons.menu'), COMMAND, { primary: true }),
          handoutButton(tr('buttons.help'), 'help', `${COMMAND} help`),
          button(tr('buttons.settings'), `${COMMAND} set`),
          button(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`),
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
      `<div>${rich('welcome.body', { version: SCRIPT_VERSION, deck: handoutName('deck') })}</div>`,
      buildButtonGrid(
        [
          button(tr('buttons.menu'), COMMAND, { primary: true }),
          handoutButton(tr('buttons.deck'), 'deck', COMMAND, true),
          handoutButton(tr('buttons.help'), 'help', `${COMMAND} help`),
          button(tr('buttons.settings'), `${COMMAND} set`),
        ],
        2
      ),
      buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
    ];
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Call once from the ready handler, after the handouts
   * are made (so the buttons can open them).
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
      try {
        fn(...args);
      } catch (err) {
        log(`${SCRIPT_NAME} ERROR in ${label}: ${err?.message || err}`);
        if (err?.stack) {
          log(err.stack);
        }
      }
    };
  }

  /**
   * Forgets a hex whose path was deleted by hand, and clears up after it.
   *
   * @param {object} path Deleted Roll20 path.
   * @returns {void}
   */
  function handlePathDestroyed(path) {
    const found = getHexByPathId(path.get('_id'));
    if (found) {
      forgetHex(found.pageId, found.key);
      checkAreaLinks(found.pageId);
      refreshPage(found.pageId);
    }
  }

  /**
   * Forgets a deleted token as a pending location or hidden token.
   *
   * @param {object} token Deleted Roll20 graphic.
   * @returns {void}
   */
  function handleGraphicDestroyed(token) {
    setPendingLocation(token.get('_id'), null);
    setExplorer(token.get('_id'), null);
    delete getCoveredTokens()[token.get('_id')];
  }

  /**
   * Forgets a deleted map pin as a pending location.
   *
   * @param {object} pin Deleted Roll20 pin.
   * @returns {void}
   */
  function handlePinDestroyed(pin) {
    setPendingLocation(pin.get('_id'), null);
  }

  /**
   * Forgets a deleted page's hexes.
   *
   * @param {object} page Deleted Roll20 page.
   * @returns {void}
   */
  function handlePageDestroyed(page) {
    const pageId = page.get('_id');
    if (getPageIds().includes(pageId)) {
      deletePageData(pageId);
    }
  }

  /**
   * Registers with TokenMod (if installed) so tokens it moves reveal hexes;
   * the API does not raise change events for moves made by other mods.
   *
   * @returns {void}
   */
  function observeOtherMods() {
    if (typeof TokenMod !== 'undefined' && typeof TokenMod?.ObserveTokenChange === 'function') {
      TokenMod.ObserveTokenChange(guarded('TokenMod observer', handleTokenChange));
    }
  }

  /**
   * Publishes the API other mods can call.
   *
   * @returns {void}
   */
  function publishApi() {
    globalThis.Hexploration = Object.freeze({
      version: SCRIPT_VERSION,
      /**
       * Reveals around a token as if it had just moved, for mods that move tokens.
       *
       * @param {object|string} tokenOrId Roll20 graphic or its ID.
       * @param {object} [prev] Previous left/top, to reveal along the route.
       * @returns {number} Number of hexes revealed or glimpsed.
       */
      revealAround(tokenOrId, prev = null) {
        const token = typeof tokenOrId === 'string' ? getObj('graphic', tokenOrId) : tokenOrId;
        if (!ready || !token) {
          return 0;
        }
        try {
          const changed = revealAroundToken(token, prev);
          refreshPage(token.get('_pageid'));
          return changed;
        } catch (err) {
          log(`${SCRIPT_NAME} ERROR in revealAround: ${err?.message || err}`);
          return 0;
        }
      },
    });
  }

  /**
   * Startup: migrate state, clean up, install handouts and greet the GM.
   *
   * @returns {void}
   */
  function checkInstall() {
    const migratedFrom = initialiseState();
    applyGlobalConfig();
    const pruned = pruneMissingHexes();
    const repairedLabels = repairLabelFonts(getPageIds());
    if (repairedLabels > 0) {
      log(`${SCRIPT_NAME}: gave ${repairedLabels} hex name label(s) a font Jumpgate can draw.`);
    }
    for (const pageId of new Set([
      ...getPageIds(),
      ...Object.values(getCoveredTokens()).map((entry) => entry.pageId),
    ])) {
      refreshPage(pageId);
    }
    installHandouts();
    registerEngineHandlers();
    observeOtherMods();
    publishApi();
    ready = true;

    log(
      `-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] (${isJumpgate() ? 'Jumpgate' : 'Legacy'}) <=-`
    );

    // Upgrades and forgotten hexes are always reported; the ready card is optional.
    const lang = getConfig().language;
    const notes = [];
    if (migratedFrom === 1) {
      notes.push(t('messages.migrated', lang));
    }
    if (pruned.dropped > 0) {
      notes.push(t('messages.pruned', lang, pruned));
    }
    if (notes.length > 0) {
      whisper(
        null,
        `${SCRIPT_NAME} v${SCRIPT_VERSION}`,
        notes.map((note) => `<div style="margin:2px 0">${escapeHtml(note)}</div>`)
      );
      showMainMenu(null);
    }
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
    on('chat:message', (msg) => {
      if (ready) {
        handleInput(msg);
      }
    });
    on('change:graphic', guarded('change:graphic', handleTokenChange));
    on('add:graphic', guarded('add:graphic', refreshToken));
    on('destroy:graphic', guarded('destroy:graphic', handleGraphicDestroyed));
    on('destroy:page', guarded('destroy:page', handlePageDestroyed));
    on(`destroy:${PATH_TYPE_LEGACY}`, guarded('destroy:path', handlePathDestroyed));
  }

  /**
   * Registers handlers that depend on the game engine. pathv2 objects only
   * exist in Jumpgate, and the engine is only known once the game has loaded.
   *
   * @returns {void}
   */
  function registerEngineHandlers() {
    if (isJumpgate()) {
      on(`destroy:${PATH_TYPE_V2}`, guarded('destroy:pathv2', handlePathDestroyed));
      on(`destroy:${OBJECT_PIN}`, guarded('destroy:pin', handlePinDestroyed));
    }
  }

  registerEventHandlers();
})();
