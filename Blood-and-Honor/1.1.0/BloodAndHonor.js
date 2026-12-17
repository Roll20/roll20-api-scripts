/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: Blood and Honor
 * Script: BloodAndHonor.js
 * Version: 1.1.0
 * Built: 2026-12-12T13:14:11.618Z
 */
const BloodandHonorMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'Blood and Honor';
  const SCRIPT_VERSION = '1.1.0';
  const SCRIPT_LAST_UPDATED = '2026-12-12T13:14:11.618Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  // The state key and the public object keep 0.8's name.
  const STATE_KEY = 'BloodAndHonor';
  const SCHEMA_VERSION = 1;

  // One command word. Matched without regard to case.
  const COMMAND = '!blood';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  const HANDOUT_HELP_NAME = 'Blood and Honor - Help';
  // The deck's name is not translated, so it always matches the handout's name.
  const DECK_TITLE = 'Command Deck';
  const HANDOUT_DECK_NAME = `Blood and Honor - ${DECK_TITLE}`;
  // Journal icon (the handouts' avatar): a 100 px copy of the Mod's icon in
  // MidNiteShadow7's Roll20 library. Roll20 shows it at its own size above the
  // handout's text, so it must stay small.
  const HANDOUT_ICON_PATH = '/images/509561435/ivZydemMULtvEVGXk-9euQ/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    original: {
      name: 'John C.',
      profile: 'https://app.roll20.net/users/242509/john-c',
      github: 'https://gist.github.com/SplenectomY/097dac3e427ec50f32c9',
      thread: 'https://app.roll20.net/forum/post/1477230/',
    },
    patches: {
      name: 'The Aaron',
      profile: 'https://app.roll20.net/users/104025/the-aaron',
    },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // What a blood graphic can be.
  const KIND = Object.freeze({ SPATTER: 'spatter', TRAIL: 'trail', POOL: 'pool' });
  const KINDS = Object.values(KIND);
  // When a page is over its cap the oldest of these go first, in this order.
  const CAP_ORDER = [KIND.TRAIL, KIND.SPATTER, KIND.POOL];

  // How blood graphics are told apart from everything else on the map layer.
  const DECAL_NAME = 'Blood';
  const DECAL_NOTE_PREFIX = 'BloodAndHonor:';
  // 0.8 marked its blood with this GM note.
  const LEGACY_DECAL_NOTE = 'blood';

  // Default images: Roll20 library uploads, as `<id>/<key>`. The red set is used
  // as it is for red blood. The dark-grey set is tinted for every other colour.
  const IMAGE_BASE = 'https://files.d20.io/images/';
  const SPATTER_SLOTS = ['spatter1', 'spatter2', 'spatter3', 'spatter4', 'spatter5', 'spatter6'];
  const POOL_SLOTS = ['pool1', 'pool2', 'pool3'];
  const IMAGE_SLOTS = [...SPATTER_SLOTS, ...POOL_SLOTS];
  const DEFAULT_IMAGES = Object.freeze({
    red: {
      pool1: '509531518/MFy9Bxb6D3EGPXO2we9A2w',
      pool2: '509531510/BI76rpkEEqW5t7ALcYeuaA',
      pool3: '509531516/BAUJTH3lnI_4CVUNBQsy8w',
      spatter1: '509531514/Z31isqPa3hy-j_6Uwd0bxA',
      spatter2: '509531517/JWuCiJSn4xZNysVT4AJrJA',
      spatter3: '509531512/BatY_8cJsYZHagMI2h9wdQ',
      spatter4: '509531515/v0e98UrgIyDmgsQdFLu3Tg',
      spatter5: '509531511/DTwk2dHU278rKXCJmXNW_A',
      spatter6: '509531513/hAmq6tdsWnSzcqe4XxYTTw',
    },
    grey: {
      pool1: '509536075/a5RZ-XL6AU2e-EtZmmqQCg',
      pool2: '509536076/Js3eg9dfujKVyGgOsRaF9A',
      pool3: '509536080/J9AyOWRGouGQ6diOfm5HUQ',
      spatter1: '509536079/2nJ0KFzz2tKpc7lCMkbxRA',
      spatter2: '509536077/TOxf9bnlidDs_M1VIZjoKg',
      spatter3: '509536083/nGE8aHwMOlsgRPenCyww0w',
      spatter4: '509536078/WHagpEV9u2Jp7A7_7eEOrg',
      spatter5: '509536081/reaM91CqNHhB94Zt1BRgJQ',
      spatter6: '509536082/LgcPZpsOPOzDtghbTdDmRQ',
    },
  });
  // The grey set's middle brightness. Roll20 shows (image + tint) / 2, so the
  // tint for a wanted colour is 2 x wanted - this.
  const GREY_MID = 55;
  // Most further images of each kind.
  const MAX_EXTRA_IMAGES = 20;

  // Named blood colours. Red is the red image set with no tint.
  const COLOUR_NAMES = Object.freeze({
    red: '#a00000',
    green: '#3a7d2c',
    black: '#1c1c1c',
    blue: '#2b4fb5',
    purple: '#6a2c91',
    orange: '#d9731a',
    yellow: '#cdb11f',
    white: '#e6e6e6',
  });
  const DEFAULT_COLOUR = 'red';

  // Blood levels: at or below this percentage of maximum hit points, this amount.
  const AMOUNT_NAMES = ['light', 'moderate', 'heavy'];
  const LEVEL_AMOUNTS = [...AMOUNT_NAMES, 'off'];
  const MAX_LEVELS = 5;
  const DEFAULT_LEVELS = Object.freeze([
    { percent: 50, amount: 'light' },
    { percent: 30, amount: 'moderate' },
    { percent: 10, amount: 'heavy' },
  ]);

  // What each amount means: fewest and most spatters on a hit, size as a
  // percentage of the token's width, chance on a hit and chance of a trail on a move.
  const AMOUNT_FIELDS = ['min', 'max', 'size', 'hit', 'move'];
  const AMOUNT_RANGES = Object.freeze({
    min: [1, 5],
    max: [1, 5],
    size: [25, 300],
    hit: [0, 100],
    move: [0, 100],
  });
  const DEFAULT_AMOUNTS = Object.freeze({
    light: { min: 1, max: 1, size: 50, hit: 50, move: 25 },
    moderate: { min: 1, max: 2, size: 100, hit: 75, move: 50 },
    heavy: { min: 2, max: 3, size: 150, hit: 100, move: 100 },
  });

  // Sizes as a share of the token's width.
  // The puddle fills about 80% of a pool image, so a pool must be well over a token wide to show
  // around it.
  const POOL_SIZE = 2.5;
  const TRAIL_SIZE = 0.5;
  // A hit's size runs from this share of the amount's size (a scratch) to this
  // share (the whole of the token's hit points in one blow).
  const HIT_SIZE_MIN = 0.75;
  const HIT_SIZE_MAX = 1.25;

  // One token leaves no second trail within this time.
  const TRAIL_COOLDOWN_MS = 2000;
  // Roll20's grid cell at snapping increment 1.
  const CELL_PX = 70;

  // Blood is removed in batches so a client is never asked to redraw hundreds
  // of graphics at once.
  const REMOVE_BATCH = 25;
  const REMOVE_INTERVAL_MS = 200;
  const RESURFACE_DELAY_MS = 1000;
  const LIFETIME_CHECK_MS = 60000;
  // After a Mod command, hit points are looked at again at these times, for
  // Mods that change a bar without telling anyone (AlterBars rolls dice first).
  const BAR_CHECK_DELAYS_MS = [400, 1500, 4000];

  const SETTING_CHOICES = Object.freeze({
    hpBar: ['auto', '1', '2', '3'],
    bleeders: ['all', 'players', 'npcs', 'selected'],
    poolOn: ['zero', 'dead'],
  });

  // Whole-number settings and their ranges.
  const NUMBER_SETTINGS = Object.freeze({
    trailSpacing: [1, 10],
    trailMax: [1, 20],
    pageCap: [10, 500],
    lifetime: [0, 1440],
  });

  // Default settings for new installs.
  const DEFAULT_SETTINGS = Object.freeze({
    language: DEFAULT_LOCALE$1,
    enabled: true,
    hpBar: 'auto',
    followBloodied: false,
    bleeders: 'all',
    spatter: true,
    trail: true,
    pool: true,
    trailSpacing: 2,
    trailMax: 6,
    poolOn: 'zero',
    pageCap: 150,
    lifetime: 0,
    colour: DEFAULT_COLOUR,
    playersClear: false,
    watch: true,
    // Off by default (house pattern); a first install still gets the welcome card.
    showReadyMessage: false,
  });

  // Settings shown as on/off switches.
  const BOOLEAN_SETTINGS = [
    'enabled',
    'followBloodied',
    'spatter',
    'trail',
    'pool',
    'playersClear',
    'watch',
    'showReadyMessage',
  ];

  // Colour palette for chat cards and handouts: the house layout shared by
  // MidNiteShadow7's Mods (dark slate), with Blood and Honor's own purple for
  // the accent and the main buttons.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#b388ff';
  const COLOR_BUTTON_BG = '#6a0dad';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_SUCCESS = '#5fd38d';
  const COLOR_FAILURE = '#ff7b7b';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  var localeAf = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Instellings',
      levels: 'Bloedvlakke',
      amounts: 'Bloedhoeveelhede',
      images: 'Bloedbeelde',
      status: 'Blood and Honor - Status',
      help: 'Blood and Honor - Opdragte',
    },
    menu: {
      blood: 'Bloed',
      page: 'Hierdie bladsy: {page}',
      count: 'Bloed op hierdie bladsy',
    },
    sections: {
      clear: 'Maak bloed skoon',
      byHand: 'Plaas bloed by die geselekteerde tokens',
      selected: 'Reëls vir die geselekteerde tokens',
      setUp: 'Opstelling',
      general: 'Algemeen',
      hp: 'Trefpunte',
      blood: 'Bloed',
      limits: 'Perke',
    },
    buttons: {
      on: 'Aan',
      off: 'Af',
      turnOn: 'Skakel aan',
      turnOff: 'Skakel af',
      bloodOn: 'Bloed aan',
      bloodOff: 'Bloed af',
      pageOn: 'Bladsy aan',
      pageOff: 'Bladsy af',
      clearPage: 'Maak bladsy skoon',
      clearSelected: 'Maak skoon rondom gekose',
      clearAll: 'Maak alle bladsye skoon',
      cancel: 'Kanselleer',
      undo: 'Ontdoen laaste',
      front: 'Bring na vore',
      spatter: 'Spatsel',
      pool: 'Plas',
      trail: 'Spoor',
      colour: 'Bloedkleur',
      bleedOn: 'Bloei',
      bleedOff: 'Bloei nooit',
      clearRule: 'Verwyder reëls',
      settings: 'Instellings',
      levels: 'Vlakke',
      amounts: 'Hoeveelhede',
      images: 'Beelde',
      status: 'Status',
      help: 'Hulp',
      menu: 'Kieslys',
      back: 'Terug',
      reset: 'Stel terug',
      rebuild: 'Herbou uitdeelstukke',
      addLevel: 'Voeg vlak by',
      replace: 'Vervang',
      default: 'Verstek',
      remove: 'Verwyder',
      addSelected: 'Voeg gekose by',
      hideReady: 'Versteek by laai',
    },
    prompts: {
      clearAll: 'Verwyder die bloed op elke bladsy?',
      amount: 'Hoeveelheid bloed',
      colour: 'Bloedkleur',
      reset: 'Stel elke instelling terug na sy verstekwaarde?',
      percent: 'By of onder hierdie % van maksimum trefpunte',
      address: 'Beeldadres - laat leeg om die geselekteerde grafika te gebruik',
      resetImages: 'Gaan terug na die nege verstekbeelde?',
    },
    choices: {
      defaultColour: 'Verstekkleur',
      hpBar: {
        auto: 'Outomaties',
        bar: 'Balk {bar}',
        autoNow: 'Outomaties (balk {bar})',
      },
      bleeders: {
        all: 'Almal',
        players: 'Slegs spelers',
        npcs: "Slegs NPC's",
        selected: 'Slegs gekose tokens',
      },
      poolOn: {
        zero: 'By 0 trefpunte',
        dead: 'Wanneer DeathTracker sê dood',
      },
      minutes: '{n} min',
      cells: '{n} selle',
    },
    colours: {
      red: 'Rooi',
      green: 'Groen',
      black: 'Swart',
      blue: 'Blou',
      purple: 'Pers',
      orange: 'Oranje',
      yellow: 'Geel',
      white: 'Wit',
    },
    amounts: {
      light: 'Lig',
      moderate: 'Matig',
      heavy: 'Swaar',
      off: 'Geen bloed',
    },
    amountFields: {
      min: 'Minste spatsels per hou',
      max: 'Meeste spatsels per hou',
      size: 'Spatselgrootte (% van tokenwydte)',
      hit: "Kans op bloed by 'n hou",
      move: "Kans op 'n spoor by 'n skuif",
    },
    settings: {
      language: 'Taal',
      enabled: 'Bloed',
      hpBar: 'Trefpuntbalk',
      followBloodied: 'Begin by DeathTracker se Bebloed',
      bleeders: 'Wie bloei',
      spatter: "Spatsel by 'n hou",
      trail: 'Spoor by beweging',
      pool: 'Plas wanneer dit val',
      trailSpacing: 'Spoorafstand (selle)',
      trailMax: 'Meeste druppels uit een skuif',
      poolOn: 'Wanneer die plas gelê word',
      pageCap: "Meeste bloed op 'n bladsy",
      lifetime: 'Bloed se leeftyd (minute, 0 = behou)',
      colour: 'Bloedkleur',
      playersClear: 'Spelers mag bloed skoonmaak',
      watch: 'Hou ander Mods se trefpuntveranderings dop',
      showReadyMessage: 'Wys die gereed-boodskap by laai',
    },
    notes: {
      barDefault:
        'Outomaties: geen DeathTracker- of HealthColors-balk gevind nie, dus word balk 1 gebruik.',
      barFrom: 'Outomaties: die balk wat {mod} gebruik.',
      needsDeathTracker: 'Vereis DeathTracker 1.0 of later.',
      levels:
        "'n Token bloei sodra sy trefpunte by of onder 'n vlak is. Die laagste vlak wat bereik is, bepaal die hoeveelheid.",
      followBloodied: 'Die eerste vlak begin by DeathTracker se Bebloed-drempel: {percent}%.',
      amounts: "Wat Lig, Matig en Swaar beteken. Groottes is 'n persentasie van die tokenwydte.",
      images:
        "Vervang 'n beeld met 'n geplakte adres, of kies een grafika op die kaart en druk Vervang met die adres leeg gelaat.",
    },
    levels: {
      row: 'Vlak {n}',
      pool: 'Plas',
      poolAt: 'by 0 trefpunte',
      line: 'By of onder {percent}%: {amount}',
    },
    images: {
      default: 'verstek',
      replaced: 'vervang',
      off: 'af',
      extra: {
        spatter: 'Verdere spatselbeelde',
        pool: 'Verdere plasbeelde',
      },
      none: 'Geen.',
      inUse: 'Beelde in gebruik: {spatters} spatsels, {pools} plasse.',
    },
    status: {
      unnamedPage: 'Naamlose bladsy',
      unnamed: 'Naamlose token',
      fromSetting: 'jou instelling',
      fromDefault: 'die verstek',
      bar: 'Balk {bar} (van {from})',
      counts: 'Bloed per bladsy',
      countsNote:
        "Die aantal bloedbeelde op elke bladsy. 'n Bladsy hou hoogstens {cap}; die oudstes word eerste verwyder.",
      noBlood: 'Nêrens bloed nie.',
      pagesOff: 'Bladsye afgeskakel: {pages}',
      mods: 'Ander Mods gevind',
      noMods: 'Geen.',
    },
    help: {
      menu: 'Maak die kieslys oop.',
      onOff: 'Skakel bloed aan of af vir die hele spel.',
      page: 'Skakel bloed aan of af vir die bladsy waarop jy is.',
      clear:
        'Verwyder bloed: op jou bladsy (die verstek), rondom die geselekteerde tokens, of op elke bladsy. --sweep verwyder ook bloed wat die rekord verloor het en bloed wat deur weergawe 0.8 agtergelaat is.',
      undo: 'Verwyder die bloed van die laaste hou of skuif.',
      front: 'Bring jou bladsy se bloed terug voor die kaartbeeld.',
      spatter: "Plaas 'n spatsel by elke geselekteerde token.",
      pool: "Plaas 'n plas onder elke geselekteerde token.",
      trail: "Plaas 'n spoor langs elke geselekteerde token se laaste skuif.",
      setColour:
        "Stel die bloedkleur van die geselekteerde tokens se karakters: red, green, black, blue, purple, orange, yellow, white of 'n hex-kleur soos #3a7d2c.",
      setBleed:
        'Laat die geselekteerde tokens se karakters bloei of nooit bloei nie. Met Wie bloei gestel op Slegs gekose tokens, is dit hoe hulle gekies word.',
      setClear: 'Verwyder die kleur- en bloeireëls van die geselekteerde tokens se karakters.',
      level: "Verander 'n bloedvlak: sy persentasie van maksimum trefpunte en sy hoeveelheid.",
      levelManage: "Voeg 'n vlak by, verwyder een, of gaan terug na die verstekvlakke.",
      amount:
        "Stel wat 'n hoeveelheid beteken: minste en meeste spatsels per hou (1-5), grootte as 'n persentasie van die tokenwydte (25-300), kans by 'n hou en kans op 'n spoor by 'n skuif (0-100).",
      amountReset: 'Gaan terug na die verstekhoeveelhede.',
      imageSet:
        "Vervang een van die nege verstekbeelde (spatter1 tot spatter6, pool1 tot pool3), herstel dit, of skakel dit af. Sonder 'n adres word die geselekteerde grafika gebruik.",
      imageAdd: "Voeg verdere beelde by vanaf 'n adres of vanaf die geselekteerde grafika.",
      imageManage:
        "Wys die beelde, verwyder 'n verdere beeld, of gaan terug na die nege verstekbeelde.",
      config: 'Wys die instellings, of verander een.',
      configReset: 'Stel elke instelling terug na sy verstekwaarde.',
      status:
        'Wys die bloed op elke bladsy, die vlakke, die trefpuntbalk en die ander Mods wat gevind is.',
      journal: 'Herbou die Help- en Opdragpaneel-uitdeelstukke.',
      help: 'Wys hierdie lys.',
      ids: "Voeg --ids id1,id2 by 'n opdrag om tokens te noem in plaas van om hulle te selekteer.",
    },
    messages: {
      readyHint:
        'Bloed word op die kaart geplaas soos tokens gewond word. Tik <code>{command}</code> vir die kieslys. Geen opstelling is nodig nie.',
      noImages:
        'Blood and Honor het geen beelde om te gebruik nie: elke beeld is afgeskakel. Maak !blood image list oop en herstel een.',
      cleared: 'Bloed verwyder: {count}.',
      undone: 'Bloed verwyder: {count}.',
      nothingToUndo: 'Daar is niks om te ontdoen nie.',
      front: 'Bloed na vore gebring: {count}.',
      ruleCleared: 'Reëls verwyder vir {names}.',
      bleedOn: '{names} sal bloei.',
      bleedOff: '{names} sal nooit bloei nie.',
      colourSet: 'Bloedkleur vir {names}: {colour}.',
      colourDefault: '{names} gebruik nou die verstekbloedkleur.',
      levelsReset: 'Bloedvlakke is terug by hul verstekwaardes.',
      levelAdded: 'Vlak bygevoeg: by of onder {percent}%, {amount}.',
      levelRemoved: 'Vlak {n} verwyder.',
      levelSet: 'Vlak gestel: by of onder {percent}%, {amount}.',
      amountsReset: 'Bloedhoeveelhede is terug by hul verstekwaardes.',
      amountSet:
        "{name}: {min} tot {max} spatsels, grootte {size}%, {hit}% by 'n hou, {move}% by 'n skuif.",
      imagesReset: 'Terug by die nege verstekbeelde.',
      imageDefault: '{slot} is terug by sy verstekbeeld.',
      imageOff: '{slot} is afgeskakel.',
      imageSet: '{slot} gebruik nou jou beeld.',
      imagesAdded: 'Beelde bygevoeg: {count}.',
      imageRemoved: 'Beeld verwyder.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Elke instelling is terug by sy verstekwaarde.',
      journalRebuilt: 'Die uitdeelstukke {help} en {deck} is herbou.',
    },
    ready: {
      body: 'Blood and Honor {version} is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandbox begin \'n kort gereed-kaart te sien.',
    },
    errors: {
      hint: 'Tik !blood help vir die opdragte.',
      gmOnly: 'Slegs die GM kan hierdie opdrag gebruik.',
      noTokens: 'Selekteer eers een of meer tokens.',
      onOrOff: 'Sê on of off.',
      badScope: 'Sê page, selected of all.',
      badAmountName: "{name} is nie 'n hoeveelheid nie. Gebruik light, moderate of heavy.",
      badSet: 'Gebruik set colour, set bleed of set clear.',
      badColour:
        "{colour} is nie 'n kleur nie. Gebruik red, green, black, blue, purple, orange, yellow, white of 'n hex-kleur.",
      unknownCommand: 'Onbekende opdrag: {command}.',
      levelsFull: 'Daar kan nie meer as {max} vlakke wees nie.',
      badLevel:
        "'n Vlak benodig 'n persentasie van 1 tot 100 en 'n hoeveelheid: light, moderate, heavy of off.",
      levelExists: "Daar is reeds 'n vlak by {percent}%.",
      noSuchLevel: 'Daar is geen vlak {n} nie.',
      lastLevel: 'Die laaste vlak kan nie verwyder word nie. Stel eerder sy hoeveelheid op off.',
      badAmount:
        'Nie verander nie. Spatsels: 1 tot 5, minste nie meer as meeste nie. Grootte: 25 tot 300. Kanse: 0 tot 100. Slegs heelgetalle.',
      badSlot: "{slot} is nie 'n beeldgleuf nie. Gebruik spatter1 tot spatter6 of pool1 tot pool3.",
      selectOneImage: "Selekteer een grafika op die kaart, of gee 'n beeldadres.",
      badAddress:
        "Daardie beeld kan nie gebruik word nie. Dit moet 'n beeld wees wat na 'n Roll20-biblioteek opgelaai is (nie Marketplace-kuns of 'n ander webwerf nie).",
      badKind: 'Sê spatter of pool.',
      selectImages: "Selekteer een of meer grafika op die kaart, of gee 'n beeldadres.",
      imagesFull: 'Daar is nie plek vir meer beelde van daardie soort nie.',
      imageDuplicate: 'Daardie beeld is reeds in die lys.',
      noSuchImage: 'Daar is geen beeld {n} in daardie lys nie.',
      unknownSetting: 'Onbekende instelling: {setting}.',
      settingRejected: "{value} is nie 'n geldige waarde vir {setting} nie.",
    },
    deck: {
      subtitle: 'Opdragpaneel',
      menuTitle: 'Kieslys',
      menuDesc: 'Die kieslys, wat op elke bladsy is, die instellings en die hulp.',
      switchTitle: 'Skakelaars',
      switchDesc: 'Bloed vir die hele spel, of vir die bladsy waarop jy is.',
      clearTitle: 'Skoonmaak',
      clearDesc: 'Verwyder bloed van jou bladsy of van rondom die geselekteerde tokens.',
      byHandTitle: 'Plaas bloed met die hand',
      byHandDesc: "Selekteer eers tokens. 'n Spoor volg die laaste skuif.",
      selectedTitle: 'Geselekteerde tokens',
      selectedDesc: 'Reëls vir die geselekteerde tokens se karakters.',
      toolsTitle: 'Opstelling',
      toolsDesc: 'Bloedvlakke, hoeveelhede, beelde en die uitdeelstukke.',
      footer: 'Volledige instruksies is in die uitdeelstuk {help}.',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Bloed op die kaart soos die geveg aangaan',
      overview: {
        heading: 'Oorsig',
        body: "Blood and Honor laat bloed op die kaart sonder enige opdragte: 'n spatsel wanneer 'n gewonde token getref word, 'n spoor wanneer dit beweeg, en 'n plas wanneer dit tot 0 trefpunte val. Die bloed is gewone grafika op die Map-laag, dus bly dit waar dit geval het totdat jy dit skoonmaak.",
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          'Installeer die Mod. Verstekbloedbeelde is ingesluit, dus is daar niks om te wysig nie.',
          "Hou trefpunte in 'n tokenbalk met 'n maksimum. Op Outomaties word die balk gevolg wat DeathTracker of HealthColors gebruik; andersins balk 1.",
          "Doen skade aan 'n token totdat dit op die helfte van sy trefpunte of minder is, en bloed verskyn. Skuif dit en dit laat 'n spoor. Laat dit tot 0 val en dit laat 'n plas.",
          'Tik !blood vir die kieslys: maak bloed skoon, verander wie bloei, die vlakke, die kleure en die beelde.',
        ],
      },
      bleeding: {
        heading: 'Wat bloei, en wanneer',
        points: [
          "Slegs tokens op die Token-laag met 'n trefpuntwaarde en 'n maksimum bloei. 'n Leë balk word nooit as 0 gelees nie.",
          "Spatsel: trefpunte het gedaal en die token is binne 'n bloedvlak. 'n Groter hou maak 'n groter spatsel.",
          "Spoor: die token het beweeg terwyl dit binne 'n bloedvlak was. Druppels volg die pad wat dit geneem het, roetepunte ingesluit.",
          'Plas: trefpunte het van bo 0 na 0 of laer gegaan, een keer vir elke val. Met DeathTracker kan die plas wag totdat die token dood is.',
          "Wie bloei is 'n instelling: almal, slegs spelers, slegs NPC's, of slegs die tokens wat jy kies.",
          "'n Token wat bo die eerste vlak genees is, hou op bloei. 'n Token by 0 laat geen spoor nie.",
          "Bloedgroottes volg die token: 'n Groot wese laat groter bloed.",
        ],
      },
      levels: {
        heading: 'Bloedvlakke en hoeveelhede',
        points: [
          "'n Vlak is 'n deel van maksimum trefpunte en 'n hoeveelheid bloed. Die verstekwaardes: Lig by 50% of minder, Matig by 30%, Swaar by 10%, en 'n plas by 0.",
          'Verander, voeg by of verwyder vlakke (een tot vyf) vanaf die Vlakke-kaartjie of met !blood level.',
          "Lig, Matig en Swaar is ook instellings: hoeveel spatsels 'n hou gee, hul grootte, die kans op bloed by 'n hou en die kans op 'n spoor by 'n skuif. Sien die Hoeveelhede-kaartjie of !blood amount.",
          'Met DeathTracker geïnstalleer kan die eerste vlak by DeathTracker se Bebloed-drempel begin.',
        ],
      },
      clearing: {
        heading: 'Bloed skoonmaak',
        points: [
          'Maak bladsy skoon verwyder die bloed op die bladsy waarop jy is. Maak skoon rondom gekose verwyder die bloed naby die geselekteerde tokens. Maak alle bladsye skoon verwyder alles.',
          'Ontdoen laaste verwyder die bloed van die laaste hou of skuif.',
          "Elke bladsy het 'n perk (150 by verstek). Bo die perk gaan die oudste spoordruppels eerste, dan spatsels, dan plasse.",
          "'n Leeftyd in minute kan gestel word, waarna bloed vanself verwyder word.",
          'Bloed wat jy met die hand uitvee, word ook netjies uit die rekord verwyder. Bloed kan soos enige kaartgrafika geskuif, van grootte verander en gedraai word.',
          'Spelers kan nie bloed skoonmaak nie, tensy jy dit in die instellings toelaat; dan werk !blood clear vir die bladsy waarop hulle is.',
          "Combat Encounter Director 1.0.3 en later kan bloed skoonmaak wanneer dit 'n bladsy terugstel of 'n ontmoeting laai.",
        ],
      },
      rules: {
        heading: "Kleure en reëls vir 'n karakter",
        points: [
          "Die verstekbloedkleur is 'n instelling: red, green, black, blue, purple, orange, yellow, white of enige hex-kleur.",
          "Selekteer tokens en gebruik Bloedkleur, Bloei of Bloei nooit om 'n reël te stel. Die reël word vir die karakter gehou, dus volg elke kopie van 'n monster dit. 'n Token sonder 'n karakter hou sy eie reël.",
          "Weergawe 0.8 se woorde in 'n token se GM-notas werk steeds: noblood, en bloodcolor_ gevolg deur 'n kleurnaam.",
          "Skakel 'n bladsy af om bloed daar te stop, vir 'n dorp of 'n wêreldkaart.",
          "'n Spoor wys waarheen 'n gewonde wese gegaan het. As dit 'n versteekte monster sou verraai, stel Wie bloei op Slegs spelers of skakel die bladsy af.",
        ],
      },
      images: {
        heading: 'Beelde',
        points: [
          'Ses spatselbeelde en drie plasbeelde is ingesluit. Spore gebruik die spatsels.',
          "Elke merk word na 'n ewekansige hoek gedraai wanneer dit gelê word, sodat dieselfde beeld elke keer anders lyk.",
          'Elkeen van die nege kan met jou eie beeld vervang, herstel of afgeskakel word, vanaf die Beelde-kaartjie of met !blood image set.',
          'Om jou eie kuns te gebruik: plaas dit op die kaart, selekteer dit, en druk Vervang met die adres leeg gelaat. Verdere beelde kan op dieselfde manier bygevoeg word met Voeg gekose by.',
          "Slegs beelde wat na 'n Roll20-biblioteek opgelaai is, kan gebruik word. Roll20 laat nie Mods toe om Marketplace-kuns te plaas nie.",
          "Rooi bloed gebruik die rooi beelde net soos hulle is. Ander kleure gebruik 'n donkergrys stel wat getint word. 'n Beeld van jou eie word vir elke kleur gebruik, met die kleur as sy tint.",
        ],
      },
      otherMods: {
        heading: 'Werk saam met ander Mods',
        points: [
          "DeathTracker 1.0 of later: op Outomaties word dieselfde trefpuntbalk gebruik; die eerste bloedvlak kan sy Bebloed-drempel volg; en die plas kan geplaas word wanneer dit 'n token as dood merk (vir 'n spelerkarakter, ná drie mislukte doodsreddingsgooie).",
          'HealthColors: op Outomaties word sy trefpuntbalk gebruik wanneer DeathTracker nie geïnstalleer is nie. HealthColors kleur die token, DeathTracker merk dit, Blood and Honor merk die vloer.',
          'TokenMod en SmartAoE: trefpunte en skuiwe wat hulle verander, word dadelik gesien.',
          "AlterBars en ander Mods wat 'n balk verander sonder om dit te sê: trefpunte van tokens op die bladsye waarop spelers of die GM is, word kort ná elke Mod-opdrag weer nagegaan. Dit kan in die instellings afgeskakel word.",
          "Combat Encounter Director 1.0.3 of later: terugstelling en die laai van 'n ontmoeting kan die bloed skoonmaak.",
        ],
      },
      commands: {
        heading: 'Opdragte',
        intro: 'Alle opdragte is vir die GM. Elke knoppie in die kieslys voer een hiervan uit.',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        intro:
          "Verander instellings vanaf die Instellings-kaartjie, of met !blood config gevolg deur die naam en 'n waarde. Hulle kan ook op die Mod-bladsy gestel word voordat die spel begin.",
        colKey: 'Instelling',
        colDesc: 'Wat dit doen',
        rows: {
          language: 'Taal van kieslyste, boodskappe en uitdeelstukke.',
          enabled: 'Hoofskakelaar vir alle outomatiese bloed.',
          hpBar:
            'Die balk wat trefpunte hou: auto, 1, 2 of 3. Auto volg DeathTracker, dan HealthColors, dan balk 1.',
          followBloodied:
            'Aan: die eerste bloedvlak begin by DeathTracker se Bebloed-drempel. Vereis DeathTracker.',
          bleeders:
            'Wie bloei: all, players, npcs of selected (slegs tokens gemerk met set bleed on).',
          spatter: "Spatsels wanneer 'n token binne 'n bloedvlak getref word.",
          trail: "Spore wanneer 'n token binne 'n bloedvlak beweeg.",
          pool: "'n Plas wanneer 'n token tot 0 trefpunte val.",
          trailSpacing:
            "Selle tussen druppels langs 'n skuif (1 tot 10). Swaar bloeding halveer dit.",
          trailMax: 'Meeste druppels uit een skuif (1 tot 20).',
          poolOn:
            'Wanneer die plas geplaas word: zero (by 0 trefpunte) of dead (wanneer DeathTracker die token as dood merk).',
          pageCap:
            'Meeste bloedgrafika op een bladsy (10 tot 500). Die oudstes word eerste verwyder.',
          lifetime:
            'Minute voordat bloed vanself verwyder word (0 tot 1440). 0 hou dit totdat dit skoongemaak word.',
          colour: "Verstekbloedkleur: 'n kleurnaam of 'n hex-kleur.",
          playersClear: 'Of spelers die bloed op hul bladsy mag skoonmaak.',
          watch: 'Soek na trefpuntveranderings deur Mods wat dit nie aanmeld nie.',
          levels: 'Bloedvlakke volgens deel van maksimum trefpunte. Sien !blood level.',
          amounts: 'Wat Lig, Matig en Swaar beteken. Sien !blood amount.',
          images: 'Die nege verstekbeelde en enige verdere beelde. Sien !blood image.',
          showReadyMessage:
            "Of 'n kaart elke keer as die Mod begin aan die GM gefluister word, met knoppies vir die kieslys, Hulp, Instellings en Versteek by laai. By verstek af.",
        },
      },
      api: {
        heading: 'Vir ander Mods',
        intro:
          "Ander Mods kan hierdie funksies op die BloodAndHonor-objek aanroep. Geeneen van hulle gooi 'n fout nie: 'n slegte argument gee null, 'n leë lys of 0.",
        colFunction: 'Funksie',
        colDesc: 'Wat dit doen',
        rows: {
          spatter:
            "Plaas nou 'n spatsel by 'n token. Grootte is 'n persentasie van die tokenwydte. Gee die grafika terug.",
          pool: "Plaas nou 'n plas onder 'n token. Gee die grafika terug.",
          trail: "Plaas 'n spoor langs 'n lys punte, of langs die token se laaste skuif.",
          check:
            "Beoordeel 'n token nadat jou Mod sy trefpunte verander het (Roll20 gee geen gebeurtenis daarvoor nie).",
          clear:
            "Verwyder bloed van 'n bladsy, van rondom 'n token, of van elke bladsy. Gee die telling terug.",
          count: "Hoeveel bloed op 'n bladsy aangeteken is.",
          isEnabled: "Of bloed aan is, vir die spel of vir 'n bladsy.",
        },
      },
      upgrading: {
        heading: 'As jy van weergawe 0.8 af kom',
        points: [
          "Daar is geen skrip om te wysig nie. Beelde is ingesluit, en die trefpuntbalk is 'n instelling.",
          '!clearblood is nou !blood clear, en dit vee die bloed uit in plaas daarvan om dit na die hoek te skuif.',
          'Om bloed te verwyder wat deur 0.8 agtergelaat is, gebruik !blood clear all --sweep.',
          'noblood en bloodcolor_ in GM-notas werk steeds. Die kleure stem nou ooreen met hul name.',
          'Plasse word een keer vir elke val geplaas, nie by elke verandering by 0 nie.',
        ],
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          "Geen bloed: kyk dat Bloed aan is en die bladsy aan is, dat die token 'n waarde en 'n maksimum in die trefpuntbalk het, en dat Wie bloei dit insluit. !blood status wys watter balk gelees word.",
          'Bloed is geplaas maar kan nie gesien word nie: druk Bring na vore. Die kaartbeeld kan oor bloed geteken word wat gemaak is voordat enigiemand die bladsy oopgemaak het.',
          "Te veel bloed: verlaag die perk, stel 'n leeftyd, of verlaag die kanse op die Hoeveelhede-kaartjie.",
          "Skade van 'n ander Mod laat geen bloed nie: maak seker dat Hou ander Mods se trefpuntveranderings dop aan is, en dat die token op 'n bladsy is waarop jy of die spelers is.",
          'Jou eie beeld word geweier: dit moet na jou Roll20-biblioteek opgelaai wees. Marketplace-kuns kan nie deur Mods gebruik word nie.',
        ],
      },
      languages: {
        heading: 'Tale',
        body: "Kies die taal op die Instellings-kaartjie of met !blood config language gevolg deur 'n kode.",
        switch: "Klik op 'n kode om na daardie taal oor te skakel.",
        colLanguage: 'Taal',
        colNative: 'Eie naam',
        colCode: 'Kode',
      },
      credits: {
        heading: 'Erkennings',
        original: 'Geskep deur',
        thread: 'Forumdraad',
        patches: 'Regstellings in 0.8.1 en 0.8.2 deur',
        maintainer: 'Weergawe 1.0 deur',
        support: 'Meld asseblief probleme op die Roll20-forum of op GitHub aan.',
      },
      footer: 'Knoppies vir elke opdrag is in die uitdeelstuk {deck}.',
    },
  };

  var localeCa = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Configuració',
      levels: 'Nivells de sang',
      amounts: 'Quantitats de sang',
      images: 'Imatges de sang',
      status: 'Blood and Honor - Estat',
      help: 'Blood and Honor - Ordres',
    },
    menu: {
      blood: 'Sang',
      page: 'Aquesta pàgina: {page}',
      count: 'Sang en aquesta pàgina',
    },
    sections: {
      clear: 'Neteja la sang',
      byHand: 'Posa sang a les fitxes seleccionades',
      selected: 'Regles per a les fitxes seleccionades',
      setUp: 'Preparació',
      general: 'General',
      hp: 'Punts de vida',
      blood: 'Sang',
      limits: 'Límits',
    },
    buttons: {
      on: 'Actiu',
      off: 'Inactiu',
      turnOn: 'Activa',
      turnOff: 'Desactiva',
      bloodOn: 'Activa la sang',
      bloodOff: 'Desactiva la sang',
      pageOn: 'Activa la pàgina',
      pageOff: 'Desactiva la pàgina',
      clearPage: 'Neteja la pàgina',
      clearSelected: 'Neteja al voltant de la selecció',
      clearAll: 'Neteja totes les pàgines',
      cancel: 'Cancel·la',
      undo: "Desfés l'últim",
      front: 'Porta al davant',
      spatter: 'Esquitx',
      pool: 'Bassal',
      trail: 'Rastre',
      colour: 'Color de la sang',
      bleedOn: 'Sagna',
      bleedOff: 'No sagna mai',
      clearRule: 'Esborra les regles',
      settings: 'Configuració',
      levels: 'Nivells',
      amounts: 'Quantitats',
      images: 'Imatges',
      status: 'Estat',
      help: 'Ajuda',
      menu: 'Menú',
      back: 'Enrere',
      reset: 'Restableix',
      rebuild: 'Refés els documents',
      addLevel: 'Afegeix un nivell',
      replace: 'Canvia',
      default: 'Per defecte',
      remove: 'Elimina',
      addSelected: 'Afegeix la selecció',
      hideReady: 'Amaga en carregar',
    },
    prompts: {
      clearAll: 'Vols eliminar la sang de totes les pàgines?',
      amount: 'Quantitat de sang',
      colour: 'Color de la sang',
      reset: 'Vols tornar tots els paràmetres al valor per defecte?',
      percent: 'A aquest % dels punts de vida màxims o per sota',
      address: 'Adreça de la imatge - deixa-la buida per fer servir el gràfic seleccionat',
      resetImages: 'Vols tornar a les nou imatges per defecte?',
    },
    choices: {
      defaultColour: 'Color per defecte',
      hpBar: {
        auto: 'Automàtic',
        bar: 'Barra {bar}',
        autoNow: 'Automàtic (barra {bar})',
      },
      bleeders: {
        all: 'Tothom',
        players: 'Només els jugadors',
        npcs: 'Només els PNJ',
        selected: 'Només les fitxes triades',
      },
      poolOn: {
        zero: 'A 0 punts de vida',
        dead: 'Quan DeathTracker diu que és mort',
      },
      minutes: '{n} min',
      cells: '{n} caselles',
    },
    colours: {
      red: 'Vermell',
      green: 'Verd',
      black: 'Negre',
      blue: 'Blau',
      purple: 'Porpra',
      orange: 'Taronja',
      yellow: 'Groc',
      white: 'Blanc',
    },
    amounts: {
      light: 'Lleu',
      moderate: 'Mitjana',
      heavy: 'Intensa',
      off: 'Sense sang',
    },
    amountFields: {
      min: "Mínim d'esquitxos per cop",
      max: "Màxim d'esquitxos per cop",
      size: "Mida de l'esquitx (% de l'amplada de la fitxa)",
      hit: 'Probabilitat de sang per cop',
      move: 'Probabilitat de rastre per moviment',
    },
    settings: {
      language: 'Idioma',
      enabled: 'Sang',
      hpBar: 'Barra de punts de vida',
      followBloodied: 'Comença a l’Ensangonat de DeathTracker',
      bleeders: 'Qui sagna',
      spatter: 'Esquitx en rebre un cop',
      trail: "Rastre en moure's",
      pool: 'Bassal en caure',
      trailSpacing: 'Separació del rastre (caselles)',
      trailMax: 'Màxim de gotes per moviment',
      poolOn: 'Posa el bassal',
      pageCap: 'Màxim de sang per pàgina',
      lifetime: 'Durada de la sang (minuts, 0 = per sempre)',
      colour: 'Color de la sang',
      playersClear: 'Els jugadors poden netejar la sang',
      watch: "Vigila els canvis de punts de vida d'altres Mods",
      showReadyMessage: 'Mostra el missatge «a punt» en carregar',
    },
    notes: {
      barDefault:
        "Automàtic: no s'ha trobat cap barra de DeathTracker ni de HealthColors, així que es fa servir la barra 1.",
      barFrom: 'Automàtic: la barra que fa servir {mod}.',
      needsDeathTracker: 'Cal DeathTracker 1.0 o posterior.',
      levels:
        'Una fitxa sagna quan els seus punts de vida són iguals o inferiors a un nivell. El nivell més baix assolit en fixa la quantitat.',
      followBloodied: 'El primer nivell comença al llindar Ensangonat de DeathTracker: {percent}%.',
      amounts:
        "Què volen dir Lleu, Mitjana i Intensa. Les mides són un percentatge de l'amplada de la fitxa.",
      images:
        "Canvia una imatge enganxant-ne l'adreça, o selecciona un gràfic al mapa i prem Canvia amb l'adreça buida.",
    },
    levels: {
      row: 'Nivell {n}',
      pool: 'Bassal',
      poolAt: 'a 0 punts de vida',
      line: 'A {percent}% o per sota: {amount}',
    },
    images: {
      default: 'per defecte',
      replaced: 'substituïda',
      off: 'desactivada',
      extra: {
        spatter: "Més imatges d'esquitx",
        pool: 'Més imatges de bassal',
      },
      none: 'Cap.',
      inUse: 'Imatges en ús: {spatters} esquitxos, {pools} bassals.',
    },
    status: {
      unnamedPage: 'Pàgina sense nom',
      unnamed: 'Fitxa sense nom',
      fromSetting: 'el teu paràmetre',
      fromDefault: 'el valor per defecte',
      bar: 'Barra {bar} (segons {from})',
      counts: 'Sang per pàgina',
      countsNote:
        "El nombre d'imatges de sang a cada pàgina. Una pàgina en conserva {cap} com a màxim; les més antigues s'eliminen primer.",
      noBlood: 'No hi ha sang enlloc.',
      pagesOff: 'Pàgines desactivades: {pages}',
      mods: 'Altres Mods trobats',
      noMods: 'Cap.',
    },
    help: {
      menu: 'Obre el menú.',
      onOff: 'Activa o desactiva la sang per a tota la partida.',
      page: 'Activa o desactiva la sang per a la pàgina on ets.',
      clear:
        'Elimina la sang: de la teva pàgina (per defecte), del voltant de les fitxes seleccionades o de totes les pàgines. --sweep també elimina la sang que el Mod ha perdut de vista i la que va deixar la versió 0.8.',
      undo: "Elimina la sang de l'últim cop o moviment.",
      front: 'Torna a posar la sang de la teva pàgina davant de la imatge del mapa.',
      spatter: 'Posa un esquitx a cada fitxa seleccionada.',
      pool: 'Posa un bassal sota cada fitxa seleccionada.',
      trail: "Posa un rastre al llarg de l'últim moviment de cada fitxa seleccionada.",
      setColour:
        'Fixa el color de la sang dels personatges de les fitxes seleccionades: red, green, black, blue, purple, orange, yellow, white o un color hexadecimal com ara #3a7d2c.',
      setBleed:
        'Fa que els personatges de les fitxes seleccionades sagnin o no sagnin mai. Amb Qui sagna posat a Només les fitxes triades, és així com es trien.',
      setClear:
        'Elimina les regles de color i de sagnat dels personatges de les fitxes seleccionades.',
      level: 'Canvia un nivell de sang: el percentatge dels punts de vida màxims i la quantitat.',
      levelManage: "Afegeix un nivell, elimina'n un o torna als nivells per defecte.",
      amount:
        "Fixa què vol dir una quantitat: mínim i màxim d'esquitxos per cop (1-5), mida com a percentatge de l'amplada de la fitxa (25-300), probabilitat de sang per cop i probabilitat de rastre per moviment (0-100).",
      amountReset: 'Torna a les quantitats per defecte.',
      imageSet:
        'Canvia una de les nou imatges per defecte (spatter1 a spatter6, pool1 a pool3), restaura-la o desactiva-la. Sense adreça, es fa servir el gràfic seleccionat.',
      imageAdd: "Afegeix més imatges des d'una adreça o des dels gràfics seleccionats.",
      imageManage: 'Mostra les imatges, elimina una imatge afegida o torna a les nou per defecte.',
      config: "Mostra la configuració o canvia'n un paràmetre.",
      configReset: 'Torna tots els paràmetres al valor per defecte.',
      status:
        'Mostra la sang de cada pàgina, els nivells, la barra de punts de vida i els altres Mods trobats.',
      journal: "Refà els documents Help i Tauler d'ordres.",
      help: 'Mostra aquesta llista.',
      ids: 'Afegeix --ids id1,id2 a una ordre per indicar les fitxes en lloc de seleccionar-les.',
    },
    messages: {
      readyHint:
        'La sang es posa al mapa a mesura que les fitxes reben ferides. Escriu <code>{command}</code> per obrir el menú. No cal cap preparació.',
      noImages:
        "Blood and Honor no té cap imatge per fer servir: totes estan desactivades. Obre !blood image list i restaura'n una.",
      cleared: 'Sang eliminada: {count}.',
      undone: 'Sang eliminada: {count}.',
      nothingToUndo: 'No hi ha res per desfer.',
      front: 'Sang portada al davant: {count}.',
      ruleCleared: 'Regles esborrades per a {names}.',
      bleedOn: '{names} sagnarà.',
      bleedOff: '{names} no sagnarà mai.',
      colourSet: 'Color de la sang per a {names}: {colour}.',
      colourDefault: '{names} ara fa servir el color de sang per defecte.',
      levelsReset: 'Els nivells de sang han tornat als valors per defecte.',
      levelAdded: 'Nivell afegit: a {percent}% o per sota, {amount}.',
      levelRemoved: 'Nivell {n} eliminat.',
      levelSet: 'Nivell fixat: a {percent}% o per sota, {amount}.',
      amountsReset: 'Les quantitats de sang han tornat als valors per defecte.',
      amountSet:
        '{name}: de {min} a {max} esquitxos, mida {size}%, {hit}% per cop, {move}% per moviment.',
      imagesReset: "S'ha tornat a les nou imatges per defecte.",
      imageDefault: '{slot} torna a tenir la imatge per defecte.',
      imageOff: '{slot} està desactivada.',
      imageSet: '{slot} ara fa servir la teva imatge.',
      imagesAdded: 'Imatges afegides: {count}.',
      imageRemoved: 'Imatge eliminada.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Tots els paràmetres han tornat al valor per defecte.',
      journalRebuilt: "S'han refet els documents {help} i {deck}.",
    },
    ready: {
      body: 'Blood and Honor {version} està a punt.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Configuració.",
    },
    errors: {
      hint: 'Escriu !blood help per veure les ordres.',
      gmOnly: 'Només el DJ pot fer servir aquesta ordre.',
      noTokens: 'Primer selecciona una o més fitxes.',
      onOrOff: 'Indica on o off.',
      badScope: 'Indica page, selected o all.',
      badAmountName: '{name} no és una quantitat. Fes servir light, moderate o heavy.',
      badSet: 'Fes servir set colour, set bleed o set clear.',
      badColour:
        '{colour} no és un color. Fes servir red, green, black, blue, purple, orange, yellow, white o un color hexadecimal.',
      unknownCommand: 'Ordre desconeguda: {command}.',
      levelsFull: 'No hi pot haver més de {max} nivells.',
      badLevel:
        "Un nivell necessita un percentatge de l'1 al 100 i una quantitat: light, moderate, heavy o off.",
      levelExists: 'Ja hi ha un nivell al {percent}%.',
      noSuchLevel: 'No hi ha cap nivell {n}.',
      lastLevel: "L'últim nivell no es pot eliminar. Posa'n la quantitat a off.",
      badAmount:
        "No s'ha canviat. Esquitxos: d'1 a 5, el mínim no pot superar el màxim. Mida: de 25 a 300. Probabilitats: de 0 a 100. Només nombres enters.",
      badSlot: "{slot} no és una posició d'imatge. Fes servir spatter1 a spatter6 o pool1 a pool3.",
      selectOneImage: "Selecciona un gràfic al mapa o indica l'adreça d'una imatge.",
      badAddress:
        "Aquesta imatge no es pot fer servir. Ha de ser una imatge pujada a una biblioteca de Roll20 (no art del Marketplace ni d'un altre lloc web).",
      badKind: 'Indica spatter o pool.',
      selectImages: "Selecciona un o més gràfics al mapa o indica l'adreça d'una imatge.",
      imagesFull: "No hi ha lloc per a més imatges d'aquest tipus.",
      imageDuplicate: 'Aquesta imatge ja és a la llista.',
      noSuchImage: 'No hi ha cap imatge {n} en aquesta llista.',
      unknownSetting: 'Paràmetre desconegut: {setting}.',
      settingRejected: '{value} no és un valor vàlid per a {setting}.',
    },
    deck: {
      subtitle: "Tauler d'ordres",
      menuTitle: 'Menú',
      menuDesc: "El menú, què hi ha a cada pàgina, la configuració i l'ajuda.",
      switchTitle: 'Interruptors',
      switchDesc: 'Sang per a tota la partida o per a la pàgina on ets.',
      clearTitle: 'Neteja',
      clearDesc: 'Elimina la sang de la teva pàgina o del voltant de les fitxes seleccionades.',
      byHandTitle: 'Posa sang a mà',
      byHandDesc: "Primer selecciona fitxes. El rastre segueix l'últim moviment.",
      selectedTitle: 'Fitxes seleccionades',
      selectedDesc: 'Regles per als personatges de les fitxes seleccionades.',
      toolsTitle: 'Preparació',
      toolsDesc: 'Nivells de sang, quantitats, imatges i els documents.',
      footer: 'Les instruccions completes són al document {help}.',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Sang al mapa a mesura que avança el combat',
      overview: {
        heading: 'Visió general',
        body: 'Blood and Honor deixa sang al mapa sense cap ordre: un esquitx quan una fitxa ferida rep un cop, un rastre quan es mou i un bassal quan cau a 0 punts de vida. La sang són gràfics normals a la capa de mapa, de manera que es queda on ha caigut fins que la neteges.',
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Instal·la el Mod. Les imatges de sang per defecte hi són incloses, així que no cal editar res.',
          'Posa els punts de vida en una barra de la fitxa que tingui màxim. En Automàtic, el Mod fa servir la mateixa barra que DeathTracker o HealthColors; si no n’hi ha cap, la barra 1.',
          'Fes mal a una fitxa fins a la meitat dels seus punts de vida o menys i apareixerà sang. Mou-la i deixarà un rastre. Fes-la caure a 0 i deixarà un bassal.',
          'Escriu !blood per obrir el menú: des d’allà pots netejar la sang i triar qui sagna, els nivells, els colors i les imatges.',
        ],
      },
      bleeding: {
        heading: 'Què sagna i quan',
        points: [
          'Només sagnen les fitxes de la capa de fitxes que tenen un valor de punts de vida i un màxim. Una barra buida no compta mai com a 0.',
          "Esquitx: els punts de vida han baixat i la fitxa és dins d'un nivell de sang. Un cop més fort fa un esquitx més gran.",
          "Rastre: la fitxa s'ha mogut mentre era dins d'un nivell de sang. Les gotes segueixen el camí que ha fet, punts de pas inclosos.",
          'Bassal: els punts de vida han passat de més de 0 a 0 o menys, un cop per cada caiguda. Amb DeathTracker, el bassal pot esperar fins que la fitxa sigui morta.',
          'Qui sagna és un paràmetre: tothom, només els jugadors, només els PNJ o només les fitxes que triïs.',
          'Una fitxa curada per sobre del primer nivell deixa de sagnar. Una fitxa a 0 no deixa rastre.',
          'La mida de la sang segueix la fitxa: una criatura Gran deixa taques més grans.',
        ],
      },
      levels: {
        heading: 'Nivells i quantitats de sang',
        points: [
          'Un nivell és una part dels punts de vida màxims i una quantitat de sang. Per defecte: Lleu al 50% o menys, Mitjana al 30%, Intensa al 10% i un bassal a 0.',
          "Canvia, afegeix o elimina nivells (d'un a cinc) des de la targeta Nivells o amb !blood level.",
          'Lleu, Mitjana i Intensa també són paràmetres: quants esquitxos fa un cop, la seva mida, la probabilitat de sang per cop i la probabilitat de rastre per moviment. Mira la targeta Quantitats o !blood amount.',
          'Amb DeathTracker instal·lat, el primer nivell pot començar al llindar Ensangonat de DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Netejar la sang',
        points: [
          'Neteja la pàgina elimina la sang de la pàgina on ets. Neteja al voltant de la selecció elimina la sang propera a les fitxes seleccionades. Neteja totes les pàgines ho elimina tot.',
          "Desfés l'últim elimina la sang de l'últim cop o moviment.",
          "Cada pàgina té un límit (150 per defecte). Per sobre del límit, primer se'n van les gotes de rastre més antigues, després els esquitxos i després els bassals.",
          "Es pot fixar una durada en minuts, passada la qual la sang s'elimina sola.",
          'La sang que esborres a mà simplement deixa de constar al registre. La sang es pot moure, redimensionar i girar com qualsevol gràfic del mapa.',
          'Els jugadors no poden netejar la sang si no ho permets a la configuració; llavors !blood clear funciona per a la pàgina on són.',
          'Combat Encounter Director 1.0.3 i posteriors pot netejar la sang quan restableix una pàgina o carrega un encontre.',
        ],
      },
      rules: {
        heading: 'Colors i regles per a un personatge',
        points: [
          'El color de sang per defecte és un paràmetre: red, green, black, blue, purple, orange, yellow, white o qualsevol color hexadecimal.',
          "Selecciona fitxes i fes servir Color de la sang, Sagna o No sagna mai per fixar una regla. La regla es desa per al personatge, de manera que totes les còpies d'un monstre la segueixen. Una fitxa sense personatge conserva la seva pròpia regla.",
          "Les paraules de la versió 0.8 a les notes del DJ d'una fitxa encara funcionen: noblood, i bloodcolor_ seguit d'un nom de color.",
          'Desactiva una pàgina per aturar-hi la sang, per exemple en un poble o un mapa del món.',
          'Un rastre mostra cap on ha anat una criatura ferida. Si això pot delatar un monstre amagat, posa Qui sagna a Només els jugadors o desactiva la pàgina.',
        ],
      },
      images: {
        heading: 'Imatges',
        points: [
          "S'hi inclouen sis imatges d'esquitx i tres de bassal. Els rastres fan servir els esquitxos.",
          'Cada marca es gira a un angle aleatori quan es col·loca, de manera que la mateixa imatge es veu diferent cada vegada.',
          'Cadascuna de les nou es pot substituir per una imatge teva, restaurar o desactivar, des de la targeta Imatges o amb !blood image set.',
          "Per fer servir el teu propi art: deixa'l al mapa, selecciona'l i prem Canvia amb l'adreça buida. Es poden afegir més imatges de la mateixa manera amb Afegeix la selecció.",
          'Només es poden fer servir imatges pujades a una biblioteca de Roll20. Roll20 no deixa que els Mods col·loquin art del Marketplace.',
          'La sang vermella fa servir les imatges vermelles tal com són. Els altres colors fan servir un joc gris fosc que es tenyeix. Una imatge teva es fa servir per a tots els colors, amb el color com a tint.',
        ],
      },
      otherMods: {
        heading: 'Funcionament amb altres Mods',
        points: [
          'DeathTracker 1.0 o posterior: en Automàtic es fa servir la mateixa barra de punts de vida; el primer nivell de sang pot seguir el seu llindar Ensangonat; i el bassal es pot posar quan marca una fitxa com a morta (per a un personatge jugador, després de tres tirades de salvació contra la mort fallades).',
          'HealthColors: en Automàtic es fa servir la seva barra de punts de vida quan DeathTracker no està instal·lat. HealthColors acoloreix la fitxa, DeathTracker la marca, Blood and Honor marca el terra.',
          "TokenMod i SmartAoE: els punts de vida i els moviments que canvien es veuen a l'instant.",
          'AlterBars i altres Mods que canvien una barra sense avisar: els punts de vida de les fitxes de les pàgines on són els jugadors o el DJ es tornen a mirar poc després de cada ordre de Mod. Això es pot desactivar a la configuració.',
          "Combat Encounter Director 1.0.3 o posterior: el restabliment i la càrrega d'un encontre poden netejar la sang.",
        ],
      },
      commands: {
        heading: 'Ordres',
        intro: "Totes les ordres són per al DJ. Cada botó del menú n'executa una.",
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        intro:
          'Canvia els paràmetres des de la targeta Configuració, o amb !blood config seguit del nom i un valor. També es poden fixar a la pàgina del Mod abans que comenci la partida.',
        colKey: 'Paràmetre',
        colDesc: 'Què fa',
        rows: {
          language: 'Idioma dels menús, els missatges i els documents.',
          enabled: 'Interruptor general de tota la sang automàtica.',
          hpBar:
            'La barra que conté els punts de vida: auto, 1, 2 o 3. Auto segueix DeathTracker, després HealthColors, després la barra 1.',
          followBloodied:
            'Actiu: el primer nivell de sang comença al llindar Ensangonat de DeathTracker. Cal DeathTracker.',
          bleeders:
            'Qui sagna: all, players, npcs o selected (només les fitxes marcades amb set bleed on).',
          spatter: "Esquitxos quan una fitxa dins d'un nivell de sang rep un cop.",
          trail: "Rastres quan una fitxa dins d'un nivell de sang es mou.",
          pool: 'Un bassal quan una fitxa cau a 0 punts de vida.',
          trailSpacing:
            "Caselles entre gotes al llarg d'un moviment (d'1 a 10). Un sagnat abundant ho redueix a la meitat.",
          trailMax: "Màxim de gotes per moviment (d'1 a 20).",
          poolOn:
            'Quan es posa el bassal: zero (a 0 punts de vida) o dead (quan DeathTracker marca la fitxa com a morta).',
          pageCap:
            "Màxim de gràfics de sang en una pàgina (de 10 a 500). Primer s'eliminen els més antics.",
          lifetime:
            "Minuts abans que la sang s'elimini sola (de 0 a 1440). 0 la manté fins que es neteja.",
          colour: 'Color de sang per defecte: un nom de color o un color hexadecimal.',
          playersClear: 'Si els jugadors poden netejar la sang de la seva pàgina.',
          watch: 'Busca canvis de punts de vida fets per Mods que no els notifiquen.',
          levels: 'Nivells de sang segons la part dels punts de vida màxims. Mira !blood level.',
          amounts: 'Què volen dir Lleu, Mitjana i Intensa. Mira !blood amount.',
          images: "Les nou imatges per defecte i les que s'hi afegeixin. Mira !blood image.",
          showReadyMessage:
            "Si cada vegada que s'inicia el Mod es xiuxiueja al DJ una targeta amb botons per al menú, l'Ajuda, la Configuració i Amaga en carregar. Inactiu per defecte.",
        },
      },
      api: {
        heading: 'Per a altres Mods',
        intro:
          "Altres Mods poden cridar aquestes funcions a l'objecte BloodAndHonor. Cap d'elles llança errors: un argument incorrecte dona null, una llista buida o 0.",
        colFunction: 'Funció',
        colDesc: 'Què fa',
        rows: {
          spatter:
            "Posa ara un esquitx a una fitxa. La mida és un percentatge de l'amplada de la fitxa. Retorna el gràfic.",
          pool: 'Posa ara un bassal sota una fitxa. Retorna el gràfic.',
          trail: "Posa un rastre al llarg d'una llista de punts o de l'últim moviment de la fitxa.",
          check:
            "Avalua una fitxa després que el teu Mod n'hagi canviat els punts de vida (Roll20 no genera cap esdeveniment per a això).",
          clear:
            "Elimina la sang d'una pàgina, del voltant d'una fitxa o de totes les pàgines. Retorna el recompte.",
          count: 'Quanta sang hi ha registrada en una pàgina.',
          isEnabled: 'Si la sang està activada, per a la partida o per a una pàgina.',
        },
      },
      upgrading: {
        heading: 'Si vens de la versió 0.8',
        points: [
          'No hi ha cap script per editar. Les imatges hi són incloses i la barra de punts de vida és un paràmetre.',
          '!clearblood ara és !blood clear, i esborra la sang en lloc de moure-la al racó.',
          'Per eliminar la sang que va deixar la 0.8, fes servir !blood clear all --sweep.',
          'noblood i bloodcolor_ a les notes del DJ encara funcionen. Ara els colors corresponen als seus noms.',
          'Els bassals es posen un cop per cada caiguda, no a cada canvi a 0.',
        ],
      },
      troubleshooting: {
        heading: 'Resolució de problemes',
        points: [
          'No hi ha sang: comprova que Sang està activada i la pàgina també, que la fitxa té un valor i un màxim a la barra de punts de vida, i que Qui sagna la inclou. !blood status mostra quina barra es llegeix.',
          "S'ha posat sang però no es veu: prem Porta al davant. La imatge del mapa es pot dibuixar per sobre de la sang feta abans que ningú obrís la pàgina.",
          'Massa sang: abaixa el límit, fixa una durada o abaixa les probabilitats a la targeta Quantitats.',
          "El dany d'un altre Mod no deixa sang: assegura't que «Vigila els canvis de punts de vida d'altres Mods» està activat i que la fitxa és en una pàgina on ets tu o els jugadors.",
          "La teva imatge es rebutja: ha d'estar pujada a la teva biblioteca de Roll20. Els Mods no poden fer servir art del Marketplace.",
        ],
      },
      languages: {
        heading: 'Idiomes',
        body: "Tria l'idioma a la targeta Configuració o amb !blood config language seguit d'un codi.",
        switch: 'Fes clic en un codi per canviar a aquella llengua.',
        colLanguage: 'Idioma',
        colNative: 'Nom propi',
        colCode: 'Codi',
      },
      credits: {
        heading: 'Crèdits',
        original: 'Creat per',
        thread: 'Fil del fòrum',
        patches: 'Correccions a 0.8.1 i 0.8.2 per',
        maintainer: 'Versió 1.0 per',
        support: 'Informa dels problemes al fòrum de Roll20 o a GitHub.',
      },
      footer: 'Els botons de totes les ordres són al document {deck}.',
    },
  };

  var localeZhTW = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - 設定',
      levels: '血量等級',
      amounts: '出血量',
      images: '血跡圖片',
      status: 'Blood and Honor - 狀態',
      help: 'Blood and Honor - 指令',
    },
    menu: {
      blood: '血跡',
      page: '目前頁面：{page}',
      count: '此頁面上的血跡',
    },
    sections: {
      clear: '清除血跡',
      byHand: '在所選指示物處放置血跡',
      selected: '所選指示物的規則',
      setUp: '調整',
      general: '一般',
      hp: '生命值',
      blood: '血跡',
      limits: '上限',
    },
    buttons: {
      on: '開',
      off: '關',
      turnOn: '開啟',
      turnOff: '關閉',
      bloodOn: '血跡開啟',
      bloodOff: '血跡關閉',
      pageOn: '頁面開啟',
      pageOff: '頁面關閉',
      clearPage: '清除頁面',
      clearSelected: '清除所選周圍',
      clearAll: '清除所有頁面',
      cancel: '取消',
      undo: '復原上一次',
      front: '移到最上層',
      spatter: '血濺',
      pool: '血泊',
      trail: '血痕',
      colour: '血液顏色',
      bleedOn: '會流血',
      bleedOff: '永不流血',
      clearRule: '清除規則',
      settings: '設定',
      levels: '等級',
      amounts: '出血量',
      images: '圖片',
      status: '狀態',
      help: '說明',
      menu: '選單',
      back: '返回',
      reset: '重設',
      rebuild: '重建講義',
      addLevel: '新增等級',
      replace: '替換',
      default: '預設',
      remove: '移除',
      addSelected: '加入所選',
      hideReady: '載入時隱藏',
    },
    prompts: {
      clearAll: '要移除所有頁面上的血跡嗎？',
      amount: '出血量',
      colour: '血液顏色',
      reset: '要將所有設定還原為預設值嗎？',
      percent: '生命值上限的這個百分比或以下',
      address: '圖片網址 - 留空則使用所選圖形',
      resetImages: '要還原為九張預設圖片嗎？',
    },
    choices: {
      defaultColour: '預設顏色',
      hpBar: {
        auto: '自動',
        bar: '狀態條 {bar}',
        autoNow: '自動（狀態條 {bar}）',
      },
      bleeders: {
        all: '所有人',
        players: '僅玩家',
        npcs: '僅 NPC',
        selected: '僅指定的指示物',
      },
      poolOn: {
        zero: '生命值為 0 時',
        dead: 'DeathTracker 判定死亡時',
      },
      minutes: '{n} 分鐘',
      cells: '{n} 格',
    },
    colours: {
      red: '紅色',
      green: '綠色',
      black: '黑色',
      blue: '藍色',
      purple: '紫色',
      orange: '橘色',
      yellow: '黃色',
      white: '白色',
    },
    amounts: {
      light: '輕微',
      moderate: '中等',
      heavy: '大量',
      off: '不流血',
    },
    amountFields: {
      min: '每次受擊最少血濺數',
      max: '每次受擊最多血濺數',
      size: '血濺大小（指示物寬度的百分比）',
      hit: '受擊時出血的機率',
      move: '移動時留下血痕的機率',
    },
    settings: {
      language: '語言',
      enabled: '血跡',
      hpBar: '生命值狀態條',
      followBloodied: '從 DeathTracker 的「重傷」門檻開始',
      bleeders: '誰會流血',
      spatter: '受擊時血濺',
      trail: '移動時血痕',
      pool: '倒下時血泊',
      trailSpacing: '血痕間距（格）',
      trailMax: '單次移動最多血滴數',
      poolOn: '放置血泊的時機',
      pageCap: '單一頁面最多血跡數',
      lifetime: '血跡存留時間（分鐘，0 = 保留）',
      colour: '血液顏色',
      playersClear: '玩家可清除血跡',
      watch: '監看其他 Mod 造成的生命值變動',
      showReadyMessage: '載入時顯示就緒訊息',
    },
    notes: {
      barDefault: '自動：找不到 DeathTracker 或 HealthColors 的狀態條，因此使用狀態條 1。',
      barFrom: '自動：{mod} 所使用的狀態條。',
      needsDeathTracker: '需要 DeathTracker 1.0 或更新版本。',
      levels: '指示物的生命值降到某個等級或以下時就會流血。達到的最低等級決定出血量。',
      followBloodied: '第一個等級從 DeathTracker 的「重傷」門檻開始：{percent}%。',
      amounts: '輕微、中等與大量各代表什麼。大小為指示物寬度的百分比。',
      images: '貼上網址來替換圖片，或在地圖上選取一個圖形，網址留空後按下「替換」。',
    },
    levels: {
      row: '等級 {n}',
      pool: '血泊',
      poolAt: '生命值為 0 時',
      line: '{percent}% 或以下：{amount}',
    },
    images: {
      default: '預設',
      replaced: '已替換',
      off: '關閉',
      extra: {
        spatter: '額外的血濺圖片',
        pool: '額外的血泊圖片',
      },
      none: '無。',
      inUse: '使用中的圖片：血濺 {spatters} 張，血泊 {pools} 張。',
    },
    status: {
      unnamedPage: '未命名頁面',
      unnamed: '未命名指示物',
      fromSetting: '您的設定',
      fromDefault: '預設值',
      bar: '狀態條 {bar}（來自{from}）',
      counts: '各頁面的血跡',
      countsNote: '每個頁面上的血跡圖片數量。每頁最多保留 {cap} 個；最舊的會先被移除。',
      noBlood: '任何頁面都沒有血跡。',
      pagesOff: '已關閉的頁面：{pages}',
      mods: '偵測到的其他 Mod',
      noMods: '無。',
    },
    help: {
      menu: '開啟選單。',
      onOff: '為整個遊戲開啟或關閉血跡。',
      page: '為您所在的頁面開啟或關閉血跡。',
      clear:
        '移除血跡：您所在的頁面（預設）、所選指示物周圍，或所有頁面。--sweep 也會移除紀錄已遺失的血跡，以及 0.8 版留下的血跡。',
      undo: '移除上一次受擊或移動產生的血跡。',
      front: '將您頁面上的血跡重新移到地圖圖片上方。',
      spatter: '在每個所選指示物處放置血濺。',
      pool: '在每個所選指示物下方放置血泊。',
      trail: '沿著每個所選指示物的上一次移動路徑放置血痕。',
      setColour:
        '設定所選指示物之角色的血液顏色：red、green、black、blue、purple、orange、yellow、white，或 #3a7d2c 這類十六進位色碼。',
      setBleed:
        '讓所選指示物的角色會流血或永不流血。當「誰會流血」設為「僅指定的指示物」時，就是用這個方式指定。',
      setClear: '移除所選指示物之角色的顏色與流血規則。',
      level: '變更血量等級：生命值上限的百分比及其出血量。',
      levelManage: '新增等級、移除等級，或還原為預設等級。',
      amount:
        '設定出血量的意義：每次受擊最少與最多血濺數（1-5）、大小佔指示物寬度的百分比（25-300）、受擊時出血的機率與移動時留下血痕的機率（0-100）。',
      amountReset: '還原為預設出血量。',
      imageSet:
        '替換九張預設圖片之一（spatter1 到 spatter6、pool1 到 pool3）、還原它，或將它關閉。未提供網址時，會使用所選圖形。',
      imageAdd: '從網址或所選圖形加入額外圖片。',
      imageManage: '顯示圖片、移除一張額外圖片，或還原為九張預設圖片。',
      config: '顯示設定，或變更其中一項。',
      configReset: '將所有設定還原為預設值。',
      status: '顯示各頁面的血跡、等級、生命值狀態條，以及偵測到的其他 Mod。',
      journal: '重建 Help 與指令面板講義。',
      help: '顯示此清單。',
      ids: '在指令後加上 --ids id1,id2 可直接指名指示物，不必先選取。',
    },
    messages: {
      readyHint:
        '指示物受傷時，血跡會自動出現在地圖上。輸入 <code>{command}</code> 開啟選單。不需要任何設定。',
      noImages:
        'Blood and Honor 沒有可用的圖片：所有圖片都已關閉。請開啟 !blood image list 並還原其中一張。',
      cleared: '已移除血跡：{count}。',
      undone: '已移除血跡：{count}。',
      nothingToUndo: '沒有可復原的項目。',
      front: '已移到最上層的血跡：{count}。',
      ruleCleared: '已清除 {names} 的規則。',
      bleedOn: '{names} 將會流血。',
      bleedOff: '{names} 將永不流血。',
      colourSet: '{names} 的血液顏色：{colour}。',
      colourDefault: '{names} 現在使用預設血液顏色。',
      levelsReset: '血量等級已還原為預設值。',
      levelAdded: '已新增等級：{percent}% 或以下，{amount}。',
      levelRemoved: '已移除等級 {n}。',
      levelSet: '已設定等級：{percent}% 或以下，{amount}。',
      amountsReset: '出血量已還原為預設值。',
      amountSet: '{name}：{min} 到 {max} 個血濺，大小 {size}%，受擊時 {hit}%，移動時 {move}%。',
      imagesReset: '已還原為九張預設圖片。',
      imageDefault: '{slot} 已還原為預設圖片。',
      imageOff: '{slot} 已關閉。',
      imageSet: '{slot} 現在使用您的圖片。',
      imagesAdded: '已加入圖片：{count}。',
      imageRemoved: '已移除圖片。',
      settingChanged: '{setting}：{value}。',
      resetDone: '所有設定已還原為預設值。',
      journalRebuilt: '已重建講義 {help} 與 {deck}。',
    },
    ready: {
      body: 'Blood and Honor {version} 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    errors: {
      hint: '輸入 !blood help 查看指令。',
      gmOnly: '只有 GM 可以使用此指令。',
      noTokens: '請先選取一個或多個指示物。',
      onOrOff: '請輸入 on 或 off。',
      badScope: '請輸入 page、selected 或 all。',
      badAmountName: '{name} 不是出血量。請使用 light、moderate 或 heavy。',
      badSet: '請使用 set colour、set bleed 或 set clear。',
      badColour:
        '{colour} 不是顏色。請使用 red、green、black、blue、purple、orange、yellow、white 或十六進位色碼。',
      unknownCommand: '未知的指令：{command}。',
      levelsFull: '等級不能超過 {max} 個。',
      badLevel: '等級需要 1 到 100 的百分比與一個出血量：light、moderate、heavy 或 off。',
      levelExists: '{percent}% 已經有一個等級。',
      noSuchLevel: '沒有等級 {n}。',
      lastLevel: '最後一個等級無法移除。請改將其出血量設為 off。',
      badAmount:
        '未變更。血濺數：1 到 5，最少不可大於最多。大小：25 到 300。機率：0 到 100。只能使用整數。',
      badSlot: '{slot} 不是圖片欄位。請使用 spatter1 到 spatter6 或 pool1 到 pool3。',
      selectOneImage: '請在地圖上選取一個圖形，或提供圖片網址。',
      badAddress:
        '無法使用該圖片。必須是上傳到 Roll20 圖庫的圖片（不能是 Marketplace 美術素材或其他網站的圖片）。',
      badKind: '請輸入 spatter 或 pool。',
      selectImages: '請在地圖上選取一個或多個圖形，或提供圖片網址。',
      imagesFull: '該類型的圖片已無空位。',
      imageDuplicate: '該圖片已在清單中。',
      noSuchImage: '該清單中沒有圖片 {n}。',
      unknownSetting: '未知的設定：{setting}。',
      settingRejected: '{value} 不是 {setting} 的有效值。',
    },
    deck: {
      subtitle: '指令面板',
      menuTitle: '選單',
      menuDesc: '選單、各頁面的狀況、設定與說明。',
      switchTitle: '開關',
      switchDesc: '整個遊戲或您所在頁面的血跡。',
      clearTitle: '清除',
      clearDesc: '移除您頁面上或所選指示物周圍的血跡。',
      byHandTitle: '手動放置血跡',
      byHandDesc: '請先選取指示物。血痕會沿著上一次移動的路徑。',
      selectedTitle: '所選指示物',
      selectedDesc: '所選指示物之角色的規則。',
      toolsTitle: '調整',
      toolsDesc: '血量等級、出血量、圖片與講義。',
      footer: '完整說明請見講義 {help}。',
    },
    handout: {
      versionLabel: '版本',
      subtitle: '隨著戰鬥進行，在地圖上留下血跡',
      overview: {
        heading: '概觀',
        body: 'Blood and Honor 不需任何指令就會在地圖上留下血跡：受傷的指示物被擊中時留下血濺，移動時留下血痕，生命值降到 0 時留下血泊。血跡是地圖圖層上的一般圖形，所以在您清除之前會一直留在原處。',
      },
      quickStart: {
        heading: '快速開始',
        steps: [
          '安裝此 Mod。已內含預設血跡圖片，不需要編輯任何東西。',
          '將生命值放在有上限值的指示物狀態條中。設為自動時，會跟隨 DeathTracker 或 HealthColors 使用的狀態條；否則使用狀態條 1。',
          '對指示物造成傷害，使其生命值降到一半或以下，血跡就會出現。移動它會留下血痕。降到 0 會留下血泊。',
          '輸入 !blood 開啟選單：清除血跡，變更誰會流血、等級、顏色與圖片。',
        ],
      },
      bleeding: {
        heading: '什麼會流血，何時流血',
        points: [
          '只有位於指示物圖層、具有生命值數值與上限的指示物才會流血。空白的狀態條絕不會被當作 0。',
          '血濺：生命值下降，且指示物處於某個血量等級內。傷害越大，血濺越大。',
          '血痕：指示物在某個血量等級內移動。血滴會沿著它實際走過的路徑留下，包含中途的路徑點。',
          '血泊：生命值從 0 以上降到 0 或以下，每次倒下只放置一次。搭配 DeathTracker 時，血泊可以等到指示物死亡才出現。',
          '誰會流血是一項設定：所有人、僅玩家、僅 NPC，或僅您指定的指示物。',
          '治療到第一個等級以上的指示物會停止流血。生命值為 0 的指示物不會留下血痕。',
          '血跡大小依指示物而定：大型生物會留下較大的血跡。',
        ],
      },
      levels: {
        heading: '血量等級與出血量',
        points: [
          '等級是生命值上限的一個比例加上一個出血量。預設值：50% 或以下為輕微，30% 為中等，10% 為大量，0 時為血泊。',
          '可從「等級」卡片或使用 !blood level 變更、新增或移除等級（一到五個）。',
          '輕微、中等與大量也是設定：一次受擊產生多少血濺、其大小、受擊時出血的機率，以及移動時留下血痕的機率。請見「出血量」卡片或 !blood amount。',
          '已安裝 DeathTracker 時，第一個等級可以從 DeathTracker 的「重傷」門檻開始。',
        ],
      },
      clearing: {
        heading: '清除血跡',
        points: [
          '「清除頁面」會移除您所在頁面上的血跡。「清除所選周圍」會移除所選指示物附近的血跡。「清除所有頁面」會移除全部血跡。',
          '「復原上一次」會移除上一次受擊或移動產生的血跡。',
          '每個頁面都有上限（預設為 150）。超過上限時，會先移除最舊的血痕血滴，接著是血濺，最後是血泊。',
          '可以設定以分鐘計的存留時間，時間到後血跡會自動移除。',
          '您手動刪除的血跡也會從紀錄中乾淨地移除。血跡可以像任何地圖圖形一樣移動、縮放與旋轉。',
          '除非您在設定中允許，否則玩家無法清除血跡；允許後，!blood clear 可用於他們所在的頁面。',
          'Combat Encounter Director 1.0.3 及更新版本可以在重設頁面或載入遭遇時清除血跡。',
        ],
      },
      rules: {
        heading: '角色的顏色與規則',
        points: [
          '預設血液顏色是一項設定：red、green、black、blue、purple、orange、yellow、white 或任何十六進位色碼。',
          '選取指示物後，使用「血液顏色」、「會流血」或「永不流血」來設定規則。規則會保存在角色上，所以同一怪物的每個複本都會遵循。沒有角色的指示物則保存自己的規則。',
          '0.8 版寫在指示物 GM 備註中的字詞仍然有效：noblood，以及後面接顏色名稱的 bloodcolor_。',
          '關閉頁面即可停止該頁的血跡，適用於城鎮或世界地圖。',
          '血痕會顯示受傷生物的去向。如果這會洩漏隱藏怪物的位置，請將「誰會流血」設為「僅玩家」，或關閉該頁面。',
        ],
      },
      images: {
        heading: '圖片',
        points: [
          '內含六張血濺圖片與三張血泊圖片。血痕使用血濺圖片。',
          '每個血跡在放置時都會旋轉到隨機角度，因此同一張圖片每次看起來都不一樣。',
          '這九張圖片都可以從「圖片」卡片或使用 !blood image set 替換成您自己的圖片、還原或關閉。',
          '要使用您自己的美術素材：把它放到地圖上、選取它，網址留空後按下「替換」。也可以用同樣方式透過「加入所選」加入額外圖片。',
          '只能使用上傳到 Roll20 圖庫的圖片。Roll20 不允許 Mod 放置 Marketplace 美術素材。',
          '紅色血液直接使用紅色圖片。其他顏色使用一組經過染色的深灰色圖片。您自己的圖片會用於所有顏色，並以該顏色作為染色。',
        ],
      },
      otherMods: {
        heading: '與其他 Mod 搭配使用',
        points: [
          'DeathTracker 1.0 或更新版本：設為自動時使用相同的生命值狀態條；第一個血量等級可以跟隨它的「重傷」門檻；血泊也可以在它將指示物標記為死亡時放置（玩家角色則是在三次死亡豁免失敗之後）。',
          'HealthColors：未安裝 DeathTracker 時，設為自動會使用它的生命值狀態條。HealthColors 為指示物上色，DeathTracker 標記指示物，Blood and Honor 標記地面。',
          'TokenMod 與 SmartAoE：它們變更的生命值與移動會立即被偵測到。',
          'AlterBars 與其他不通知就變更狀態條的 Mod：每次執行 Mod 指令後不久，會重新檢查玩家或 GM 所在頁面上指示物的生命值。這可以在設定中關閉。',
          'Combat Encounter Director 1.0.3 或更新版本：重設與載入遭遇時可以清除血跡。',
        ],
      },
      commands: {
        heading: '指令',
        intro: '所有指令皆供 GM 使用。選單中的每個按鈕都會執行其中一個指令。',
        colCommand: '指令',
        colDesc: '作用',
      },
      settings: {
        heading: '設定',
        intro:
          '可從「設定」卡片變更設定，或使用 !blood config 加上名稱與數值。也可以在遊戲開始前於 Mod 頁面上設定。',
        colKey: '設定',
        colDesc: '作用',
        rows: {
          language: '選單、訊息與講義的語言。',
          enabled: '所有自動血跡的總開關。',
          hpBar:
            '存放生命值的狀態條：auto、1、2 或 3。auto 會依序跟隨 DeathTracker、HealthColors，然後是狀態條 1。',
          followBloodied:
            '開啟：第一個血量等級從 DeathTracker 的「重傷」門檻開始。需要 DeathTracker。',
          bleeders: '誰會流血：all、players、npcs 或 selected（僅以 set bleed on 標記的指示物）。',
          spatter: '處於血量等級內的指示物被擊中時產生血濺。',
          trail: '處於血量等級內的指示物移動時產生血痕。',
          pool: '指示物生命值降到 0 時產生血泊。',
          trailSpacing: '移動路徑上血滴之間的格數（1 到 10）。大量出血時減半。',
          trailMax: '單次移動最多血滴數（1 到 20）。',
          poolOn:
            '放置血泊的時機：zero（生命值為 0 時）或 dead（DeathTracker 將指示物標記為死亡時）。',
          pageCap: '單一頁面最多血跡圖形數（10 到 500）。最舊的會先被移除。',
          lifetime: '血跡自動移除前的分鐘數（0 到 1440）。0 表示保留到被清除為止。',
          colour: '預設血液顏色：顏色名稱或十六進位色碼。',
          playersClear: '玩家是否可以清除自己頁面上的血跡。',
          watch: '偵測不會回報的 Mod 所造成的生命值變動。',
          levels: '依生命值上限比例劃分的血量等級。請見 !blood level。',
          amounts: '輕微、中等與大量各代表什麼。請見 !blood amount。',
          images: '九張預設圖片與任何額外圖片。請見 !blood image。',
          showReadyMessage:
            '每次 Mod 啟動時，是否以密語傳給 GM 一張卡片，附有選單、說明、設定與「載入時隱藏」按鈕。預設為關閉。',
        },
      },
      api: {
        heading: '供其他 Mod 使用',
        intro:
          '其他 Mod 可以在 BloodAndHonor 物件上呼叫這些函式。它們都不會拋出例外：引數錯誤時會回傳 null、空清單或 0。',
        colFunction: '函式',
        colDesc: '作用',
        rows: {
          spatter: '立即在指示物處放置血濺。大小為指示物寬度的百分比。回傳該圖形。',
          pool: '立即在指示物下方放置血泊。回傳該圖形。',
          trail: '沿著一串座標點，或沿著指示物上一次的移動路徑放置血痕。',
          check: '在您的 Mod 變更指示物生命值之後對它進行判定（Roll20 不會為此觸發事件）。',
          clear: '移除某個頁面、某個指示物周圍或所有頁面的血跡。回傳數量。',
          count: '某個頁面上記錄了多少血跡。',
          isEnabled: '血跡在遊戲或某個頁面上是否開啟。',
        },
      },
      upgrading: {
        heading: '從 0.8 版升級',
        points: [
          '不需要編輯腳本。圖片已內含，生命值狀態條則是一項設定。',
          '!clearblood 現在改為 !blood clear，而且會刪除血跡，而不是把它移到角落。',
          '要移除 0.8 版留下的血跡，請使用 !blood clear all --sweep。',
          'GM 備註中的 noblood 與 bloodcolor_ 仍然有效。顏色現在與名稱相符。',
          '血泊是每次倒下放置一次，而不是在 0 時每次變動都放置。',
        ],
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          '沒有血跡：請確認「血跡」已開啟、頁面已開啟、指示物的生命值狀態條有數值與上限，而且「誰會流血」包含它。!blood status 會顯示讀取的是哪個狀態條。',
          '已放置血跡但看不到：請按「移到最上層」。地圖圖片可能會蓋住在任何人開啟頁面之前產生的血跡。',
          '血跡太多：降低上限、設定存留時間，或在「出血量」卡片上降低機率。',
          '其他 Mod 造成的傷害沒有留下血跡：請確認已開啟「監看其他 Mod 造成的生命值變動」，而且指示物位於您或玩家所在的頁面上。',
          '您自己的圖片被拒絕：必須上傳到您的 Roll20 圖庫。Mod 無法使用 Marketplace 美術素材。',
        ],
      },
      languages: {
        heading: '語言',
        body: '可在「設定」卡片中選擇語言，或使用 !blood config language 加上語言代碼。',
        switch: '點選代碼即可切換到該語言。',
        colLanguage: '語言',
        colNative: '原文名稱',
        colCode: '代碼',
      },
      credits: {
        heading: '製作名單',
        original: '原作者',
        thread: '論壇討論串',
        patches: '0.8.1 與 0.8.2 的修正：',
        maintainer: '1.0 版：',
        support: '如有問題，請在 Roll20 論壇或 GitHub 上回報。',
      },
      footer: '每個指令的按鈕都在講義 {deck} 中。',
    },
  };

  var localeCs = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Nastavení',
      levels: 'Úrovně krve',
      amounts: 'Množství krve',
      images: 'Obrázky krve',
      status: 'Blood and Honor - Stav',
      help: 'Blood and Honor - Příkazy',
    },
    menu: {
      blood: 'Krev',
      page: 'Tato stránka: {page}',
      count: 'Krev na této stránce',
    },
    sections: {
      clear: 'Odstranit krev',
      byHand: 'Položit krev k označeným žetonům',
      selected: 'Pravidla pro označené žetony',
      setUp: 'Příprava',
      general: 'Obecné',
      hp: 'Životy',
      blood: 'Krev',
      limits: 'Omezení',
    },
    buttons: {
      on: 'Zapnuto',
      off: 'Vypnuto',
      turnOn: 'Zapnout',
      turnOff: 'Vypnout',
      bloodOn: 'Zapnout krev',
      bloodOff: 'Vypnout krev',
      pageOn: 'Zapnout stránku',
      pageOff: 'Vypnout stránku',
      clearPage: 'Vyčistit stránku',
      clearSelected: 'Vyčistit kolem označených',
      clearAll: 'Vyčistit všechny stránky',
      cancel: 'Zrušit',
      undo: 'Vrátit poslední',
      front: 'Do popředí',
      spatter: 'Cákanec',
      pool: 'Kaluž',
      trail: 'Stopa',
      colour: 'Barva krve',
      bleedOn: 'Krvácí',
      bleedOff: 'Nikdy nekrvácí',
      clearRule: 'Zrušit pravidla',
      settings: 'Nastavení',
      levels: 'Úrovně',
      amounts: 'Množství',
      images: 'Obrázky',
      status: 'Stav',
      help: 'Nápověda',
      menu: 'Nabídka',
      back: 'Zpět',
      reset: 'Obnovit výchozí',
      rebuild: 'Znovu vytvořit podklady',
      addLevel: 'Přidat úroveň',
      replace: 'Nahradit',
      default: 'Výchozí',
      remove: 'Odebrat',
      addSelected: 'Přidat označené',
      hideReady: 'Skrýt při načtení',
    },
    prompts: {
      clearAll: 'Odstranit krev na všech stránkách?',
      amount: 'Množství krve',
      colour: 'Barva krve',
      reset: 'Vrátit všechna nastavení na výchozí hodnoty?',
      percent: 'Při tomto % maxima životů nebo méně',
      address: 'Adresa obrázku - prázdná znamená označenou grafiku',
      resetImages: 'Vrátit se k devíti výchozím obrázkům?',
    },
    choices: {
      defaultColour: 'Výchozí barva',
      hpBar: {
        auto: 'Automaticky',
        bar: 'Lišta {bar}',
        autoNow: 'Automaticky (lišta {bar})',
      },
      bleeders: {
        all: 'Všichni',
        players: 'Jen hráči',
        npcs: 'Jen NPC',
        selected: 'Jen určené žetony',
      },
      poolOn: {
        zero: 'Při 0 životech',
        dead: 'Když DeathTracker ohlásí smrt',
      },
      minutes: '{n} min',
      cells: '{n} polí',
    },
    colours: {
      red: 'Červená',
      green: 'Zelená',
      black: 'Černá',
      blue: 'Modrá',
      purple: 'Fialová',
      orange: 'Oranžová',
      yellow: 'Žlutá',
      white: 'Bílá',
    },
    amounts: {
      light: 'Slabé',
      moderate: 'Střední',
      heavy: 'Silné',
      off: 'Bez krve',
    },
    amountFields: {
      min: 'Nejméně cákanců při zásahu',
      max: 'Nejvíce cákanců při zásahu',
      size: 'Velikost cákance (% šířky žetonu)',
      hit: 'Šance na krev při zásahu',
      move: 'Šance na stopu při pohybu',
    },
    settings: {
      language: 'Jazyk',
      enabled: 'Krev',
      hpBar: 'Lišta životů',
      followBloodied: 'Začít na prahu Zakrvácený z DeathTrackeru',
      bleeders: 'Kdo krvácí',
      spatter: 'Cákanec při zásahu',
      trail: 'Stopa při pohybu',
      pool: 'Kaluž při pádu',
      trailSpacing: 'Rozestup stopy (pole)',
      trailMax: 'Nejvíce kapek z jednoho pohybu',
      poolOn: 'Kdy položit kaluž',
      pageCap: 'Nejvíce krve na stránce',
      lifetime: 'Životnost krve (minuty, 0 = trvale)',
      colour: 'Barva krve',
      playersClear: 'Hráči smějí odstraňovat krev',
      watch: 'Sledovat změny životů od jiných Modů',
      showReadyMessage: 'Zobrazit zprávu o připravenosti při načtení',
    },
    notes: {
      barDefault:
        'Automaticky: lišta DeathTrackeru ani HealthColors nebyla nalezena, proto se používá lišta 1.',
      barFrom: 'Automaticky: lišta, kterou používá {mod}.',
      needsDeathTracker: 'Vyžaduje DeathTracker 1.0 nebo novější.',
      levels:
        'Žeton krvácí, jakmile jeho životy klesnou na úroveň nebo pod ni. Množství určuje nejnižší dosažená úroveň.',
      followBloodied: 'První úroveň začíná na prahu Zakrvácený z DeathTrackeru: {percent}%.',
      amounts: 'Co znamená Slabé, Střední a Silné. Velikosti jsou v procentech šířky žetonu.',
      images:
        'Nahraďte obrázek vloženou adresou, nebo označte jednu grafiku na mapě a stiskněte Nahradit s prázdnou adresou.',
    },
    levels: {
      row: 'Úroveň {n}',
      pool: 'Kaluž',
      poolAt: 'při 0 životech',
      line: 'Při {percent}% nebo méně: {amount}',
    },
    images: {
      default: 'výchozí',
      replaced: 'nahrazený',
      off: 'vypnutý',
      extra: {
        spatter: 'Další obrázky cákanců',
        pool: 'Další obrázky kaluží',
      },
      none: 'Žádné.',
      inUse: 'Používané obrázky: cákance {spatters}, kaluže {pools}.',
    },
    status: {
      unnamedPage: 'Stránka bez názvu',
      unnamed: 'Žeton bez názvu',
      fromSetting: 'vaše nastavení',
      fromDefault: 'výchozí hodnota',
      bar: 'Lišta {bar} (zdroj: {from})',
      counts: 'Krev podle stránek',
      countsNote:
        'Počet obrázků krve na každé stránce. Stránka jich uchová nejvýše {cap}; nejstarší se odstraňují jako první.',
      noBlood: 'Nikde není žádná krev.',
      pagesOff: 'Vypnuté stránky: {pages}',
      mods: 'Nalezené další Mody',
      noMods: 'Žádné.',
    },
    help: {
      menu: 'Otevře nabídku.',
      onOff: 'Zapne nebo vypne krev pro celou hru.',
      page: 'Zapne nebo vypne krev pro stránku, na které právě jste.',
      clear:
        'Odstraní krev: na vaší stránce (výchozí), kolem označených žetonů, nebo na všech stránkách. --sweep odstraní také krev, o které se ztratil záznam, a krev, kterou zanechala verze 0.8.',
      undo: 'Odstraní krev z posledního zásahu nebo pohybu.',
      front: 'Přenese krev na vaší stránce zpět před obrázek mapy.',
      spatter: 'Položí cákanec ke každému označenému žetonu.',
      pool: 'Položí kaluž pod každý označený žeton.',
      trail: 'Položí stopu podél posledního pohybu každého označeného žetonu.',
      setColour:
        'Nastaví barvu krve postav označených žetonů: red, green, black, blue, purple, orange, yellow, white nebo hex barva, například #3a7d2c.',
      setBleed:
        'Určí, zda postavy označených žetonů krvácejí, nebo nikdy nekrvácejí. Je-li Kdo krvácí nastaveno na Jen určené žetony, určují se právě takto.',
      setClear: 'Zruší pravidla barvy a krvácení u postav označených žetonů.',
      level: 'Změní úroveň krve: její procento z maxima životů a její množství.',
      levelManage: 'Přidá úroveň, odebere ji, nebo vrátí výchozí úrovně.',
      amount:
        'Nastaví, co množství znamená: nejméně a nejvíce cákanců při zásahu (1-5), velikost v procentech šířky žetonu (25-300), šanci při zásahu a šanci na stopu při pohybu (0-100).',
      amountReset: 'Vrátí výchozí množství.',
      imageSet:
        'Nahradí jeden z devíti výchozích obrázků (spatter1 až spatter6, pool1 až pool3), obnoví ho, nebo ho vypne. Bez adresy se použije označená grafika.',
      imageAdd: 'Přidá další obrázky z adresy nebo z označených grafik.',
      imageManage: 'Zobrazí obrázky, odebere další obrázek, nebo vrátí devět výchozích obrázků.',
      config: 'Zobrazí nastavení, nebo některé změní.',
      configReset: 'Vrátí všechna nastavení na výchozí hodnoty.',
      status: 'Zobrazí krev na každé stránce, úrovně, lištu životů a nalezené další Mody.',
      journal: 'Znovu vytvoří podklady Help a Panel příkazů.',
      help: 'Zobrazí tento seznam.',
      ids: 'Přidáním --ids id1,id2 k příkazu žetony vyjmenujete, místo abyste je označovali.',
    },
    messages: {
      readyHint:
        'Jak jsou žetony zraňovány, objevuje se na mapě krev. Nabídku otevřete napsáním <code>{command}</code>. Nic není potřeba nastavovat.',
      noImages:
        'Blood and Honor nemá žádné obrázky k použití: všechny jsou vypnuté. Otevřete !blood image list a některý obnovte.',
      cleared: 'Odstraněno krve: {count}.',
      undone: 'Odstraněno krve: {count}.',
      nothingToUndo: 'Není co vracet.',
      front: 'Krev přenesena do popředí: {count}.',
      ruleCleared: 'Pravidla zrušena: {names}.',
      bleedOn: 'Bude krvácet: {names}.',
      bleedOff: 'Nikdy nebude krvácet: {names}.',
      colourSet: 'Barva krve pro {names}: {colour}.',
      colourDefault: 'Výchozí barvu krve nyní používá: {names}.',
      levelsReset: 'Úrovně krve jsou zpět na výchozích hodnotách.',
      levelAdded: 'Úroveň přidána: při {percent}% nebo méně, {amount}.',
      levelRemoved: 'Úroveň {n} odebrána.',
      levelSet: 'Úroveň nastavena: při {percent}% nebo méně, {amount}.',
      amountsReset: 'Množství krve jsou zpět na výchozích hodnotách.',
      amountSet:
        '{name}: cákanců {min} až {max}, velikost {size}%, {hit}% při zásahu, {move}% při pohybu.',
      imagesReset: 'Obnoveno devět výchozích obrázků.',
      imageDefault: '{slot} má opět výchozí obrázek.',
      imageOff: '{slot} je vypnutý.',
      imageSet: '{slot} nyní používá váš obrázek.',
      imagesAdded: 'Přidáno obrázků: {count}.',
      imageRemoved: 'Obrázek odebrán.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Všechna nastavení jsou zpět na výchozích hodnotách.',
      journalRebuilt: 'Podklady {help} a {deck} byly znovu vytvořeny.',
    },
    ready: {
      body: 'Blood and Honor {version} je připraven.',
      hint: 'Pokud chcete při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v Nastavení „{setting}“.',
    },
    errors: {
      hint: 'Příkazy zobrazíte napsáním !blood help.',
      gmOnly: 'Tento příkaz může použít jen PJ.',
      noTokens: 'Nejprve označte jeden nebo více žetonů.',
      onOrOff: 'Zadejte on nebo off.',
      badScope: 'Zadejte page, selected nebo all.',
      badAmountName: '{name} není množství. Použijte light, moderate nebo heavy.',
      badSet: 'Použijte set colour, set bleed nebo set clear.',
      badColour:
        '{colour} není barva. Použijte red, green, black, blue, purple, orange, yellow, white nebo hex barvu.',
      unknownCommand: 'Neznámý příkaz: {command}.',
      levelsFull: 'Úrovní nemůže být více než {max}.',
      badLevel:
        'Úroveň potřebuje procento od 1 do 100 a množství: light, moderate, heavy nebo off.',
      levelExists: 'Úroveň na {percent}% už existuje.',
      noSuchLevel: 'Úroveň {n} neexistuje.',
      lastLevel: 'Poslední úroveň nelze odebrat. Nastavte místo toho její množství na off.',
      badAmount:
        'Nezměněno. Cákance: 1 až 5, nejméně nesmí být víc než nejvíce. Velikost: 25 až 300. Šance: 0 až 100. Jen celá čísla.',
      badSlot: '{slot} není pozice obrázku. Použijte spatter1 až spatter6 nebo pool1 až pool3.',
      selectOneImage: 'Označte jednu grafiku na mapě, nebo zadejte adresu obrázku.',
      badAddress:
        'Tento obrázek nelze použít. Musí to být obrázek nahraný do knihovny Roll20 (ne grafika z Marketplace ani z jiného webu).',
      badKind: 'Zadejte spatter nebo pool.',
      selectImages: 'Označte jednu nebo více grafik na mapě, nebo zadejte adresu obrázku.',
      imagesFull: 'Pro další obrázky tohoto druhu už není místo.',
      imageDuplicate: 'Tento obrázek už v seznamu je.',
      noSuchImage: 'Obrázek {n} v tomto seznamu není.',
      unknownSetting: 'Neznámé nastavení: {setting}.',
      settingRejected: '{value} není platná hodnota pro {setting}.',
    },
    deck: {
      subtitle: 'Panel příkazů',
      menuTitle: 'Nabídka',
      menuDesc: 'Nabídka, co je na které stránce, nastavení a nápověda.',
      switchTitle: 'Přepínače',
      switchDesc: 'Krev pro celou hru, nebo pro stránku, na které právě jste.',
      clearTitle: 'Čištění',
      clearDesc: 'Odstraní krev z vaší stránky nebo z okolí označených žetonů.',
      byHandTitle: 'Položit krev ručně',
      byHandDesc: 'Nejprve označte žetony. Stopa sleduje poslední pohyb.',
      selectedTitle: 'Označené žetony',
      selectedDesc: 'Pravidla pro postavy označených žetonů.',
      toolsTitle: 'Příprava',
      toolsDesc: 'Úrovně krve, množství, obrázky a podklady.',
      footer: 'Úplný návod najdete v podkladu {help}.',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Krev na mapě v průběhu boje',
      overview: {
        heading: 'Přehled',
        body: 'Blood and Honor zanechává krev na mapě, aniž byste museli cokoli zadávat: cákanec, když je zraněný žeton zasažen, stopu, když se pohne, a kaluž, když klesne na 0 životů. Krev tvoří obyčejné grafiky ve vrstvě mapy, takže zůstává tam, kam dopadla, dokud ji neodstraníte.',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Nainstalujte Mod. Výchozí obrázky krve jsou jeho součástí, takže není co upravovat.',
          'Veďte životy v liště žetonu, která má nastavené maximum. V režimu Automaticky se použije lišta, kterou používá DeathTracker nebo HealthColors; jinak lišta 1.',
          'Zraňte žeton na polovinu životů nebo méně a objeví se krev. Pohněte jím a zanechá stopu. Srazte ho na 0 a zanechá kaluž.',
          'Napsáním !blood otevřete nabídku: odstranění krve, kdo krvácí, úrovně, barvy a obrázky.',
        ],
      },
      bleeding: {
        heading: 'Co krvácí a kdy',
        points: [
          'Krvácejí jen žetony ve vrstvě žetonů, které mají hodnotu životů i maximum. Prázdná lišta se nikdy nebere jako 0.',
          'Cákanec: životy klesly a žeton je v některé úrovni krve. Větší zásah udělá větší cákanec.',
          'Stopa: žeton se pohnul, když byl v některé úrovni krve. Kapky kopírují cestu, kterou šel, včetně průchozích bodů.',
          'Kaluž: životy klesly z hodnoty nad 0 na 0 nebo níž, a to jednou za každý pád. S DeathTrackerem může kaluž počkat, až bude žeton mrtvý.',
          'Kdo krvácí, určuje nastavení Kdo krvácí: všichni, jen hráči, jen NPC, nebo jen žetony, které určíte.',
          'Žeton vyléčený nad první úroveň přestane krvácet. Žeton na 0 nezanechává stopu.',
          'Velikost skvrn se řídí žetonem: Velký tvor zanechává větší skvrny.',
        ],
      },
      levels: {
        heading: 'Úrovně a množství krve',
        points: [
          'Úroveň je podíl z maxima životů spolu s množstvím krve. Výchozí hodnoty: Slabé při 50% nebo méně, Střední při 30%, Silné při 10% a kaluž při 0.',
          'Úrovně (jednu až pět) změníte, přidáte nebo odeberete na kartě Úrovně nebo příkazem !blood level.',
          'Slabé, Střední a Silné jsou také nastavení: kolik cákanců zásah udělá, jak jsou velké, šance na krev při zásahu a šance na stopu při pohybu. Viz kartu Množství nebo !blood amount.',
          'Je-li nainstalován DeathTracker, může první úroveň začínat na jeho prahu Zakrvácený.',
        ],
      },
      clearing: {
        heading: 'Odstraňování krve',
        points: [
          'Vyčistit stránku odstraní krev na stránce, na které právě jste. Vyčistit kolem označených odstraní krev poblíž označených žetonů. Vyčistit všechny stránky odstraní vše.',
          'Vrátit poslední odstraní krev z posledního zásahu nebo pohybu.',
          'Každá stránka má strop (výchozí je 150). Nad stropem mizí nejdřív nejstarší kapky stop, potom cákance a nakonec kaluže.',
          'Lze nastavit životnost v minutách, po které krev sama zmizí.',
          'Krev, kterou smažete ručně, Mod prostě přestane sledovat. Krev lze posouvat, zvětšovat i otáčet jako kteroukoli grafiku na mapě.',
          'Hráči nemohou krev odstraňovat, pokud jim to nepovolíte v nastavení; pak jim !blood clear funguje pro stránku, na které právě jsou.',
          'Combat Encounter Director 1.0.3 a novější umí odstranit krev, když obnovuje stránku nebo načítá střetnutí.',
        ],
      },
      rules: {
        heading: 'Barvy a pravidla pro postavu',
        points: [
          'Výchozí barva krve je nastavení: red, green, black, blue, purple, orange, yellow, white nebo libovolná hex barva.',
          'Označte žetony a pravidlo nastavte tlačítky Barva krve, Krvácí nebo Nikdy nekrvácí. Pravidlo se ukládá k postavě, takže se jím řídí každá kopie nestvůry. Žeton bez postavy si drží vlastní pravidlo.',
          'Slova z verze 0.8 v poznámkách PJ u žetonu stále fungují: noblood a bloodcolor_ následované názvem barvy.',
          'Na stránce, kde krev nechcete, třeba ve městě nebo na mapě světa, stránku vypněte.',
          'Stopa ukazuje, kam zraněný tvor šel. Pokud by to prozradilo skrytou nestvůru, nastavte Kdo krvácí na Jen hráči nebo stránku vypněte.',
        ],
      },
      images: {
        heading: 'Obrázky',
        points: [
          'Součástí je šest obrázků cákanců a tři obrázky kaluží. Stopy používají cákance.',
          'Každá skvrna se při položení otočí o náhodný úhel, takže stejný obrázek vypadá pokaždé jinak.',
          'Každý z devíti lze nahradit vlastním obrázkem, obnovit nebo vypnout, a to na kartě Obrázky nebo příkazem !blood image set.',
          'Chcete-li použít vlastní grafiku: přetáhněte ji na mapu, označte ji a stiskněte Nahradit s prázdnou adresou. Další obrázky přidáte stejně tlačítkem Přidat označené.',
          'Použít lze jen obrázky nahrané do knihovny Roll20. Roll20 nedovoluje Modům pokládat grafiku z Marketplace.',
          'Červená krev používá červené obrázky tak, jak jsou. Ostatní barvy používají tmavě šedou sadu, která se tónuje. Váš vlastní obrázek se použije pro každou barvu a barva slouží k jeho tónování.',
        ],
      },
      otherMods: {
        heading: 'Spolupráce s dalšími Mody',
        points: [
          'DeathTracker 1.0 nebo novější: v režimu Automaticky se používá stejná lišta životů; první úroveň krve se může řídit jeho prahem Zakrvácený; a kaluž lze položit, až když žeton označí za mrtvý (u hráčské postavy po třech neúspěšných záchranných hodech proti smrti).',
          'HealthColors: v režimu Automaticky se používá jeho lišta životů, pokud není nainstalován DeathTracker. HealthColors obarví žeton, DeathTracker ho označí a Blood and Honor potřísní podlahu.',
          'TokenMod a SmartAoE: životy a pohyby, které změní, se projeví okamžitě.',
          'AlterBars a další Mody, které mění lištu, aniž to ohlásí: životy žetonů na stránkách, kde jsou hráči nebo PJ, se krátce po každém příkazu Modu znovu zkontrolují. To lze vypnout v nastavení.',
          'Combat Encounter Director 1.0.3 nebo novější: obnovení stránky a načtení střetnutí mohou krev odstranit.',
        ],
      },
      commands: {
        heading: 'Příkazy',
        intro: 'Všechny příkazy jsou pro PJ. Každé tlačítko v nabídce spouští jeden z nich.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        intro:
          'Nastavení měňte na kartě Nastavení, nebo příkazem !blood config následovaným názvem a hodnotou. Lze je nastavit také na stránce Modu před začátkem hry.',
        colKey: 'Nastavení',
        colDesc: 'Co dělá',
        rows: {
          language: 'Jazyk nabídek, zpráv a podkladů.',
          enabled: 'Hlavní vypínač veškeré automatické krve.',
          hpBar:
            'Lišta, ve které jsou životy: auto, 1, 2 nebo 3. Auto se řídí DeathTrackerem, potom HealthColors, potom lištou 1.',
          followBloodied:
            'Zapnuto: první úroveň krve začíná na prahu Zakrvácený z DeathTrackeru. Vyžaduje DeathTracker.',
          bleeders:
            'Kdo krvácí: all, players, npcs nebo selected (jen žetony označené pomocí set bleed on).',
          spatter: 'Cákance, když je zasažen žeton v některé úrovni krve.',
          trail: 'Stopy, když se pohne žeton v některé úrovni krve.',
          pool: 'Kaluž, když žeton klesne na 0 životů.',
          trailSpacing:
            'Počet polí mezi kapkami podél pohybu (1 až 10). Silné krvácení ho snižuje na polovinu.',
          trailMax: 'Nejvíce kapek z jednoho pohybu (1 až 20).',
          poolOn:
            'Kdy se kaluž položí: zero (při 0 životech) nebo dead (když DeathTracker označí žeton za mrtvý).',
          pageCap:
            'Nejvíce grafik krve na jedné stránce (10 až 500). Nejstarší se odstraňují jako první.',
          lifetime:
            'Počet minut, než krev sama zmizí (0 až 1440). 0 ji ponechá, dokud ji neodstraníte.',
          colour: 'Výchozí barva krve: název barvy nebo hex barva.',
          playersClear: 'Zda hráči smějí odstraňovat krev na své stránce.',
          watch: 'Hledat změny životů provedené Mody, které je neohlašují.',
          levels: 'Úrovně krve podle podílu z maxima životů. Viz !blood level.',
          amounts: 'Co znamená Slabé, Střední a Silné. Viz !blood amount.',
          images: 'Devět výchozích obrázků a případné další. Viz !blood image.',
          showReadyMessage:
            'Zda se při každém spuštění Modu pošle PJ šeptem karta s tlačítky pro nabídku, Nápovědu, Nastavení a Skrýt při načtení. Ve výchozím stavu vypnuto.',
        },
      },
      api: {
        heading: 'Pro další Mody',
        intro:
          'Další Mody mohou tyto funkce volat na objektu BloodAndHonor. Žádná z nich nevyhazuje výjimku: špatný argument vrátí null, prázdný seznam nebo 0.',
        colFunction: 'Funkce',
        colDesc: 'Co dělá',
        rows: {
          spatter:
            'Ihned položí cákanec k žetonu. Velikost je v procentech šířky žetonu. Vrací grafiku.',
          pool: 'Ihned položí kaluž pod žeton. Vrací grafiku.',
          trail: 'Položí stopu podél seznamu bodů, nebo podél posledního pohybu žetonu.',
          check:
            'Vyhodnotí žeton poté, co váš Mod změnil jeho životy (Roll20 pro to nevyvolává žádnou událost).',
          clear: 'Odstraní krev ze stránky, z okolí žetonu, nebo ze všech stránek. Vrací počet.',
          count: 'Kolik krve je na stránce zaznamenáno.',
          isEnabled: 'Zda je krev zapnutá, pro hru nebo pro stránku.',
        },
      },
      upgrading: {
        heading: 'Přechod z verze 0.8',
        points: [
          'Není potřeba upravovat žádný skript. Obrázky jsou součástí a lišta životů je nastavení.',
          '!clearblood je nyní !blood clear a krev maže, místo aby ji přesouval do rohu.',
          'Krev zanechanou verzí 0.8 odstraníte příkazem !blood clear all --sweep.',
          'noblood a bloodcolor_ v poznámkách PJ stále fungují. Barvy nyní odpovídají svým názvům.',
          'Kaluže se pokládají jednou za každý pád, ne při každé změně na 0.',
        ],
      },
      troubleshooting: {
        heading: 'Řešení potíží',
        points: [
          'Žádná krev: zkontrolujte, že je zapnutá Krev i stránka, že žeton má v liště životů hodnotu i maximum a že ho Kdo krvácí zahrnuje. !blood status ukáže, která lišta se čte.',
          'Krev byla položena, ale není vidět: stiskněte Do popředí. Obrázek mapy se může vykreslit přes krev vytvořenou dřív, než kdokoli stránku otevřel.',
          'Příliš mnoho krve: snižte strop, nastavte životnost, nebo snižte šance na kartě Množství.',
          'Zranění od jiného Modu nezanechá krev: ujistěte se, že je zapnuto Sledovat změny životů od jiných Modů a že žeton je na stránce, na které jste vy nebo hráči.',
          'Váš vlastní obrázek je odmítnut: musí být nahraný do vaší knihovny Roll20. Grafiku z Marketplace Mody použít nemohou.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Jazyk zvolte na kartě Nastavení nebo příkazem !blood config language následovaným kódem.',
        switch: 'Kliknutím na kód přepnete na daný jazyk.',
        colLanguage: 'Jazyk',
        colNative: 'Vlastní název',
        colCode: 'Kód',
      },
      credits: {
        heading: 'Autoři',
        original: 'Vytvořil',
        thread: 'Vlákno na fóru',
        patches: 'Opravy ve verzích 0.8.1 a 0.8.2:',
        maintainer: 'Verze 1.0:',
        support: 'Potíže prosím hlaste na fóru Roll20 nebo na GitHubu.',
      },
      footer: 'Tlačítka pro všechny příkazy najdete v podkladu {deck}.',
    },
  };

  var localeDa = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Indstillinger',
      levels: 'Blodniveauer',
      amounts: 'Blodmængder',
      images: 'Blodbilleder',
      status: 'Blood and Honor - Status',
      help: 'Blood and Honor - Kommandoer',
    },
    menu: {
      blood: 'Blod',
      page: 'Denne side: {page}',
      count: 'Blod på denne side',
    },
    sections: {
      clear: 'Ryd blod',
      byHand: 'Læg blod ved de markerede tokens',
      selected: 'Regler for de markerede tokens',
      setUp: 'Opsætning',
      general: 'Generelt',
      hp: 'Hit points',
      blood: 'Blod',
      limits: 'Grænser',
    },
    buttons: {
      on: 'Til',
      off: 'Fra',
      turnOn: 'Slå til',
      turnOff: 'Slå fra',
      bloodOn: 'Blod til',
      bloodOff: 'Blod fra',
      pageOn: 'Side til',
      pageOff: 'Side fra',
      clearPage: 'Ryd side',
      clearSelected: 'Ryd omkring markerede',
      clearAll: 'Ryd alle sider',
      cancel: 'Annuller',
      undo: 'Fortryd seneste',
      front: 'Flyt forrest',
      spatter: 'Stænk',
      pool: 'Pøl',
      trail: 'Spor',
      colour: 'Blodfarve',
      bleedOn: 'Bløder',
      bleedOff: 'Bløder aldrig',
      clearRule: 'Ryd regler',
      settings: 'Indstillinger',
      levels: 'Niveauer',
      amounts: 'Mængder',
      images: 'Billeder',
      status: 'Status',
      help: 'Hjælp',
      menu: 'Menu',
      back: 'Tilbage',
      reset: 'Nulstil',
      rebuild: 'Genopbyg handouts',
      addLevel: 'Tilføj et niveau',
      replace: 'Erstat',
      default: 'Standard',
      remove: 'Fjern',
      addSelected: 'Tilføj markerede',
      hideReady: 'Skjul ved indlæsning',
    },
    prompts: {
      clearAll: 'Fjern blodet på alle sider?',
      amount: 'Mængde blod',
      colour: 'Blodfarve',
      reset: 'Sæt alle indstillinger tilbage til standard?',
      percent: 'Ved eller under denne % af maksimale hit points',
      address: 'Billedadresse - lad feltet stå tomt for at bruge den markerede grafik',
      resetImages: 'Gå tilbage til de ni standardbilleder?',
    },
    choices: {
      defaultColour: 'Standardfarve',
      hpBar: {
        auto: 'Automatisk',
        bar: 'Bjælke {bar}',
        autoNow: 'Automatisk (bjælke {bar})',
      },
      bleeders: {
        all: 'Alle',
        players: 'Kun spillere',
        npcs: "Kun NPC'er",
        selected: 'Kun udvalgte tokens',
      },
      poolOn: {
        zero: 'Ved 0 hit points',
        dead: 'Når DeathTracker siger død',
      },
      minutes: '{n} min',
      cells: '{n} felter',
    },
    colours: {
      red: 'Rød',
      green: 'Grøn',
      black: 'Sort',
      blue: 'Blå',
      purple: 'Lilla',
      orange: 'Orange',
      yellow: 'Gul',
      white: 'Hvid',
    },
    amounts: {
      light: 'Let',
      moderate: 'Moderat',
      heavy: 'Kraftig',
      off: 'Intet blod',
    },
    amountFields: {
      min: 'Færrest stænk ved et træf',
      max: 'Flest stænk ved et træf',
      size: 'Stænkstørrelse (% af tokenets bredde)',
      hit: 'Chance for blod ved et træf',
      move: 'Chance for et spor ved en flytning',
    },
    settings: {
      language: 'Sprog',
      enabled: 'Blod',
      hpBar: 'Hit point-bjælke',
      followBloodied: 'Start ved DeathTrackers Blødende',
      bleeders: 'Hvem bløder',
      spatter: 'Stænk ved træf',
      trail: 'Spor ved bevægelse',
      pool: 'Pøl ved fald',
      trailSpacing: 'Sporafstand (felter)',
      trailMax: 'Flest dråber fra én flytning',
      poolOn: 'Hvornår pølen lægges',
      pageCap: 'Mest blod på en side',
      lifetime: 'Blodets levetid (minutter, 0 = behold)',
      colour: 'Blodfarve',
      playersClear: 'Spillere må rydde blod',
      watch: "Hold øje med andre Mods' ændringer af hit points",
      showReadyMessage: 'Vis klar-beskeden ved indlæsning',
    },
    notes: {
      barDefault:
        'Automatisk: ingen bjælke fra DeathTracker eller HealthColors fundet, så bjælke 1 bruges.',
      barFrom: 'Automatisk: den bjælke, {mod} bruger.',
      needsDeathTracker: 'Kræver DeathTracker 1.0 eller nyere.',
      levels:
        'Et token bløder, når dets hit points er på eller under et niveau. Det laveste niveau, der er nået, bestemmer mængden.',
      followBloodied: 'Det første niveau starter ved DeathTrackers Blødende-tærskel: {percent}%.',
      amounts:
        'Hvad Let, Moderat og Kraftig betyder. Størrelser er en procentdel af tokenets bredde.',
      images:
        'Erstat et billede med en indsat adresse, eller markér én grafik på kortet og tryk på Erstat med tom adresse.',
    },
    levels: {
      row: 'Niveau {n}',
      pool: 'Pøl',
      poolAt: 'ved 0 hit points',
      line: 'Ved eller under {percent}%: {amount}',
    },
    images: {
      default: 'standard',
      replaced: 'erstattet',
      off: 'fra',
      extra: {
        spatter: 'Yderligere stænkbilleder',
        pool: 'Yderligere pølbilleder',
      },
      none: 'Ingen.',
      inUse: 'Billeder i brug: {spatters} stænk, {pools} pøle.',
    },
    status: {
      unnamedPage: 'Unavngivet side',
      unnamed: 'Unavngivet token',
      fromSetting: 'din indstilling',
      fromDefault: 'standarden',
      bar: 'Bjælke {bar} (fra {from})',
      counts: 'Blod pr. side',
      countsNote:
        'Antallet af blodbilleder på hver side. En side beholder højst {cap}; de ældste fjernes først.',
      noBlood: 'Intet blod nogen steder.',
      pagesOff: 'Sider slået fra: {pages}',
      mods: 'Andre Mods fundet',
      noMods: 'Ingen.',
    },
    help: {
      menu: 'Åbn menuen.',
      onOff: 'Slå blod til eller fra for hele spillet.',
      page: 'Slå blod til eller fra for den side, du er på.',
      clear:
        'Fjern blod: på din side (standard), omkring de markerede tokens eller på alle sider. --sweep fjerner også blod, som registret har mistet, og blod efterladt af version 0.8.',
      undo: 'Fjern blodet fra det seneste træf eller den seneste flytning.',
      front: 'Flyt blodet på din side tilbage foran kortbilledet.',
      spatter: 'Læg et stænk ved hvert markeret token.',
      pool: 'Læg en pøl under hvert markeret token.',
      trail: 'Læg et spor langs hvert markeret tokens seneste flytning.',
      setColour:
        "Sæt blodfarven for de markerede tokens' karakterer: red, green, black, blue, purple, orange, yellow, white eller en hex-farve som #3a7d2c.",
      setBleed:
        "Få de markerede tokens' karakterer til at bløde eller aldrig bløde. Når Hvem bløder er sat til Kun udvalgte tokens, er det sådan, de vælges.",
      setClear: "Fjern farve- og blødningsreglerne for de markerede tokens' karakterer.",
      level: 'Ændr et blodniveau: dets procentdel af maksimale hit points og dets mængde.',
      levelManage: 'Tilføj et niveau, fjern et, eller gå tilbage til standardniveauerne.',
      amount:
        'Sæt, hvad en mængde betyder: færrest og flest stænk ved et træf (1-5), størrelse som procentdel af tokenets bredde (25-300), chance ved et træf og chance for et spor ved en flytning (0-100).',
      amountReset: 'Gå tilbage til standardmængderne.',
      imageSet:
        'Erstat et af de ni standardbilleder (spatter1 til spatter6, pool1 til pool3), gendan det, eller slå det fra. Uden adresse bruges den markerede grafik.',
      imageAdd: 'Tilføj yderligere billeder fra en adresse eller fra de markerede grafikker.',
      imageManage:
        'Vis billederne, fjern et yderligere billede, eller gå tilbage til de ni standardbilleder.',
      config: 'Vis indstillingerne, eller ændr en.',
      configReset: 'Sæt alle indstillinger tilbage til standard.',
      status:
        'Vis blodet på hver side, niveauerne, hit point-bjælken og de andre Mods, der er fundet.',
      journal: 'Genopbyg handoutsene Help og Kommandopanel.',
      help: 'Vis denne liste.',
      ids: 'Tilføj --ids id1,id2 til en kommando for at angive tokens i stedet for at markere dem.',
    },
    messages: {
      readyHint:
        'Blod lægges på kortet, efterhånden som tokens bliver såret. Skriv <code>{command}</code> for at åbne menuen. Ingen opsætning er nødvendig.',
      noImages:
        'Blood and Honor har ingen billeder at bruge: alle billeder er slået fra. Åbn !blood image list og gendan et.',
      cleared: 'Blod fjernet: {count}.',
      undone: 'Blod fjernet: {count}.',
      nothingToUndo: 'Der er intet at fortryde.',
      front: 'Blod flyttet forrest: {count}.',
      ruleCleared: 'Regler ryddet for {names}.',
      bleedOn: '{names} vil bløde.',
      bleedOff: '{names} vil aldrig bløde.',
      colourSet: 'Blodfarve for {names}: {colour}.',
      colourDefault: '{names} bruger nu standardblodfarven.',
      levelsReset: 'Blodniveauerne er tilbage på standard.',
      levelAdded: 'Niveau tilføjet: ved eller under {percent}%, {amount}.',
      levelRemoved: 'Niveau {n} fjernet.',
      levelSet: 'Niveau sat: ved eller under {percent}%, {amount}.',
      amountsReset: 'Blodmængderne er tilbage på standard.',
      amountSet:
        '{name}: {min} til {max} stænk, størrelse {size}%, {hit}% ved et træf, {move}% ved en flytning.',
      imagesReset: 'Tilbage til de ni standardbilleder.',
      imageDefault: '{slot} er tilbage på sit standardbillede.',
      imageOff: '{slot} er slået fra.',
      imageSet: '{slot} bruger nu dit billede.',
      imagesAdded: 'Billeder tilføjet: {count}.',
      imageRemoved: 'Billede fjernet.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Alle indstillinger er tilbage på standard.',
      journalRebuilt: 'Genopbyggede handouts {help} og {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} er klar.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et lille klar-kort, hver gang API-sandkassen starter.',
    },
    errors: {
      hint: 'Skriv !blood help for at se kommandoerne.',
      gmOnly: 'Kun GM kan bruge denne kommando.',
      noTokens: 'Markér først et eller flere tokens.',
      onOrOff: 'Skriv on eller off.',
      badScope: 'Skriv page, selected eller all.',
      badAmountName: '{name} er ikke en mængde. Brug light, moderate eller heavy.',
      badSet: 'Brug set colour, set bleed eller set clear.',
      badColour:
        '{colour} er ikke en farve. Brug red, green, black, blue, purple, orange, yellow, white eller en hex-farve.',
      unknownCommand: 'Ukendt kommando: {command}.',
      levelsFull: 'Der kan ikke være mere end {max} niveauer.',
      badLevel:
        'Et niveau kræver en procentdel fra 1 til 100 og en mængde: light, moderate, heavy eller off.',
      levelExists: 'Der er allerede et niveau ved {percent}%.',
      noSuchLevel: 'Der er intet niveau {n}.',
      lastLevel: 'Det sidste niveau kan ikke fjernes. Sæt i stedet dets mængde til off.',
      badAmount:
        'Ikke ændret. Stænk: 1 til 5, færrest må ikke være større end flest. Størrelse: 25 til 300. Chancer: 0 til 100. Kun hele tal.',
      badSlot: '{slot} er ikke en billedplads. Brug spatter1 til spatter6 eller pool1 til pool3.',
      selectOneImage: 'Markér én grafik på kortet, eller angiv en billedadresse.',
      badAddress:
        'Det billede kan ikke bruges. Det skal være et billede, der er uploadet til et Roll20-bibliotek (ikke Marketplace-grafik eller et andet websted).',
      badKind: 'Skriv spatter eller pool.',
      selectImages: 'Markér en eller flere grafikker på kortet, eller angiv en billedadresse.',
      imagesFull: 'Der er ikke plads til flere billeder af den slags.',
      imageDuplicate: 'Det billede er allerede på listen.',
      noSuchImage: 'Der er intet billede {n} på den liste.',
      unknownSetting: 'Ukendt indstilling: {setting}.',
      settingRejected: '{value} er ikke en gyldig værdi for {setting}.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      menuTitle: 'Menu',
      menuDesc: 'Menuen, hvad der er på hver side, indstillingerne og hjælpen.',
      switchTitle: 'Kontakter',
      switchDesc: 'Blod for hele spillet eller for den side, du er på.',
      clearTitle: 'Ryd',
      clearDesc: 'Fjern blod fra din side eller omkring de markerede tokens.',
      byHandTitle: 'Læg blod manuelt',
      byHandDesc: 'Markér tokens først. Et spor følger den seneste flytning.',
      selectedTitle: 'Markerede tokens',
      selectedDesc: "Regler for de markerede tokens' karakterer.",
      toolsTitle: 'Opsætning',
      toolsDesc: 'Blodniveauer, mængder, billeder og handouts.',
      footer: 'Den fulde vejledning står i handoutet {help}.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Blod på kortet, mens kampen skrider frem',
      overview: {
        heading: 'Overblik',
        body: 'Blood and Honor efterlader blod på kortet uden kommandoer: et stænk, når et såret token bliver ramt, et spor, når det flytter sig, og en pøl, når det falder til 0 hit points. Blodet er almindelig grafik på Map-laget, så det bliver liggende, hvor det faldt, indtil du rydder det.',
      },
      quickStart: {
        heading: 'Hurtig start',
        steps: [
          "Installér Mod'et. Standardblodbilleder følger med, så der er intet at redigere.",
          'Hold hit points i en tokenbjælke med et maksimum. På Automatisk følges den bjælke, DeathTracker eller HealthColors bruger; ellers bjælke 1.',
          'Giv et token skade, så det kommer ned på halvdelen af sine hit points eller mindre, og der kommer blod. Flyt det, og det efterlader et spor. Lad det falde til 0, og det efterlader en pøl.',
          'Skriv !blood for at åbne menuen: ryd blod, ændr hvem der bløder, niveauerne, farverne og billederne.',
        ],
      },
      bleeding: {
        heading: 'Hvad bløder, og hvornår',
        points: [
          'Kun tokens på Token-laget med en hit point-værdi og et maksimum bløder. En tom bjælke læses aldrig som 0.',
          'Stænk: hit points faldt, og tokenet er inden for et blodniveau. Et større træf giver et større stænk.',
          'Spor: tokenet flyttede sig, mens det var inden for et blodniveau. Dråberne følger den vej, det gik, inklusive rutepunkter.',
          'Pøl: hit points gik fra over 0 til 0 eller derunder, én gang for hvert fald. Med DeathTracker kan pølen vente, til tokenet er dødt.',
          "Hvem bløder er en indstilling: alle, kun spillere, kun NPC'er eller kun de tokens, du vælger.",
          'Et token, der heles op over det første niveau, holder op med at bløde. Et token på 0 efterlader intet spor.',
          'Blodets størrelse følger tokenet: et Stort væsen efterlader større blod.',
        ],
      },
      levels: {
        heading: 'Blodniveauer og mængder',
        points: [
          'Et niveau er en andel af de maksimale hit points og en mængde blod. Standard: Let ved 50% eller derunder, Moderat ved 30%, Kraftig ved 10% og en pøl ved 0.',
          'Ændr, tilføj eller fjern niveauer (et til fem) fra panelet Niveauer eller med !blood level.',
          'Let, Moderat og Kraftig er også indstillinger: hvor mange stænk et træf giver, deres størrelse, chancen for blod ved et træf og chancen for et spor ved en flytning. Se panelet Mængder eller !blood amount.',
          'Med DeathTracker installeret kan det første niveau starte ved DeathTrackers Blødende-tærskel.',
        ],
      },
      clearing: {
        heading: 'Rydning af blod',
        points: [
          'Ryd side fjerner blodet på den side, du er på. Ryd omkring markerede fjerner blodet nær de markerede tokens. Ryd alle sider fjerner alt.',
          'Fortryd seneste fjerner blodet fra det seneste træf eller den seneste flytning.',
          'Hver side har et loft (150 som standard). Over loftet forsvinder de ældste spordråber først, derefter stænk og til sidst pøle.',
          'Der kan sættes en levetid i minutter, hvorefter blodet fjernes af sig selv.',
          'Blod, du sletter manuelt, fjernes også rent fra registret. Blod kan flyttes, skaleres og roteres som enhver anden grafik på kortet.',
          'Spillere kan ikke rydde blod, medmindre du tillader det i indstillingerne; så virker !blood clear for den side, de er på.',
          'Combat Encounter Director 1.0.3 og nyere kan rydde blod, når den nulstiller en side eller indlæser en encounter.',
        ],
      },
      rules: {
        heading: 'Farver og regler for en karakter',
        points: [
          'Standardblodfarven er en indstilling: red, green, black, blue, purple, orange, yellow, white eller en hvilken som helst hex-farve.',
          'Markér tokens, og brug Blodfarve, Bløder eller Bløder aldrig til at sætte en regel. Reglen gemmes for karakteren, så hver kopi af et monster følger den. Et token uden karakter beholder sin egen regel.',
          'Ordene fra version 0.8 i et tokens GM-noter virker stadig: noblood, og bloodcolor_ efterfulgt af et farvenavn.',
          'Slå en side fra for at stoppe blod dér, for eksempel i en by eller på et verdenskort.',
          'Et spor viser, hvor et såret væsen gik hen. Hvis det ville afsløre et skjult monster, så sæt Hvem bløder til Kun spillere, eller slå siden fra.',
        ],
      },
      images: {
        heading: 'Billeder',
        points: [
          'Seks stænkbilleder og tre pølbilleder følger med. Spor bruger stænkene.',
          'Hvert mærke drejes til en tilfældig vinkel, når det lægges, så det samme billede ser forskelligt ud hver gang.',
          'Hvert af de ni kan erstattes med dit eget billede, gendannes eller slås fra, fra panelet Billeder eller med !blood image set.',
          'Sådan bruger du din egen grafik: læg den på kortet, markér den, og tryk på Erstat med tom adresse. Yderligere billeder kan tilføjes på samme måde med Tilføj markerede.',
          'Kun billeder, der er uploadet til et Roll20-bibliotek, kan bruges. Roll20 lader ikke Mods placere Marketplace-grafik.',
          'Rødt blod bruger de røde billeder, som de er. Andre farver bruger et mørkegråt sæt, der tones. Dit eget billede bruges til alle farver, med farven som toning.',
        ],
      },
      otherMods: {
        heading: 'Samspil med andre Mods',
        points: [
          'DeathTracker 1.0 eller nyere: på Automatisk bruges den samme hit point-bjælke; det første blodniveau kan følge dens Blødende-tærskel; og pølen kan lægges, når den markerer et token som dødt (for en spillerkarakter efter tre mislykkede death saves).',
          'HealthColors: på Automatisk bruges dens hit point-bjælke, når DeathTracker ikke er installeret. HealthColors farver tokenet, DeathTracker markerer det, Blood and Honor markerer gulvet.',
          'TokenMod og SmartAoE: hit points og flytninger, de ændrer, ses med det samme.',
          'AlterBars og andre Mods, der ændrer en bjælke uden at sige det: hit points for tokens på de sider, spillerne eller GM er på, tjekkes igen kort efter hver Mod-kommando. Det kan slås fra i indstillingerne.',
          'Combat Encounter Director 1.0.3 eller nyere: nulstilling og indlæsning af en encounter kan rydde blodet.',
        ],
      },
      commands: {
        heading: 'Kommandoer',
        intro: 'Alle kommandoer er for GM. Hver knap i menuen kører en af dem.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        intro:
          'Ændr indstillinger fra panelet Indstillinger eller med !blood config efterfulgt af navnet og en værdi. De kan også sættes på Mod-siden, før spillet starter.',
        colKey: 'Indstilling',
        colDesc: 'Hvad den gør',
        rows: {
          language: 'Sprog for menuer, beskeder og handouts.',
          enabled: 'Hovedkontakt for alt automatisk blod.',
          hpBar:
            'Den bjælke, der indeholder hit points: auto, 1, 2 eller 3. Auto følger DeathTracker, derefter HealthColors, derefter bjælke 1.',
          followBloodied:
            'Til: det første blodniveau starter ved DeathTrackers Blødende-tærskel. Kræver DeathTracker.',
          bleeders:
            'Hvem bløder: all, players, npcs eller selected (kun tokens markeret med set bleed on).',
          spatter: 'Stænk, når et token inden for et blodniveau bliver ramt.',
          trail: 'Spor, når et token inden for et blodniveau flytter sig.',
          pool: 'En pøl, når et token falder til 0 hit points.',
          trailSpacing:
            'Felter mellem dråberne langs en flytning (1 til 10). Kraftig blødning halverer afstanden.',
          trailMax: 'Flest dråber fra én flytning (1 til 20).',
          poolOn:
            'Hvornår pølen lægges: zero (ved 0 hit points) eller dead (når DeathTracker markerer tokenet som dødt).',
          pageCap: 'Mest blodgrafik på én side (10 til 500). Det ældste fjernes først.',
          lifetime:
            'Minutter, før blodet fjernes af sig selv (0 til 1440). 0 beholder det, indtil det ryddes.',
          colour: 'Standardblodfarve: et farvenavn eller en hex-farve.',
          playersClear: 'Om spillere må rydde blodet på deres side.',
          watch: 'Led efter ændringer af hit points fra Mods, der ikke melder dem.',
          levels: 'Blodniveauer efter andel af maksimale hit points. Se !blood level.',
          amounts: 'Hvad Let, Moderat og Kraftig betyder. Se !blood amount.',
          images: 'De ni standardbilleder og eventuelle yderligere. Se !blood image.',
          showReadyMessage:
            'Om GM får hvisket et kort, hver gang Mod’et starter, med knapper til menuen, Hjælp, Indstillinger og Skjul ved indlæsning. Slået fra som standard.',
        },
      },
      api: {
        heading: 'For andre Mods',
        intro:
          'Andre Mods kan kalde disse på objektet BloodAndHonor. Ingen af dem kaster en fejl: et forkert argument giver null, en tom liste eller 0.',
        colFunction: 'Funktion',
        colDesc: 'Hvad den gør',
        rows: {
          spatter:
            'Læg et stænk ved et token nu. Størrelsen er en procentdel af tokenets bredde. Returnerer grafikken.',
          pool: 'Læg en pøl under et token nu. Returnerer grafikken.',
          trail: 'Læg et spor langs en liste af punkter eller langs tokenets seneste flytning.',
          check:
            'Vurder et token, efter at dit Mod har ændret dets hit points (Roll20 udløser ingen hændelse for det).',
          clear:
            'Fjern blod fra en side, omkring et token eller fra alle sider. Returnerer antallet.',
          count: 'Hvor meget blod der er registreret på en side.',
          isEnabled: 'Om blod er slået til, for spillet eller for en side.',
        },
      },
      upgrading: {
        heading: 'Hvis du kommer fra version 0.8',
        points: [
          'Der er intet script at redigere. Billeder følger med, og hit point-bjælken er en indstilling.',
          '!clearblood hedder nu !blood clear, og den sletter blodet i stedet for at flytte det til hjørnet.',
          'Brug !blood clear all --sweep for at fjerne blod efterladt af 0.8.',
          'noblood og bloodcolor_ i GM-noter virker stadig. Farverne svarer nu til deres navne.',
          'Pøle lægges én gang for hvert fald, ikke ved hver ændring på 0.',
        ],
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'Intet blod: tjek, at Blod er slået til, og at siden er slået til, at tokenet har en værdi og et maksimum i hit point-bjælken, og at Hvem bløder omfatter det. !blood status viser, hvilken bjælke der læses.',
          'Blod blev lagt, men kan ikke ses: tryk på Flyt forrest. Kortbilledet kan blive tegnet oven på blod, der blev lavet, før nogen åbnede siden.',
          'For meget blod: sænk loftet, sæt en levetid, eller sænk chancerne i panelet Mængder.',
          "Skade fra et andet Mod efterlader intet blod: sørg for, at Hold øje med andre Mods' ændringer af hit points er slået til, og at tokenet er på en side, som du eller spillerne er på.",
          'Dit eget billede afvises: det skal være uploadet til dit Roll20-bibliotek. Marketplace-grafik kan ikke bruges af Mods.',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Vælg sproget i panelet Indstillinger eller med !blood config language efterfulgt af en kode.',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colLanguage: 'Sprog',
        colNative: 'Eget navn',
        colCode: 'Kode',
      },
      credits: {
        heading: 'Tak til',
        original: 'Skabt af',
        thread: 'Forumtråd',
        patches: 'Rettelser i 0.8.1 og 0.8.2 af',
        maintainer: 'Version 1.0 af',
        support: 'Rapportér venligst problemer på Roll20-forummet eller på GitHub.',
      },
      footer: 'Knapper til alle kommandoer findes i handoutet {deck}.',
    },
  };

  var localeNl = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Instellingen',
      levels: 'Bloedniveaus',
      amounts: 'Hoeveelheden bloed',
      images: 'Bloedafbeeldingen',
      status: 'Blood and Honor - Status',
      help: 'Blood and Honor - Commando’s',
    },
    menu: {
      blood: 'Bloed',
      page: 'Deze pagina: {page}',
      count: 'Bloed op deze pagina',
    },
    sections: {
      clear: 'Bloed wissen',
      byHand: 'Bloed leggen bij de geselecteerde tokens',
      selected: 'Regels voor de geselecteerde tokens',
      setUp: 'Instellen',
      general: 'Algemeen',
      hp: 'Hitpoints',
      blood: 'Bloed',
      limits: 'Grenzen',
    },
    buttons: {
      on: 'Aan',
      off: 'Uit',
      turnOn: 'Aanzetten',
      turnOff: 'Uitzetten',
      bloodOn: 'Bloed aan',
      bloodOff: 'Bloed uit',
      pageOn: 'Pagina aan',
      pageOff: 'Pagina uit',
      clearPage: 'Pagina wissen',
      clearSelected: 'Wissen rond selectie',
      clearAll: 'Alle pagina’s wissen',
      cancel: 'Annuleren',
      undo: 'Laatste ongedaan maken',
      front: 'Naar voorgrond',
      spatter: 'Spetter',
      pool: 'Plas',
      trail: 'Spoor',
      colour: 'Bloedkleur',
      bleedOn: 'Bloedt',
      bleedOff: 'Bloedt nooit',
      clearRule: 'Regels wissen',
      settings: 'Instellingen',
      levels: 'Niveaus',
      amounts: 'Hoeveelheden',
      images: 'Afbeeldingen',
      status: 'Status',
      help: 'Hulp',
      menu: 'Menu',
      back: 'Terug',
      reset: 'Terugzetten',
      rebuild: 'Handouts opnieuw opbouwen',
      addLevel: 'Niveau toevoegen',
      replace: 'Vervang',
      default: 'Herstel',
      remove: 'Verwijderen',
      addSelected: 'Selectie toevoegen',
      hideReady: 'Verbergen bij laden',
    },
    prompts: {
      clearAll: 'Het bloed op elke pagina verwijderen?',
      amount: 'Hoeveelheid bloed',
      colour: 'Bloedkleur',
      reset: 'Elke instelling terugzetten naar de standaardwaarde?',
      percent: 'Op of onder dit % van de maximale hitpoints',
      address: 'Adres van de afbeelding - laat leeg om de geselecteerde afbeelding te gebruiken',
      resetImages: 'Teruggaan naar de negen standaardafbeeldingen?',
    },
    choices: {
      defaultColour: 'Standaardkleur',
      hpBar: {
        auto: 'Automatisch',
        bar: 'Balk {bar}',
        autoNow: 'Automatisch (balk {bar})',
      },
      bleeders: {
        all: 'Iedereen',
        players: 'Alleen spelers',
        npcs: 'Alleen NPC’s',
        selected: 'Alleen gekozen tokens',
      },
      poolOn: {
        zero: 'Bij 0 hitpoints',
        dead: 'Wanneer DeathTracker dood meldt',
      },
      minutes: '{n} min',
      cells: '{n} vakjes',
    },
    colours: {
      red: 'Rood',
      green: 'Groen',
      black: 'Zwart',
      blue: 'Blauw',
      purple: 'Paars',
      orange: 'Oranje',
      yellow: 'Geel',
      white: 'Wit',
    },
    amounts: {
      light: 'Licht',
      moderate: 'Matig',
      heavy: 'Zwaar',
      off: 'Geen bloed',
    },
    amountFields: {
      min: 'Minimaal aantal spetters per treffer',
      max: 'Maximaal aantal spetters per treffer',
      size: 'Grootte van een spetter (% van de tokenbreedte)',
      hit: 'Kans op bloed per treffer',
      move: 'Kans op een spoor per verplaatsing',
    },
    settings: {
      language: 'Taal',
      enabled: 'Bloed',
      hpBar: 'Hitpointbalk',
      followBloodied: 'Beginnen bij Bebloed van DeathTracker',
      bleeders: 'Wie bloedt',
      spatter: 'Spetter bij een treffer',
      trail: 'Spoor bij verplaatsen',
      pool: 'Plas bij neergaan',
      trailSpacing: 'Afstand tussen druppels (vakjes)',
      trailMax: 'Max. druppels per verplaatsing',
      poolOn: 'De plas leggen',
      pageCap: 'Max. bloed per pagina',
      lifetime: 'Levensduur van bloed (minuten, 0 = altijd)',
      colour: 'Bloedkleur',
      playersClear: 'Spelers mogen bloed wissen',
      watch: 'Letten op hitpointwijzigingen van andere Mods',
      showReadyMessage: 'Klaar-bericht tonen bij laden',
    },
    notes: {
      barDefault:
        'Automatisch: geen balk van DeathTracker of HealthColors gevonden, dus balk 1 wordt gebruikt.',
      barFrom: 'Automatisch: de balk die {mod} gebruikt.',
      needsDeathTracker: 'Vereist DeathTracker 1.0 of later.',
      levels:
        'Een token bloedt zodra zijn hitpoints op of onder een niveau staan. Het laagste bereikte niveau bepaalt de hoeveelheid.',
      followBloodied:
        'Het eerste niveau begint bij de Bebloed-drempel van DeathTracker: {percent}%.',
      amounts:
        'Wat Licht, Matig en Zwaar betekenen. Groottes zijn een percentage van de tokenbreedte.',
      images:
        'Vervang een afbeelding door een geplakt adres, of selecteer één afbeelding op de kaart en druk op Vervang met het adres leeg gelaten.',
    },
    levels: {
      row: 'Niveau {n}',
      pool: 'Plas',
      poolAt: 'bij 0 hitpoints',
      line: 'Op of onder {percent}%: {amount}',
    },
    images: {
      default: 'standaard',
      replaced: 'vervangen',
      off: 'uit',
      extra: {
        spatter: 'Extra spetterafbeeldingen',
        pool: 'Extra plasafbeeldingen',
      },
      none: 'Geen.',
      inUse: 'Afbeeldingen in gebruik: {spatters} spetters, {pools} plassen.',
    },
    status: {
      unnamedPage: 'Naamloze pagina',
      unnamed: 'Naamloos token',
      fromSetting: 'je instelling',
      fromDefault: 'de standaard',
      bar: 'Balk {bar} (uit {from})',
      counts: 'Bloed per pagina',
      countsNote:
        'Het aantal bloedafbeeldingen op elke pagina. Een pagina bewaart er hoogstens {cap}; de oudste worden het eerst verwijderd.',
      noBlood: 'Nergens bloed.',
      pagesOff: 'Uitgeschakelde pagina’s: {pages}',
      mods: 'Andere Mods gevonden',
      noMods: 'Geen.',
    },
    help: {
      menu: 'Open het menu.',
      onOff: 'Zet bloed aan of uit voor het hele spel.',
      page: 'Zet bloed aan of uit voor de pagina waarop je bent.',
      clear:
        'Verwijder bloed: op je pagina (de standaard), rond de geselecteerde tokens, of op elke pagina. --sweep verwijdert ook bloed dat de Mod niet meer bijhoudt en bloed dat versie 0.8 heeft achtergelaten.',
      undo: 'Verwijder het bloed van de laatste treffer of verplaatsing.',
      front: 'Haal het bloed van je pagina weer vóór de kaartafbeelding.',
      spatter: 'Leg een spetter bij elk geselecteerd token.',
      pool: 'Leg een plas onder elk geselecteerd token.',
      trail: 'Leg een spoor langs de laatste verplaatsing van elk geselecteerd token.',
      setColour:
        'Stel de bloedkleur in van de personages van de geselecteerde tokens: red, green, black, blue, purple, orange, yellow, white of een hexkleur zoals #3a7d2c.',
      setBleed:
        'Laat de personages van de geselecteerde tokens bloeden of nooit bloeden. Staat Wie bloedt op Alleen gekozen tokens, dan kies je ze hiermee.',
      setClear: 'Verwijder de kleur- en bloedregels van de personages van de geselecteerde tokens.',
      level: 'Wijzig een bloedniveau: het percentage van de maximale hitpoints en de hoeveelheid.',
      levelManage: 'Voeg een niveau toe, verwijder er een, of ga terug naar de standaardniveaus.',
      amount:
        'Stel in wat een hoeveelheid betekent: minimaal en maximaal aantal spetters per treffer (1-5), grootte als percentage van de tokenbreedte (25-300), kans op bloed per treffer en kans op een spoor per verplaatsing (0-100).',
      amountReset: 'Ga terug naar de standaardhoeveelheden.',
      imageSet:
        'Vervang een van de negen standaardafbeeldingen (spatter1 tot spatter6, pool1 tot pool3), herstel haar, of zet haar uit. Zonder adres wordt de geselecteerde afbeelding gebruikt.',
      imageAdd: 'Voeg extra afbeeldingen toe via een adres of uit de geselecteerde afbeeldingen.',
      imageManage:
        'Toon de afbeeldingen, verwijder een extra afbeelding, of ga terug naar de negen standaardafbeeldingen.',
      config: 'Toon de instellingen, of wijzig er een.',
      configReset: 'Zet elke instelling terug naar de standaardwaarde.',
      status:
        'Toon het bloed op elke pagina, de niveaus, de hitpointbalk en de andere gevonden Mods.',
      journal: 'Bouw de handouts Help en Command Deck opnieuw op.',
      help: 'Toon deze lijst.',
      ids: 'Voeg --ids id1,id2 toe aan een commando om tokens te noemen in plaats van ze te selecteren.',
    },
    messages: {
      readyHint:
        'Bloed komt op de kaart te liggen naarmate tokens gewond raken. Typ <code>{command}</code> voor het menu. Instellen is niet nodig.',
      noImages:
        'Blood and Honor heeft geen afbeeldingen om te gebruiken: elke afbeelding staat uit. Open !blood image list en herstel er een.',
      cleared: 'Bloed verwijderd: {count}.',
      undone: 'Bloed verwijderd: {count}.',
      nothingToUndo: 'Er is niets om ongedaan te maken.',
      front: 'Bloed naar de voorgrond gehaald: {count}.',
      ruleCleared: 'Regels gewist voor {names}.',
      bleedOn: '{names} zal bloeden.',
      bleedOff: '{names} zal nooit bloeden.',
      colourSet: 'Bloedkleur voor {names}: {colour}.',
      colourDefault: '{names} gebruikt nu de standaardbloedkleur.',
      levelsReset: 'De bloedniveaus staan weer op hun standaardwaarden.',
      levelAdded: 'Niveau toegevoegd: op of onder {percent}%, {amount}.',
      levelRemoved: 'Niveau {n} verwijderd.',
      levelSet: 'Niveau ingesteld: op of onder {percent}%, {amount}.',
      amountsReset: 'De hoeveelheden bloed staan weer op hun standaardwaarden.',
      amountSet:
        '{name}: {min} tot {max} spetters, grootte {size}%, {hit}% per treffer, {move}% per verplaatsing.',
      imagesReset: 'Terug naar de negen standaardafbeeldingen.',
      imageDefault: '{slot} heeft weer zijn standaardafbeelding.',
      imageOff: '{slot} staat uit.',
      imageSet: '{slot} gebruikt nu jouw afbeelding.',
      imagesAdded: 'Afbeeldingen toegevoegd: {count}.',
      imageRemoved: 'Afbeelding verwijderd.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Elke instelling staat weer op de standaardwaarde.',
      journalRebuilt: 'De handouts {help} en {deck} zijn opnieuw opgebouwd.',
    },
    ready: {
      body: 'Blood and Honor {version} is klaar.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    errors: {
      hint: 'Typ !blood help voor de commando’s.',
      gmOnly: 'Alleen de GM kan dit commando gebruiken.',
      noTokens: 'Selecteer eerst een of meer tokens.',
      onOrOff: 'Geef on of off op.',
      badScope: 'Geef page, selected of all op.',
      badAmountName: '{name} is geen hoeveelheid. Gebruik light, moderate of heavy.',
      badSet: 'Gebruik set colour, set bleed of set clear.',
      badColour:
        '{colour} is geen kleur. Gebruik red, green, black, blue, purple, orange, yellow, white of een hexkleur.',
      unknownCommand: 'Onbekend commando: {command}.',
      levelsFull: 'Er kunnen niet meer dan {max} niveaus zijn.',
      badLevel:
        'Een niveau heeft een percentage van 1 tot 100 nodig en een hoeveelheid: light, moderate, heavy of off.',
      levelExists: 'Er is al een niveau op {percent}%.',
      noSuchLevel: 'Er is geen niveau {n}.',
      lastLevel:
        'Het laatste niveau kan niet worden verwijderd. Zet in plaats daarvan de hoeveelheid op off.',
      badAmount:
        'Niet gewijzigd. Spetters: 1 tot 5, minimum niet hoger dan maximum. Grootte: 25 tot 300. Kansen: 0 tot 100. Alleen hele getallen.',
      badSlot: '{slot} is geen afbeeldingsplek. Gebruik spatter1 tot spatter6 of pool1 tot pool3.',
      selectOneImage: 'Selecteer één afbeelding op de kaart, of geef een afbeeldingsadres op.',
      badAddress:
        'Die afbeelding kan niet worden gebruikt. Het moet een afbeelding zijn die naar een Roll20-bibliotheek is geüpload (geen Marketplace-art en geen andere site).',
      badKind: 'Geef spatter of pool op.',
      selectImages:
        'Selecteer een of meer afbeeldingen op de kaart, of geef een afbeeldingsadres op.',
      imagesFull: 'Er is geen ruimte voor meer afbeeldingen van die soort.',
      imageDuplicate: 'Die afbeelding staat al in de lijst.',
      noSuchImage: 'Er is geen afbeelding {n} in die lijst.',
      unknownSetting: 'Onbekende instelling: {setting}.',
      settingRejected: '{value} is geen geldige waarde voor {setting}.',
    },
    deck: {
      subtitle: 'Command Deck',
      menuTitle: 'Menu',
      menuDesc: 'Het menu, wat er op elke pagina ligt, de instellingen en de hulp.',
      switchTitle: 'Schakelaars',
      switchDesc: 'Bloed voor het hele spel, of voor de pagina waarop je bent.',
      clearTitle: 'Wissen',
      clearDesc: 'Verwijder bloed van je pagina of rond de geselecteerde tokens.',
      byHandTitle: 'Bloed met de hand leggen',
      byHandDesc: 'Selecteer eerst tokens. Een spoor volgt de laatste verplaatsing.',
      selectedTitle: 'Geselecteerde tokens',
      selectedDesc: 'Regels voor de personages van de geselecteerde tokens.',
      toolsTitle: 'Instellen',
      toolsDesc: 'Bloedniveaus, hoeveelheden, afbeeldingen en de handouts.',
      footer: 'De volledige uitleg staat in de handout {help}.',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Bloed op de kaart terwijl het gevecht doorgaat',
      overview: {
        heading: 'Overzicht',
        body: 'Blood and Honor laat zonder commando’s bloed achter op de kaart: een spetter wanneer een gewond token wordt geraakt, een spoor wanneer het beweegt, en een plas wanneer het naar 0 hitpoints zakt. Het bloed bestaat uit gewone afbeeldingen op de kaartlaag (Map), dus het blijft liggen waar het viel totdat je het wist.',
      },
      quickStart: {
        heading: 'Snel beginnen',
        steps: [
          'Installeer de Mod. Standaard bloedafbeeldingen zijn inbegrepen, dus er valt niets te bewerken.',
          'Houd de hitpoints bij in een tokenbalk met een maximum. Op Automatisch volgt de Mod de balk die DeathTracker of HealthColors gebruikt; anders balk 1.',
          'Breng een token naar de helft van zijn hitpoints of minder en er verschijnt bloed. Verplaats je het, dan laat het een spoor achter; zakt het naar 0, dan blijft er een plas liggen.',
          'Typ !blood voor het menu: daar wis je bloed en kies je wie er bloedt, de niveaus, de kleuren en de afbeeldingen.',
        ],
      },
      bleeding: {
        heading: 'Wat bloedt, en wanneer',
        points: [
          'Alleen tokens op de tokenlaag met een hitpointwaarde en een maximum bloeden. Een lege balk telt nooit als 0.',
          'Spetter: de hitpoints zijn gedaald en het token zit binnen een bloedniveau. Hoe harder de treffer, hoe groter de spetter.',
          'Spoor: het token bewoog terwijl het binnen een bloedniveau zat. De druppels volgen de afgelegde route, tussenpunten inbegrepen.',
          'Plas: de hitpoints gingen van boven 0 naar 0 of lager, één keer per val. Met DeathTracker kan de plas wachten tot het token dood is.',
          'Wie bloedt is een instelling: iedereen, alleen spelers, alleen NPC’s, of alleen de tokens die jij kiest.',
          'Een token dat tot boven het eerste niveau is genezen, bloedt niet meer. Een token op 0 laat geen spoor achter.',
          'De grootte van het bloed volgt het token: een groot (Large) wezen laat grotere vlekken achter.',
        ],
      },
      levels: {
        heading: 'Bloedniveaus en hoeveelheden',
        points: [
          'Een niveau is een deel van de maximale hitpoints en een hoeveelheid bloed. De standaard: Licht op 50% of lager, Matig op 30%, Zwaar op 10%, en een plas op 0.',
          'Wijzig, voeg toe of verwijder niveaus (één tot vijf) via het menu Niveaus of met !blood level.',
          'Licht, Matig en Zwaar zijn ook instellingen: hoeveel spetters een treffer geeft, hun grootte, de kans op bloed per treffer en de kans op een spoor per verplaatsing. Zie het menu Hoeveelheden of !blood amount.',
          'Als DeathTracker is geïnstalleerd, kan het eerste niveau beginnen bij de Bebloed-drempel van DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Bloed wissen',
        points: [
          'Pagina wissen verwijdert het bloed op de pagina waarop je bent. Wissen rond selectie verwijdert het bloed bij de geselecteerde tokens. Alle pagina’s wissen verwijdert alles.',
          'Laatste ongedaan maken verwijdert het bloed van de laatste treffer of verplaatsing.',
          'Elke pagina heeft een limiet (standaard 150). Boven de limiet verdwijnen eerst de oudste druppels van sporen, dan spetters, dan plassen.',
          'Er kan een levensduur in minuten worden ingesteld, waarna bloed vanzelf wordt verwijderd.',
          'Bloed dat je met de hand verwijdert, wordt netjes uit de administratie gehaald. Bloed kan worden verplaatst, vergroot of verkleind en gedraaid zoals elke afbeelding op de kaart.',
          'Spelers kunnen geen bloed wissen tenzij je dat in de instellingen toestaat; dan werkt !blood clear voor de pagina waarop zij zijn.',
          'Combat Encounter Director 1.0.3 en later kan bloed wissen wanneer het een pagina herstelt of een encounter laadt.',
        ],
      },
      rules: {
        heading: 'Kleuren en regels voor een personage',
        points: [
          'De standaardbloedkleur is een instelling: red, green, black, blue, purple, orange, yellow, white of een willekeurige hexkleur.',
          'Selecteer tokens en gebruik Bloedkleur, Bloedt of Bloedt nooit om een regel in te stellen. De regel wordt bij het personage bewaard, dus elke kopie van een monster volgt hem. Een token zonder personage houdt zijn eigen regel.',
          'De woorden van versie 0.8 in de GM-notities van een token werken nog steeds: noblood, en bloodcolor_ gevolgd door een kleurnaam.',
          'Zet een pagina uit om daar geen bloed te krijgen, bijvoorbeeld voor een stad of een wereldkaart.',
          'Een spoor laat zien waar een gewond wezen heen ging. Als dat een verborgen monster zou verraden, zet dan Wie bloedt op Alleen spelers of zet de pagina uit.',
        ],
      },
      images: {
        heading: 'Afbeeldingen',
        points: [
          'Zes spetterafbeeldingen en drie plasafbeeldingen zijn inbegrepen. Sporen gebruiken de spetters.',
          'Elke vlek wordt bij het plaatsen in een willekeurige hoek gedraaid, zodat dezelfde afbeelding er elke keer anders uitziet.',
          'Elk van de negen kan worden vervangen door je eigen afbeelding, hersteld of uitgezet, via het menu Afbeeldingen of met !blood image set.',
          'Je eigen art gebruiken: zet het op de kaart, selecteer het, en druk op Vervang met het adres leeg gelaten. Extra afbeeldingen voeg je op dezelfde manier toe met Selectie toevoegen.',
          'Alleen afbeeldingen die naar een Roll20-bibliotheek zijn geüpload kunnen worden gebruikt. Roll20 laat Mods geen Marketplace-art plaatsen.',
          'Rood bloed gebruikt de rode afbeeldingen zoals ze zijn. Andere kleuren gebruiken een donkergrijze set die wordt ingekleurd. Een eigen afbeelding wordt voor elke kleur gebruikt, met de kleur als tint.',
        ],
      },
      otherMods: {
        heading: 'Samenwerken met andere Mods',
        points: [
          'DeathTracker 1.0 of later: op Automatisch wordt dezelfde hitpointbalk gebruikt; het eerste bloedniveau kan de Bebloed-drempel volgen; en de plas kan worden gelegd wanneer DeathTracker een token als dood markeert (voor een spelerspersonage na drie mislukte death saves).',
          'HealthColors: op Automatisch wordt zijn hitpointbalk gebruikt wanneer DeathTracker niet is geïnstalleerd. HealthColors kleurt het token, DeathTracker markeert het, Blood and Honor markeert de vloer.',
          'TokenMod en SmartAoE: hitpoints en verplaatsingen die zij wijzigen worden meteen gezien.',
          'AlterBars en andere Mods die een balk wijzigen zonder dat te melden: kort na elk Mod-commando wordt opnieuw gekeken naar de hitpoints van tokens op de pagina’s waar spelers of de GM zijn. Dit kan in de instellingen worden uitgezet.',
          'Combat Encounter Director 1.0.3 of later: herstellen en het laden van een encounter kunnen het bloed wissen.',
        ],
      },
      commands: {
        heading: 'Commando’s',
        intro: 'Alle commando’s zijn voor de GM. Elke knop in het menu voert een van deze uit.',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        intro:
          'Wijzig instellingen via het menu Instellingen, of met !blood config gevolgd door de naam en een waarde. Ze kunnen ook op de Mod-pagina worden ingesteld voordat het spel begint.',
        colKey: 'Instelling',
        colDesc: 'Wat het doet',
        rows: {
          language: 'Taal van menu’s, berichten en handouts.',
          enabled: 'Hoofdschakelaar voor al het automatische bloed.',
          hpBar:
            'De balk met de hitpoints: auto, 1, 2 of 3. Auto volgt DeathTracker, dan HealthColors, dan balk 1.',
          followBloodied:
            'Aan: het eerste bloedniveau begint bij de Bebloed-drempel van DeathTracker. Vereist DeathTracker.',
          bleeders:
            'Wie bloedt: all, players, npcs of selected (alleen tokens gemarkeerd met set bleed on).',
          spatter: 'Spetters wanneer een token binnen een bloedniveau wordt geraakt.',
          trail: 'Sporen wanneer een token binnen een bloedniveau beweegt.',
          pool: 'Een plas wanneer een token naar 0 hitpoints zakt.',
          trailSpacing:
            'Vakjes tussen druppels langs een verplaatsing (1 tot 10). Zwaar bloeden halveert dit.',
          trailMax: 'Maximaal aantal druppels per verplaatsing (1 tot 20).',
          poolOn:
            'Wanneer de plas wordt gelegd: zero (bij 0 hitpoints) of dead (wanneer DeathTracker het token als dood markeert).',
          pageCap:
            'Maximaal aantal bloedafbeeldingen per pagina (10 tot 500). De oudste worden het eerst verwijderd.',
          lifetime:
            'Minuten voordat bloed vanzelf wordt verwijderd (0 tot 1440). 0 bewaart het tot het wordt gewist.',
          colour: 'Standaardbloedkleur: een kleurnaam of een hexkleur.',
          playersClear: 'Of spelers het bloed op hun pagina mogen wissen.',
          watch: 'Zoeken naar hitpointwijzigingen door Mods die ze niet melden.',
          levels: 'Bloedniveaus per deel van de maximale hitpoints. Zie !blood level.',
          amounts: 'Wat Licht, Matig en Zwaar betekenen. Zie !blood amount.',
          images: 'De negen standaardafbeeldingen en eventuele extra. Zie !blood image.',
          showReadyMessage:
            'Of de GM bij elke start van de Mod een kaartje gefluisterd krijgt, met knoppen voor het menu, Help, Instellingen en Verbergen bij laden. Standaard uit.',
        },
      },
      api: {
        heading: 'Voor andere Mods',
        intro:
          'Andere Mods kunnen deze aanroepen op het object BloodAndHonor. Geen ervan gooit een fout: een ongeldig argument geeft null, een lege lijst of 0.',
        colFunction: 'Functie',
        colDesc: 'Wat het doet',
        rows: {
          spatter:
            'Leg nu een spetter bij een token. De grootte is een percentage van de tokenbreedte. Geeft de afbeelding terug.',
          pool: 'Leg nu een plas onder een token. Geeft de afbeelding terug.',
          trail:
            'Leg een spoor langs een lijst punten, of langs de laatste verplaatsing van het token.',
          check:
            'Beoordeel een token nadat jouw Mod zijn hitpoints heeft gewijzigd (Roll20 geeft daarvoor geen event).',
          clear:
            'Verwijder bloed van een pagina, rond een token, of van elke pagina. Geeft het aantal terug.',
          count: 'Hoeveel bloed er op een pagina is geregistreerd.',
          isEnabled: 'Of bloed aan staat, voor het spel of voor een pagina.',
        },
      },
      upgrading: {
        heading: 'Overstappen van versie 0.8',
        points: [
          'Er is geen script om te bewerken. Afbeeldingen zijn inbegrepen, en de hitpointbalk is een instelling.',
          '!clearblood is nu !blood clear, en het verwijdert het bloed in plaats van het naar de hoek te verplaatsen.',
          'Gebruik !blood clear all --sweep om bloed te verwijderen dat 0.8 heeft achtergelaten.',
          'noblood en bloodcolor_ in GM-notities werken nog steeds. De kleuren komen nu overeen met hun namen.',
          'Plassen worden één keer per val gelegd, niet bij elke wijziging op 0.',
        ],
      },
      troubleshooting: {
        heading: 'Problemen oplossen',
        points: [
          'Geen bloed: controleer of Bloed aan staat en de pagina aan staat, of het token een waarde en een maximum in de hitpointbalk heeft, en of Wie bloedt het token omvat. !blood status toont welke balk wordt gelezen.',
          'Er is bloed gelegd maar het is niet te zien: druk op Naar voorgrond. De kaartafbeelding kan over bloed heen worden getekend dat is gemaakt voordat iemand de pagina opende.',
          'Te veel bloed: verlaag de limiet, stel een levensduur in, of verlaag de kansen in het menu Hoeveelheden.',
          'Schade van een andere Mod laat geen bloed achter: zorg dat "Letten op hitpointwijzigingen van andere Mods" aan staat, en dat het token op een pagina staat waar jij of de spelers zijn.',
          'Je eigen afbeelding wordt geweigerd: ze moet naar je Roll20-bibliotheek zijn geüpload. Marketplace-art kan niet door Mods worden gebruikt.',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Kies de taal in het menu Instellingen of met !blood config language gevolgd door een code.',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colLanguage: 'Taal',
        colNative: 'Eigen naam',
        colCode: 'Code',
      },
      credits: {
        heading: 'Met dank aan',
        original: 'Gemaakt door',
        thread: 'Forumdraad',
        patches: 'Reparaties in 0.8.1 en 0.8.2 door',
        maintainer: 'Versie 1.0 door',
        support: 'Meld problemen op het Roll20-forum of op GitHub.',
      },
      footer: 'Knoppen voor elk commando staan in de handout {deck}.',
    },
  };

  var localeEnUS = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Settings',
      levels: 'Blood Levels',
      amounts: 'Blood Amounts',
      images: 'Blood Images',
      status: 'Blood and Honor - Status',
      help: 'Blood and Honor - Commands',
    },
    menu: {
      blood: 'Blood',
      page: 'This page: {page}',
      count: 'Blood on this page',
    },
    sections: {
      clear: 'Clear blood',
      byHand: 'Lay blood at the selected tokens',
      selected: 'Rules for the selected tokens',
      setUp: 'Set up',
      general: 'General',
      hp: 'Hit points',
      blood: 'Blood',
      limits: 'Limits',
    },
    buttons: {
      on: 'On',
      off: 'Off',
      turnOn: 'Turn on',
      turnOff: 'Turn off',
      bloodOn: 'Blood on',
      bloodOff: 'Blood off',
      pageOn: 'Page on',
      pageOff: 'Page off',
      clearPage: 'Clear page',
      clearSelected: 'Clear around selected',
      clearAll: 'Clear all pages',
      cancel: 'Cancel',
      undo: 'Undo last',
      front: 'Bring to front',
      spatter: 'Spatter',
      pool: 'Pool',
      trail: 'Trail',
      colour: 'Blood colour',
      bleedOn: 'Bleeds',
      bleedOff: 'Never bleeds',
      clearRule: 'Clear rules',
      settings: 'Settings',
      levels: 'Levels',
      amounts: 'Amounts',
      images: 'Images',
      status: 'Status',
      help: 'Help',
      menu: 'Menu',
      back: 'Back',
      reset: 'Reset',
      rebuild: 'Rebuild handouts',
      addLevel: 'Add a level',
      replace: 'Replace',
      default: 'Default',
      remove: 'Remove',
      addSelected: 'Add selected',
      hideReady: 'Hide at load',
    },
    prompts: {
      clearAll: 'Remove the blood on every page?',
      amount: 'Amount of blood',
      colour: 'Blood colour',
      reset: 'Put every setting back to its default?',
      percent: 'At or below this % of maximum hit points',
      address: 'Image address - leave empty to use the selected graphic',
      resetImages: 'Go back to the nine default images?',
    },
    choices: {
      defaultColour: 'Default colour',
      hpBar: {
        auto: 'Auto',
        bar: 'Bar {bar}',
        autoNow: 'Auto (bar {bar})',
      },
      bleeders: {
        all: 'Everyone',
        players: 'Players only',
        npcs: 'NPCs only',
        selected: 'Chosen tokens only',
      },
      poolOn: {
        zero: 'At 0 hit points',
        dead: 'When DeathTracker says dead',
      },
      minutes: '{n} min',
      cells: '{n} cells',
    },
    colours: {
      red: 'Red',
      green: 'Green',
      black: 'Black',
      blue: 'Blue',
      purple: 'Purple',
      orange: 'Orange',
      yellow: 'Yellow',
      white: 'White',
    },
    amounts: {
      light: 'Light',
      moderate: 'Moderate',
      heavy: 'Heavy',
      off: 'No blood',
    },
    amountFields: {
      min: 'Fewest spatters on a hit',
      max: 'Most spatters on a hit',
      size: 'Spatter size (% of token width)',
      hit: 'Chance of blood on a hit',
      move: 'Chance of a trail on a move',
    },
    settings: {
      language: 'Language',
      enabled: 'Blood',
      hpBar: 'Hit point bar',
      followBloodied: "Start at DeathTracker's Bloodied",
      bleeders: 'Who bleeds',
      spatter: 'Spatter when hit',
      trail: 'Trail when moving',
      pool: 'Pool when dropped',
      trailSpacing: 'Trail spacing (cells)',
      trailMax: 'Most drops from one move',
      poolOn: 'Lay the pool',
      pageCap: 'Most blood on a page',
      lifetime: 'Blood lifetime (minutes, 0 = keep)',
      colour: 'Blood colour',
      playersClear: 'Players may clear blood',
      watch: "Watch other Mods' hit point changes",
      showReadyMessage: 'Show the ready message at load',
    },
    notes: {
      barDefault: 'Auto: no DeathTracker or HealthColors bar found, so bar 1 is used.',
      barFrom: 'Auto: the bar {mod} uses.',
      needsDeathTracker: 'Needs DeathTracker 1.0 or later.',
      levels:
        'A token bleeds once its hit points are at or below a level. The lowest level reached sets the amount.',
      followBloodied: "The first level starts at DeathTracker's Bloodied threshold: {percent}%.",
      amounts: 'What Light, Moderate and Heavy mean. Sizes are a percentage of the token width.',
      images:
        'Replace an image with a pasted address, or select one graphic on the map and press Replace with the address left empty.',
    },
    levels: {
      row: 'Level {n}',
      pool: 'Pool',
      poolAt: 'at 0 hit points',
      line: 'At or below {percent}%: {amount}',
    },
    images: {
      default: 'default',
      replaced: 'replaced',
      off: 'off',
      extra: {
        spatter: 'Further spatter images',
        pool: 'Further pool images',
      },
      none: 'None.',
      inUse: 'Images in use: {spatters} spatters, {pools} pools.',
    },
    status: {
      unnamedPage: 'Unnamed page',
      unnamed: 'Unnamed token',
      fromSetting: 'your setting',
      fromDefault: 'the default',
      bar: 'Bar {bar} (from {from})',
      counts: 'Blood by page',
      countsNote:
        'The number of blood images on each page. A page keeps {cap} at most; the oldest are removed first.',
      noBlood: 'No blood anywhere.',
      pagesOff: 'Pages switched off: {pages}',
      mods: 'Other Mods found',
      noMods: 'None.',
    },
    help: {
      menu: 'Open the menu.',
      onOff: 'Switch blood on or off for the whole game.',
      page: 'Switch blood on or off for the page you are on.',
      clear:
        'Remove blood: on your page (the default), around the selected tokens, or on every page. --sweep also removes blood the record has lost and blood left by version 0.8.',
      undo: 'Remove the blood from the last hit or move.',
      front: "Bring your page's blood back in front of the map image.",
      spatter: 'Lay a spatter at each selected token.',
      pool: 'Lay a pool under each selected token.',
      trail: "Lay a trail along each selected token's last move.",
      setColour:
        "Set the blood colour of the selected tokens' characters: red, green, black, blue, purple, orange, yellow, white or a hex colour such as #3a7d2c.",
      setBleed:
        "Make the selected tokens' characters bleed or never bleed. With Who bleeds set to Chosen tokens only, this is how they are chosen.",
      setClear: "Remove the colour and bleed rules of the selected tokens' characters.",
      level: 'Change a blood level: its percentage of maximum hit points and its amount.',
      levelManage: 'Add a level, remove one, or go back to the default levels.',
      amount:
        'Set what an amount means: fewest and most spatters on a hit (1-5), size as a percentage of the token width (25-300), chance on a hit and chance of a trail on a move (0-100).',
      amountReset: 'Go back to the default amounts.',
      imageSet:
        'Replace one of the nine default images (spatter1 to spatter6, pool1 to pool3), restore it, or switch it off. With no address, the selected graphic is used.',
      imageAdd: 'Add further images from an address or from the selected graphics.',
      imageManage: 'Show the images, remove a further image, or go back to the nine defaults.',
      config: 'Show the settings, or change one.',
      configReset: 'Put every setting back to its default.',
      status:
        'Show the blood on each page, the levels, the hit point bar and the other Mods found.',
      journal: 'Rebuild the Help and Command Deck handouts.',
      help: 'Show this list.',
      ids: 'Add --ids id1,id2 to a command to name tokens instead of selecting them.',
    },
    messages: {
      readyHint:
        'Blood is laid on the map as tokens are wounded. Type <code>{command}</code> for the menu. No set-up is needed.',
      noImages:
        'Blood and Honor has no images to use: every image is switched off. Open !blood image list and restore one.',
      cleared: 'Blood removed: {count}.',
      undone: 'Blood removed: {count}.',
      nothingToUndo: 'There is nothing to undo.',
      front: 'Blood brought to the front: {count}.',
      ruleCleared: 'Rules cleared for {names}.',
      bleedOn: '{names} will bleed.',
      bleedOff: '{names} will never bleed.',
      colourSet: 'Blood colour for {names}: {colour}.',
      colourDefault: '{names} now use the default blood colour.',
      levelsReset: 'Blood levels are back to their defaults.',
      levelAdded: 'Level added: at or below {percent}%, {amount}.',
      levelRemoved: 'Level {n} removed.',
      levelSet: 'Level set: at or below {percent}%, {amount}.',
      amountsReset: 'Blood amounts are back to their defaults.',
      amountSet:
        '{name}: {min} to {max} spatters, size {size}%, {hit}% on a hit, {move}% on a move.',
      imagesReset: 'Back to the nine default images.',
      imageDefault: '{slot} is back to its default image.',
      imageOff: '{slot} is switched off.',
      imageSet: '{slot} now uses your image.',
      imagesAdded: 'Images added: {count}.',
      imageRemoved: 'Image removed.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Every setting is back to its default.',
      journalRebuilt: 'Rebuilt the handouts {help} and {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    errors: {
      hint: 'Type !blood help for the commands.',
      gmOnly: 'Only the GM can use this command.',
      noTokens: 'Select one or more tokens first.',
      onOrOff: 'Say on or off.',
      badScope: 'Say page, selected or all.',
      badAmountName: '{name} is not an amount. Use light, moderate or heavy.',
      badSet: 'Use set colour, set bleed or set clear.',
      badColour:
        '{colour} is not a colour. Use red, green, black, blue, purple, orange, yellow, white or a hex colour.',
      unknownCommand: 'Unknown command: {command}.',
      levelsFull: 'There can be no more than {max} levels.',
      badLevel:
        'A level needs a percentage from 1 to 100 and an amount: light, moderate, heavy or off.',
      levelExists: 'There is already a level at {percent}%.',
      noSuchLevel: 'There is no level {n}.',
      lastLevel: 'The last level cannot be removed. Set its amount to off instead.',
      badAmount:
        'Not changed. Spatters: 1 to 5, fewest no more than most. Size: 25 to 300. Chances: 0 to 100. Whole numbers only.',
      badSlot: '{slot} is not an image slot. Use spatter1 to spatter6 or pool1 to pool3.',
      selectOneImage: 'Select one graphic on the map, or give an image address.',
      badAddress:
        'That image cannot be used. It must be an image uploaded to a Roll20 library (not Marketplace art or another site).',
      badKind: 'Say spatter or pool.',
      selectImages: 'Select one or more graphics on the map, or give an image address.',
      imagesFull: 'There is no room for more images of that kind.',
      imageDuplicate: 'That image is already in the list.',
      noSuchImage: 'There is no image {n} in that list.',
      unknownSetting: 'Unknown setting: {setting}.',
      settingRejected: '{value} is not a valid value for {setting}.',
    },
    deck: {
      subtitle: 'Command Deck',
      menuTitle: 'Menu',
      menuDesc: 'The menu, what is on each page, the settings and the help.',
      switchTitle: 'Switches',
      switchDesc: 'Blood for the whole game, or for the page you are on.',
      clearTitle: 'Clear',
      clearDesc: 'Remove blood from your page or from around the selected tokens.',
      byHandTitle: 'Lay blood by hand',
      byHandDesc: 'Select tokens first. A trail follows the last move.',
      selectedTitle: 'Selected tokens',
      selectedDesc: "Rules for the selected tokens' characters.",
      toolsTitle: 'Set up',
      toolsDesc: 'Blood levels, amounts, images and the handouts.',
      footer: 'Full instructions are in the handout {help}.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Blood on the map as the fight goes on',
      overview: {
        heading: 'Overview',
        body: 'Blood and Honor leaves blood on the map with no commands: a spatter when a wounded token is hit, a trail when it moves, and a pool when it drops to 0 hit points. The blood is ordinary graphics on the Map layer, so it stays where it fell until you clear it.',
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          'Install the Mod. Default blood images are included, so there is nothing to edit.',
          'Keep hit points in a token bar with a maximum. On Auto, the bar DeathTracker or HealthColors uses is followed; otherwise bar 1.',
          'Damage a token to half its hit points or less and blood appears. Move it and it leaves a trail. Drop it to 0 and it leaves a pool.',
          'Type !blood for the menu: clear blood, change who bleeds, the levels, the colours and the images.',
        ],
      },
      bleeding: {
        heading: 'What bleeds, and when',
        points: [
          'Only tokens on the Token layer with a hit point value and a maximum bleed. An empty bar is never read as 0.',
          'Spatter: hit points fell and the token is inside a blood level. A bigger hit makes a bigger spatter.',
          'Trail: the token moved while inside a blood level. Drops follow the path it took, waypoints included.',
          'Pool: hit points went from above 0 to 0 or below, once for each fall. With DeathTracker, the pool can wait until the token is dead.',
          'Who bleeds is a setting: everyone, players only, NPCs only, or only the tokens you choose.',
          'A token healed above the first level stops bleeding. A token at 0 leaves no trail.',
          'Blood sizes follow the token: a Large creature leaves larger blood.',
        ],
      },
      levels: {
        heading: 'Blood levels and amounts',
        points: [
          'A level is a share of maximum hit points and an amount of blood. The defaults: Light at 50% or below, Moderate at 30%, Heavy at 10%, and a pool at 0.',
          'Change, add or remove levels (one to five) from the Levels card or with !blood level.',
          'Light, Moderate and Heavy are settings too: how many spatters a hit gives, their size, the chance of blood on a hit and the chance of a trail on a move. See the Amounts card or !blood amount.',
          "With DeathTracker installed, the first level can start at DeathTracker's Bloodied threshold.",
        ],
      },
      clearing: {
        heading: 'Clearing blood',
        points: [
          'Clear page removes the blood on the page you are on. Clear around selected removes the blood near the selected tokens. Clear all pages removes everything.',
          'Undo last removes the blood from the last hit or move.',
          'Each page has a cap (150 by default). Over the cap, the oldest trail drops go first, then spatters, then pools.',
          'A lifetime in minutes can be set, after which blood is removed on its own.',
          'Blood you delete by hand is forgotten cleanly. Blood can be moved, resized and rotated like any map graphic.',
          'Players cannot clear blood unless you allow it in the settings; then !blood clear works for the page they are on.',
          'Combat Encounter Director 1.0.3 and later can clear blood when it resets a page or loads an encounter.',
        ],
      },
      rules: {
        heading: 'Colours and rules for a character',
        points: [
          'The default blood colour is a setting: red, green, black, blue, purple, orange, yellow, white or any hex colour.',
          'Select tokens and use Blood colour, Bleeds or Never bleeds to set a rule. The rule is kept for the character, so every copy of a monster follows it. A token with no character keeps its own rule.',
          "Version 0.8's words in a token's GM notes still work: noblood, and bloodcolor_ followed by a colour name.",
          'Switch a page off to stop blood there, for a town or a world map.',
          'A trail shows where a wounded creature went. If that would give away a hidden monster, set Who bleeds to Players only or switch the page off.',
        ],
      },
      images: {
        heading: 'Images',
        points: [
          'Six spatter images and three pool images are included. Trails use the spatters.',
          'Every mark is turned to a random angle as it is laid, so the same image looks different each time.',
          'Each of the nine can be replaced with your own image, restored or switched off, from the Images card or with !blood image set.',
          'To use your own art: drop it on the map, select it, and press Replace with the address left empty. Further images can be added in the same way with Add selected.',
          'Only images uploaded to a Roll20 library can be used. Roll20 does not let Mods place Marketplace art.',
          'Red blood uses the red images as they are. Other colours use a dark-grey set that is tinted. An image of your own is used for every colour, with the colour as its tint.',
        ],
      },
      otherMods: {
        heading: 'Working with other Mods',
        points: [
          'DeathTracker 1.0 or later: on Auto the same hit point bar is used; the first blood level can follow its Bloodied threshold; and the pool can be laid when it marks a token dead (for a player character, after three failed death saves).',
          'HealthColors: on Auto its hit point bar is used when DeathTracker is not installed. HealthColors colours the token, DeathTracker marks it, Blood and Honor marks the floor.',
          'TokenMod and SmartAoE: hit points and moves they change are seen at once.',
          'AlterBars and other Mods that change a bar without saying so: hit points of tokens on the pages players or the GM are on are looked at again shortly after every Mod command. This can be switched off in the settings.',
          'Combat Encounter Director 1.0.3 or later: reset and encounter load can clear the blood.',
        ],
      },
      commands: {
        heading: 'Commands',
        intro: 'All commands are for the GM. Every button in the menu runs one of these.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro:
          'Change settings from the Settings card, or with !blood config followed by the name and a value. They can also be set on the Mod page before the game starts.',
        colKey: 'Setting',
        colDesc: 'What it does',
        rows: {
          language: 'Language of menus, messages and handouts.',
          enabled: 'Master switch for all automatic blood.',
          hpBar:
            'The bar that holds hit points: auto, 1, 2 or 3. Auto follows DeathTracker, then HealthColors, then bar 1.',
          followBloodied:
            "On: the first blood level starts at DeathTracker's Bloodied threshold. Needs DeathTracker.",
          bleeders:
            'Who bleeds: all, players, npcs or selected (only tokens marked with set bleed on).',
          spatter: 'Spatters when a token inside a blood level is hit.',
          trail: 'Trails when a token inside a blood level moves.',
          pool: 'A pool when a token drops to 0 hit points.',
          trailSpacing: 'Cells between drops along a move (1 to 10). Heavy bleeding halves it.',
          trailMax: 'Most drops from one move (1 to 20).',
          poolOn:
            'When the pool is laid: zero (at 0 hit points) or dead (when DeathTracker marks the token dead).',
          pageCap: 'Most blood graphics on one page (10 to 500). The oldest are removed first.',
          lifetime:
            'Minutes before blood is removed on its own (0 to 1440). 0 keeps it until cleared.',
          colour: 'Default blood colour: a colour name or a hex colour.',
          playersClear: 'Whether players may clear the blood on their page.',
          watch: 'Look for hit point changes made by Mods that do not report them.',
          levels: 'Blood levels by share of maximum hit points. See !blood level.',
          amounts: 'What Light, Moderate and Heavy mean. See !blood amount.',
          images: 'The nine default images and any further ones. See !blood image.',
          showReadyMessage:
            'Whether a card is whispered to the GM each time the Mod starts, with buttons for the menu, Help, Settings and Hide at load. Off by default.',
        },
      },
      api: {
        heading: 'For other Mods',
        intro:
          'Other Mods can call these on the BloodAndHonor object. None of them throws: a bad argument gives null, an empty list or 0.',
        colFunction: 'Function',
        colDesc: 'What it does',
        rows: {
          spatter:
            'Lay a spatter at a token now. Size is a percentage of the token width. Returns the graphic.',
          pool: 'Lay a pool under a token now. Returns the graphic.',
          trail: "Lay a trail along a list of points, or along the token's last move.",
          check:
            'Judge a token after your Mod changed its hit points (Roll20 raises no event for that).',
          clear:
            'Remove blood from a page, from around a token, or from every page. Returns the count.',
          count: 'How much blood is recorded on a page.',
          isEnabled: 'Whether blood is on, for the game or for a page.',
        },
      },
      upgrading: {
        heading: 'Coming from version 0.8',
        points: [
          'There is no script to edit. Images are included, and the hit point bar is a setting.',
          '!clearblood is now !blood clear, and it deletes the blood instead of moving it to the corner.',
          'To remove blood left by 0.8, use !blood clear all --sweep.',
          'noblood and bloodcolor_ in GM notes still work. The colours now match their names.',
          'Pools are laid once for each fall, not on every change at 0.',
        ],
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'No blood: check that Blood is on and the page is on, that the token has a value and a maximum in the hit point bar, and that Who bleeds includes it. !blood status shows which bar is read.',
          'Blood was laid but cannot be seen: press Bring to front. The map image can be drawn over blood made before anyone opened the page.',
          'Too much blood: lower the cap, set a lifetime, or lower the chances on the Amounts card.',
          'Damage from another Mod leaves no blood: make sure Watch other Mods is on, and that the token is on a page that you or the players are on.',
          'Your own image is refused: it must be uploaded to your Roll20 library. Marketplace art cannot be used by Mods.',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Choose the language in the Settings card or with !blood config language followed by a code.',
        switch: 'Click a code to switch to that language.',
        colLanguage: 'Language',
        colNative: 'Own name',
        colCode: 'Code',
      },
      credits: {
        heading: 'Credits',
        original: 'Created by',
        thread: 'Forum thread',
        patches: 'Fixes in 0.8.1 and 0.8.2 by',
        maintainer: 'Version 1.0 by',
        support: 'Please report problems on the Roll20 forum or on GitHub.',
      },
      footer: 'Buttons for every command are in the handout {deck}.',
    },
  };

  var localeFi = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Asetukset',
      levels: 'Veritasot',
      amounts: 'Verimäärät',
      images: 'Verikuvat',
      status: 'Blood and Honor - Tila',
      help: 'Blood and Honor - Komennot',
    },
    menu: {
      blood: 'Veri',
      page: 'Tämä sivu: {page}',
      count: 'Verta tällä sivulla',
    },
    sections: {
      clear: 'Poista veri',
      byHand: 'Lisää verta valittujen tokenien kohdalle',
      selected: 'Valittujen tokenien säännöt',
      setUp: 'Käyttöönotto',
      general: 'Yleiset',
      hp: 'Osumapisteet',
      blood: 'Veri',
      limits: 'Rajat',
    },
    buttons: {
      on: 'Päällä',
      off: 'Pois',
      turnOn: 'Kytke päälle',
      turnOff: 'Kytke pois',
      bloodOn: 'Veri päälle',
      bloodOff: 'Veri pois',
      pageOn: 'Sivu päälle',
      pageOff: 'Sivu pois',
      clearPage: 'Tyhjennä sivu',
      clearSelected: 'Tyhjennä valittujen ympäriltä',
      clearAll: 'Tyhjennä kaikki sivut',
      cancel: 'Peruuta',
      undo: 'Kumoa viimeisin',
      front: 'Tuo eteen',
      spatter: 'Roiske',
      pool: 'Lammikko',
      trail: 'Vana',
      colour: 'Veren väri',
      bleedOn: 'Vuotaa verta',
      bleedOff: 'Ei vuoda koskaan',
      clearRule: 'Poista säännöt',
      settings: 'Asetukset',
      levels: 'Tasot',
      amounts: 'Määrät',
      images: 'Kuvat',
      status: 'Tila',
      help: 'Ohje',
      menu: 'Valikko',
      back: 'Takaisin',
      reset: 'Palauta',
      rebuild: 'Luo monisteet uudelleen',
      addLevel: 'Lisää taso',
      replace: 'Korvaa',
      default: 'Oletus',
      remove: 'Poista',
      addSelected: 'Lisää valitut',
      hideReady: 'Piilota latauksessa',
    },
    prompts: {
      clearAll: 'Poistetaanko veri jokaiselta sivulta?',
      amount: 'Veren määrä',
      colour: 'Veren väri',
      reset: 'Palautetaanko kaikki asetukset oletuksiin?',
      percent: 'Kun osumapisteitä on enintään tämä % enimmäismäärästä',
      address: 'Kuvan osoite - jätä tyhjäksi niin käytetään valittua grafiikkaa',
      resetImages: 'Palataanko yhdeksään oletuskuvaan?',
    },
    choices: {
      defaultColour: 'Oletusväri',
      hpBar: {
        auto: 'Automaattinen',
        bar: 'Palkki {bar}',
        autoNow: 'Automaattinen (palkki {bar})',
      },
      bleeders: {
        all: 'Kaikki',
        players: 'Vain pelaajat',
        npcs: 'Vain NPC:t',
        selected: 'Vain valitut tokenit',
      },
      poolOn: {
        zero: '0 osumapisteessä',
        dead: 'Kun DeathTracker merkitsee kuolleeksi',
      },
      minutes: '{n} min',
      cells: '{n} ruutua',
    },
    colours: {
      red: 'Punainen',
      green: 'Vihreä',
      black: 'Musta',
      blue: 'Sininen',
      purple: 'Violetti',
      orange: 'Oranssi',
      yellow: 'Keltainen',
      white: 'Valkoinen',
    },
    amounts: {
      light: 'Kevyt',
      moderate: 'Keskinen',
      heavy: 'Runsas',
      off: 'Ei verta',
    },
    amountFields: {
      min: 'Vähiten roiskeita osumasta',
      max: 'Eniten roiskeita osumasta',
      size: 'Roiskeen koko (% tokenin leveydestä)',
      hit: 'Veren todennäköisyys osumasta',
      move: 'Vanan todennäköisyys liikkeestä',
    },
    settings: {
      language: 'Kieli',
      enabled: 'Veri',
      hpBar: 'Osumapistepalkki',
      followBloodied: 'Aloita DeathTrackerin Verinen-rajasta',
      bleeders: 'Kuka vuotaa verta',
      spatter: 'Roiske osumasta',
      trail: 'Vana liikkuessa',
      pool: 'Lammikko kaatuessa',
      trailSpacing: 'Vanan väli (ruutua)',
      trailMax: 'Eniten pisaroita yhdestä liikkeestä',
      poolOn: 'Lammikon ajankohta',
      pageCap: 'Eniten verta yhdellä sivulla',
      lifetime: 'Veren kesto (minuuttia, 0 = pysyvä)',
      colour: 'Veren väri',
      playersClear: 'Pelaajat saavat poistaa verta',
      watch: 'Seuraa muiden Modien osumapistemuutoksia',
      showReadyMessage: 'Näytä valmis-viesti latauksessa',
    },
    notes: {
      barDefault:
        'Automaattinen: DeathTrackerin tai HealthColorsin palkkia ei löytynyt, joten käytetään palkkia 1.',
      barFrom: 'Automaattinen: palkki, jota {mod} käyttää.',
      needsDeathTracker: 'Vaatii DeathTrackerin version 1.0 tai uudemman.',
      levels:
        'Token vuotaa verta, kun sen osumapisteet ovat tason kohdalla tai sen alla. Alin saavutettu taso ratkaisee määrän.',
      followBloodied: 'Ensimmäinen taso alkaa DeathTrackerin Verinen-rajasta: {percent}%.',
      amounts:
        'Mitä Kevyt, Keskinen ja Runsas tarkoittavat. Koot ovat prosentteja tokenin leveydestä.',
      images:
        'Korvaa kuva liittämällä osoite tai valitse kartalta yksi grafiikka ja paina Korvaa jättäen osoitteen tyhjäksi.',
    },
    levels: {
      row: 'Taso {n}',
      pool: 'Lammikko',
      poolAt: '0 osumapisteessä',
      line: 'Enintään {percent}%: {amount}',
    },
    images: {
      default: 'oletus',
      replaced: 'korvattu',
      off: 'pois',
      extra: {
        spatter: 'Lisäroiskekuvat',
        pool: 'Lisälammikkokuvat',
      },
      none: 'Ei yhtään.',
      inUse: 'Käytössä olevat kuvat: roiskeita {spatters}, lammikoita {pools}.',
    },
    status: {
      unnamedPage: 'Nimetön sivu',
      unnamed: 'Nimetön token',
      fromSetting: 'oma asetuksesi',
      fromDefault: 'oletus',
      bar: 'Palkki {bar} (lähde: {from})',
      counts: 'Veri sivuittain',
      countsNote:
        'Verikuvien määrä kullakin sivulla. Sivulla säilytetään enintään {cap}; vanhimmat poistetaan ensin.',
      noBlood: 'Verta ei ole missään.',
      pagesOff: 'Pois kytketyt sivut: {pages}',
      mods: 'Löydetyt muut Modit',
      noMods: 'Ei yhtään.',
    },
    help: {
      menu: 'Avaa valikon.',
      onOff: 'Kytkee veren päälle tai pois koko pelissä.',
      page: 'Kytkee veren päälle tai pois sivulla, jolla olet.',
      clear:
        'Poistaa verta: omalta sivultasi (oletus), valittujen tokenien ympäriltä tai jokaiselta sivulta. --sweep poistaa myös veren, joka on pudonnut kirjanpidosta, ja version 0.8 jättämän veren.',
      undo: 'Poistaa viimeisimmän osuman tai liikkeen veren.',
      front: 'Tuo sivusi veren takaisin karttakuvan eteen.',
      spatter: 'Lisää roiskeen jokaisen valitun tokenin kohdalle.',
      pool: 'Lisää lammikon jokaisen valitun tokenin alle.',
      trail: 'Lisää vanan jokaisen valitun tokenin viimeisimmän liikkeen varrelle.',
      setColour:
        'Asettaa valittujen tokenien hahmojen veren värin: red, green, black, blue, purple, orange, yellow, white tai heksaväri, kuten #3a7d2c.',
      setBleed:
        'Määrää, vuotavatko valittujen tokenien hahmot verta vai eivät koskaan. Kun Kuka vuotaa verta on asetettu arvoon Vain valitut tokenit, ne valitaan juuri näin.',
      setClear: 'Poistaa valittujen tokenien hahmojen väri- ja vuotosäännöt.',
      level:
        'Muuttaa veritasoa: sen prosenttiosuutta osumapisteiden enimmäismäärästä ja sen määrää.',
      levelManage: 'Lisää tason, poistaa tason tai palauttaa oletustasot.',
      amount:
        'Asettaa, mitä määrä tarkoittaa: vähiten ja eniten roiskeita osumasta (1-5), koko prosentteina tokenin leveydestä (25-300), todennäköisyys osumasta ja vanan todennäköisyys liikkeestä (0-100).',
      amountReset: 'Palauttaa oletusmäärät.',
      imageSet:
        'Korvaa yhden yhdeksästä oletuskuvasta (spatter1 - spatter6, pool1 - pool3), palauttaa sen tai kytkee sen pois. Ilman osoitetta käytetään valittua grafiikkaa.',
      imageAdd: 'Lisää lisäkuvia osoitteesta tai valituista grafiikoista.',
      imageManage: 'Näyttää kuvat, poistaa lisäkuvan tai palauttaa yhdeksän oletuskuvaa.',
      config: 'Näyttää asetukset tai muuttaa yhtä.',
      configReset: 'Palauttaa kaikki asetukset oletuksiin.',
      status: 'Näyttää veren joka sivulla, tasot, osumapistepalkin ja löydetyt muut Modit.',
      journal: 'Luo monisteet Help ja Komentopaneeli uudelleen.',
      help: 'Näyttää tämän luettelon.',
      ids: 'Lisää komentoon --ids id1,id2, niin voit nimetä tokenit valitsemisen sijaan.',
    },
    messages: {
      readyHint:
        'Verta ilmestyy kartalle sitä mukaa kuin tokenit haavoittuvat. Avaa valikko kirjoittamalla <code>{command}</code>. Mitään ei tarvitse määrittää.',
      noImages:
        'Blood and Honorilla ei ole kuvia käytettävänä: jokainen kuva on kytketty pois. Avaa !blood image list ja palauta jokin niistä.',
      cleared: 'Verta poistettu: {count}.',
      undone: 'Verta poistettu: {count}.',
      nothingToUndo: 'Ei mitään kumottavaa.',
      front: 'Verta tuotu eteen: {count}.',
      ruleCleared: 'Säännöt poistettu: {names}.',
      bleedOn: '{names}: vuotaa verta.',
      bleedOff: '{names}: ei vuoda koskaan verta.',
      colourSet: 'Veren väri ({names}): {colour}.',
      colourDefault: '{names}: käytössä on nyt veren oletusväri.',
      levelsReset: 'Veritasot on palautettu oletuksiin.',
      levelAdded: 'Taso lisätty: enintään {percent}%, {amount}.',
      levelRemoved: 'Taso {n} poistettu.',
      levelSet: 'Taso asetettu: enintään {percent}%, {amount}.',
      amountsReset: 'Verimäärät on palautettu oletuksiin.',
      amountSet:
        '{name}: roiskeita {min} - {max}, koko {size}%, osumasta {hit}%, liikkeestä {move}%.',
      imagesReset: 'Palattu yhdeksään oletuskuvaan.',
      imageDefault: '{slot}: oletuskuva palautettu.',
      imageOff: '{slot}: kytketty pois.',
      imageSet: '{slot}: käytössä on nyt oma kuvasi.',
      imagesAdded: 'Kuvia lisätty: {count}.',
      imageRemoved: 'Kuva poistettu.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Kaikki asetukset on palautettu oletuksiin.',
      journalRebuilt: 'Monisteet {help} ja {deck} luotiin uudelleen.',
    },
    ready: {
      body: 'Blood and Honor {version} on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    errors: {
      hint: 'Kirjoita !blood help, niin näet komennot.',
      gmOnly: 'Vain pelinjohtaja voi käyttää tätä komentoa.',
      noTokens: 'Valitse ensin yksi tai useampi token.',
      onOrOff: 'Anna on tai off.',
      badScope: 'Anna page, selected tai all.',
      badAmountName: '{name} ei ole määrä. Käytä arvoa light, moderate tai heavy.',
      badSet: 'Käytä komentoa set colour, set bleed tai set clear.',
      badColour:
        '{colour} ei ole väri. Käytä arvoa red, green, black, blue, purple, orange, yellow, white tai heksaväriä.',
      unknownCommand: 'Tuntematon komento: {command}.',
      levelsFull: 'Tasoja voi olla enintään {max}.',
      badLevel:
        'Taso tarvitsee prosenttiosuuden väliltä 1-100 ja määrän: light, moderate, heavy tai off.',
      levelExists: 'Kohdassa {percent}% on jo taso.',
      noSuchLevel: 'Tasoa {n} ei ole.',
      lastLevel: 'Viimeistä tasoa ei voi poistaa. Aseta sen sijaan sen määräksi off.',
      badAmount:
        'Ei muutettu. Roiskeet: 1-5, vähimmäismäärä enintään enimmäismäärän suuruinen. Koko: 25-300. Todennäköisyydet: 0-100. Vain kokonaislukuja.',
      badSlot: '{slot} ei ole kuvapaikka. Käytä arvoja spatter1 - spatter6 tai pool1 - pool3.',
      selectOneImage: 'Valitse kartalta yksi grafiikka tai anna kuvan osoite.',
      badAddress:
        'Tätä kuvaa ei voi käyttää. Sen on oltava Roll20-kirjastoon ladattu kuva (ei Marketplace-grafiikkaa eikä kuvaa toiselta sivustolta).',
      badKind: 'Anna spatter tai pool.',
      selectImages: 'Valitse kartalta yksi tai useampi grafiikka tai anna kuvan osoite.',
      imagesFull: 'Tämän tyyppisille kuville ei ole enää tilaa.',
      imageDuplicate: 'Kuva on jo luettelossa.',
      noSuchImage: 'Luettelossa ei ole kuvaa {n}.',
      unknownSetting: 'Tuntematon asetus: {setting}.',
      settingRejected: '{value} ei ole kelvollinen arvo asetukselle {setting}.',
    },
    deck: {
      subtitle: 'Komentopaneeli',
      menuTitle: 'Valikko',
      menuDesc: 'Valikko, kunkin sivun sisältö, asetukset ja ohje.',
      switchTitle: 'Kytkimet',
      switchDesc: 'Veri koko pelissä tai sivulla, jolla olet.',
      clearTitle: 'Tyhjennä',
      clearDesc: 'Poistaa veren sivultasi tai valittujen tokenien ympäriltä.',
      byHandTitle: 'Lisää verta käsin',
      byHandDesc: 'Valitse ensin tokenit. Vana seuraa viimeisintä liikettä.',
      selectedTitle: 'Valitut tokenit',
      selectedDesc: 'Valittujen tokenien hahmojen säännöt.',
      toolsTitle: 'Käyttöönotto',
      toolsDesc: 'Veritasot, määrät, kuvat ja monisteet.',
      footer: 'Täydelliset ohjeet ovat monisteessa {help}.',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Verta kartalle taistelun edetessä',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'Blood and Honor jättää kartalle verta itsestään, ilman komentoja: roiskeen, kun haavoittunut token saa osuman, vanan, kun se liikkuu, ja lammikon, kun sen osumapisteet putoavat nollaan. Veri on tavallista grafiikkaa karttatasolla, joten se pysyy siellä, minne se valui, kunnes poistat sen.',
      },
      quickStart: {
        heading: 'Pikaopas',
        steps: [
          'Asenna Mod. Oletusverikuvat ovat mukana, joten mitään ei tarvitse muokata.',
          'Pidä osumapisteet tokenin palkissa, jolle on annettu enimmäisarvo. Automaattinen-asetuksella seurataan palkkia, jota DeathTracker tai HealthColors käyttää; muuten palkkia 1.',
          'Vahingoita tokenia niin, että sillä on enintään puolet osumapisteistään, ja verta ilmestyy. Liikuta sitä, niin se jättää vanan. Pudota se nollaan, niin se jättää lammikon.',
          'Avaa valikko kirjoittamalla !blood: siellä voit poistaa verta ja säätää, kuka vuotaa verta, sekä tasoja, värejä ja kuvia.',
        ],
      },
      bleeding: {
        heading: 'Mikä vuotaa verta ja milloin',
        points: [
          'Verta vuotavat vain tokenitasolla olevat tokenit, joilla on osumapistearvo ja enimmäisarvo. Tyhjää palkkia ei koskaan tulkita nollaksi.',
          'Roiske: osumapisteet laskivat ja token on jollakin veritasolla. Mitä suurempi osuma, sitä suurempi roiske.',
          'Vana: token liikkui ollessaan jollakin veritasolla. Pisarat seuraavat sen kulkemaa reittiä välipisteineen.',
          'Lammikko: osumapisteet putosivat nollan yläpuolelta nollaan tai sen alle, kerran kutakin kaatumista kohden. DeathTrackerin kanssa lammikko voi odottaa, kunnes token on kuollut.',
          'Sen, kuka vuotaa verta, määrää asetus Kuka vuotaa verta: kaikki, vain pelaajat, vain NPC:t tai vain valitsemasi tokenit.',
          'Ensimmäisen tason yläpuolelle parannettu token lakkaa vuotamasta. Nollassa oleva token ei jätä vanaa.',
          'Veritahrojen koko seuraa tokenia: Suuri olento jättää suurempia tahroja.',
        ],
      },
      levels: {
        heading: 'Veritasot ja määrät',
        points: [
          'Taso on osuus osumapisteiden enimmäismäärästä yhdistettynä veren määrään. Oletukset: Kevyt 50%:ssa tai alle, Keskinen 30%:ssa, Runsas 10%:ssa ja lammikko nollassa.',
          'Muuta, lisää tai poista tasoja (yhdestä viiteen) Tasot-kortista tai komennolla !blood level.',
          'Myös Kevyt, Keskinen ja Runsas ovat säädettävissä: montako roisketta osumasta tulee, niiden koko, veren todennäköisyys osumasta ja vanan todennäköisyys liikkeestä. Katso Määrät-kortti tai !blood amount.',
          'Kun DeathTracker on asennettu, ensimmäinen taso voi alkaa DeathTrackerin Verinen-rajasta.',
        ],
      },
      clearing: {
        heading: 'Veren poistaminen',
        points: [
          'Tyhjennä sivu poistaa veren sivulta, jolla olet. Tyhjennä valittujen ympäriltä poistaa veren valittujen tokenien läheltä. Tyhjennä kaikki sivut poistaa kaiken.',
          'Kumoa viimeisin poistaa viimeisimmän osuman tai liikkeen veren.',
          'Jokaisella sivulla on yläraja (oletuksena 150). Rajan ylittyessä poistuvat ensin vanhimmat vanan pisarat, sitten roiskeet ja lopuksi lammikot.',
          'Verelle voi asettaa keston minuutteina, jonka jälkeen se katoaa itsestään.',
          'Käsin poistamaasi verta Mod ei enää seuraa. Verta voi siirtää, skaalata ja kiertää kuten mitä tahansa kartan grafiikkaa.',
          'Pelaajat eivät voi poistaa verta, ellet salli sitä asetuksissa; silloin !blood clear toimii sivulla, jolla he ovat.',
          'Combat Encounter Director 1.0.3 tai uudempi voi poistaa veren, kun se nollaa sivun tai lataa kohtaamisen.',
        ],
      },
      rules: {
        heading: 'Hahmon värit ja säännöt',
        points: [
          'Veren oletusväri on asetus: red, green, black, blue, purple, orange, yellow, white tai mikä tahansa heksaväri.',
          'Valitse tokenit ja aseta sääntö painikkeilla Veren väri, Vuotaa verta tai Ei vuoda koskaan. Sääntö tallennetaan hahmolle, joten hirviön jokainen kopio noudattaa sitä. Token, jolla ei ole hahmoa, pitää oman sääntönsä.',
          'Version 0.8 sanat tokenin pelinjohtajan muistiinpanoissa toimivat edelleen: noblood sekä bloodcolor_ ja sen perässä värin nimi.',
          'Kytke sivu pois, jos et halua sille verta, esimerkiksi kaupungissa tai maailmankartalla.',
          'Vana näyttää, minne haavoittunut olento meni. Jos se paljastaisi piilossa olevan hirviön, aseta Kuka vuotaa verta arvoon Vain pelaajat tai kytke sivu pois.',
        ],
      },
      images: {
        heading: 'Kuvat',
        points: [
          'Mukana on kuusi roiskekuvaa ja kolme lammikkokuvaa. Vanat käyttävät roiskeita.',
          'Jokainen tahra käännetään asetettaessa satunnaiseen kulmaan, joten sama kuva näyttää joka kerta erilaiselta.',
          'Jokaisen yhdeksästä voi korvata omalla kuvalla, palauttaa tai kytkeä pois Kuvat-kortista tai komennolla !blood image set.',
          'Oman kuvan käyttö: vedä se kartalle, valitse se ja paina Korvaa jättäen osoitteen tyhjäksi. Lisäkuvia voi lisätä samalla tavalla painikkeella Lisää valitut.',
          'Vain Roll20-kirjastoon ladattuja kuvia voi käyttää. Roll20 ei anna Modien sijoittaa Marketplace-grafiikkaa.',
          'Punainen veri käyttää punaisia kuvia sellaisinaan. Muut värit käyttävät tummanharmaata sarjaa, joka sävytetään. Omaa kuvaa käytetään jokaiselle värille, ja väri toimii sen sävynä.',
        ],
      },
      otherMods: {
        heading: 'Yhteistyö muiden Modien kanssa',
        points: [
          'DeathTracker 1.0 tai uudempi: Automaattinen-asetuksella käytetään samaa osumapistepalkkia; ensimmäinen veritaso voi seurata sen Verinen-rajaa; ja lammikko voidaan lisätä vasta, kun DeathTracker merkitsee tokenin kuolleeksi (pelaajahahmolla kolmen epäonnistuneen kuolemanpelastusheiton jälkeen).',
          'HealthColors: Automaattinen-asetuksella käytetään sen osumapistepalkkia, kun DeathTrackeria ei ole asennettu. HealthColors värittää tokenin, DeathTracker merkitsee sen ja Blood and Honor tahrii lattian.',
          'TokenMod ja SmartAoE: niiden muuttamat osumapisteet ja liikkeet huomataan heti.',
          'AlterBars ja muut Modit, jotka muuttavat palkkia ilmoittamatta siitä: niillä sivuilla, joilla pelaajat tai pelinjohtaja ovat, tokenien osumapisteet tarkistetaan uudelleen pian jokaisen Mod-komennon jälkeen. Tämän voi kytkeä pois asetuksista.',
          'Combat Encounter Director 1.0.3 tai uudempi: sivun nollaus ja kohtaamisen lataus voivat poistaa veren.',
        ],
      },
      commands: {
        heading: 'Komennot',
        intro:
          'Kaikki komennot on tarkoitettu pelinjohtajalle. Jokainen valikon painike suorittaa jonkin näistä.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        intro:
          'Muuta asetuksia Asetukset-kortista tai komennolla !blood config, jonka perään tulee nimi ja arvo. Ne voi asettaa myös Mod-sivulla ennen pelin alkua.',
        colKey: 'Asetus',
        colDesc: 'Mitä se tekee',
        rows: {
          language: 'Valikoiden, viestien ja monisteiden kieli.',
          enabled: 'Kaiken automaattisen veren pääkytkin.',
          hpBar:
            'Palkki, jossa osumapisteet ovat: auto, 1, 2 tai 3. auto seuraa DeathTrackeria, sitten HealthColorsia, sitten palkkia 1.',
          followBloodied:
            'Päällä: ensimmäinen veritaso alkaa DeathTrackerin Verinen-rajasta. Vaatii DeathTrackerin.',
          bleeders:
            'Kuka vuotaa verta: all, players, npcs tai selected (vain tokenit, jotka on merkitty komennolla set bleed on).',
          spatter: 'Roiskeita, kun jollakin veritasolla oleva token saa osuman.',
          trail: 'Vanoja, kun jollakin veritasolla oleva token liikkuu.',
          pool: 'Lammikko, kun tokenin osumapisteet putoavat nollaan.',
          trailSpacing:
            'Ruutuja pisaroiden välillä liikkeen varrella (1-10). Runsas verenvuoto puolittaa välin.',
          trailMax: 'Eniten pisaroita yhdestä liikkeestä (1-20).',
          poolOn:
            'Milloin lammikko lisätään: zero (0 osumapisteessä) tai dead (kun DeathTracker merkitsee tokenin kuolleeksi).',
          pageCap: 'Eniten verigrafiikoita yhdellä sivulla (10-500). Vanhimmat poistetaan ensin.',
          lifetime:
            'Minuutit, joiden jälkeen veri katoaa itsestään (0-1440). 0 säilyttää sen, kunnes se poistetaan.',
          colour: 'Veren oletusväri: värin nimi tai heksaväri.',
          playersClear: 'Saavatko pelaajat poistaa veren omalta sivultaan.',
          watch: 'Etsii osumapistemuutoksia, joista niitä tehneet Modit eivät ilmoita.',
          levels: 'Veritasot osuutena osumapisteiden enimmäismäärästä. Katso !blood level.',
          amounts: 'Mitä Kevyt, Keskinen ja Runsas tarkoittavat. Katso !blood amount.',
          images: 'Yhdeksän oletuskuvaa ja mahdolliset lisäkuvat. Katso !blood image.',
          showReadyMessage:
            'Kuiskataanko pelinjohtajalle kortti aina, kun Mod käynnistyy, painikkeineen valikkoon, Ohjeeseen, Asetuksiin ja Piilota latauksessa -toimintoon. Oletuksena pois.',
        },
      },
      api: {
        heading: 'Muille Modeille',
        intro:
          'Muut Modit voivat kutsua näitä BloodAndHonor-objektin funktioita. Mikään niistä ei heitä virhettä: virheellinen argumentti antaa arvon null, tyhjän luettelon tai 0.',
        colFunction: 'Funktio',
        colDesc: 'Mitä se tekee',
        rows: {
          spatter:
            'Lisää roiskeen tokenin kohdalle heti. Koko on prosenttiosuus tokenin leveydestä. Palauttaa grafiikan.',
          pool: 'Lisää lammikon tokenin alle heti. Palauttaa grafiikan.',
          trail: 'Lisää vanan pisteluettelon varrelle tai tokenin viimeisimmän liikkeen varrelle.',
          check:
            'Arvioi tokenin sen jälkeen, kun Modisi muutti sen osumapisteitä (Roll20 ei laukaise siitä tapahtumaa).',
          clear:
            'Poistaa veren sivulta, tokenin ympäriltä tai jokaiselta sivulta. Palauttaa lukumäärän.',
          count: 'Kuinka paljon verta sivulle on kirjattu.',
          isEnabled: 'Onko veri päällä pelissä tai sivulla.',
        },
      },
      upgrading: {
        heading: 'Siirtyminen versiosta 0.8',
        points: [
          'Skriptiä ei tarvitse muokata. Kuvat ovat mukana, ja osumapistepalkki on asetus.',
          '!clearblood on nyt !blood clear, ja se poistaa veren sen sijaan, että siirtäisi sen nurkkaan.',
          'Version 0.8 jättämän veren voit poistaa komennolla !blood clear all --sweep.',
          'noblood ja bloodcolor_ pelinjohtajan muistiinpanoissa toimivat edelleen. Värit vastaavat nyt nimiään.',
          'Lammikko lisätään kerran kutakin kaatumista kohden, ei jokaisesta muutoksesta nollassa.',
        ],
      },
      troubleshooting: {
        heading: 'Vianmääritys',
        points: [
          'Ei verta: tarkista, että Veri on päällä ja sivu on päällä, että tokenilla on arvo ja enimmäisarvo osumapistepalkissa ja että Kuka vuotaa verta kattaa sen. !blood status näyttää, mitä palkkia luetaan.',
          'Verta lisättiin, mutta sitä ei näy: paina Tuo eteen. Karttakuva voi piirtyä sellaisen veren päälle, joka on luotu ennen kuin kukaan avasi sivun.',
          'Liikaa verta: laske ylärajaa, aseta kesto tai pienennä todennäköisyyksiä Määrät-kortista.',
          'Toisen Modin tekemä vahinko ei jätä verta: varmista, että asetus Seuraa muiden Modien osumapistemuutoksia on päällä ja että token on sivulla, jolla sinä tai pelaajat olette.',
          'Omaa kuvaasi ei hyväksytä: sen on oltava ladattuna Roll20-kirjastoosi. Modit eivät voi käyttää Marketplace-grafiikkaa.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Valitse kieli Asetukset-kortista tai komennolla !blood config language, jonka perään tulee koodi.',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
        colLanguage: 'Kieli',
        colNative: 'Oma nimi',
        colCode: 'Koodi',
      },
      credits: {
        heading: 'Tekijät',
        original: 'Alkuperäinen tekijä',
        thread: 'Foorumiketju',
        patches: 'Korjaukset versioissa 0.8.1 ja 0.8.2:',
        maintainer: 'Versio 1.0:',
        support: 'Ilmoita ongelmista Roll20-foorumilla tai GitHubissa.',
      },
      footer: 'Jokaisen komennon painikkeet ovat monisteessa {deck}.',
    },
  };

  var localeFr = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Réglages',
      levels: 'Niveaux de sang',
      amounts: 'Quantités de sang',
      images: 'Images de sang',
      status: 'Blood and Honor - État',
      help: 'Blood and Honor - Commandes',
    },
    menu: {
      blood: 'Sang',
      page: 'Cette page : {page}',
      count: 'Sang sur cette page',
    },
    sections: {
      clear: 'Nettoyer le sang',
      byHand: 'Poser du sang sur les jetons sélectionnés',
      selected: 'Règles des jetons sélectionnés',
      setUp: 'Configuration',
      general: 'Général',
      hp: 'Points de vie',
      blood: 'Sang',
      limits: 'Limites',
    },
    buttons: {
      on: 'Actif',
      off: 'Inactif',
      turnOn: 'Activer',
      turnOff: 'Désactiver',
      bloodOn: 'Sang activé',
      bloodOff: 'Sang désactivé',
      pageOn: 'Page activée',
      pageOff: 'Page désactivée',
      clearPage: 'Nettoyer la page',
      clearSelected: 'Nettoyer autour de la sélection',
      clearAll: 'Nettoyer toutes les pages',
      cancel: 'Annuler',
      undo: 'Annuler le dernier',
      front: 'Mettre au premier plan',
      spatter: 'Éclabousser',
      pool: 'Flaque',
      trail: 'Traînée',
      colour: 'Couleur du sang',
      bleedOn: 'Saigne',
      bleedOff: 'Ne saigne jamais',
      clearRule: 'Effacer les règles',
      settings: 'Réglages',
      levels: 'Niveaux',
      amounts: 'Quantités',
      images: 'Images',
      status: 'État',
      help: 'Aide',
      menu: 'Menu',
      back: 'Retour',
      reset: 'Réinitialiser',
      rebuild: 'Recréer les documents',
      addLevel: 'Ajouter un niveau',
      replace: 'Changer',
      default: 'Par défaut',
      remove: 'Retirer',
      addSelected: 'Ajouter la sélection',
      hideReady: 'Masquer au chargement',
    },
    prompts: {
      clearAll: 'Retirer le sang de toutes les pages ?',
      amount: 'Quantité de sang',
      colour: 'Couleur du sang',
      reset: 'Remettre tous les réglages à leur valeur par défaut ?',
      percent: 'À ce % des points de vie maximum ou en dessous',
      address: "Adresse de l'image - laissez vide pour utiliser l'image sélectionnée",
      resetImages: 'Revenir aux neuf images par défaut ?',
    },
    choices: {
      defaultColour: 'Couleur par défaut',
      hpBar: {
        auto: 'Auto',
        bar: 'Barre {bar}',
        autoNow: 'Auto (barre {bar})',
      },
      bleeders: {
        all: 'Tout le monde',
        players: 'Joueurs uniquement',
        npcs: 'PNJ uniquement',
        selected: 'Jetons choisis uniquement',
      },
      poolOn: {
        zero: 'À 0 point de vie',
        dead: 'Quand DeathTracker indique la mort',
      },
      minutes: '{n} min',
      cells: '{n} cases',
    },
    colours: {
      red: 'Rouge',
      green: 'Vert',
      black: 'Noir',
      blue: 'Bleu',
      purple: 'Violet',
      orange: 'Orange',
      yellow: 'Jaune',
      white: 'Blanc',
    },
    amounts: {
      light: 'Léger',
      moderate: 'Modéré',
      heavy: 'Intense',
      off: 'Pas de sang',
    },
    amountFields: {
      min: "Minimum d'éclaboussures par coup",
      max: "Maximum d'éclaboussures par coup",
      size: "Taille de l'éclaboussure (% de la largeur du jeton)",
      hit: 'Chance de sang par coup',
      move: 'Chance de traînée par déplacement',
    },
    settings: {
      language: 'Langue',
      enabled: 'Sang',
      hpBar: 'Barre de points de vie',
      followBloodied: 'Commencer au seuil Ensanglanté de DeathTracker',
      bleeders: 'Qui saigne',
      spatter: 'Éclaboussure à chaque coup',
      trail: 'Traînée lors des déplacements',
      pool: 'Flaque quand le jeton tombe',
      trailSpacing: 'Espacement de la traînée (cases)',
      trailMax: 'Maximum de gouttes par déplacement',
      poolOn: 'Poser la flaque',
      pageCap: 'Maximum de sang par page',
      lifetime: 'Durée de vie du sang (minutes, 0 = permanent)',
      colour: 'Couleur du sang',
      playersClear: 'Les joueurs peuvent nettoyer le sang',
      watch: 'Surveiller les points de vie modifiés par les autres Mods',
      showReadyMessage: 'Afficher le message « prêt » au chargement',
    },
    notes: {
      barDefault:
        'Auto : aucune barre DeathTracker ou HealthColors trouvée, la barre 1 est donc utilisée.',
      barFrom: 'Auto : la barre utilisée par {mod}.',
      needsDeathTracker: 'Nécessite DeathTracker 1.0 ou plus récent.',
      levels:
        'Un jeton saigne dès que ses points de vie sont à un niveau ou en dessous. Le niveau le plus bas atteint fixe la quantité.',
      followBloodied:
        'Le premier niveau commence au seuil Ensanglanté de DeathTracker : {percent} %.',
      amounts:
        'Ce que signifient Léger, Modéré et Intense. Les tailles sont un pourcentage de la largeur du jeton.',
      images:
        "Remplacez une image par une adresse collée, ou sélectionnez une image sur la carte et appuyez sur Changer en laissant l'adresse vide.",
    },
    levels: {
      row: 'Niveau {n}',
      pool: 'Flaque',
      poolAt: 'à 0 point de vie',
      line: 'À {percent} % ou moins : {amount}',
    },
    images: {
      default: 'par défaut',
      replaced: 'remplacée',
      off: 'désactivée',
      extra: {
        spatter: "Images d'éclaboussure supplémentaires",
        pool: 'Images de flaque supplémentaires',
      },
      none: 'Aucune.',
      inUse: 'Images utilisées : {spatters} éclaboussures, {pools} flaques.',
    },
    status: {
      unnamedPage: 'Page sans nom',
      unnamed: 'Jeton sans nom',
      fromSetting: 'votre réglage',
      fromDefault: 'la valeur par défaut',
      bar: 'Barre {bar} (selon {from})',
      counts: 'Sang par page',
      countsNote:
        "Le nombre d'images de sang sur chaque page. Une page en garde {cap} au maximum ; les plus anciennes sont retirées en premier.",
      noBlood: 'Aucun sang nulle part.',
      pagesOff: 'Pages désactivées : {pages}',
      mods: 'Autres Mods trouvés',
      noMods: 'Aucun.',
    },
    help: {
      menu: 'Ouvrir le menu.',
      onOff: 'Activer ou désactiver le sang pour toute la partie.',
      page: 'Activer ou désactiver le sang pour la page où vous êtes.',
      clear:
        'Retirer le sang : sur votre page (par défaut), autour des jetons sélectionnés, ou sur toutes les pages. --sweep retire aussi le sang que le Mod ne suit plus et celui laissé par la version 0.8.',
      undo: 'Retirer le sang du dernier coup ou du dernier déplacement.',
      front: "Remettre le sang de votre page devant l'image de la carte.",
      spatter: 'Poser une éclaboussure sur chaque jeton sélectionné.',
      pool: 'Poser une flaque sous chaque jeton sélectionné.',
      trail: 'Poser une traînée le long du dernier déplacement de chaque jeton sélectionné.',
      setColour:
        'Fixer la couleur du sang des personnages des jetons sélectionnés : red, green, black, blue, purple, orange, yellow, white ou une couleur hexadécimale comme #3a7d2c.',
      setBleed:
        "Faire saigner les personnages des jetons sélectionnés, ou les empêcher de saigner. Quand Qui saigne vaut Jetons choisis uniquement, c'est ainsi qu'on les choisit.",
      setClear:
        'Retirer les règles de couleur et de saignement des personnages des jetons sélectionnés.',
      level:
        'Modifier un niveau de sang : son pourcentage des points de vie maximum et sa quantité.',
      levelManage: 'Ajouter un niveau, en retirer un, ou revenir aux niveaux par défaut.',
      amount:
        "Définir ce que signifie une quantité : minimum et maximum d'éclaboussures par coup (1-5), taille en pourcentage de la largeur du jeton (25-300), chance de sang par coup et chance de traînée par déplacement (0-100).",
      amountReset: 'Revenir aux quantités par défaut.',
      imageSet:
        "Changer l'une des neuf images par défaut (spatter1 à spatter6, pool1 à pool3), la rétablir ou la désactiver. Sans adresse, l'image sélectionnée est utilisée.",
      imageAdd:
        'Ajouter des images supplémentaires depuis une adresse ou depuis les images sélectionnées.',
      imageManage:
        'Afficher les images, retirer une image supplémentaire, ou revenir aux neuf images par défaut.',
      config: 'Afficher les réglages, ou en modifier un.',
      configReset: 'Remettre tous les réglages à leur valeur par défaut.',
      status:
        'Afficher le sang de chaque page, les niveaux, la barre de points de vie et les autres Mods trouvés.',
      journal: 'Recréer les documents Help et Panneau de commandes.',
      help: 'Afficher cette liste.',
      ids: 'Ajoutez --ids id1,id2 à une commande pour désigner des jetons au lieu de les sélectionner.',
    },
    messages: {
      readyHint:
        "Le sang se dépose sur la carte à mesure que les jetons sont blessés. Tapez <code>{command}</code> pour ouvrir le menu. Aucune configuration n'est nécessaire.",
      noImages:
        "Blood and Honor n'a aucune image à utiliser : toutes les images sont désactivées. Ouvrez !blood image list et rétablissez-en une.",
      cleared: 'Sang retiré : {count}.',
      undone: 'Sang retiré : {count}.',
      nothingToUndo: "Il n'y a rien à annuler.",
      front: 'Sang mis au premier plan : {count}.',
      ruleCleared: 'Règles effacées pour {names}.',
      bleedOn: '{names} : saignera.',
      bleedOff: '{names} : ne saignera jamais.',
      colourSet: 'Couleur du sang pour {names} : {colour}.',
      colourDefault: '{names} : couleur du sang par défaut désormais utilisée.',
      levelsReset: 'Les niveaux de sang sont revenus à leurs valeurs par défaut.',
      levelAdded: 'Niveau ajouté : à {percent} % ou moins, {amount}.',
      levelRemoved: 'Niveau {n} retiré.',
      levelSet: 'Niveau défini : à {percent} % ou moins, {amount}.',
      amountsReset: 'Les quantités de sang sont revenues à leurs valeurs par défaut.',
      amountSet:
        '{name} : {min} à {max} éclaboussures, taille {size} %, {hit} % par coup, {move} % par déplacement.',
      imagesReset: 'Retour aux neuf images par défaut.',
      imageDefault: '{slot} a retrouvé son image par défaut.',
      imageOff: '{slot} est désactivé.',
      imageSet: '{slot} utilise maintenant votre image.',
      imagesAdded: 'Images ajoutées : {count}.',
      imageRemoved: 'Image retirée.',
      settingChanged: '{setting} : {value}.',
      resetDone: 'Tous les réglages sont revenus à leur valeur par défaut.',
      journalRebuilt: 'Documents {help} et {deck} recréés.',
    },
    ready: {
      body: 'Blood and Honor {version} est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Réglages.",
    },
    errors: {
      hint: 'Tapez !blood help pour voir les commandes.',
      gmOnly: 'Seul le MJ peut utiliser cette commande.',
      noTokens: "Sélectionnez d'abord un ou plusieurs jetons.",
      onOrOff: 'Indiquez on ou off.',
      badScope: 'Indiquez page, selected ou all.',
      badAmountName: "{name} n'est pas une quantité. Utilisez light, moderate ou heavy.",
      badSet: 'Utilisez set colour, set bleed ou set clear.',
      badColour:
        "{colour} n'est pas une couleur. Utilisez red, green, black, blue, purple, orange, yellow, white ou une couleur hexadécimale.",
      unknownCommand: 'Commande inconnue : {command}.',
      levelsFull: 'Il ne peut pas y avoir plus de {max} niveaux.',
      badLevel:
        'Un niveau demande un pourcentage de 1 à 100 et une quantité : light, moderate, heavy ou off.',
      levelExists: 'Il existe déjà un niveau à {percent} %.',
      noSuchLevel: "Il n'y a pas de niveau {n}.",
      lastLevel: 'Le dernier niveau ne peut pas être retiré. Mettez plutôt sa quantité sur off.',
      badAmount:
        'Aucune modification. Éclaboussures : 1 à 5, le minimum ne dépassant pas le maximum. Taille : 25 à 300. Chances : 0 à 100. Nombres entiers uniquement.',
      badSlot:
        "{slot} n'est pas un emplacement d'image. Utilisez spatter1 à spatter6 ou pool1 à pool3.",
      selectOneImage: "Sélectionnez une image sur la carte, ou donnez une adresse d'image.",
      badAddress:
        "Cette image ne peut pas être utilisée. Elle doit avoir été téléversée dans une bibliothèque Roll20 (pas une illustration du Marketplace ni d'un autre site).",
      badKind: 'Indiquez spatter ou pool.',
      selectImages:
        "Sélectionnez une ou plusieurs images sur la carte, ou donnez une adresse d'image.",
      imagesFull: "Il n'y a plus de place pour d'autres images de ce type.",
      imageDuplicate: 'Cette image est déjà dans la liste.',
      noSuchImage: "Il n'y a pas d'image {n} dans cette liste.",
      unknownSetting: 'Réglage inconnu : {setting}.',
      settingRejected: "{value} n'est pas une valeur valide pour {setting}.",
    },
    deck: {
      subtitle: 'Panneau de commandes',
      menuTitle: 'Menu',
      menuDesc: "Le menu, ce qu'il y a sur chaque page, les réglages et l'aide.",
      switchTitle: 'Interrupteurs',
      switchDesc: 'Le sang pour toute la partie, ou pour la page où vous êtes.',
      clearTitle: 'Nettoyer',
      clearDesc: 'Retirer le sang de votre page ou autour des jetons sélectionnés.',
      byHandTitle: 'Poser du sang à la main',
      byHandDesc: "Sélectionnez d'abord des jetons. Une traînée suit le dernier déplacement.",
      selectedTitle: 'Jetons sélectionnés',
      selectedDesc: 'Règles des personnages des jetons sélectionnés.',
      toolsTitle: 'Configuration',
      toolsDesc: 'Niveaux de sang, quantités, images et documents.',
      footer: 'Les instructions complètes sont dans le document {help}.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Du sang sur la carte au fil du combat',
      overview: {
        heading: "Vue d'ensemble",
        body: "Blood and Honor laisse du sang sur la carte sans aucune commande : une éclaboussure quand un jeton blessé est touché, une traînée quand il se déplace, et une flaque quand il tombe à 0 point de vie. Le sang est fait d'images ordinaires sur le calque Carte, il reste donc là où il est tombé jusqu'à ce que vous le nettoyiez.",
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          "Installez le Mod. Des images de sang par défaut sont incluses, il n'y a donc rien à modifier.",
          'Placez les points de vie dans une barre de jeton qui a un maximum. En mode Auto, le Mod suit la barre utilisée par DeathTracker ou HealthColors ; à défaut, la barre 1.',
          'Blessez un jeton jusqu’à la moitié de ses points de vie ou moins et le sang apparaît. Déplacez-le et il laisse une traînée. Faites-le tomber à 0 et il laisse une flaque.',
          'Tapez !blood pour ouvrir le menu : vous pourrez y nettoyer le sang et régler qui saigne, les niveaux, les couleurs et les images.',
        ],
      },
      bleeding: {
        heading: 'Ce qui saigne, et quand',
        points: [
          'Seuls saignent les jetons du calque Objets et jetons qui ont une valeur de points de vie et un maximum. Une barre vide ne compte jamais comme 0.',
          'Éclaboussure : les points de vie ont baissé et le jeton est dans un niveau de sang. Plus le coup est fort, plus l’éclaboussure est grande.',
          "Traînée : le jeton s'est déplacé alors qu'il était dans un niveau de sang. Les gouttes suivent le chemin parcouru, points de passage compris.",
          "Flaque : les points de vie sont passés d'au-dessus de 0 à 0 ou moins, une seule fois par chute. Avec DeathTracker, la flaque peut attendre que le jeton soit mort.",
          'Qui saigne est un réglage : tout le monde, les joueurs uniquement, les PNJ uniquement, ou seulement les jetons que vous choisissez.',
          'Un jeton soigné au-dessus du premier niveau cesse de saigner. Un jeton à 0 ne laisse pas de traînée.',
          'La taille du sang suit celle du jeton : une créature de taille Grande laisse des taches plus grandes.',
        ],
      },
      levels: {
        heading: 'Niveaux et quantités de sang',
        points: [
          'Un niveau est une part des points de vie maximum et une quantité de sang. Par défaut : Léger à 50 % ou moins, Modéré à 30 %, Intense à 10 %, et une flaque à 0.',
          'Modifiez, ajoutez ou retirez des niveaux (de un à cinq) depuis la carte Niveaux ou avec !blood level.',
          "Léger, Modéré et Intense sont aussi des réglages : le nombre d'éclaboussures par coup, leur taille, la chance de sang par coup et la chance de traînée par déplacement. Voyez la carte Quantités ou !blood amount.",
          'Si DeathTracker est installé, le premier niveau peut commencer au seuil Ensanglanté de DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Nettoyer le sang',
        points: [
          'Nettoyer la page retire le sang de la page où vous êtes. Nettoyer autour de la sélection retire le sang près des jetons sélectionnés. Nettoyer toutes les pages retire tout.',
          'Annuler le dernier retire le sang du dernier coup ou du dernier déplacement.',
          "Chaque page a un plafond (150 par défaut). Au-delà du plafond, les gouttes de traînée les plus anciennes partent d'abord, puis les éclaboussures, puis les flaques.",
          'Une durée de vie en minutes peut être fixée, après laquelle le sang est retiré tout seul.',
          "Le sang supprimé à la main est simplement retiré du suivi. Le sang peut être déplacé, redimensionné et tourné comme n'importe quelle image de la carte.",
          'Les joueurs ne peuvent pas nettoyer le sang à moins que vous ne le permettiez dans les réglages ; !blood clear fonctionne alors pour la page où ils se trouvent.',
          'Combat Encounter Director 1.0.3 et plus récent peut nettoyer le sang quand il réinitialise une page ou charge une rencontre.',
        ],
      },
      rules: {
        heading: 'Couleurs et règles pour un personnage',
        points: [
          "La couleur du sang par défaut est un réglage : rouge, vert, noir, bleu, violet, orange, jaune, blanc ou n'importe quelle couleur hexadécimale.",
          "Sélectionnez des jetons et utilisez Couleur du sang, Saigne ou Ne saigne jamais pour fixer une règle. La règle est gardée pour le personnage, donc chaque exemplaire d'un monstre la suit. Un jeton sans personnage garde sa propre règle.",
          "Les mots de la version 0.8 dans les notes du MJ d'un jeton fonctionnent toujours : noblood, et bloodcolor_ suivi d'un nom de couleur.",
          'Désactivez une page pour ne plus y faire couler de sang, par exemple une ville ou une carte du monde.',
          'Une traînée montre où est allée une créature blessée. Si cela risque de trahir un monstre caché, réglez Qui saigne sur Joueurs uniquement ou désactivez la page.',
        ],
      },
      images: {
        heading: 'Images',
        points: [
          "Six images d'éclaboussure et trois images de flaque sont incluses. Les traînées utilisent les éclaboussures.",
          "Chaque marque est tournée selon un angle aléatoire lorsqu'elle est posée, de sorte que la même image paraît différente à chaque fois.",
          'Chacune des neuf peut être remplacée par votre propre image, rétablie ou désactivée, depuis la carte Images ou avec !blood image set.',
          "Pour utiliser vos propres illustrations : déposez l'image sur la carte, sélectionnez-la, et appuyez sur Changer en laissant l'adresse vide. Des images supplémentaires peuvent être ajoutées de la même façon avec Ajouter la sélection.",
          'Seules les images téléversées dans une bibliothèque Roll20 peuvent être utilisées. Roll20 ne laisse pas les Mods placer des illustrations du Marketplace.',
          'Le sang rouge utilise les images rouges telles quelles. Les autres couleurs utilisent un jeu gris foncé qui est teinté. Votre propre image sert pour toutes les couleurs, avec la couleur comme teinte.',
        ],
      },
      otherMods: {
        heading: "Fonctionnement avec d'autres Mods",
        points: [
          'DeathTracker 1.0 ou plus récent : sur Auto, la même barre de points de vie est utilisée ; le premier niveau de sang peut suivre son seuil Ensanglanté ; et la flaque peut être posée quand il marque un jeton comme mort (pour un personnage joueur, après trois jets de sauvegarde contre la mort ratés).',
          "HealthColors : sur Auto, sa barre de points de vie est utilisée quand DeathTracker n'est pas installé. HealthColors colore le jeton, DeathTracker le marque, Blood and Honor marque le sol.",
          "TokenMod et SmartAoE : les points de vie et les déplacements qu'ils modifient sont vus immédiatement.",
          'AlterBars et les autres Mods qui modifient une barre sans le signaler : les points de vie des jetons sur les pages où se trouvent les joueurs ou le MJ sont relus peu après chaque commande de Mod. Cela peut être désactivé dans les réglages.',
          "Combat Encounter Director 1.0.3 ou plus récent : la réinitialisation et le chargement d'une rencontre peuvent nettoyer le sang.",
        ],
      },
      commands: {
        heading: 'Commandes',
        intro:
          "Toutes les commandes sont réservées au MJ. Chaque bouton du menu lance l'une d'elles.",
        colCommand: 'Commande',
        colDesc: "Ce qu'elle fait",
      },
      settings: {
        heading: 'Réglages',
        intro:
          "Modifiez les réglages depuis la carte Réglages, ou avec !blood config suivi du nom et d'une valeur. Ils peuvent aussi être fixés sur la page du Mod avant le début de la partie.",
        colKey: 'Réglage',
        colDesc: "Ce qu'il fait",
        rows: {
          language: 'Langue des menus, des messages et des documents.',
          enabled: 'Interrupteur général de tout le sang automatique.',
          hpBar:
            'La barre qui contient les points de vie : auto, 1, 2 ou 3. Auto suit DeathTracker, puis HealthColors, puis la barre 1.',
          followBloodied:
            'On : le premier niveau de sang commence au seuil Ensanglanté de DeathTracker. Nécessite DeathTracker.',
          bleeders:
            'Qui saigne : all, players, npcs ou selected (seulement les jetons marqués avec set bleed on).',
          spatter: 'Des éclaboussures quand un jeton dans un niveau de sang est touché.',
          trail: 'Des traînées quand un jeton dans un niveau de sang se déplace.',
          pool: 'Une flaque quand un jeton tombe à 0 point de vie.',
          trailSpacing:
            "Cases entre les gouttes le long d'un déplacement (1 à 10). Un saignement abondant le divise par deux.",
          trailMax: 'Maximum de gouttes pour un déplacement (1 à 20).',
          poolOn:
            'Quand la flaque est posée : zero (à 0 point de vie) ou dead (quand DeathTracker marque le jeton comme mort).',
          pageCap:
            "Maximum d'images de sang sur une page (10 à 500). Les plus anciennes sont retirées d'abord.",
          lifetime:
            "Minutes avant que le sang soit retiré tout seul (0 à 1440). 0 le garde jusqu'au nettoyage.",
          colour: 'Couleur du sang par défaut : un nom de couleur ou une couleur hexadécimale.',
          playersClear: 'Si les joueurs peuvent nettoyer le sang de leur page.',
          watch:
            'Rechercher les changements de points de vie faits par des Mods qui ne les signalent pas.',
          levels: 'Niveaux de sang par part des points de vie maximum. Voir !blood level.',
          amounts: 'Ce que signifient Léger, Modéré et Intense. Voir !blood amount.',
          images: 'Les neuf images par défaut et les images supplémentaires. Voir !blood image.',
          showReadyMessage:
            "Si une carte est chuchotée au MJ à chaque démarrage du Mod, avec des boutons pour le menu, l'Aide, les Réglages et Masquer au chargement. Inactif par défaut.",
        },
      },
      api: {
        heading: 'Pour les autres Mods',
        intro:
          "Les autres Mods peuvent appeler ces fonctions sur l'objet BloodAndHonor. Aucune ne lève d'erreur : un mauvais argument donne null, une liste vide ou 0.",
        colFunction: 'Fonction',
        colDesc: "Ce qu'elle fait",
        rows: {
          spatter:
            "Poser tout de suite une éclaboussure sur un jeton. La taille est un pourcentage de la largeur du jeton. Renvoie l'image.",
          pool: "Poser tout de suite une flaque sous un jeton. Renvoie l'image.",
          trail:
            'Poser une traînée le long d’une liste de points, ou le long du dernier déplacement du jeton.',
          check:
            'Évaluer un jeton après que votre Mod a modifié ses points de vie (Roll20 ne déclenche aucun événement dans ce cas).',
          clear:
            "Retirer le sang d'une page, autour d'un jeton, ou de toutes les pages. Renvoie le nombre.",
          count: 'Quantité de sang enregistrée sur une page.',
          isEnabled: 'Si le sang est activé, pour la partie ou pour une page.',
        },
      },
      upgrading: {
        heading: 'En venant de la version 0.8',
        points: [
          "Il n'y a aucun script à modifier. Les images sont incluses, et la barre de points de vie est un réglage.",
          '!clearblood est maintenant !blood clear, et il supprime le sang au lieu de le déplacer dans le coin.',
          'Pour retirer le sang laissé par la 0.8, utilisez !blood clear all --sweep.',
          'noblood et bloodcolor_ dans les notes du MJ fonctionnent toujours. Les couleurs correspondent maintenant à leurs noms.',
          'Les flaques sont posées une fois par chute, et non à chaque changement à 0.',
        ],
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          "Pas de sang : vérifiez que Sang est activé et que la page est activée, que le jeton a une valeur et un maximum dans la barre de points de vie, et que Qui saigne l'inclut. !blood status montre quelle barre est lue.",
          "Le sang a été posé mais reste invisible : appuyez sur Mettre au premier plan. L'image de la carte peut être dessinée par-dessus le sang créé avant que quelqu'un ouvre la page.",
          'Trop de sang : baissez le plafond, fixez une durée de vie, ou baissez les chances sur la carte Quantités.',
          "Les dégâts d'un autre Mod ne laissent pas de sang : vérifiez que « Surveiller les points de vie modifiés par les autres Mods » est activé, et que le jeton est sur une page où vous ou les joueurs vous trouvez.",
          'Votre propre image est refusée : elle doit être téléversée dans votre bibliothèque Roll20. Les illustrations du Marketplace ne peuvent pas être utilisées par les Mods.',
        ],
      },
      languages: {
        heading: 'Langues',
        body: "Choisissez la langue dans la carte Réglages ou avec !blood config language suivi d'un code.",
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colLanguage: 'Langue',
        colNative: 'Nom dans la langue',
        colCode: 'Code',
      },
      credits: {
        heading: 'Crédits',
        original: 'Créé par',
        thread: 'Fil du forum',
        patches: 'Corrections des versions 0.8.1 et 0.8.2 par',
        maintainer: 'Version 1.0 par',
        support: 'Merci de signaler les problèmes sur le forum Roll20 ou sur GitHub.',
      },
      footer: 'Les boutons de chaque commande sont dans le document {deck}.',
    },
  };

  var localeDe = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Einstellungen',
      levels: 'Blutstufen',
      amounts: 'Blutmengen',
      images: 'Blutbilder',
      status: 'Blood and Honor - Status',
      help: 'Blood and Honor - Befehle',
    },
    menu: {
      blood: 'Blut',
      page: 'Diese Seite: {page}',
      count: 'Blut auf dieser Seite',
    },
    sections: {
      clear: 'Blut entfernen',
      byHand: 'Blut bei den ausgewählten Tokens legen',
      selected: 'Regeln für die ausgewählten Tokens',
      setUp: 'Einrichten',
      general: 'Allgemein',
      hp: 'Trefferpunkte',
      blood: 'Blut',
      limits: 'Grenzen',
    },
    buttons: {
      on: 'An',
      off: 'Aus',
      turnOn: 'Einschalten',
      turnOff: 'Ausschalten',
      bloodOn: 'Blut an',
      bloodOff: 'Blut aus',
      pageOn: 'Seite an',
      pageOff: 'Seite aus',
      clearPage: 'Seite säubern',
      clearSelected: 'Bei Auswahl säubern',
      clearAll: 'Alle Seiten säubern',
      cancel: 'Abbrechen',
      undo: 'Letztes rückgängig',
      front: 'In den Vordergrund',
      spatter: 'Spritzer',
      pool: 'Lache',
      trail: 'Spur',
      colour: 'Blutfarbe',
      bleedOn: 'Blutet',
      bleedOff: 'Blutet nie',
      clearRule: 'Regeln löschen',
      settings: 'Einstellungen',
      levels: 'Stufen',
      amounts: 'Mengen',
      images: 'Bilder',
      status: 'Status',
      help: 'Hilfe',
      menu: 'Menü',
      back: 'Zurück',
      reset: 'Auf Standard',
      rebuild: 'Handouts neu erstellen',
      addLevel: 'Stufe hinzufügen',
      replace: 'Ersetzen',
      default: 'Standard',
      remove: 'Entfernen',
      addSelected: 'Auswahl hinzufügen',
      hideReady: 'Beim Laden ausblenden',
    },
    prompts: {
      clearAll: 'Das Blut auf allen Seiten entfernen?',
      amount: 'Blutmenge',
      colour: 'Blutfarbe',
      reset: 'Alle Einstellungen auf den Standard zurücksetzen?',
      percent: 'Bei oder unter diesem %-Anteil der maximalen Trefferpunkte',
      address: 'Bildadresse - leer lassen für die ausgewählte Grafik',
      resetImages: 'Zurück zu den neun Standardbildern?',
    },
    choices: {
      defaultColour: 'Standardfarbe',
      hpBar: {
        auto: 'Auto',
        bar: 'Balken {bar}',
        autoNow: 'Auto (Balken {bar})',
      },
      bleeders: {
        all: 'Alle',
        players: 'Nur Spieler',
        npcs: 'Nur NSC',
        selected: 'Nur gewählte Tokens',
      },
      poolOn: {
        zero: 'Bei 0 Trefferpunkten',
        dead: 'Wenn DeathTracker „tot“ meldet',
      },
      minutes: '{n} Min.',
      cells: '{n} Felder',
    },
    colours: {
      red: 'Rot',
      green: 'Grün',
      black: 'Schwarz',
      blue: 'Blau',
      purple: 'Violett',
      orange: 'Orange',
      yellow: 'Gelb',
      white: 'Weiß',
    },
    amounts: {
      light: 'Leicht',
      moderate: 'Mittel',
      heavy: 'Stark',
      off: 'Kein Blut',
    },
    amountFields: {
      min: 'Mindestzahl Spritzer pro Treffer',
      max: 'Höchstzahl Spritzer pro Treffer',
      size: 'Spritzergröße (% der Token-Breite)',
      hit: 'Chance auf Blut pro Treffer',
      move: 'Chance auf eine Spur pro Bewegung',
    },
    settings: {
      language: 'Sprache',
      enabled: 'Blut',
      hpBar: 'Trefferpunkte-Balken',
      followBloodied: 'Bei „Angeschlagen“ von DeathTracker beginnen',
      bleeders: 'Wer blutet',
      spatter: 'Spritzer bei Treffer',
      trail: 'Spur bei Bewegung',
      pool: 'Lache beim Zusammenbrechen',
      trailSpacing: 'Abstand der Tropfen (Felder)',
      trailMax: 'Max. Tropfen pro Bewegung',
      poolOn: 'Lache legen',
      pageCap: 'Max. Blutgrafiken pro Seite',
      lifetime: 'Lebensdauer des Bluts (Minuten, 0 = behalten)',
      colour: 'Blutfarbe',
      playersClear: 'Spieler dürfen Blut entfernen',
      watch: 'Trefferpunkt-Änderungen anderer Mods beobachten',
      showReadyMessage: 'Bereit-Meldung beim Laden zeigen',
    },
    notes: {
      barDefault:
        'Auto: kein Balken von DeathTracker oder HealthColors gefunden, daher wird Balken 1 verwendet.',
      barFrom: 'Auto: der Balken, den {mod} verwendet.',
      needsDeathTracker: 'Benötigt DeathTracker 1.0 oder neuer.',
      levels:
        'Ein Token blutet, sobald seine Trefferpunkte bei oder unter einer Stufe liegen. Die niedrigste erreichte Stufe bestimmt die Menge.',
      followBloodied:
        'Die erste Stufe beginnt bei der Schwelle „Angeschlagen“ von DeathTracker: {percent}%.',
      amounts:
        'Was Leicht, Mittel und Stark bedeuten. Größen sind ein Prozentsatz der Token-Breite.',
      images:
        'Ersetze ein Bild durch eine eingefügte Adresse – oder wähle eine Grafik auf der Karte aus, lass die Adresse leer und drücke Ersetzen.',
    },
    levels: {
      row: 'Stufe {n}',
      pool: 'Lache',
      poolAt: 'bei 0 Trefferpunkten',
      line: 'Bei oder unter {percent}%: {amount}',
    },
    images: {
      default: 'Standard',
      replaced: 'ersetzt',
      off: 'aus',
      extra: {
        spatter: 'Weitere Spritzerbilder',
        pool: 'Weitere Lachenbilder',
      },
      none: 'Keine.',
      inUse: 'Verwendete Bilder: {spatters} Spritzer, {pools} Lachen.',
    },
    status: {
      unnamedPage: 'Unbenannte Seite',
      unnamed: 'Unbenannter Token',
      fromSetting: 'deiner Einstellung',
      fromDefault: 'dem Standard',
      bar: 'Balken {bar} (aus {from})',
      counts: 'Blut nach Seite',
      countsNote:
        'Die Anzahl der Blutbilder auf jeder Seite. Eine Seite behält höchstens {cap}; die ältesten werden zuerst entfernt.',
      noBlood: 'Nirgends Blut.',
      pagesOff: 'Ausgeschaltete Seiten: {pages}',
      mods: 'Gefundene andere Mods',
      noMods: 'Keine.',
    },
    help: {
      menu: 'Öffnet das Menü.',
      onOff: 'Schaltet Blut für das ganze Spiel an oder aus.',
      page: 'Schaltet Blut für die Seite, auf der du bist, an oder aus.',
      clear:
        'Entfernt Blut: auf deiner Seite (der Standard), um die ausgewählten Tokens oder auf allen Seiten. --sweep entfernt auch Blut, das nicht mehr verzeichnet ist, und Blut aus Version 0.8.',
      undo: 'Entfernt das Blut des letzten Treffers oder der letzten Bewegung.',
      front: 'Holt das Blut deiner Seite wieder vor das Kartenbild.',
      spatter: 'Legt einen Spritzer bei jedem ausgewählten Token.',
      pool: 'Legt eine Lache unter jeden ausgewählten Token.',
      trail: 'Legt eine Spur entlang der letzten Bewegung jedes ausgewählten Tokens.',
      setColour:
        'Legt die Blutfarbe der Charaktere der ausgewählten Tokens fest: red, green, black, blue, purple, orange, yellow, white oder eine Hex-Farbe wie #3a7d2c.',
      setBleed:
        'Lässt die Charaktere der ausgewählten Tokens bluten oder nie bluten. Steht „Wer blutet“ auf „Nur gewählte Tokens“, werden sie so gewählt.',
      setClear: 'Entfernt die Farb- und Blutungsregeln der Charaktere der ausgewählten Tokens.',
      level: 'Ändert eine Blutstufe: ihren Prozentsatz der maximalen Trefferpunkte und ihre Menge.',
      levelManage:
        'Fügt eine Stufe hinzu, entfernt eine oder stellt die Standardstufen wieder her.',
      amount:
        'Legt fest, was eine Menge bedeutet: Mindest- und Höchstzahl der Spritzer pro Treffer (1-5), Größe als Prozentsatz der Token-Breite (25-300), Chance auf Blut pro Treffer und Chance auf eine Spur pro Bewegung (0-100).',
      amountReset: 'Stellt die Standardmengen wieder her.',
      imageSet:
        'Ersetzt eines der neun Standardbilder (spatter1 bis spatter6, pool1 bis pool3), stellt es wieder her oder schaltet es aus. Ohne Adresse wird die ausgewählte Grafik verwendet.',
      imageAdd: 'Fügt weitere Bilder von einer Adresse oder aus den ausgewählten Grafiken hinzu.',
      imageManage:
        'Zeigt die Bilder, entfernt ein weiteres Bild oder stellt die neun Standardbilder wieder her.',
      config: 'Zeigt die Einstellungen oder ändert eine.',
      configReset: 'Setzt alle Einstellungen auf den Standard zurück.',
      status:
        'Zeigt das Blut auf jeder Seite, die Stufen, den Trefferpunkte-Balken und die gefundenen anderen Mods.',
      journal: 'Erstellt die Handouts Help und Command Deck neu.',
      help: 'Zeigt diese Liste.',
      ids: 'Hänge --ids id1,id2 an einen Befehl an, um Tokens zu benennen, statt sie auszuwählen.',
    },
    messages: {
      readyHint:
        'Blut wird auf die Karte gelegt, wenn Tokens verwundet werden. Gib <code>{command}</code> für das Menü ein. Es muss nichts eingerichtet werden.',
      noImages:
        'Blood and Honor hat keine Bilder zur Verfügung: jedes Bild ist ausgeschaltet. Öffne !blood image list und stelle eines wieder her.',
      cleared: 'Blut entfernt: {count}.',
      undone: 'Blut entfernt: {count}.',
      nothingToUndo: 'Es gibt nichts rückgängig zu machen.',
      front: 'Blut in den Vordergrund geholt: {count}.',
      ruleCleared: 'Regeln gelöscht für {names}.',
      bleedOn: '{names}: blutet.',
      bleedOff: '{names}: blutet nie.',
      colourSet: 'Blutfarbe für {names}: {colour}.',
      colourDefault: '{names}: jetzt mit der Standard-Blutfarbe.',
      levelsReset: 'Die Blutstufen sind wieder auf dem Standard.',
      levelAdded: 'Stufe hinzugefügt: bei oder unter {percent}%, {amount}.',
      levelRemoved: 'Stufe {n} entfernt.',
      levelSet: 'Stufe festgelegt: bei oder unter {percent}%, {amount}.',
      amountsReset: 'Die Blutmengen sind wieder auf dem Standard.',
      amountSet:
        '{name}: {min} bis {max} Spritzer, Größe {size}%, {hit}% bei einem Treffer, {move}% bei einer Bewegung.',
      imagesReset: 'Zurück zu den neun Standardbildern.',
      imageDefault: '{slot} hat wieder sein Standardbild.',
      imageOff: '{slot} ist ausgeschaltet.',
      imageSet: '{slot} verwendet jetzt dein Bild.',
      imagesAdded: 'Bilder hinzugefügt: {count}.',
      imageRemoved: 'Bild entfernt.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Alle Einstellungen sind wieder auf dem Standard.',
      journalRebuilt: 'Die Handouts {help} und {deck} wurden neu erstellt.',
    },
    ready: {
      body: 'Blood and Honor {version} ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    errors: {
      hint: 'Gib !blood help für die Befehle ein.',
      gmOnly: 'Nur der SL kann diesen Befehl verwenden.',
      noTokens: 'Wähle zuerst einen oder mehrere Tokens aus.',
      onOrOff: 'Gib on oder off an.',
      badScope: 'Gib page, selected oder all an.',
      badAmountName: '{name} ist keine Menge. Verwende light, moderate oder heavy.',
      badSet: 'Verwende set colour, set bleed oder set clear.',
      badColour:
        '{colour} ist keine Farbe. Verwende red, green, black, blue, purple, orange, yellow, white oder eine Hex-Farbe.',
      unknownCommand: 'Unbekannter Befehl: {command}.',
      levelsFull: 'Es kann höchstens {max} Stufen geben.',
      badLevel:
        'Eine Stufe braucht einen Prozentsatz von 1 bis 100 und eine Menge: light, moderate, heavy oder off.',
      levelExists: 'Bei {percent}% gibt es bereits eine Stufe.',
      noSuchLevel: 'Es gibt keine Stufe {n}.',
      lastLevel:
        'Die letzte Stufe kann nicht entfernt werden. Setze stattdessen ihre Menge auf off.',
      badAmount:
        'Nicht geändert. Spritzer: 1 bis 5, die Mindestzahl nicht über der Höchstzahl. Größe: 25 bis 300. Chancen: 0 bis 100. Nur ganze Zahlen.',
      badSlot: '{slot} ist kein Bildplatz. Verwende spatter1 bis spatter6 oder pool1 bis pool3.',
      selectOneImage: 'Wähle eine Grafik auf der Karte aus oder gib eine Bildadresse an.',
      badAddress:
        'Dieses Bild kann nicht verwendet werden. Es muss ein in eine Roll20-Bibliothek hochgeladenes Bild sein (keine Marketplace-Grafik und keine andere Website).',
      badKind: 'Gib spatter oder pool an.',
      selectImages:
        'Wähle eine oder mehrere Grafiken auf der Karte aus oder gib eine Bildadresse an.',
      imagesFull: 'Für weitere Bilder dieser Art ist kein Platz.',
      imageDuplicate: 'Dieses Bild ist bereits in der Liste.',
      noSuchImage: 'In dieser Liste gibt es kein Bild {n}.',
      unknownSetting: 'Unbekannte Einstellung: {setting}.',
      settingRejected: '{value} ist kein gültiger Wert für {setting}.',
    },
    deck: {
      subtitle: 'Command Deck',
      menuTitle: 'Menü',
      menuDesc: 'Das Menü, was auf jeder Seite liegt, die Einstellungen und die Hilfe.',
      switchTitle: 'Schalter',
      switchDesc: 'Blut für das ganze Spiel oder für die Seite, auf der du bist.',
      clearTitle: 'Säubern',
      clearDesc: 'Entfernt Blut von deiner Seite oder um die ausgewählten Tokens.',
      byHandTitle: 'Blut von Hand legen',
      byHandDesc: 'Wähle zuerst Tokens aus. Eine Spur folgt der letzten Bewegung.',
      selectedTitle: 'Ausgewählte Tokens',
      selectedDesc: 'Regeln für die Charaktere der ausgewählten Tokens.',
      toolsTitle: 'Einrichten',
      toolsDesc: 'Blutstufen, Mengen, Bilder und die Handouts.',
      footer: 'Die vollständige Anleitung steht im Handout {help}.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Blut auf der Karte, während der Kampf läuft',
      overview: {
        heading: 'Überblick',
        body: 'Blood and Honor hinterlässt Blut auf der Karte, ganz ohne Befehle: einen Spritzer, wenn ein verwundeter Token getroffen wird, eine Spur, wenn er sich bewegt, und eine Lache, wenn er auf 0 Trefferpunkte fällt. Das Blut besteht aus gewöhnlichen Grafiken auf der Kartenebene und bleibt daher liegen, bis du es entfernst.',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Installiere den Mod. Standard-Blutbilder sind enthalten, es gibt also nichts zu bearbeiten.',
          'Führe die Trefferpunkte in einem Token-Balken mit Maximum. Bei Auto wird der Balken verwendet, den DeathTracker oder HealthColors nutzt; sonst Balken 1.',
          'Bringe einen Token auf die Hälfte seiner Trefferpunkte oder weniger, und Blut erscheint. Bewege ihn, und er hinterlässt eine Spur. Bringe ihn auf 0, und er hinterlässt eine Lache.',
          'Gib !blood ein, um das Menü zu öffnen: Dort entfernst du Blut und legst fest, wer blutet, sowie Stufen, Farben und Bilder.',
        ],
      },
      bleeding: {
        heading: 'Was blutet, und wann',
        points: [
          'Nur Tokens auf der Token-Ebene mit einem Trefferpunktwert und einem Maximum bluten. Ein leerer Balken zählt nie als 0.',
          'Spritzer: Die Trefferpunkte sind gesunken, und der Token befindet sich in einer Blutstufe. Ein größerer Treffer ergibt einen größeren Spritzer.',
          'Spur: Der Token hat sich in einer Blutstufe bewegt. Die Tropfen folgen dem genommenen Weg, Wegpunkte eingeschlossen.',
          'Lache: Die Trefferpunkte sind von über 0 auf 0 oder darunter gefallen – einmal pro Sturz. Mit DeathTracker kann die Lache warten, bis der Token tot ist.',
          'Wer blutet, ist eine Einstellung: alle, nur Spieler, nur NSC oder nur die Tokens, die du wählst.',
          'Ein Token, der über die erste Stufe geheilt wird, hört auf zu bluten. Ein Token bei 0 hinterlässt keine Spur.',
          'Die Größe des Bluts richtet sich nach dem Token: Eine Kreatur der Größe Groß hinterlässt größere Flecken.',
        ],
      },
      levels: {
        heading: 'Blutstufen und Mengen',
        points: [
          'Eine Stufe ist ein Anteil der maximalen Trefferpunkte und eine Blutmenge. Die Standardwerte: Leicht bei 50% oder weniger, Mittel bei 30%, Stark bei 10% und eine Lache bei 0.',
          'Ändere, ergänze oder entferne Stufen (eine bis fünf) über die Karte Stufen oder mit !blood level.',
          'Leicht, Mittel und Stark sind ebenfalls Einstellungen: wie viele Spritzer ein Treffer ergibt, ihre Größe, die Chance auf Blut bei einem Treffer und die Chance auf eine Spur bei einer Bewegung. Siehe die Karte Mengen oder !blood amount.',
          'Ist DeathTracker installiert, kann die erste Stufe bei der Schwelle „Angeschlagen“ von DeathTracker beginnen.',
        ],
      },
      clearing: {
        heading: 'Blut entfernen',
        points: [
          'Seite säubern entfernt das Blut auf der Seite, auf der du bist. Bei Auswahl säubern entfernt das Blut nahe den ausgewählten Tokens. Alle Seiten säubern entfernt alles.',
          'Letztes rückgängig entfernt das Blut des letzten Treffers oder der letzten Bewegung.',
          'Jede Seite hat eine Obergrenze (standardmäßig 150). Darüber verschwinden zuerst die ältesten Tropfen der Spuren, dann Spritzer, dann Lachen.',
          'Es lässt sich eine Lebensdauer in Minuten festlegen, nach der Blut von selbst entfernt wird.',
          'Löschst du Blut von Hand, wird es sauber aus der Liste entfernt. Blut lässt sich wie jede Kartengrafik verschieben, skalieren und drehen.',
          'Spieler können kein Blut entfernen, es sei denn, du erlaubst es in den Einstellungen; dann wirkt !blood clear für die Seite, auf der sie sind.',
          'Combat Encounter Director 1.0.3 und neuer kann Blut entfernen, wenn es eine Seite zurücksetzt oder eine Begegnung lädt.',
        ],
      },
      rules: {
        heading: 'Farben und Regeln für einen Charakter',
        points: [
          'Die Standard-Blutfarbe ist eine Einstellung: red, green, black, blue, purple, orange, yellow, white oder eine beliebige Hex-Farbe.',
          'Wähle Tokens aus und verwende Blutfarbe, Blutet oder Blutet nie, um eine Regel festzulegen. Die Regel wird für den Charakter gespeichert, sodass jede Kopie eines Monsters ihr folgt. Ein Token ohne Charakter behält seine eigene Regel.',
          'Die Wörter aus Version 0.8 in den SL-Notizen eines Tokens funktionieren weiterhin: noblood sowie bloodcolor_ gefolgt von einem Farbnamen.',
          'Schalte eine Seite aus, um dort Blut zu verhindern, etwa für eine Stadt oder eine Weltkarte.',
          'Eine Spur zeigt, wohin eine verwundete Kreatur gegangen ist. Würde das ein verstecktes Monster verraten, stelle „Wer blutet“ auf „Nur Spieler“ oder schalte die Seite aus.',
        ],
      },
      images: {
        heading: 'Bilder',
        points: [
          'Sechs Spritzerbilder und drei Lachenbilder sind enthalten. Spuren verwenden die Spritzer.',
          'Jeder Fleck wird beim Legen in einen zufälligen Winkel gedreht, sodass dasselbe Bild jedes Mal anders aussieht.',
          'Jedes der neun lässt sich durch ein eigenes Bild ersetzen, wiederherstellen oder ausschalten, über die Karte Bilder oder mit !blood image set.',
          'Für eigene Grafiken: Lege sie auf die Karte, wähle sie aus und drücke Ersetzen, wobei die Adresse leer bleibt. Weitere Bilder lassen sich auf dieselbe Weise mit Auswahl hinzufügen ergänzen.',
          'Es können nur Bilder verwendet werden, die in eine Roll20-Bibliothek hochgeladen wurden. Roll20 erlaubt Mods nicht, Marketplace-Grafiken zu platzieren.',
          'Rotes Blut verwendet die roten Bilder unverändert. Andere Farben verwenden einen dunkelgrauen Satz, der eingefärbt wird. Ein eigenes Bild wird für jede Farbe verwendet, mit der Farbe als Tönung.',
        ],
      },
      otherMods: {
        heading: 'Zusammenspiel mit anderen Mods',
        points: [
          'DeathTracker 1.0 oder neuer: Bei Auto wird derselbe Trefferpunkte-Balken verwendet; die erste Blutstufe kann seiner Schwelle „Angeschlagen“ folgen; und die Lache kann gelegt werden, wenn er einen Token als tot markiert (bei einem Spielercharakter nach drei misslungenen Todesrettungswürfen).',
          'HealthColors: Bei Auto wird sein Trefferpunkte-Balken verwendet, wenn DeathTracker nicht installiert ist. HealthColors färbt den Token, DeathTracker markiert ihn, Blood and Honor markiert den Boden.',
          'TokenMod und SmartAoE: Trefferpunkte und Bewegungen, die sie ändern, werden sofort erkannt.',
          'AlterBars und andere Mods, die einen Balken ändern, ohne es zu melden: Die Trefferpunkte der Tokens auf den Seiten, auf denen Spieler oder der SL sind, werden kurz nach jedem Mod-Befehl erneut geprüft. Das lässt sich in den Einstellungen ausschalten.',
          'Combat Encounter Director 1.0.3 oder neuer: Zurücksetzen und das Laden einer Begegnung können das Blut entfernen.',
        ],
      },
      commands: {
        heading: 'Befehle',
        intro: 'Alle Befehle sind für den SL. Jede Schaltfläche im Menü führt einen davon aus.',
        colCommand: 'Befehl',
        colDesc: 'Was er bewirkt',
      },
      settings: {
        heading: 'Einstellungen',
        intro:
          'Ändere Einstellungen über die Karte Einstellungen oder mit !blood config gefolgt vom Namen und einem Wert. Sie lassen sich auch vor Spielbeginn auf der Mod-Seite festlegen.',
        colKey: 'Einstellung',
        colDesc: 'Was sie bewirkt',
        rows: {
          language: 'Sprache der Menüs, Meldungen und Handouts.',
          enabled: 'Hauptschalter für alles automatische Blut.',
          hpBar:
            'Der Balken mit den Trefferpunkten: auto, 1, 2 oder 3. Auto folgt DeathTracker, dann HealthColors, dann Balken 1.',
          followBloodied:
            'An: Die erste Blutstufe beginnt bei der Schwelle „Angeschlagen“ von DeathTracker. Benötigt DeathTracker.',
          bleeders:
            'Wer blutet: all, players, npcs oder selected (nur Tokens, die mit set bleed on markiert sind).',
          spatter: 'Spritzer, wenn ein Token in einer Blutstufe getroffen wird.',
          trail: 'Spuren, wenn sich ein Token in einer Blutstufe bewegt.',
          pool: 'Eine Lache, wenn ein Token auf 0 Trefferpunkte fällt.',
          trailSpacing:
            'Felder zwischen den Tropfen entlang einer Bewegung (1 bis 10). Starke Blutung halbiert den Abstand.',
          trailMax: 'Höchstzahl der Tropfen pro Bewegung (1 bis 20).',
          poolOn:
            'Wann die Lache gelegt wird: zero (bei 0 Trefferpunkten) oder dead (wenn DeathTracker den Token als tot markiert).',
          pageCap:
            'Höchstzahl der Blutgrafiken pro Seite (10 bis 500). Die ältesten werden zuerst entfernt.',
          lifetime:
            'Minuten, bis Blut von selbst entfernt wird (0 bis 1440). Bei 0 bleibt es, bis es entfernt wird.',
          colour: 'Standard-Blutfarbe: ein Farbname oder eine Hex-Farbe.',
          playersClear: 'Ob Spieler das Blut auf ihrer Seite entfernen dürfen.',
          watch: 'Sucht nach Trefferpunkt-Änderungen durch Mods, die diese nicht melden.',
          levels: 'Blutstufen nach Anteil der maximalen Trefferpunkte. Siehe !blood level.',
          amounts: 'Was Leicht, Mittel und Stark bedeuten. Siehe !blood amount.',
          images: 'Die neun Standardbilder und alle weiteren. Siehe !blood image.',
          showReadyMessage:
            'Ob dem SL bei jedem Start des Mods eine Karte zugeflüstert wird, mit Schaltflächen für das Menü, die Hilfe, die Einstellungen und Beim Laden ausblenden. Standardmäßig aus.',
        },
      },
      api: {
        heading: 'Für andere Mods',
        intro:
          'Andere Mods können diese Funktionen am Objekt BloodAndHonor aufrufen. Keine davon wirft einen Fehler: Ein ungültiges Argument ergibt null, eine leere Liste oder 0.',
        colFunction: 'Funktion',
        colDesc: 'Was sie bewirkt',
        rows: {
          spatter:
            'Legt sofort einen Spritzer bei einem Token. Die Größe ist ein Prozentsatz der Token-Breite. Gibt die Grafik zurück.',
          pool: 'Legt sofort eine Lache unter einen Token. Gibt die Grafik zurück.',
          trail:
            'Legt eine Spur entlang einer Liste von Punkten oder entlang der letzten Bewegung des Tokens.',
          check:
            'Beurteilt einen Token, nachdem dein Mod seine Trefferpunkte geändert hat (Roll20 löst dafür kein Ereignis aus).',
          clear:
            'Entfernt Blut von einer Seite, um einen Token oder von allen Seiten. Gibt die Anzahl zurück.',
          count: 'Wie viel Blut auf einer Seite verzeichnet ist.',
          isEnabled: 'Ob Blut an ist, für das Spiel oder für eine Seite.',
        },
      },
      upgrading: {
        heading: 'Umstieg von Version 0.8',
        points: [
          'Es gibt kein Skript zu bearbeiten. Bilder sind enthalten, und der Trefferpunkte-Balken ist eine Einstellung.',
          '!clearblood heißt jetzt !blood clear, und es löscht das Blut, statt es in die Ecke zu verschieben.',
          'Um Blut aus 0.8 zu entfernen, verwende !blood clear all --sweep.',
          'noblood und bloodcolor_ in den SL-Notizen funktionieren weiterhin. Die Farben entsprechen jetzt ihren Namen.',
          'Lachen werden einmal je Sturz gelegt, nicht bei jeder Änderung bei 0.',
        ],
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'Kein Blut: Prüfe, ob Blut an ist und die Seite an ist, ob der Token einen Wert und ein Maximum im Trefferpunkte-Balken hat und ob „Wer blutet“ ihn einschließt. !blood status zeigt, welcher Balken gelesen wird.',
          'Blut wurde gelegt, ist aber nicht zu sehen: Drücke In den Vordergrund. Das Kartenbild kann über Blut gezeichnet werden, das entstand, bevor jemand die Seite geöffnet hat.',
          'Zu viel Blut: Senke die Obergrenze, lege eine Lebensdauer fest oder senke die Chancen auf der Karte Mengen.',
          'Schaden durch einen anderen Mod hinterlässt kein Blut: Stelle sicher, dass „Trefferpunkt-Änderungen anderer Mods beobachten“ an ist und dass der Token auf einer Seite ist, auf der du oder die Spieler sind.',
          'Dein eigenes Bild wird abgelehnt: Es muss in deine Roll20-Bibliothek hochgeladen sein. Marketplace-Grafiken können von Mods nicht verwendet werden.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Wähle die Sprache in der Karte Einstellungen oder mit !blood config language gefolgt von einem Code.',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
        colLanguage: 'Sprache',
        colNative: 'Eigenname',
        colCode: 'Code',
      },
      credits: {
        heading: 'Mitwirkende',
        original: 'Erstellt von',
        thread: 'Forenbeitrag',
        patches: 'Korrekturen in 0.8.1 und 0.8.2 von',
        maintainer: 'Version 1.0 von',
        support: 'Bitte melde Probleme im Roll20-Forum oder auf GitHub.',
      },
      footer: 'Schaltflächen für jeden Befehl stehen im Handout {deck}.',
    },
  };

  var localeEl = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Ρυθμίσεις',
      levels: 'Επίπεδα αίματος',
      amounts: 'Ποσότητες αίματος',
      images: 'Εικόνες αίματος',
      status: 'Blood and Honor - Κατάσταση',
      help: 'Blood and Honor - Εντολές',
    },
    menu: {
      blood: 'Αίμα',
      page: 'Αυτή η σελίδα: {page}',
      count: 'Αίμα σε αυτή τη σελίδα',
    },
    sections: {
      clear: 'Καθαρισμός αίματος',
      byHand: 'Τοποθέτηση αίματος στα επιλεγμένα πιόνια',
      selected: 'Κανόνες για τα επιλεγμένα πιόνια',
      setUp: 'Ρύθμιση',
      general: 'Γενικά',
      hp: 'Πόντοι ζωής',
      blood: 'Αίμα',
      limits: 'Όρια',
    },
    buttons: {
      on: 'Ανοιχτό',
      off: 'Κλειστό',
      turnOn: 'Άνοιγμα',
      turnOff: 'Κλείσιμο',
      bloodOn: 'Αίμα ενεργό',
      bloodOff: 'Αίμα ανενεργό',
      pageOn: 'Σελίδα ενεργή',
      pageOff: 'Σελίδα ανενεργή',
      clearPage: 'Καθαρισμός σελίδας',
      clearSelected: 'Καθαρισμός γύρω από τα επιλεγμένα',
      clearAll: 'Καθαρισμός όλων των σελίδων',
      cancel: 'Άκυρο',
      undo: 'Αναίρεση τελευταίου',
      front: 'Μεταφορά μπροστά',
      spatter: 'Πιτσιλιά',
      pool: 'Λίμνη',
      trail: 'Ίχνος',
      colour: 'Χρώμα αίματος',
      bleedOn: 'Αιμορραγεί',
      bleedOff: 'Δεν αιμορραγεί ποτέ',
      clearRule: 'Διαγραφή κανόνων',
      settings: 'Ρυθμίσεις',
      levels: 'Επίπεδα',
      amounts: 'Ποσότητες',
      images: 'Εικόνες',
      status: 'Κατάσταση',
      help: 'Βοήθεια',
      menu: 'Μενού',
      back: 'Πίσω',
      reset: 'Επαναφορά',
      rebuild: 'Αναδημιουργία φυλλαδίων',
      addLevel: 'Προσθήκη επιπέδου',
      replace: 'Αλλαγή εικόνας',
      default: 'Αρχική',
      remove: 'Αφαίρεση',
      addSelected: 'Προσθήκη επιλεγμένων',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
    },
    prompts: {
      clearAll: 'Να αφαιρεθεί το αίμα από όλες τις σελίδες;',
      amount: 'Ποσότητα αίματος',
      colour: 'Χρώμα αίματος',
      reset: 'Να επανέλθουν όλες οι ρυθμίσεις στις προεπιλογές τους;',
      percent: 'Σε αυτό το % των μέγιστων πόντων ζωής ή χαμηλότερα',
      address: 'Διεύθυνση εικόνας - αφήστε την κενή για το επιλεγμένο γραφικό',
      resetImages: 'Επιστροφή στις εννέα προεπιλεγμένες εικόνες;',
    },
    choices: {
      defaultColour: 'Προεπιλεγμένο χρώμα',
      hpBar: {
        auto: 'Αυτόματα',
        bar: 'Μπάρα {bar}',
        autoNow: 'Αυτόματα (μπάρα {bar})',
      },
      bleeders: {
        all: 'Όλοι',
        players: 'Μόνο παίκτες',
        npcs: 'Μόνο NPC',
        selected: 'Μόνο τα επιλεγμένα πιόνια',
      },
      poolOn: {
        zero: 'Στους 0 πόντους ζωής',
        dead: 'Όταν το DeathTracker δηλώσει νεκρό',
      },
      minutes: '{n} λεπ.',
      cells: '{n} τετράγωνα',
    },
    colours: {
      red: 'Κόκκινο',
      green: 'Πράσινο',
      black: 'Μαύρο',
      blue: 'Μπλε',
      purple: 'Μοβ',
      orange: 'Πορτοκαλί',
      yellow: 'Κίτρινο',
      white: 'Λευκό',
    },
    amounts: {
      light: 'Ελαφριά',
      moderate: 'Μέτρια',
      heavy: 'Βαριά',
      off: 'Χωρίς αίμα',
    },
    amountFields: {
      min: 'Ελάχιστες πιτσιλιές ανά χτύπημα',
      max: 'Μέγιστες πιτσιλιές ανά χτύπημα',
      size: 'Μέγεθος πιτσιλιάς (% του πλάτους του πιονιού)',
      hit: 'Πιθανότητα αίματος σε χτύπημα',
      move: 'Πιθανότητα ίχνους σε μετακίνηση',
    },
    settings: {
      language: 'Γλώσσα',
      enabled: 'Αίμα',
      hpBar: 'Μπάρα πόντων ζωής',
      followBloodied: 'Έναρξη στο όριο «Αιμόφυρτος» του DeathTracker',
      bleeders: 'Ποιος αιμορραγεί',
      spatter: 'Πιτσιλιά στο χτύπημα',
      trail: 'Ίχνος στη μετακίνηση',
      pool: 'Λίμνη στην πτώση',
      trailSpacing: 'Απόσταση ίχνους (τετράγωνα)',
      trailMax: 'Μέγιστες σταγόνες από μία μετακίνηση',
      poolOn: 'Πότε μπαίνει η λίμνη',
      pageCap: 'Μέγιστο αίμα σε μια σελίδα',
      lifetime: 'Διάρκεια αίματος (λεπτά, 0 = μόνιμα)',
      colour: 'Χρώμα αίματος',
      playersClear: 'Οι παίκτες μπορούν να καθαρίζουν το αίμα',
      watch: 'Παρακολούθηση αλλαγών πόντων ζωής από άλλα Mod',
      showReadyMessage: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
    },
    notes: {
      barDefault:
        'Αυτόματα: δεν βρέθηκε μπάρα του DeathTracker ή του HealthColors, οπότε χρησιμοποιείται η μπάρα 1.',
      barFrom: 'Αυτόματα: η μπάρα που χρησιμοποιεί το {mod}.',
      needsDeathTracker: 'Απαιτεί DeathTracker 1.0 ή νεότερο.',
      levels:
        'Ένα πιόνι αιμορραγεί μόλις οι πόντοι ζωής του φτάσουν σε ένα επίπεδο ή πιο κάτω. Το χαμηλότερο επίπεδο που έχει φτάσει ορίζει την ποσότητα.',
      followBloodied: 'Το πρώτο επίπεδο ξεκινά στο όριο «Αιμόφυρτος» του DeathTracker: {percent}%.',
      amounts:
        'Τι σημαίνουν Ελαφριά, Μέτρια και Βαριά. Τα μεγέθη είναι ποσοστό του πλάτους του πιονιού.',
      images:
        'Αντικαταστήστε μια εικόνα επικολλώντας μια διεύθυνση ή επιλέξτε ένα γραφικό στον χάρτη και πατήστε Αλλαγή εικόνας αφήνοντας τη διεύθυνση κενή.',
    },
    levels: {
      row: 'Επίπεδο {n}',
      pool: 'Λίμνη',
      poolAt: 'στους 0 πόντους ζωής',
      line: 'Στο {percent}% ή χαμηλότερα: {amount}',
    },
    images: {
      default: 'προεπιλογή',
      replaced: 'αντικαταστάθηκε',
      off: 'ανενεργή',
      extra: {
        spatter: 'Επιπλέον εικόνες πιτσιλιάς',
        pool: 'Επιπλέον εικόνες λίμνης',
      },
      none: 'Καμία.',
      inUse: 'Εικόνες σε χρήση: {spatters} πιτσιλιές, {pools} λίμνες.',
    },
    status: {
      unnamedPage: 'Σελίδα χωρίς όνομα',
      unnamed: 'Πιόνι χωρίς όνομα',
      fromSetting: 'τη ρύθμισή σας',
      fromDefault: 'την προεπιλογή',
      bar: 'Μπάρα {bar} (από {from})',
      counts: 'Αίμα ανά σελίδα',
      countsNote:
        'Ο αριθμός των εικόνων αίματος σε κάθε σελίδα. Μια σελίδα κρατά το πολύ {cap}· οι παλαιότερες αφαιρούνται πρώτες.',
      noBlood: 'Δεν υπάρχει αίμα πουθενά.',
      pagesOff: 'Απενεργοποιημένες σελίδες: {pages}',
      mods: 'Άλλα Mod που βρέθηκαν',
      noMods: 'Κανένα.',
    },
    help: {
      menu: 'Ανοίγει το μενού.',
      onOff: 'Ενεργοποιεί ή απενεργοποιεί το αίμα για όλο το παιχνίδι.',
      page: 'Ενεργοποιεί ή απενεργοποιεί το αίμα για τη σελίδα στην οποία βρίσκεστε.',
      clear:
        'Αφαιρεί αίμα: από τη σελίδα σας (η προεπιλογή), γύρω από τα επιλεγμένα πιόνια ή από όλες τις σελίδες. Το --sweep αφαιρεί επίσης αίμα που έχει χαθεί από την καταγραφή και αίμα που άφησε η έκδοση 0.8.',
      undo: 'Αφαιρεί το αίμα από το τελευταίο χτύπημα ή την τελευταία μετακίνηση.',
      front: 'Φέρνει ξανά το αίμα της σελίδας σας μπροστά από την εικόνα του χάρτη.',
      spatter: 'Τοποθετεί μια πιτσιλιά σε κάθε επιλεγμένο πιόνι.',
      pool: 'Τοποθετεί μια λίμνη κάτω από κάθε επιλεγμένο πιόνι.',
      trail: 'Τοποθετεί ένα ίχνος κατά μήκος της τελευταίας μετακίνησης κάθε επιλεγμένου πιονιού.',
      setColour:
        'Ορίζει το χρώμα αίματος των χαρακτήρων των επιλεγμένων πιονιών: red, green, black, blue, purple, orange, yellow, white ή ένα δεκαεξαδικό χρώμα όπως #3a7d2c.',
      setBleed:
        'Κάνει τους χαρακτήρες των επιλεγμένων πιονιών να αιμορραγούν ή να μην αιμορραγούν ποτέ. Όταν το «Ποιος αιμορραγεί» είναι στο «Μόνο τα επιλεγμένα πιόνια», έτσι επιλέγονται.',
      setClear:
        'Αφαιρεί τους κανόνες χρώματος και αιμορραγίας των χαρακτήρων των επιλεγμένων πιονιών.',
      level:
        'Αλλάζει ένα επίπεδο αίματος: το ποσοστό του επί των μέγιστων πόντων ζωής και την ποσότητά του.',
      levelManage: 'Προσθέτει ένα επίπεδο, αφαιρεί ένα ή επιστρέφει στα προεπιλεγμένα επίπεδα.',
      amount:
        'Ορίζει τι σημαίνει μια ποσότητα: ελάχιστες και μέγιστες πιτσιλιές ανά χτύπημα (1-5), μέγεθος ως ποσοστό του πλάτους του πιονιού (25-300), πιθανότητα σε χτύπημα και πιθανότητα ίχνους σε μετακίνηση (0-100).',
      amountReset: 'Επιστρέφει στις προεπιλεγμένες ποσότητες.',
      imageSet:
        'Αντικαθιστά μία από τις εννέα προεπιλεγμένες εικόνες (spatter1 έως spatter6, pool1 έως pool3), την επαναφέρει ή την απενεργοποιεί. Χωρίς διεύθυνση, χρησιμοποιείται το επιλεγμένο γραφικό.',
      imageAdd: 'Προσθέτει επιπλέον εικόνες από μια διεύθυνση ή από τα επιλεγμένα γραφικά.',
      imageManage:
        'Εμφανίζει τις εικόνες, αφαιρεί μια επιπλέον εικόνα ή επιστρέφει στις εννέα προεπιλεγμένες.',
      config: 'Εμφανίζει τις ρυθμίσεις ή αλλάζει μία.',
      configReset: 'Επαναφέρει όλες τις ρυθμίσεις στις προεπιλογές τους.',
      status:
        'Εμφανίζει το αίμα σε κάθε σελίδα, τα επίπεδα, τη μπάρα πόντων ζωής και τα άλλα Mod που βρέθηκαν.',
      journal: 'Αναδημιουργεί τα φυλλάδια Help και Πίνακας εντολών.',
      help: 'Εμφανίζει αυτή τη λίστα.',
      ids: 'Προσθέστε --ids id1,id2 σε μια εντολή για να ορίσετε πιόνια με το id τους αντί να τα επιλέξετε.',
    },
    messages: {
      readyHint:
        'Το αίμα εμφανίζεται στον χάρτη καθώς τα πιόνια τραυματίζονται. Πληκτρολογήστε <code>{command}</code> για το μενού. Δεν χρειάζεται καμία ρύθμιση.',
      noImages:
        'Το Blood and Honor δεν έχει εικόνες να χρησιμοποιήσει: όλες οι εικόνες είναι απενεργοποιημένες. Ανοίξτε το !blood image list και επαναφέρετε μία.',
      cleared: 'Αίμα που αφαιρέθηκε: {count}.',
      undone: 'Αίμα που αφαιρέθηκε: {count}.',
      nothingToUndo: 'Δεν υπάρχει τίποτα για αναίρεση.',
      front: 'Αίμα που μεταφέρθηκε μπροστά: {count}.',
      ruleCleared: 'Οι κανόνες διαγράφηκαν για: {names}.',
      bleedOn: '{names}: αιμορραγεί.',
      bleedOff: '{names}: δεν αιμορραγεί ποτέ.',
      colourSet: 'Χρώμα αίματος για {names}: {colour}.',
      colourDefault: '{names}: πλέον με το προεπιλεγμένο χρώμα αίματος.',
      levelsReset: 'Τα επίπεδα αίματος επανήλθαν στις προεπιλογές τους.',
      levelAdded: 'Προστέθηκε επίπεδο: στο {percent}% ή χαμηλότερα, {amount}.',
      levelRemoved: 'Το επίπεδο {n} αφαιρέθηκε.',
      levelSet: 'Ορίστηκε επίπεδο: στο {percent}% ή χαμηλότερα, {amount}.',
      amountsReset: 'Οι ποσότητες αίματος επανήλθαν στις προεπιλογές τους.',
      amountSet:
        '{name}: {min} έως {max} πιτσιλιές, μέγεθος {size}%, {hit}% σε χτύπημα, {move}% σε μετακίνηση.',
      imagesReset: 'Επιστροφή στις εννέα προεπιλεγμένες εικόνες.',
      imageDefault: 'Το {slot} επανήλθε στην προεπιλεγμένη εικόνα του.',
      imageOff: 'Το {slot} είναι απενεργοποιημένο.',
      imageSet: 'Το {slot} χρησιμοποιεί πλέον τη δική σας εικόνα.',
      imagesAdded: 'Εικόνες που προστέθηκαν: {count}.',
      imageRemoved: 'Η εικόνα αφαιρέθηκε.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Όλες οι ρυθμίσεις επανήλθαν στις προεπιλογές τους.',
      journalRebuilt: 'Αναδημιουργήθηκαν τα φυλλάδια {help} και {deck}.',
    },
    ready: {
      body: 'Το Blood and Honor {version} είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    errors: {
      hint: 'Πληκτρολογήστε !blood help για τις εντολές.',
      gmOnly: 'Μόνο ο GM μπορεί να χρησιμοποιήσει αυτή την εντολή.',
      noTokens: 'Επιλέξτε πρώτα ένα ή περισσότερα πιόνια.',
      onOrOff: 'Γράψτε on ή off.',
      badScope: 'Γράψτε page, selected ή all.',
      badAmountName: 'Το {name} δεν είναι ποσότητα. Χρησιμοποιήστε light, moderate ή heavy.',
      badSet: 'Χρησιμοποιήστε set colour, set bleed ή set clear.',
      badColour:
        'Το {colour} δεν είναι χρώμα. Χρησιμοποιήστε red, green, black, blue, purple, orange, yellow, white ή ένα δεκαεξαδικό χρώμα.',
      unknownCommand: 'Άγνωστη εντολή: {command}.',
      levelsFull: 'Δεν μπορούν να υπάρχουν περισσότερα από {max} επίπεδα.',
      badLevel:
        'Ένα επίπεδο χρειάζεται ποσοστό από 1 έως 100 και μια ποσότητα: light, moderate, heavy ή off.',
      levelExists: 'Υπάρχει ήδη επίπεδο στο {percent}%.',
      noSuchLevel: 'Δεν υπάρχει επίπεδο {n}.',
      lastLevel:
        'Το τελευταίο επίπεδο δεν μπορεί να αφαιρεθεί. Ορίστε καλύτερα την ποσότητά του σε off.',
      badAmount:
        'Δεν άλλαξε. Πιτσιλιές: 1 έως 5, οι ελάχιστες όχι περισσότερες από τις μέγιστες. Μέγεθος: 25 έως 300. Πιθανότητες: 0 έως 100. Μόνο ακέραιοι αριθμοί.',
      badSlot:
        'Το {slot} δεν είναι θέση εικόνας. Χρησιμοποιήστε spatter1 έως spatter6 ή pool1 έως pool3.',
      selectOneImage: 'Επιλέξτε ένα γραφικό στον χάρτη ή δώστε μια διεύθυνση εικόνας.',
      badAddress:
        'Αυτή η εικόνα δεν μπορεί να χρησιμοποιηθεί. Πρέπει να είναι εικόνα ανεβασμένη σε βιβλιοθήκη του Roll20 (όχι γραφικά του Marketplace ή άλλου ιστότοπου).',
      badKind: 'Γράψτε spatter ή pool.',
      selectImages: 'Επιλέξτε ένα ή περισσότερα γραφικά στον χάρτη ή δώστε μια διεύθυνση εικόνας.',
      imagesFull: 'Δεν υπάρχει χώρος για περισσότερες εικόνες αυτού του είδους.',
      imageDuplicate: 'Αυτή η εικόνα υπάρχει ήδη στη λίστα.',
      noSuchImage: 'Δεν υπάρχει εικόνα {n} σε αυτή τη λίστα.',
      unknownSetting: 'Άγνωστη ρύθμιση: {setting}.',
      settingRejected: 'Το {value} δεν είναι έγκυρη τιμή για τη ρύθμιση {setting}.',
    },
    deck: {
      subtitle: 'Πίνακας εντολών',
      menuTitle: 'Μενού',
      menuDesc: 'Το μενού, τι υπάρχει σε κάθε σελίδα, οι ρυθμίσεις και η βοήθεια.',
      switchTitle: 'Διακόπτες',
      switchDesc: 'Αίμα για όλο το παιχνίδι ή για τη σελίδα στην οποία βρίσκεστε.',
      clearTitle: 'Καθαρισμός',
      clearDesc: 'Αφαιρεί αίμα από τη σελίδα σας ή γύρω από τα επιλεγμένα πιόνια.',
      byHandTitle: 'Τοποθέτηση αίματος με το χέρι',
      byHandDesc: 'Επιλέξτε πρώτα πιόνια. Το ίχνος ακολουθεί την τελευταία μετακίνηση.',
      selectedTitle: 'Επιλεγμένα πιόνια',
      selectedDesc: 'Κανόνες για τους χαρακτήρες των επιλεγμένων πιονιών.',
      toolsTitle: 'Ρύθμιση',
      toolsDesc: 'Επίπεδα αίματος, ποσότητες, εικόνες και τα φυλλάδια.',
      footer: 'Οι πλήρεις οδηγίες βρίσκονται στο φυλλάδιο {help}.',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Αίμα στον χάρτη όσο εξελίσσεται η μάχη',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το Blood and Honor αφήνει αίμα στον χάρτη χωρίς να χρειάζεται καμία εντολή: μια πιτσιλιά όταν ένα τραυματισμένο πιόνι δέχεται χτύπημα, ένα ίχνος όταν μετακινείται και μια λίμνη όταν πέφτει στους 0 πόντους ζωής. Το αίμα είναι απλά γραφικά στο επίπεδο του χάρτη, οπότε μένει εκεί που χύθηκε μέχρι να το καθαρίσετε.',
      },
      quickStart: {
        heading: 'Γρήγορη εκκίνηση',
        steps: [
          'Εγκαταστήστε το Mod. Οι προεπιλεγμένες εικόνες αίματος περιλαμβάνονται, οπότε δεν χρειάζεται να επεξεργαστείτε τίποτα.',
          'Κρατήστε τους πόντους ζωής σε μια μπάρα του πιονιού που έχει μέγιστη τιμή. Στο Αυτόματα, χρησιμοποιείται η μπάρα του DeathTracker ή του HealthColors· αλλιώς η μπάρα 1.',
          'Ρίξτε ένα πιόνι στους μισούς πόντους ζωής του ή λιγότερους και θα εμφανιστεί αίμα. Μετακινήστε το και θα αφήσει ίχνος. Ρίξτε το στο 0 και θα αφήσει λίμνη.',
          'Πληκτρολογήστε !blood για το μενού: εκεί καθαρίζετε το αίμα και ορίζετε ποιος αιμορραγεί, τα επίπεδα, τα χρώματα και τις εικόνες.',
        ],
      },
      bleeding: {
        heading: 'Τι αιμορραγεί και πότε',
        points: [
          'Αιμορραγούν μόνο τα πιόνια στο επίπεδο των πιονιών που έχουν τιμή πόντων ζωής και μέγιστη τιμή. Μια κενή μπάρα δεν θεωρείται ποτέ 0.',
          'Πιτσιλιά: οι πόντοι ζωής έπεσαν και το πιόνι βρίσκεται σε κάποιο επίπεδο αίματος. Όσο μεγαλύτερο το χτύπημα, τόσο μεγαλύτερη η πιτσιλιά.',
          'Ίχνος: το πιόνι μετακινήθηκε ενώ βρισκόταν σε κάποιο επίπεδο αίματος. Οι σταγόνες ακολουθούν τη διαδρομή του, μαζί με τα ενδιάμεσα σημεία.',
          'Λίμνη: οι πόντοι ζωής έπεσαν από πάνω από 0 στο 0 ή πιο κάτω, μία φορά για κάθε πτώση. Με το DeathTracker, η λίμνη μπορεί να περιμένει μέχρι να πεθάνει το πιόνι.',
          'Ποιος αιμορραγεί το ορίζει η ρύθμιση «Ποιος αιμορραγεί»: όλοι, μόνο παίκτες, μόνο NPC ή μόνο τα πιόνια που επιλέγετε.',
          'Ένα πιόνι που θεραπεύεται πάνω από το πρώτο επίπεδο σταματά να αιμορραγεί. Ένα πιόνι στο 0 δεν αφήνει ίχνος.',
          'Το μέγεθος των κηλίδων ακολουθεί το πιόνι: ένα Μεγάλο πλάσμα αφήνει μεγαλύτερες κηλίδες.',
        ],
      },
      levels: {
        heading: 'Επίπεδα και ποσότητες αίματος',
        points: [
          'Ένα επίπεδο είναι ένα ποσοστό των μέγιστων πόντων ζωής μαζί με μια ποσότητα αίματος. Οι προεπιλογές: Ελαφριά στο 50% ή χαμηλότερα, Μέτρια στο 30%, Βαριά στο 10% και μια λίμνη στο 0.',
          'Αλλάξτε, προσθέστε ή αφαιρέστε επίπεδα (ένα έως πέντε) από την κάρτα Επίπεδα ή με το !blood level.',
          'Και οι Ελαφριά, Μέτρια και Βαριά ρυθμίζονται: πόσες πιτσιλιές δίνει ένα χτύπημα, το μέγεθός τους, η πιθανότητα αίματος σε χτύπημα και η πιθανότητα ίχνους σε μετακίνηση. Δείτε την κάρτα Ποσότητες ή το !blood amount.',
          'Με εγκατεστημένο το DeathTracker, το πρώτο επίπεδο μπορεί να ξεκινά στο όριο «Αιμόφυρτος» του.',
        ],
      },
      clearing: {
        heading: 'Καθαρισμός αίματος',
        points: [
          'Το Καθαρισμός σελίδας αφαιρεί το αίμα από τη σελίδα στην οποία βρίσκεστε. Το Καθαρισμός γύρω από τα επιλεγμένα αφαιρεί το αίμα κοντά στα επιλεγμένα πιόνια. Το Καθαρισμός όλων των σελίδων αφαιρεί τα πάντα.',
          'Το Αναίρεση τελευταίου αφαιρεί το αίμα από το τελευταίο χτύπημα ή την τελευταία μετακίνηση.',
          'Κάθε σελίδα έχει ένα όριο (150 από προεπιλογή). Πάνω από το όριο, φεύγουν πρώτα οι παλαιότερες σταγόνες ίχνους, μετά οι πιτσιλιές και τελευταίες οι λίμνες.',
          'Μπορείτε να ορίσετε διάρκεια σε λεπτά, μετά την οποία το αίμα εξαφανίζεται από μόνο του.',
          'Όταν διαγράφετε αίμα με το χέρι, το Mod απλώς σταματά να το παρακολουθεί.Το αίμα μετακινείται, αλλάζει μέγεθος και περιστρέφεται όπως κάθε γραφικό του χάρτη.',
          'Οι παίκτες δεν μπορούν να καθαρίσουν αίμα εκτός αν το επιτρέψετε στις ρυθμίσεις· τότε το !blood clear λειτουργεί για τη σελίδα στην οποία βρίσκονται.',
          'Το Combat Encounter Director 1.0.3 και νεότερο μπορεί να καθαρίζει το αίμα όταν επαναφέρει μια σελίδα ή φορτώνει μια συνάντηση.',
        ],
      },
      rules: {
        heading: 'Χρώματα και κανόνες για έναν χαρακτήρα',
        points: [
          'Το προεπιλεγμένο χρώμα αίματος είναι ρύθμιση: red, green, black, blue, purple, orange, yellow, white ή οποιοδήποτε δεκαεξαδικό χρώμα.',
          'Επιλέξτε πιόνια και πατήστε Χρώμα αίματος, Αιμορραγεί ή Δεν αιμορραγεί ποτέ για να ορίσετε έναν κανόνα. Ο κανόνας αποθηκεύεται στον χαρακτήρα, οπότε τον ακολουθεί κάθε αντίγραφο ενός τέρατος. Ένα πιόνι χωρίς χαρακτήρα κρατά τον δικό του κανόνα.',
          'Οι λέξεις της έκδοσης 0.8 στις σημειώσεις GM ενός πιονιού εξακολουθούν να λειτουργούν: noblood, και bloodcolor_ ακολουθούμενο από ένα όνομα χρώματος.',
          'Απενεργοποιήστε μια σελίδα όπου δεν θέλετε αίμα, για παράδειγμα μια πόλη ή έναν χάρτη του κόσμου.',
          'Ένα ίχνος δείχνει πού πήγε ένα τραυματισμένο πλάσμα. Αν αυτό θα πρόδιδε ένα κρυμμένο τέρας, ορίστε το «Ποιος αιμορραγεί» σε «Μόνο παίκτες» ή απενεργοποιήστε τη σελίδα.',
        ],
      },
      images: {
        heading: 'Εικόνες',
        points: [
          'Περιλαμβάνονται έξι εικόνες πιτσιλιάς και τρεις εικόνες λίμνης. Τα ίχνη χρησιμοποιούν τις πιτσιλιές.',
          'Κάθε κηλίδα περιστρέφεται σε τυχαία γωνία όταν τοποθετείται, ώστε η ίδια εικόνα να φαίνεται διαφορετική κάθε φορά.',
          'Καθεμία από τις εννέα μπορεί να αντικατασταθεί με δική σας εικόνα, να επαναφερθεί ή να απενεργοποιηθεί, από την κάρτα Εικόνες ή με το !blood image set.',
          'Για να χρησιμοποιήσετε δικά σας γραφικά: σύρετέ τα στον χάρτη, επιλέξτε τα και πατήστε Αλλαγή εικόνας αφήνοντας τη διεύθυνση κενή. Με τον ίδιο τρόπο προσθέτετε επιπλέον εικόνες με το Προσθήκη επιλεγμένων.',
          'Μπορούν να χρησιμοποιηθούν μόνο εικόνες ανεβασμένες σε βιβλιοθήκη του Roll20. Το Roll20 δεν επιτρέπει στα Mod να τοποθετούν γραφικά του Marketplace.',
          'Το κόκκινο αίμα χρησιμοποιεί τις κόκκινες εικόνες ως έχουν. Τα άλλα χρώματα χρησιμοποιούν ένα σκούρο γκρι σετ που χρωματίζεται. Μια δική σας εικόνα χρησιμοποιείται για κάθε χρώμα, με το χρώμα ως απόχρωση.',
        ],
      },
      otherMods: {
        heading: 'Συνεργασία με άλλα Mod',
        points: [
          'DeathTracker 1.0 ή νεότερο: στο Αυτόματα χρησιμοποιείται η ίδια μπάρα πόντων ζωής· το πρώτο επίπεδο αίματος μπορεί να ακολουθεί το όριο «Αιμόφυρτος» του· και η λίμνη μπορεί να μπαίνει όταν σημειώνει ένα πιόνι ως νεκρό (για χαρακτήρα παίκτη, μετά από τρεις αποτυχημένες ρίψεις διάσωσης θανάτου).',
          'HealthColors: στο Αυτόματα χρησιμοποιείται η δική του μπάρα πόντων ζωής όταν το DeathTracker δεν είναι εγκατεστημένο. Το HealthColors χρωματίζει το πιόνι, το DeathTracker το σημαδεύει και το Blood and Honor λερώνει το πάτωμα.',
          'TokenMod και SmartAoE: οι πόντοι ζωής και οι μετακινήσεις που αλλάζουν γίνονται αντιληπτά αμέσως.',
          'AlterBars και άλλα Mod που αλλάζουν μια μπάρα χωρίς να το δηλώνουν: οι πόντοι ζωής των πιονιών στις σελίδες όπου βρίσκονται οι παίκτες ή ο GM ελέγχονται ξανά λίγο μετά από κάθε εντολή Mod. Αυτό μπορεί να απενεργοποιηθεί στις ρυθμίσεις.',
          'Combat Encounter Director 1.0.3 ή νεότερο: η επαναφορά σελίδας και η φόρτωση συνάντησης μπορούν να καθαρίσουν το αίμα.',
        ],
      },
      commands: {
        heading: 'Εντολές',
        intro: 'Όλες οι εντολές είναι για τον GM. Κάθε κουμπί του μενού εκτελεί μία από αυτές.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro:
          'Αλλάξτε τις ρυθμίσεις από την κάρτα Ρυθμίσεις ή με το !blood config ακολουθούμενο από το όνομα και μια τιμή. Μπορούν επίσης να οριστούν στη σελίδα του Mod πριν ξεκινήσει το παιχνίδι.',
        colKey: 'Ρύθμιση',
        colDesc: 'Τι κάνει',
        rows: {
          language: 'Γλώσσα των μενού, των μηνυμάτων και των φυλλαδίων.',
          enabled: 'Γενικός διακόπτης για όλο το αυτόματο αίμα.',
          hpBar:
            'Η μπάρα που κρατά τους πόντους ζωής: auto, 1, 2 ή 3. Το auto ακολουθεί το DeathTracker, μετά το HealthColors, μετά τη μπάρα 1.',
          followBloodied:
            'Ανοιχτό: το πρώτο επίπεδο αίματος ξεκινά στο όριο «Αιμόφυρτος» του DeathTracker. Απαιτεί DeathTracker.',
          bleeders:
            'Ποιος αιμορραγεί: all, players, npcs ή selected (μόνο πιόνια σημειωμένα με set bleed on).',
          spatter:
            'Πιτσιλιές όταν δέχεται χτύπημα ένα πιόνι που βρίσκεται σε κάποιο επίπεδο αίματος.',
          trail: 'Ίχνη όταν μετακινείται ένα πιόνι που βρίσκεται σε κάποιο επίπεδο αίματος.',
          pool: 'Μια λίμνη όταν ένα πιόνι πέφτει στους 0 πόντους ζωής.',
          trailSpacing:
            'Τετράγωνα ανάμεσα στις σταγόνες κατά μήκος μιας μετακίνησης (1 έως 10). Η βαριά αιμορραγία τα μειώνει στο μισό.',
          trailMax: 'Μέγιστες σταγόνες από μία μετακίνηση (1 έως 20).',
          poolOn:
            'Πότε μπαίνει η λίμνη: zero (στους 0 πόντους ζωής) ή dead (όταν το DeathTracker σημειώνει το πιόνι ως νεκρό).',
          pageCap:
            'Μέγιστα γραφικά αίματος σε μια σελίδα (10 έως 500). Τα παλαιότερα αφαιρούνται πρώτα.',
          lifetime:
            'Λεπτά μέχρι το αίμα να εξαφανιστεί από μόνο του (0 έως 1440). Το 0 το κρατά μέχρι να καθαριστεί.',
          colour: 'Προεπιλεγμένο χρώμα αίματος: ένα όνομα χρώματος ή ένα δεκαεξαδικό χρώμα.',
          playersClear: 'Αν οι παίκτες μπορούν να καθαρίζουν το αίμα στη σελίδα τους.',
          watch: 'Αναζητά αλλαγές πόντων ζωής από Mod που δεν τις αναφέρουν.',
          levels: 'Επίπεδα αίματος ανά ποσοστό των μέγιστων πόντων ζωής. Δείτε το !blood level.',
          amounts: 'Τι σημαίνουν Ελαφριά, Μέτρια και Βαριά. Δείτε το !blood amount.',
          images:
            'Οι εννέα προεπιλεγμένες εικόνες και όσες επιπλέον υπάρχουν. Δείτε το !blood image.',
          showReadyMessage:
            'Αν ο GM λαμβάνει ψιθυριστά μια κάρτα κάθε φορά που ξεκινά το Mod, με κουμπιά για το μενού, τη Βοήθεια, τις Ρυθμίσεις και την Απόκρυψη κατά τη φόρτωση. Απενεργοποιημένο από προεπιλογή.',
        },
      },
      api: {
        heading: 'Για άλλα Mod',
        intro:
          'Άλλα Mod μπορούν να καλούν αυτές τις συναρτήσεις στο αντικείμενο BloodAndHonor. Καμία δεν προκαλεί σφάλμα: ένα λανθασμένο όρισμα δίνει null, κενή λίστα ή 0.',
        colFunction: 'Συνάρτηση',
        colDesc: 'Τι κάνει',
        rows: {
          spatter:
            'Τοποθετεί τώρα μια πιτσιλιά σε ένα πιόνι. Το μέγεθος είναι ποσοστό του πλάτους του πιονιού. Επιστρέφει το γραφικό.',
          pool: 'Τοποθετεί τώρα μια λίμνη κάτω από ένα πιόνι. Επιστρέφει το γραφικό.',
          trail:
            'Τοποθετεί ένα ίχνος κατά μήκος μιας λίστας σημείων ή κατά μήκος της τελευταίας μετακίνησης του πιονιού.',
          check:
            'Αξιολογεί ένα πιόνι αφού το Mod σας άλλαξε τους πόντους ζωής του (το Roll20 δεν παράγει συμβάν για αυτή την αλλαγή).',
          clear:
            'Αφαιρεί αίμα από μια σελίδα, γύρω από ένα πιόνι ή από όλες τις σελίδες. Επιστρέφει το πλήθος.',
          count: 'Πόσο αίμα είναι καταγεγραμμένο σε μια σελίδα.',
          isEnabled: 'Αν το αίμα είναι ενεργό, για το παιχνίδι ή για μια σελίδα.',
        },
      },
      upgrading: {
        heading: 'Αν έρχεστε από την έκδοση 0.8',
        points: [
          'Δεν υπάρχει script για επεξεργασία. Οι εικόνες περιλαμβάνονται και η μπάρα πόντων ζωής είναι ρύθμιση.',
          'Το !clearblood είναι πλέον !blood clear και διαγράφει το αίμα αντί να το μετακινεί στη γωνία.',
          'Για να αφαιρέσετε αίμα που άφησε η 0.8, χρησιμοποιήστε το !blood clear all --sweep.',
          'Τα noblood και bloodcolor_ στις σημειώσεις GM εξακολουθούν να λειτουργούν. Τα χρώματα πλέον ταιριάζουν με τα ονόματά τους.',
          'Οι λίμνες μπαίνουν μία φορά για κάθε πτώση, όχι σε κάθε αλλαγή στο 0.',
        ],
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'Δεν υπάρχει αίμα: ελέγξτε ότι το Αίμα είναι ενεργό και η σελίδα ενεργή, ότι το πιόνι έχει τιμή και μέγιστη τιμή στη μπάρα πόντων ζωής, και ότι το «Ποιος αιμορραγεί» το περιλαμβάνει. Το !blood status δείχνει ποια μπάρα διαβάζεται.',
          'Το αίμα τοποθετήθηκε αλλά δεν φαίνεται: πατήστε Μεταφορά μπροστά. Η εικόνα του χάρτη μπορεί να σχεδιαστεί πάνω από αίμα που δημιουργήθηκε πριν ανοίξει κάποιος τη σελίδα.',
          'Πάρα πολύ αίμα: χαμηλώστε το όριο, ορίστε διάρκεια ή χαμηλώστε τις πιθανότητες στην κάρτα Ποσότητες.',
          'Η ζημιά από άλλο Mod δεν αφήνει αίμα: βεβαιωθείτε ότι η ρύθμιση «Παρακολούθηση αλλαγών πόντων ζωής από άλλα Mod» είναι ενεργή και ότι το πιόνι βρίσκεται σε σελίδα όπου είστε εσείς ή οι παίκτες.',
          'Η δική σας εικόνα απορρίπτεται: πρέπει να είναι ανεβασμένη στη βιβλιοθήκη σας στο Roll20. Τα γραφικά του Marketplace δεν μπορούν να χρησιμοποιηθούν από Mod.',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Διαλέξτε τη γλώσσα στην κάρτα Ρυθμίσεις ή με το !blood config language ακολουθούμενο από έναν κωδικό.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
        colLanguage: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
        colCode: 'Κωδικός',
      },
      credits: {
        heading: 'Συντελεστές',
        original: 'Δημιουργήθηκε από',
        thread: 'Νήμα στο φόρουμ',
        patches: 'Διορθώσεις στις 0.8.1 και 0.8.2 από',
        maintainer: 'Έκδοση 1.0 από',
        support: 'Αναφέρετε τυχόν προβλήματα στο φόρουμ του Roll20 ή στο GitHub.',
      },
      footer: 'Κουμπιά για κάθε εντολή βρίσκονται στο φυλλάδιο {deck}.',
    },
  };

  var localeHe = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - הגדרות',
      levels: 'רמות דם',
      amounts: 'כמויות דם',
      images: 'תמונות דם',
      status: 'Blood and Honor - מצב',
      help: 'Blood and Honor - פקודות',
    },
    menu: {
      blood: 'דם',
      page: 'העמוד הזה: {page}',
      count: 'דם בעמוד הזה',
    },
    sections: {
      clear: 'ניקוי דם',
      byHand: 'הנחת דם ליד הטוקנים הנבחרים',
      selected: 'כללים לטוקנים הנבחרים',
      setUp: 'הגדרה',
      general: 'כללי',
      hp: 'נקודות פגיעה',
      blood: 'דם',
      limits: 'מגבלות',
    },
    buttons: {
      on: 'פועל',
      off: 'כבוי',
      turnOn: 'הפעלה',
      turnOff: 'כיבוי',
      bloodOn: 'דם פועל',
      bloodOff: 'דם כבוי',
      pageOn: 'העמוד פועל',
      pageOff: 'העמוד כבוי',
      clearPage: 'ניקוי העמוד',
      clearSelected: 'ניקוי סביב הנבחרים',
      clearAll: 'ניקוי כל העמודים',
      cancel: 'ביטול',
      undo: 'ביטול האחרון',
      front: 'הבאה לחזית',
      spatter: 'נתז',
      pool: 'שלולית',
      trail: 'שובל',
      colour: 'צבע הדם',
      bleedOn: 'מדמם',
      bleedOff: 'לעולם לא מדמם',
      clearRule: 'ניקוי כללים',
      settings: 'הגדרות',
      levels: 'רמות',
      amounts: 'כמויות',
      images: 'תמונות',
      status: 'מצב',
      help: 'עזרה',
      menu: 'תפריט',
      back: 'חזרה',
      reset: 'איפוס',
      rebuild: 'בנייה מחדש של דפי המידע',
      addLevel: 'הוספת רמה',
      replace: 'החלפה',
      default: 'ברירת מחדל',
      remove: 'הסרה',
      addSelected: 'הוספת הנבחרים',
      hideReady: 'הסתרה בטעינה',
    },
    prompts: {
      clearAll: 'להסיר את הדם מכל העמודים?',
      amount: 'כמות הדם',
      colour: 'צבע הדם',
      reset: 'להחזיר את כל ההגדרות לברירת המחדל?',
      percent: 'ב-% הזה מנקודות הפגיעה המרביות או מתחתיו',
      address: 'כתובת התמונה - השאירו ריק כדי להשתמש בתמונה הנבחרת',
      resetImages: 'לחזור לתשע תמונות ברירת המחדל?',
    },
    choices: {
      defaultColour: 'צבע ברירת המחדל',
      hpBar: {
        auto: 'אוטומטי',
        bar: 'פס {bar}',
        autoNow: 'אוטומטי (פס {bar})',
      },
      bleeders: {
        all: 'כולם',
        players: 'שחקנים בלבד',
        npcs: 'דב״שים בלבד',
        selected: 'רק טוקנים שנבחרו',
      },
      poolOn: {
        zero: 'ב-0 נקודות פגיעה',
        dead: 'כש-DeathTracker מסמן מוות',
      },
      minutes: '{n} דק׳',
      cells: '{n} משבצות',
    },
    colours: {
      red: 'אדום',
      green: 'ירוק',
      black: 'שחור',
      blue: 'כחול',
      purple: 'סגול',
      orange: 'כתום',
      yellow: 'צהוב',
      white: 'לבן',
    },
    amounts: {
      light: 'קל',
      moderate: 'בינוני',
      heavy: 'כבד',
      off: 'ללא דם',
    },
    amountFields: {
      min: 'מספר הנתזים הקטן ביותר בפגיעה',
      max: 'מספר הנתזים הגדול ביותר בפגיעה',
      size: 'גודל הנתז (% מרוחב האסימון)',
      hit: 'הסיכוי לדם בפגיעה',
      move: 'הסיכוי לשובל בתנועה',
    },
    settings: {
      language: 'שפה',
      enabled: 'דם',
      hpBar: 'פס נקודות הפגיעה',
      followBloodied: 'להתחיל בסף "מדמם" של DeathTracker',
      bleeders: 'מי מדמם',
      spatter: 'נתז בעת פגיעה',
      trail: 'שובל בעת תנועה',
      pool: 'שלולית בעת נפילה',
      trailSpacing: 'מרווח השובל (משבצות)',
      trailMax: 'מספר הטיפות המרבי בתנועה אחת',
      poolOn: 'הנחת השלולית',
      pageCap: 'כמות הדם המרבית בעמוד',
      lifetime: 'משך חיי הדם (דקות, 0 = לתמיד)',
      colour: 'צבע הדם',
      playersClear: 'שחקנים רשאים לנקות דם',
      watch: 'מעקב אחר שינויי נקודות פגיעה של מודים אחרים',
      showReadyMessage: 'הצגת הודעת "מוכן" בטעינה',
    },
    notes: {
      barDefault: 'אוטומטי: לא נמצא פס של DeathTracker או של HealthColors, ולכן נעשה שימוש בפס 1.',
      barFrom: 'אוטומטי: הפס שבו משתמש {mod}.',
      needsDeathTracker: 'נדרש DeathTracker 1.0 ומעלה.',
      levels:
        'אסימון מדמם כשנקודות הפגיעה שלו שוות לרמה או נמוכות ממנה. הרמה הנמוכה ביותר שהושגה קובעת את הכמות.',
      followBloodied: 'הרמה הראשונה מתחילה בסף "מדמם" של DeathTracker: {percent}%.',
      amounts: 'מה פירוש קל, בינוני וכבד. הגדלים הם אחוז מרוחב האסימון.',
      images: 'החליפו תמונה בכתובת מודבקת, או בחרו תמונה אחת על המפה ולחצו על החלפה כשהכתובת ריקה.',
    },
    levels: {
      row: 'רמה {n}',
      pool: 'שלולית',
      poolAt: 'ב-0 נקודות פגיעה',
      line: 'ב-{percent}% או פחות: {amount}',
    },
    images: {
      default: 'ברירת מחדל',
      replaced: 'הוחלפה',
      off: 'כבויה',
      extra: {
        spatter: 'תמונות נתז נוספות',
        pool: 'תמונות שלולית נוספות',
      },
      none: 'אין.',
      inUse: 'תמונות בשימוש: {spatters} נתזים, {pools} שלוליות.',
    },
    status: {
      unnamedPage: 'עמוד ללא שם',
      unnamed: 'אסימון ללא שם',
      fromSetting: 'ההגדרה שלכם',
      fromDefault: 'ברירת המחדל',
      bar: 'פס {bar} (לפי {from})',
      counts: 'דם לפי עמוד',
      countsNote:
        'מספר תמונות הדם בכל עמוד. עמוד שומר {cap} לכל היותר; הישנות ביותר מוסרות ראשונות.',
      noBlood: 'אין דם בשום מקום.',
      pagesOff: 'עמודים כבויים: {pages}',
      mods: 'מודים אחרים שנמצאו',
      noMods: 'אין.',
    },
    help: {
      menu: 'פתיחת התפריט.',
      onOff: 'הפעלה או כיבוי של הדם לכל המשחק.',
      page: 'הפעלה או כיבוי של הדם בעמוד שבו אתם נמצאים.',
      clear:
        'הסרת דם: בעמוד שלכם (ברירת המחדל), סביב הטוקנים הנבחרים או בכל העמודים. --sweep מסיר גם דם שהרישום איבד ודם שהשאירה גרסה 0.8.',
      undo: 'הסרת הדם מהפגיעה או מהתנועה האחרונה.',
      front: 'החזרת הדם שבעמוד שלכם אל מעל תמונת המפה.',
      spatter: 'הנחת נתז ליד כל אסימון נבחר.',
      pool: 'הנחת שלולית מתחת לכל אסימון נבחר.',
      trail: 'הנחת שובל לאורך התנועה האחרונה של כל אסימון נבחר.',
      setColour:
        'קביעת צבע הדם של הדמויות של הטוקנים הנבחרים: red, green, black, blue, purple, orange, yellow, white או צבע הקסדצימלי כמו #3a7d2c.',
      setBleed:
        'קביעה שהדמויות של הטוקנים הנבחרים ידממו או לעולם לא ידממו. כשההגדרה מי מדמם היא רק טוקנים שנבחרו, כך בוחרים אותם.',
      setClear: 'הסרת כללי הצבע והדימום של הדמויות של הטוקנים הנבחרים.',
      level: 'שינוי רמת דם: האחוז שלה מנקודות הפגיעה המרביות והכמות שלה.',
      levelManage: 'הוספת רמה, הסרת רמה או חזרה לרמות ברירת המחדל.',
      amount:
        'קביעת המשמעות של כמות: מספר הנתזים הקטן ביותר והגדול ביותר בפגיעה (1-5), הגודל באחוזים מרוחב האסימון (25-300), הסיכוי בפגיעה והסיכוי לשובל בתנועה (0-100).',
      amountReset: 'חזרה לכמויות ברירת המחדל.',
      imageSet:
        'החלפת אחת מתשע תמונות ברירת המחדל (spatter1 עד spatter6, pool1 עד pool3), שחזורה או כיבויה. ללא כתובת, נעשה שימוש בתמונה הנבחרת.',
      imageAdd: 'הוספת תמונות נוספות מכתובת או מהתמונות הנבחרות.',
      imageManage: 'הצגת התמונות, הסרת תמונה נוספת או חזרה לתשע תמונות ברירת המחדל.',
      config: 'הצגת ההגדרות, או שינוי של אחת מהן.',
      configReset: 'החזרת כל ההגדרות לברירת המחדל.',
      status: 'הצגת הדם בכל עמוד, הרמות, פס נקודות הפגיעה והמודים האחרים שנמצאו.',
      journal: 'בנייה מחדש של דפי המידע Help ולוח פקודות.',
      help: 'הצגת הרשימה הזאת.',
      ids: 'הוסיפו --ids id1,id2 לפקודה כדי לציין טוקנים במקום לבחור אותם.',
    },
    messages: {
      readyHint:
        'הדם מונח על המפה כשטוקנים נפצעים. הקלידו <code>{command}</code> כדי לפתוח את התפריט. אין צורך בהגדרה כלשהי.',
      noImages:
        'ל-Blood and Honor אין תמונות לשימוש: כל התמונות כבויות. פתחו את !blood image list ושחזרו אחת מהן.',
      cleared: 'דם שהוסר: {count}.',
      undone: 'דם שהוסר: {count}.',
      nothingToUndo: 'אין מה לבטל.',
      front: 'דם שהובא לחזית: {count}.',
      ruleCleared: 'הכללים נוקו עבור {names}.',
      bleedOn: 'ידממו: {names}.',
      bleedOff: 'לעולם לא ידממו: {names}.',
      colourSet: 'צבע הדם עבור {names}: {colour}.',
      colourDefault: 'מעתה בצבע הדם של ברירת המחדל: {names}.',
      levelsReset: 'רמות הדם חזרו לברירות המחדל.',
      levelAdded: 'נוספה רמה: ב-{percent}% או פחות, {amount}.',
      levelRemoved: 'רמה {n} הוסרה.',
      levelSet: 'הרמה נקבעה: ב-{percent}% או פחות, {amount}.',
      amountsReset: 'כמויות הדם חזרו לברירות המחדל.',
      amountSet: '{name}: {min} עד {max} נתזים, גודל {size}%, {hit}% בפגיעה, {move}% בתנועה.',
      imagesReset: 'חזרה לתשע תמונות ברירת המחדל.',
      imageDefault: '{slot} חזר לתמונת ברירת המחדל שלו.',
      imageOff: '{slot} כבוי.',
      imageSet: '{slot} משתמש כעת בתמונה שלכם.',
      imagesAdded: 'תמונות שנוספו: {count}.',
      imageRemoved: 'התמונה הוסרה.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'כל ההגדרות חזרו לברירת המחדל.',
      journalRebuilt: 'דפי המידע {help} ו-{deck} נבנו מחדש.',
    },
    ready: {
      body: 'Blood and Honor {version} מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    errors: {
      hint: 'הקלידו !blood help כדי לראות את הפקודות.',
      gmOnly: 'רק המנחה יכול להשתמש בפקודה הזאת.',
      noTokens: 'בחרו קודם אסימון אחד או יותר.',
      onOrOff: 'ציינו on או off.',
      badScope: 'ציינו page, selected או all.',
      badAmountName: '{name} אינו כמות. השתמשו ב-light, moderate או heavy.',
      badSet: 'השתמשו ב-set colour, set bleed או set clear.',
      badColour:
        '{colour} אינו צבע. השתמשו ב-red, green, black, blue, purple, orange, yellow, white או בצבע הקסדצימלי.',
      unknownCommand: 'פקודה לא מוכרת: {command}.',
      levelsFull: 'לא ייתכנו יותר מ-{max} רמות.',
      badLevel: 'רמה צריכה אחוז מ-1 עד 100 וכמות: light, moderate, heavy או off.',
      levelExists: 'כבר יש רמה ב-{percent}%.',
      noSuchLevel: 'אין רמה {n}.',
      lastLevel: 'אי אפשר להסיר את הרמה האחרונה. קבעו את הכמות שלה ל-off במקום זאת.',
      badAmount:
        'לא בוצע שינוי. נתזים: 1 עד 5, והמספר הקטן ביותר אינו גדול מהגדול ביותר. גודל: 25 עד 300. סיכויים: 0 עד 100. מספרים שלמים בלבד.',
      badSlot: '{slot} אינו משבצת תמונה. השתמשו ב-spatter1 עד spatter6 או ב-pool1 עד pool3.',
      selectOneImage: 'בחרו תמונה אחת על המפה, או ציינו כתובת של תמונה.',
      badAddress:
        'אי אפשר להשתמש בתמונה הזאת. היא חייבת להיות תמונה שהועלתה לספרייה של Roll20 (לא אמנות מה-Marketplace ולא מאתר אחר).',
      badKind: 'ציינו spatter או pool.',
      selectImages: 'בחרו תמונה אחת או יותר על המפה, או ציינו כתובת של תמונה.',
      imagesFull: 'אין מקום לתמונות נוספות מהסוג הזה.',
      imageDuplicate: 'התמונה הזאת כבר נמצאת ברשימה.',
      noSuchImage: 'אין תמונה {n} ברשימה הזאת.',
      unknownSetting: 'הגדרה לא מוכרת: {setting}.',
      settingRejected: '{value} אינו ערך תקין עבור {setting}.',
    },
    deck: {
      subtitle: 'לוח פקודות',
      menuTitle: 'תפריט',
      menuDesc: 'התפריט, מה יש בכל עמוד, ההגדרות והעזרה.',
      switchTitle: 'מתגים',
      switchDesc: 'דם לכל המשחק, או לעמוד שבו אתם נמצאים.',
      clearTitle: 'ניקוי',
      clearDesc: 'הסרת דם מהעמוד שלכם או מסביב לטוקנים הנבחרים.',
      byHandTitle: 'הנחת דם ידנית',
      byHandDesc: 'בחרו קודם טוקנים. שובל עוקב אחר התנועה האחרונה.',
      selectedTitle: 'טוקנים נבחרים',
      selectedDesc: 'כללים לדמויות של הטוקנים הנבחרים.',
      toolsTitle: 'הגדרה',
      toolsDesc: 'רמות דם, כמויות, תמונות ודפי המידע.',
      footer: 'ההוראות המלאות נמצאות בדף המידע {help}.',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'דם על המפה ככל שהקרב נמשך',
      overview: {
        heading: 'סקירה',
        body: 'Blood and Honor משאיר דם על המפה בלי שום פקודה: נתז כשאסימון פצוע נפגע, שובל כשהוא זז, ושלולית כשהוא יורד ל-0 נקודות פגיעה. הדם הוא תמונות רגילות בשכבת המפה, ולכן הוא נשאר במקום שבו נפל עד שתנקו אותו.',
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'התקינו את המוד. תמונות דם של ברירת המחדל כלולות, ולכן אין מה לערוך.',
          'שמרו את נקודות הפגיעה בפס של האסימון, עם ערך מרבי. במצב אוטומטי המוד עוקב אחר הפס שבו משתמשים DeathTracker או HealthColors; אחרת פס 1.',
          'הורידו אסימון לחצי מנקודות הפגיעה שלו או פחות, ויופיע דם. הזיזו אותו והוא ישאיר שובל. הורידו אותו ל-0 והוא ישאיר שלולית.',
          'הקלידו !blood כדי לפתוח את התפריט: ניקוי דם, שינוי מי מדמם, הרמות, הצבעים והתמונות.',
        ],
      },
      bleeding: {
        heading: 'מה מדמם, ומתי',
        points: [
          'רק טוקנים בשכבת הטוקנים שיש להם ערך נקודות פגיעה וערך מרבי מדממים. פס ריק לעולם אינו נקרא כ-0.',
          'נתז: נקודות הפגיעה ירדו והאסימון נמצא בתוך רמת דם. פגיעה גדולה יותר יוצרת נתז גדול יותר.',
          'שובל: האסימון זז בזמן שהיה בתוך רמת דם. הטיפות עוקבות אחר המסלול שעבר, כולל נקודות הציון.',
          'שלולית: נקודות הפגיעה ירדו מערך שמעל 0 אל 0 או פחות, פעם אחת בכל נפילה. עם DeathTracker, השלולית יכולה לחכות עד שהאסימון מת.',
          'מי מדמם היא הגדרה: כולם, שחקנים בלבד, דב״שים בלבד, או רק הטוקנים שתבחרו.',
          'אסימון שרופא אל מעל הרמה הראשונה מפסיק לדמם. אסימון ב-0 אינו משאיר שובל.',
          'גודל הדם נקבע לפי האסימון: יצור גדול משאיר דם גדול יותר.',
        ],
      },
      levels: {
        heading: 'רמות דם וכמויות',
        points: [
          'רמה היא חלק מנקודות הפגיעה המרביות וכמות של דם. ברירות המחדל: קל ב-50% או פחות, בינוני ב-30%, כבד ב-10%, ושלולית ב-0.',
          'אפשר לשנות, להוסיף או להסיר רמות (אחת עד חמש) מהכרטיס רמות או בעזרת !blood level.',
          'גם קל, בינוני וכבד הם הגדרות: כמה נתזים יוצרת פגיעה, מה גודלם, מה הסיכוי לדם בפגיעה ומה הסיכוי לשובל בתנועה. ראו את הכרטיס כמויות או את !blood amount.',
          'כש-DeathTracker מותקן, הרמה הראשונה יכולה להתחיל בסף "מדמם" של DeathTracker.',
        ],
      },
      clearing: {
        heading: 'ניקוי דם',
        points: [
          'ניקוי העמוד מסיר את הדם מהעמוד שבו אתם נמצאים. ניקוי סביב הנבחרים מסיר את הדם שליד הטוקנים הנבחרים. ניקוי כל העמודים מסיר הכול.',
          'ביטול האחרון מסיר את הדם מהפגיעה או מהתנועה האחרונה.',
          'לכל עמוד יש תקרה (150 כברירת מחדל). מעבר לתקרה, טיפות השובל הישנות ביותר מוסרות ראשונות, אחריהן הנתזים ואחריהם השלוליות.',
          'אפשר לקבוע משך חיים בדקות, שאחריו הדם מוסר מעצמו.',
          'דם שתמחקו ידנית נמחק בצורה נקייה גם מהרישום. אפשר להזיז את הדם, לשנות את גודלו ולסובב אותו כמו כל תמונה במפה.',
          'שחקנים אינם יכולים לנקות דם אלא אם תתירו זאת בהגדרות; אז !blood clear פועל בעמוד שבו הם נמצאים.',
          'Combat Encounter Director 1.0.3 ומעלה יכול לנקות דם כשהוא מאפס עמוד או טוען היתקלות.',
        ],
      },
      rules: {
        heading: 'צבעים וכללים לדמות',
        points: [
          'צבע הדם של ברירת המחדל הוא הגדרה: red, green, black, blue, purple, orange, yellow, white או כל צבע הקסדצימלי.',
          'בחרו טוקנים והשתמשו בכפתורים צבע הדם, מדמם או לעולם לא מדמם כדי לקבוע כלל. הכלל נשמר עבור הדמות, כך שכל עותק של מפלצת פועל לפיו. אסימון ללא דמות שומר על כלל משלו.',
          'המילים של גרסה 0.8 בהערות המנחה של אסימון עדיין פועלות: noblood, וכן bloodcolor_ ואחריו שם של צבע.',
          'כבו עמוד כדי לעצור בו את הדם, למשל בעיר או במפת עולם.',
          'שובל מראה לאן הלך יצור פצוע. אם זה עלול לחשוף מפלצת נסתרת, קבעו את מי מדמם לשחקנים בלבד או כבו את העמוד.',
        ],
      },
      images: {
        heading: 'תמונות',
        points: [
          'כלולות שש תמונות נתז ושלוש תמונות שלולית. השובלים משתמשים בנתזים.',
          'כל סימן מסובב בזווית אקראית כשהוא מונח, כך שאותה תמונה נראית שונה בכל פעם.',
          'כל אחת מהתשע ניתנת להחלפה בתמונה משלכם, לשחזור או לכיבוי, מהכרטיס תמונות או בעזרת !blood image set.',
          'כדי להשתמש באמנות משלכם: גררו אותה אל המפה, בחרו אותה ולחצו על החלפה כשהכתובת ריקה. אפשר להוסיף תמונות נוספות באותה דרך בעזרת הוספת הנבחרים.',
          'אפשר להשתמש רק בתמונות שהועלו לספרייה של Roll20. Roll20 אינו מאפשר למודים להציב אמנות מה-Marketplace.',
          'דם אדום משתמש בתמונות האדומות כמות שהן. צבעים אחרים משתמשים בערכה באפור כהה שנצבעת בגוון. תמונה משלכם משמשת לכל צבע, והצבע הוא הגוון שלה.',
        ],
      },
      otherMods: {
        heading: 'עבודה עם מודים אחרים',
        points: [
          'DeathTracker 1.0 ומעלה: במצב אוטומטי נעשה שימוש באותו פס נקודות פגיעה; רמת הדם הראשונה יכולה לעקוב אחר סף "מדמם" שלו; והשלולית יכולה להיות מונחת כשהוא מסמן אסימון כמת (אצל דמות שחקן, אחרי שלושה כישלונות בהצלות מוות).',
          'HealthColors: במצב אוטומטי נעשה שימוש בפס נקודות הפגיעה שלו כש-DeathTracker אינו מותקן. HealthColors צובע את האסימון, DeathTracker מסמן אותו, ו-Blood and Honor מסמן את הרצפה.',
          'TokenMod ו-SmartAoE: נקודות פגיעה ותנועות שהם משנים נראות מיד.',
          'AlterBars ומודים אחרים שמשנים פס בלי להודיע על כך: נקודות הפגיעה של טוקנים בעמודים שבהם נמצאים השחקנים או המנחה נבדקות שוב זמן קצר אחרי כל פקודת מוד. אפשר לכבות זאת בהגדרות.',
          'Combat Encounter Director 1.0.3 ומעלה: איפוס וטעינת היתקלות יכולים לנקות את הדם.',
        ],
      },
      commands: {
        heading: 'פקודות',
        intro: 'כל הפקודות מיועדות למנחה. כל כפתור בתפריט מפעיל אחת מהן.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        intro:
          'שנו הגדרות מהכרטיס הגדרות, או בעזרת !blood config ואחריו השם וערך. אפשר לקבוע אותן גם בדף המוד לפני שהמשחק מתחיל.',
        colKey: 'הגדרה',
        colDesc: 'מה היא עושה',
        rows: {
          language: 'שפת התפריטים, ההודעות ודפי המידע.',
          enabled: 'מתג ראשי לכל הדם האוטומטי.',
          hpBar:
            'הפס שמחזיק את נקודות הפגיעה: auto, 1, 2 או 3. auto עוקב אחר DeathTracker, אחריו HealthColors, ואחריו פס 1.',
          followBloodied:
            'פועל: רמת הדם הראשונה מתחילה בסף "מדמם" של DeathTracker. נדרש DeathTracker.',
          bleeders:
            'מי מדמם: all, players, npcs או selected (רק טוקנים שסומנו בעזרת set bleed on).',
          spatter: 'נתזים כשאסימון שנמצא בתוך רמת דם נפגע.',
          trail: 'שובלים כשאסימון שנמצא בתוך רמת דם זז.',
          pool: 'שלולית כשאסימון יורד ל-0 נקודות פגיעה.',
          trailSpacing: 'משבצות בין טיפות לאורך תנועה (1 עד 10). דימום כבד מקטין זאת בחצי.',
          trailMax: 'מספר הטיפות המרבי בתנועה אחת (1 עד 20).',
          poolOn:
            'מתי השלולית מונחת: zero (ב-0 נקודות פגיעה) או dead (כש-DeathTracker מסמן את האסימון כמת).',
          pageCap: 'מספר תמונות הדם המרבי בעמוד אחד (10 עד 500). הישנות ביותר מוסרות ראשונות.',
          lifetime: 'דקות עד שהדם מוסר מעצמו (0 עד 1440). 0 משאיר אותו עד לניקוי.',
          colour: 'צבע הדם של ברירת המחדל: שם של צבע או צבע הקסדצימלי.',
          playersClear: 'האם שחקנים רשאים לנקות את הדם בעמוד שלהם.',
          watch: 'חיפוש שינויי נקודות פגיעה שנעשו על ידי מודים שאינם מדווחים עליהם.',
          levels: 'רמות דם לפי חלק מנקודות הפגיעה המרביות. ראו !blood level.',
          amounts: 'מה פירוש קל, בינוני וכבד. ראו !blood amount.',
          images: 'תשע תמונות ברירת המחדל וכל תמונה נוספת. ראו !blood image.',
          showReadyMessage:
            'האם כרטיס נלחש למנחה בכל פעם שהמוד מתחיל, עם כפתורים לתפריט, לעזרה, להגדרות ולהסתרה בטעינה. כבוי כברירת מחדל.',
        },
      },
      api: {
        heading: 'למודים אחרים',
        intro:
          'מודים אחרים יכולים לקרוא לפונקציות האלה באובייקט BloodAndHonor. אף אחת מהן אינה זורקת שגיאה: ארגומנט שגוי מחזיר null, רשימה ריקה או 0.',
        colFunction: 'פונקציה',
        colDesc: 'מה היא עושה',
        rows: {
          spatter: 'הנחת נתז ליד אסימון עכשיו. הגודל הוא אחוז מרוחב האסימון. מחזירה את התמונה.',
          pool: 'הנחת שלולית מתחת לאסימון עכשיו. מחזירה את התמונה.',
          trail: 'הנחת שובל לאורך רשימת נקודות, או לאורך התנועה האחרונה של האסימון.',
          check:
            'בדיקת אסימון אחרי שהמוד שלכם שינה את נקודות הפגיעה שלו (Roll20 אינו מפעיל אירוע במקרה כזה).',
          clear: 'הסרת דם מעמוד, מסביב לאסימון או מכל העמודים. מחזירה את המספר.',
          count: 'כמה דם רשום בעמוד.',
          isEnabled: 'האם הדם פועל, למשחק או לעמוד.',
        },
      },
      upgrading: {
        heading: 'מעבר מגרסה 0.8',
        points: [
          'אין סקריפט לערוך. התמונות כלולות, ופס נקודות הפגיעה הוא הגדרה.',
          '!clearblood הוא עכשיו !blood clear, והוא מוחק את הדם במקום להעביר אותו לפינה.',
          'כדי להסיר דם שהשאירה גרסה 0.8, השתמשו ב-!blood clear all --sweep.',
          'noblood ו-bloodcolor_ בהערות המנחה עדיין פועלים. הצבעים תואמים עכשיו לשמותיהם.',
          'שלוליות מונחות פעם אחת בכל נפילה, ולא בכל שינוי ב-0.',
        ],
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'אין דם: ודאו שההגדרה דם פועלת ושהעמוד פועל, שלאסימון יש ערך וערך מרבי בפס נקודות הפגיעה, ושההגדרה מי מדמם כוללת אותו. !blood status מראה איזה פס נקרא.',
          'הדם הונח אבל אינו נראה: לחצו על הבאה לחזית. תמונת המפה עלולה להצטייר מעל דם שנוצר לפני שמישהו פתח את העמוד.',
          'יותר מדי דם: הנמיכו את התקרה, קבעו משך חיים או הנמיכו את הסיכויים בכרטיס כמויות.',
          'נזק ממוד אחר אינו משאיר דם: ודאו שההגדרה "מעקב אחר שינויי נקודות פגיעה של מודים אחרים" פועלת, ושהאסימון נמצא בעמוד שבו אתם או השחקנים נמצאים.',
          'התמונה שלכם נדחית: היא חייבת להיות מועלית לספריית Roll20 שלכם. מודים אינם יכולים להשתמש באמנות מה-Marketplace.',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'בחרו את השפה בכרטיס הגדרות או בעזרת !blood config language ואחריו קוד.',
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
        colLanguage: 'שפה',
        colNative: 'השם בשפה עצמה',
        colCode: 'קוד',
      },
      credits: {
        heading: 'קרדיטים',
        original: 'נוצר על ידי',
        thread: 'שרשור בפורום',
        patches: 'תיקונים בגרסאות 0.8.1 ו-0.8.2 מאת',
        maintainer: 'גרסה 1.0 מאת',
        support: 'נא לדווח על בעיות בפורום של Roll20 או ב-GitHub.',
      },
      footer: 'כפתורים לכל פקודה נמצאים בדף המידע {deck}.',
    },
  };

  var localeHu = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Beállítások',
      levels: 'Vérszintek',
      amounts: 'Vérmennyiségek',
      images: 'Vérképek',
      status: 'Blood and Honor - Állapot',
      help: 'Blood and Honor - Parancsok',
    },
    menu: {
      blood: 'Vér',
      page: 'Ez az oldal: {page}',
      count: 'Vér ezen az oldalon',
    },
    sections: {
      clear: 'Vér letisztítása',
      byHand: 'Vér elhelyezése a kijelölt tokeneknél',
      selected: 'A kijelölt tokenek szabályai',
      setUp: 'Beállítás',
      general: 'Általános',
      hp: 'Életerőpontok',
      blood: 'Vér',
      limits: 'Korlátok',
    },
    buttons: {
      on: 'Be',
      off: 'Ki',
      turnOn: 'Bekapcsolás',
      turnOff: 'Kikapcsolás',
      bloodOn: 'Vér be',
      bloodOff: 'Vér ki',
      pageOn: 'Oldal be',
      pageOff: 'Oldal ki',
      clearPage: 'Oldal letisztítása',
      clearSelected: 'Tisztítás a kijelöltek körül',
      clearAll: 'Minden oldal letisztítása',
      cancel: 'Mégse',
      undo: 'Utolsó visszavonása',
      front: 'Előtérbe hozás',
      spatter: 'Fröccsenés',
      pool: 'Tócsa',
      trail: 'Vérnyom',
      colour: 'Vér színe',
      bleedOn: 'Vérzik',
      bleedOff: 'Soha nem vérzik',
      clearRule: 'Szabályok törlése',
      settings: 'Beállítások',
      levels: 'Szintek',
      amounts: 'Mennyiségek',
      images: 'Képek',
      status: 'Állapot',
      help: 'Súgó',
      menu: 'Menü',
      back: 'Vissza',
      reset: 'Alaphelyzet',
      rebuild: 'Segédanyagok újraépítése',
      addLevel: 'Szint hozzáadása',
      replace: 'Csere',
      default: 'Eredeti',
      remove: 'Eltávolítás',
      addSelected: 'Kijelöltek hozzáadása',
      hideReady: 'Elrejtés betöltéskor',
    },
    prompts: {
      clearAll: 'Eltávolítod a vért minden oldalról?',
      amount: 'Vér mennyisége',
      colour: 'Vér színe',
      reset: 'Minden beállítást visszaállítasz az alapértelmezettre?',
      percent: 'A maximális életerőpontok ennyi %-ánál vagy alatta',
      address: 'Kép címe - hagyd üresen a kijelölt kép használatához',
      resetImages: 'Visszatérsz a kilenc alapértelmezett képhez?',
    },
    choices: {
      defaultColour: 'Alapértelmezett szín',
      hpBar: {
        auto: 'Automatikus',
        bar: '{bar}. sáv',
        autoNow: 'Automatikus ({bar}. sáv)',
      },
      bleeders: {
        all: 'Mindenki',
        players: 'Csak a játékosok',
        npcs: 'Csak az NJK-k',
        selected: 'Csak a kiválasztott tokenek',
      },
      poolOn: {
        zero: '0 életerőpontnál',
        dead: 'Amikor a DeathTracker halottnak jelöli',
      },
      minutes: '{n} perc',
      cells: '{n} mező',
    },
    colours: {
      red: 'Piros',
      green: 'Zöld',
      black: 'Fekete',
      blue: 'Kék',
      purple: 'Lila',
      orange: 'Narancs',
      yellow: 'Sárga',
      white: 'Fehér',
    },
    amounts: {
      light: 'Enyhe',
      moderate: 'Közepes',
      heavy: 'Erős',
      off: 'Nincs vér',
    },
    amountFields: {
      min: 'Legkevesebb fröccsenés egy találatnál',
      max: 'Legtöbb fröccsenés egy találatnál',
      size: 'Fröccsenés mérete (a token szélességének %-a)',
      hit: 'Vér esélye találatnál',
      move: 'Vérnyom esélye mozgásnál',
    },
    settings: {
      language: 'Nyelv',
      enabled: 'Vér',
      hpBar: 'Életerőpont-sáv',
      followBloodied: 'Kezdés a DeathTracker Vérző küszöbénél',
      bleeders: 'Ki vérzik',
      spatter: 'Fröccsenés találatkor',
      trail: 'Vérnyom mozgáskor',
      pool: 'Tócsa eleséskor',
      trailSpacing: 'Cseppek távolsága a vérnyomban (mező)',
      trailMax: 'Legtöbb csepp egy mozgásból',
      poolOn: 'Mikor kerüljön le a tócsa',
      pageCap: 'Legtöbb vér egy oldalon',
      lifetime: 'A vér élettartama (perc, 0 = örökre)',
      colour: 'Vér színe',
      playersClear: 'A játékosok letisztíthatják a vért',
      watch: 'Más Modok életerőpont-változásainak figyelése',
      showReadyMessage: 'Indulási üzenet megjelenítése betöltéskor',
    },
    notes: {
      barDefault:
        'Automatikus: nem található DeathTracker- vagy HealthColors-sáv, ezért az 1. sávot használja.',
      barFrom: 'Automatikus: a(z) {mod} által használt sáv.',
      needsDeathTracker: 'DeathTracker 1.0 vagy újabb szükséges hozzá.',
      levels:
        'Egy token akkor vérzik, ha az életerőpontjai egy szinten vagy az alatt vannak. A legalacsonyabb elért szint határozza meg a mennyiséget.',
      followBloodied: 'Az első szint a DeathTracker Vérző küszöbénél kezdődik: {percent}%.',
      amounts:
        'Mit jelent az Enyhe, a Közepes és az Erős. A méretek a token szélességének százalékában értendők.',
      images:
        'Cserélj le egy képet egy beillesztett címmel, vagy jelölj ki egy képet a térképen, és nyomd meg a Csere gombot üresen hagyott címmel.',
    },
    levels: {
      row: '{n}. szint',
      pool: 'Tócsa',
      poolAt: '0 életerőpontnál',
      line: '{percent}%-nál vagy alatta: {amount}',
    },
    images: {
      default: 'alapértelmezett',
      replaced: 'lecserélve',
      off: 'kikapcsolva',
      extra: {
        spatter: 'További fröccsenésképek',
        pool: 'További tócsaképek',
      },
      none: 'Nincs.',
      inUse: 'Használatban lévő képek: {spatters} fröccsenés, {pools} tócsa.',
    },
    status: {
      unnamedPage: 'Névtelen oldal',
      unnamed: 'Névtelen token',
      fromSetting: 'a te beállításod',
      fromDefault: 'az alapértelmezés',
      bar: '{bar}. sáv (forrás: {from})',
      counts: 'Vér oldalanként',
      countsNote:
        'A vérképek száma az egyes oldalakon. Egy oldal legfeljebb {cap} képet tart meg; a legrégebbiek tűnnek el először.',
      noBlood: 'Sehol sincs vér.',
      pagesOff: 'Kikapcsolt oldalak: {pages}',
      mods: 'Megtalált más Modok',
      noMods: 'Nincs.',
    },
    help: {
      menu: 'Megnyitja a menüt.',
      onOff: 'Be- vagy kikapcsolja a vért az egész játékra.',
      page: 'Be- vagy kikapcsolja a vért azon az oldalon, ahol éppen vagy.',
      clear:
        'Eltávolítja a vért: a te oldaladról (ez az alapértelmezés), a kijelölt tokenek körül vagy minden oldalról. A --sweep azt a vért is eltávolítja, amely kiesett a nyilvántartásból, és azt is, amelyet a 0.8-as verzió hagyott hátra.',
      undo: 'Eltávolítja az utolsó találat vagy mozgás vérét.',
      front: 'Visszahozza az oldalad vérét a térképkép elé.',
      spatter: 'Fröccsenést helyez el minden kijelölt tokennél.',
      pool: 'Tócsát helyez el minden kijelölt token alatt.',
      trail: 'Vérnyomot helyez el minden kijelölt token utolsó mozgása mentén.',
      setColour:
        'Beállítja a kijelölt tokenek karaktereinek vérszínét: red, green, black, blue, purple, orange, yellow, white vagy egy hexa szín, például #3a7d2c.',
      setBleed:
        'Beállítja, hogy a kijelölt tokenek karakterei vérezzenek, vagy soha ne vérezzenek. Ha a Ki vérzik beállítás értéke Csak a kiválasztott tokenek, így lehet őket kiválasztani.',
      setClear: 'Eltávolítja a kijelölt tokenek karaktereinek szín- és vérzési szabályait.',
      level:
        'Módosít egy vérszintet: a maximális életerőpontok százalékát és a hozzá tartozó mennyiséget.',
      levelManage:
        'Hozzáad egy szintet, eltávolít egyet, vagy visszatér az alapértelmezett szintekhez.',
      amount:
        'Beállítja, mit jelent egy mennyiség: a legkevesebb és a legtöbb fröccsenés egy találatnál (1-5), a méret a token szélességének százalékában (25-300), az esély találatnál és a vérnyom esélye mozgásnál (0-100).',
      amountReset: 'Visszatér az alapértelmezett mennyiségekhez.',
      imageSet:
        'Lecseréli a kilenc alapértelmezett kép egyikét (spatter1-től spatter6-ig, pool1-től pool3-ig), visszaállítja vagy kikapcsolja. Cím nélkül a kijelölt képet használja.',
      imageAdd: 'További képeket ad hozzá egy címről vagy a kijelölt képekből.',
      imageManage:
        'Megmutatja a képeket, eltávolít egy további képet, vagy visszatér a kilenc alapértelmezetthez.',
      config: 'Megmutatja a beállításokat, vagy módosít egyet.',
      configReset: 'Minden beállítást visszaállít az alapértelmezettre.',
      status:
        'Megmutatja az egyes oldalakon lévő vért, a szinteket, az életerőpont-sávot és a megtalált más Modokat.',
      journal: 'Újraépíti a Help és a Parancspult segédanyagot.',
      help: 'Megmutatja ezt a listát.',
      ids: 'Adj egy parancshoz --ids id1,id2 kiegészítést, hogy kijelölés helyett megnevezd a tokeneket.',
    },
    messages: {
      readyHint:
        'A vér magától a térképre kerül, ahogy a tokenek megsebesülnek. A menühöz írd be: <code>{command}</code>. Semmit sem kell beállítani.',
      noImages:
        'A Blood and Honor nem tud képet használni: minden kép ki van kapcsolva. Nyisd meg a !blood image list parancsot, és állíts vissza legalább egyet.',
      cleared: 'Eltávolított vér: {count}.',
      undone: 'Eltávolított vér: {count}.',
      nothingToUndo: 'Nincs mit visszavonni.',
      front: 'Előtérbe hozott vér: {count}.',
      ruleCleared: 'Szabályok törölve: {names}.',
      bleedOn: 'Vérezni fog: {names}.',
      bleedOff: 'Soha nem fog vérezni: {names}.',
      colourSet: 'Vérszín ({names}): {colour}.',
      colourDefault: 'Mostantól az alapértelmezett vérszínt használja: {names}.',
      levelsReset: 'A vérszintek visszaálltak az alapértelmezettre.',
      levelAdded: 'Szint hozzáadva: {percent}%-nál vagy alatta, {amount}.',
      levelRemoved: 'A(z) {n}. szint eltávolítva.',
      levelSet: 'Szint beállítva: {percent}%-nál vagy alatta, {amount}.',
      amountsReset: 'A vérmennyiségek visszaálltak az alapértelmezettre.',
      amountSet:
        '{name}: {min}-{max} fröccsenés, méret {size}%, találatnál {hit}%, mozgásnál {move}%.',
      imagesReset: 'Visszaállt a kilenc alapértelmezett kép.',
      imageDefault: '{slot}: újra az alapértelmezett képet használja.',
      imageOff: '{slot}: kikapcsolva.',
      imageSet: '{slot}: mostantól a te képedet használja.',
      imagesAdded: 'Hozzáadott képek: {count}.',
      imageRemoved: 'Kép eltávolítva.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Minden beállítás visszaállt az alapértelmezettre.',
      journalRebuilt: 'Újraépített segédanyagok: {help} és {deck}.',
    },
    ready: {
      body: 'A Blood and Honor {version} készen áll.',
      hint: 'Ha minden API-homokozó indításkor szeretnél egy rövid indulási kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    errors: {
      hint: 'A parancsokhoz írd be: !blood help.',
      gmOnly: 'Ezt a parancsot csak a KM használhatja.',
      noTokens: 'Előbb jelölj ki egy vagy több tokent.',
      onOrOff: 'Add meg: on vagy off.',
      badScope: 'Add meg: page, selected vagy all.',
      badAmountName: '{name} nem mennyiség. Használd ezeket: light, moderate vagy heavy.',
      badSet: 'Használd ezeket: set colour, set bleed vagy set clear.',
      badColour:
        '{colour} nem szín. Használd ezeket: red, green, black, blue, purple, orange, yellow, white vagy egy hexa szín.',
      unknownCommand: 'Ismeretlen parancs: {command}.',
      levelsFull: 'Legfeljebb {max} szint lehet.',
      badLevel:
        'Egy szinthez 1 és 100 közötti százalék és egy mennyiség kell: light, moderate, heavy vagy off.',
      levelExists: '{percent}%-nál már van szint.',
      noSuchLevel: 'Nincs {n}. szint.',
      lastLevel:
        'Az utolsó szintet nem lehet eltávolítani. Állítsd inkább a mennyiségét off értékre.',
      badAmount:
        'Nem változott. Fröccsenések: 1-től 5-ig, a legkevesebb nem lehet több a legtöbbnél. Méret: 25-től 300-ig. Esélyek: 0-tól 100-ig. Csak egész számok.',
      badSlot:
        '{slot} nem képhely. Használd ezeket: spatter1-től spatter6-ig vagy pool1-től pool3-ig.',
      selectOneImage: 'Jelölj ki egy képet a térképen, vagy adj meg egy képcímet.',
      badAddress:
        'Ez a kép nem használható. Roll20-könyvtárba feltöltött képnek kell lennie (nem lehet Marketplace-grafika vagy más oldalról származó kép).',
      badKind: 'Add meg: spatter vagy pool.',
      selectImages: 'Jelölj ki egy vagy több képet a térképen, vagy adj meg egy képcímet.',
      imagesFull: 'Ebből a fajtából nincs hely több képnek.',
      imageDuplicate: 'Ez a kép már szerepel a listán.',
      noSuchImage: 'Ebben a listában nincs {n}. kép.',
      unknownSetting: 'Ismeretlen beállítás: {setting}.',
      settingRejected: '{value} nem érvényes érték ehhez: {setting}.',
    },
    deck: {
      subtitle: 'Parancspult',
      menuTitle: 'Menü',
      menuDesc: 'A menü, az egyes oldalak tartalma, a beállítások és a súgó.',
      switchTitle: 'Kapcsolók',
      switchDesc: 'Vér az egész játékra, vagy arra az oldalra, ahol éppen vagy.',
      clearTitle: 'Tisztítás',
      clearDesc: 'Vér eltávolítása az oldaladról vagy a kijelölt tokenek körül.',
      byHandTitle: 'Vér elhelyezése kézzel',
      byHandDesc: 'Előbb jelölj ki tokeneket. A vérnyom az utolsó mozgást követi.',
      selectedTitle: 'Kijelölt tokenek',
      selectedDesc: 'A kijelölt tokenek karaktereinek szabályai.',
      toolsTitle: 'Beállítás',
      toolsDesc: 'Vérszintek, mennyiségek, képek és a segédanyagok.',
      footer: 'A teljes útmutató a(z) {help} segédanyagban található.',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Vér a térképen, ahogy zajlik a harc',
      overview: {
        heading: 'Áttekintés',
        body: 'A Blood and Honor magától, parancsok nélkül hagy vért a térképen: fröccsenést, amikor egy sebesült tokent találat ér, vérnyomot, amikor mozog, és tócsát, amikor 0 életerőpontra esik. A vér közönséges kép a Térkép rétegen, ezért ott marad, ahová hullott, amíg le nem tisztítod.',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Telepítsd a Modot. Az alapértelmezett vérképek benne vannak, így semmit sem kell szerkeszteni.',
          'Az életerőpontokat olyan tokensávban tartsd, amelynek van maximuma. Automatikus módban a DeathTracker vagy a HealthColors által használt sávot követi, ha egyik sincs, az 1. sávot.',
          'Sebezz meg egy tokent az életerőpontjai felére vagy az alá, és megjelenik a vér. Mozgasd, és vérnyomot hagy. Vidd le 0-ra, és tócsát hagy.',
          'A menühöz írd be: !blood. Itt letisztíthatod a vért, és beállíthatod, ki vérzik, valamint a szinteket, a színeket és a képeket.',
        ],
      },
      bleeding: {
        heading: 'Mi vérzik, és mikor',
        points: [
          'Csak azok a tokenek véreznek, amelyek a Token rétegen vannak, és van életerőpont-értékük és maximumuk. Az üres sávot soha nem veszi 0-nak.',
          'Fröccsenés: az életerőpontok csökkentek, és a token valamelyik vérszinten van. Nagyobb találat nagyobb fröccsenést okoz.',
          'Vérnyom: a token mozgott, miközben valamelyik vérszinten volt. A cseppek a megtett utat követik, az útpontokkal együtt.',
          'Tócsa: az életerőpontok 0 fölöttről 0-ra vagy az alá estek; minden elesésnél egyszer. DeathTrackerrel a tócsa megvárhatja, amíg a token meghal.',
          'Hogy ki vérzik, azt a Ki vérzik beállítás dönti el: mindenki, csak a játékosok, csak az NJK-k, vagy csak az általad választott tokenek.',
          'Az első szint fölé gyógyított token nem vérzik tovább. A 0-n álló token nem hagy vérnyomot.',
          'A foltok mérete a tokenhez igazodik: egy Nagy lény nagyobb foltokat hagy.',
        ],
      },
      levels: {
        heading: 'Vérszintek és mennyiségek',
        points: [
          'Egy szint a maximális életerőpontok egy hányadából és egy vérmennyiségből áll. Az alapértelmezések: Enyhe 50%-nál vagy alatta, Közepes 30%-nál, Erős 10%-nál, és tócsa 0-nál.',
          'A szinteket (egytől ötig) a Szintek kártyán vagy a !blood level paranccsal módosíthatod, adhatod hozzá vagy távolíthatod el.',
          'Az Enyhe, a Közepes és az Erős is beállítható: hány fröccsenést ad egy találat, mekkorák, mennyi a vér esélye találatnál és a vérnyom esélye mozgásnál. Lásd a Mennyiségek kártyát vagy a !blood amount parancsot.',
          'Ha a DeathTracker telepítve van, az első szint kezdődhet a DeathTracker Vérző küszöbénél.',
        ],
      },
      clearing: {
        heading: 'A vér letisztítása',
        points: [
          'Az Oldal letisztítása eltávolítja a vért arról az oldalról, ahol éppen vagy. A Tisztítás a kijelöltek körül a kijelölt tokenek közelében lévő vért távolítja el. A Minden oldal letisztítása mindent eltávolít.',
          'Az Utolsó visszavonása az utolsó találat vagy mozgás vérét távolítja el.',
          'Minden oldalnak van egy felső korlátja (alapértelmezés szerint 150). A korlát fölött előbb a legrégebbi vérnyomcseppek tűnnek el, aztán a fröccsenések, végül a tócsák.',
          'Beállítható egy percben megadott élettartam, amely után a vér magától eltűnik.',
          'A kézzel törölt vért a Mod egyszerűen nem követi tovább. A vér ugyanúgy mozgatható, átméretezhető és forgatható, mint bármely térképi kép.',
          'A játékosok nem tisztíthatják le a vért, hacsak a beállításokban meg nem engeded; akkor a !blood clear azon az oldalon működik, ahol éppen vannak.',
          'A Combat Encounter Director 1.0.3 és az újabb verziók le tudják tisztítani a vért, amikor visszaállítanak egy oldalt vagy betöltenek egy összecsapást.',
        ],
      },
      rules: {
        heading: 'Színek és szabályok egy karakterhez',
        points: [
          'Az alapértelmezett vérszín egy beállítás: red, green, black, blue, purple, orange, yellow, white vagy bármilyen hexa szín.',
          'Jelölj ki tokeneket, és a Vér színe, a Vérzik vagy a Soha nem vérzik gombbal állíts be egy szabályt. A szabály a karakterhez tartozik, így egy szörny minden példánya követi. A karakter nélküli token a saját szabályát őrzi meg.',
          'A 0.8-as verzió szavai a token KM-megjegyzéseiben továbbra is működnek: noblood, valamint bloodcolor_ és utána egy színnév.',
          'Kapcsold ki az oldalt, ahol nem kell vér, például egy városnál vagy egy világtérképnél.',
          'A vérnyom megmutatja, merre ment egy sebesült lény. Ha ez elárulna egy rejtőzködő szörnyet, állítsd a Ki vérzik beállítást Csak a játékosok értékre, vagy kapcsold ki az oldalt.',
        ],
      },
      images: {
        heading: 'Képek',
        points: [
          'Hat fröccsenéskép és három tócsakép van a csomagban. A vérnyomok a fröccsenésképeket használják.',
          'Minden folt véletlenszerű szögben elforgatva kerül le, így ugyanaz a kép minden alkalommal másképp néz ki.',
          'Mind a kilenc lecserélhető a saját képedre, visszaállítható vagy kikapcsolható a Képek kártyán vagy a !blood image set paranccsal.',
          'Saját grafika használatához húzd a térképre, jelöld ki, és nyomd meg a Csere gombot üresen hagyott címmel. További képek ugyanígy adhatók hozzá a Kijelöltek hozzáadása gombbal.',
          'Csak Roll20-könyvtárba feltöltött képek használhatók. A Roll20 nem engedi, hogy a Modok Marketplace-grafikát helyezzenek el.',
          'A piros vér a piros képeket használja változtatás nélkül. A többi szín egy sötétszürke készletet használ, amelyet a Mod színez. A saját képedet minden színhez használja, a színnel árnyalva.',
        ],
      },
      otherMods: {
        heading: 'Együttműködés más Modokkal',
        points: [
          'DeathTracker 1.0 vagy újabb: Automatikus módban ugyanazt az életerőpont-sávot használja; az első vérszint követheti a Vérző küszöbét; a tócsa pedig akkor is lekerülhet, amikor a DeathTracker halottnak jelöl egy tokent (játékos karakternél három sikertelen halálmentő dobás után).',
          'HealthColors: Automatikus módban az ő életerőpont-sávját használja, ha a DeathTracker nincs telepítve. A HealthColors színezi a tokent, a DeathTracker megjelöli, a Blood and Honor pedig összevérezi a padlót.',
          'TokenMod és SmartAoE: az általuk módosított életerőpontokat és mozgásokat azonnal észleli.',
          'AlterBars és más Modok, amelyek jelzés nélkül módosítanak egy sávot: minden Mod-parancs után röviddel újra megnézi a tokenek életerőpontjait azokon az oldalakon, ahol a játékosok vagy a KM vannak. Ez a beállításokban kikapcsolható.',
          'Combat Encounter Director 1.0.3 vagy újabb: az oldal visszaállítása és az összecsapás betöltése letisztíthatja a vért.',
        ],
      },
      commands: {
        heading: 'Parancsok',
        intro: 'Minden parancs a KM-nek szól. A menü minden gombja ezek egyikét futtatja.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'A beállításokat a Beállítások kártyán módosíthatod, vagy a !blood config paranccsal, amelyet a név és egy érték követ. A játék kezdete előtt a Mod oldalán is megadhatók.',
        colKey: 'Beállítás',
        colDesc: 'Mit csinál',
        rows: {
          language: 'A menük, az üzenetek és a segédanyagok nyelve.',
          enabled: 'Főkapcsoló minden automatikus vérhez.',
          hpBar:
            'Az életerőpontokat tartalmazó sáv: auto, 1, 2 vagy 3. Az auto a DeathTrackert követi, aztán a HealthColorst, végül az 1. sávot.',
          followBloodied:
            'Bekapcsolva: az első vérszint a DeathTracker Vérző küszöbénél kezdődik. DeathTracker szükséges hozzá.',
          bleeders:
            'Ki vérzik: all, players, npcs vagy selected (csak a set bleed on paranccsal megjelölt tokenek).',
          spatter: 'Fröccsenések, amikor valamelyik vérszinten lévő tokent találat ér.',
          trail: 'Vérnyomok, amikor valamelyik vérszinten lévő token mozog.',
          pool: 'Tócsa, amikor egy token 0 életerőpontra esik.',
          trailSpacing:
            'Mezők száma a cseppek között egy mozgás mentén (1-től 10-ig). Erős vérzésnél a felére csökken.',
          trailMax: 'Legtöbb csepp egy mozgásból (1-től 20-ig).',
          poolOn:
            'Mikor kerül le a tócsa: zero (0 életerőpontnál) vagy dead (amikor a DeathTracker halottnak jelöli a tokent).',
          pageCap: 'Legtöbb vérkép egy oldalon (10-től 500-ig). A legrégebbiek tűnnek el először.',
          lifetime:
            'Ennyi perc után tűnik el magától a vér (0-tól 1440-ig). 0 esetén megmarad, amíg le nem tisztítják.',
          colour: 'Alapértelmezett vérszín: egy színnév vagy egy hexa szín.',
          playersClear: 'Letisztíthatják-e a játékosok a vért a saját oldalukon.',
          watch: 'Olyan Modok életerőpont-változásainak keresése, amelyek nem jelzik őket.',
          levels: 'Vérszintek a maximális életerőpontok hányada szerint. Lásd: !blood level.',
          amounts: 'Mit jelent az Enyhe, a Közepes és az Erős. Lásd: !blood amount.',
          images: 'A kilenc alapértelmezett kép és a továbbiak. Lásd: !blood image.',
          showReadyMessage:
            'Kap-e a KM suttogva egy kártyát a Mod minden indulásakor, gombokkal a menühöz, a Súgóhoz, a Beállításokhoz és az Elrejtés betöltéskor lehetőséghez. Alapból ki van kapcsolva.',
        },
      },
      api: {
        heading: 'Más Modoknak',
        intro:
          'Más Modok ezeket a BloodAndHonor objektumon hívhatják meg. Egyik sem dob hibát: rossz argumentumra null, üres lista vagy 0 az eredmény.',
        colFunction: 'Függvény',
        colDesc: 'Mit csinál',
        rows: {
          spatter:
            'Azonnal fröccsenést helyez el egy tokennél. A méret a token szélességének százaléka. Visszaadja a képet.',
          pool: 'Azonnal tócsát helyez el egy token alatt. Visszaadja a képet.',
          trail: 'Vérnyomot helyez el egy pontlista mentén vagy a token utolsó mozgása mentén.',
          check:
            'Megvizsgál egy tokent, miután a Modod módosította az életerőpontjait (a Roll20 erre nem vált ki eseményt).',
          clear:
            'Eltávolítja a vért egy oldalról, egy token körül vagy minden oldalról. Visszaadja a darabszámot.',
          count: 'Mennyi vér van nyilvántartva egy oldalon.',
          isEnabled: 'Be van-e kapcsolva a vér a játékra vagy egy oldalra.',
        },
      },
      upgrading: {
        heading: 'Áttérés a 0.8-as verzióról',
        points: [
          'Nincs szerkesztendő szkript. A képek benne vannak, az életerőpont-sáv pedig beállítás.',
          'A !clearblood helyett most !blood clear van, és törli a vért, ahelyett hogy a sarokba tenné.',
          'A 0.8 által hátrahagyott vér eltávolításához használd ezt: !blood clear all --sweep.',
          'A noblood és a bloodcolor_ a KM-megjegyzésekben továbbra is működik. A színek most már megfelelnek a nevüknek.',
          'A tócsák minden elesésnél egyszer kerülnek le, nem minden 0-n történő változásnál.',
        ],
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'Nincs vér: ellenőrizd, hogy a Vér be van kapcsolva és az oldal is be van kapcsolva, hogy a tokennek van értéke és maximuma az életerőpont-sávban, és hogy a Ki vérzik beállításba beletartozik. A !blood status megmutatja, melyik sávot olvassa.',
          'A vér lekerült, de nem látszik: nyomd meg az Előtérbe hozás gombot. A térképkép rárajzolódhat arra a vérre, amely azelőtt készült, hogy bárki megnyitotta volna az oldalt.',
          'Túl sok a vér: csökkentsd a korlátot, állíts be élettartamot, vagy csökkentsd az esélyeket a Mennyiségek kártyán.',
          'Egy másik Mod sebzése nem hagy vért: győződj meg róla, hogy a Más Modok életerőpont-változásainak figyelése be van kapcsolva, és hogy a token olyan oldalon van, ahol te vagy a játékosok vagytok.',
          'A saját képedet elutasítja: fel kell tölteni a Roll20-könyvtáradba. A Marketplace-grafikát a Modok nem használhatják.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A nyelvet a Beállítások kártyán választhatod ki, vagy a !blood config language paranccsal, amelyet egy kód követ.',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
        colLanguage: 'Nyelv',
        colNative: 'Saját neve',
        colCode: 'Kód',
      },
      credits: {
        heading: 'Közreműködők',
        original: 'Készítette',
        thread: 'Fórumtéma',
        patches: 'A 0.8.1 és a 0.8.2 javításait készítette',
        maintainer: 'Az 1.0-s verziót készítette',
        support: 'A hibákat kérjük a Roll20 fórumán vagy a GitHubon jelezni.',
      },
      footer: 'Minden parancshoz van gomb a(z) {deck} segédanyagban.',
    },
  };

  var localeIt = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Impostazioni',
      levels: 'Livelli di sangue',
      amounts: 'Quantità di sangue',
      images: 'Immagini del sangue',
      status: 'Blood and Honor - Stato',
      help: 'Blood and Honor - Comandi',
    },
    menu: {
      blood: 'Sangue',
      page: 'Questa pagina: {page}',
      count: 'Sangue su questa pagina',
    },
    sections: {
      clear: 'Pulisci il sangue',
      byHand: 'Metti il sangue sui token selezionati',
      selected: 'Regole per i token selezionati',
      setUp: 'Configurazione',
      general: 'Generale',
      hp: 'Punti ferita',
      blood: 'Sangue',
      limits: 'Limiti',
    },
    buttons: {
      on: 'Attivo',
      off: 'Disattivo',
      turnOn: 'Attiva',
      turnOff: 'Disattiva',
      bloodOn: 'Sangue attivo',
      bloodOff: 'Sangue disattivo',
      pageOn: 'Pagina attiva',
      pageOff: 'Pagina disattiva',
      clearPage: 'Pulisci pagina',
      clearSelected: 'Pulisci attorno ai selezionati',
      clearAll: 'Pulisci tutte le pagine',
      cancel: 'Annulla',
      undo: "Annulla l'ultimo",
      front: 'Porta in primo piano',
      spatter: 'Schizzo',
      pool: 'Pozza',
      trail: 'Scia',
      colour: 'Colore del sangue',
      bleedOn: 'Sanguina',
      bleedOff: 'Non sanguina mai',
      clearRule: 'Rimuovi regole',
      settings: 'Impostazioni',
      levels: 'Livelli',
      amounts: 'Quantità',
      images: 'Immagini',
      status: 'Stato',
      help: 'Aiuto',
      menu: 'Menu',
      back: 'Indietro',
      reset: 'Ripristina',
      rebuild: 'Ricrea le dispense',
      addLevel: 'Aggiungi un livello',
      replace: 'Cambia',
      default: 'Originale',
      remove: 'Rimuovi',
      addSelected: 'Aggiungi selezionati',
      hideReady: 'Nascondi al caricamento',
    },
    prompts: {
      clearAll: 'Rimuovere il sangue da tutte le pagine?',
      amount: 'Quantità di sangue',
      colour: 'Colore del sangue',
      reset: 'Riportare ogni impostazione al valore predefinito?',
      percent: 'A questa % dei punti ferita massimi o meno',
      address: "Indirizzo dell'immagine - lascia vuoto per usare l'immagine selezionata",
      resetImages: 'Tornare alle nove immagini predefinite?',
    },
    choices: {
      defaultColour: 'Colore predefinito',
      hpBar: {
        auto: 'Auto',
        bar: 'Barra {bar}',
        autoNow: 'Auto (barra {bar})',
      },
      bleeders: {
        all: 'Tutti',
        players: 'Solo i giocatori',
        npcs: 'Solo i PNG',
        selected: 'Solo i token scelti',
      },
      poolOn: {
        zero: 'A 0 punti ferita',
        dead: 'Quando DeathTracker lo dà per morto',
      },
      minutes: '{n} min',
      cells: '{n} caselle',
    },
    colours: {
      red: 'Rosso',
      green: 'Verde',
      black: 'Nero',
      blue: 'Blu',
      purple: 'Viola',
      orange: 'Arancione',
      yellow: 'Giallo',
      white: 'Bianco',
    },
    amounts: {
      light: 'Leggero',
      moderate: 'Moderato',
      heavy: 'Intenso',
      off: 'Niente sangue',
    },
    amountFields: {
      min: 'Minimo di schizzi per colpo',
      max: 'Massimo di schizzi per colpo',
      size: 'Dimensione dello schizzo (% della larghezza del token)',
      hit: 'Probabilità di sangue a ogni colpo',
      move: 'Probabilità di scia a ogni movimento',
    },
    settings: {
      language: 'Lingua',
      enabled: 'Sangue',
      hpBar: 'Barra dei punti ferita',
      followBloodied: 'Inizia dalla soglia Sanguinante di DeathTracker',
      bleeders: 'Chi sanguina',
      spatter: 'Schizzo quando viene colpito',
      trail: 'Scia quando si muove',
      pool: 'Pozza quando cade',
      trailSpacing: 'Distanza tra le gocce della scia (caselle)',
      trailMax: 'Massimo di gocce per movimento',
      poolOn: 'Metti la pozza',
      pageCap: 'Massimo di sangue per pagina',
      lifetime: 'Durata del sangue (minuti, 0 = per sempre)',
      colour: 'Colore del sangue',
      playersClear: 'I giocatori possono pulire il sangue',
      watch: 'Controlla i punti ferita cambiati da altri Mod',
      showReadyMessage: 'Mostra il messaggio di pronto al caricamento',
    },
    notes: {
      barDefault:
        'Auto: nessuna barra di DeathTracker o HealthColors trovata, quindi si usa la barra 1.',
      barFrom: 'Auto: la barra usata da {mod}.',
      needsDeathTracker: 'Richiede DeathTracker 1.0 o successivo.',
      levels:
        'Un token sanguina quando i suoi punti ferita sono pari o inferiori a un livello. Il livello più basso raggiunto decide la quantità.',
      followBloodied:
        'Il primo livello inizia dalla soglia Sanguinante di DeathTracker: {percent}%.',
      amounts:
        'Che cosa significano Leggero, Moderato e Intenso. Le dimensioni sono una percentuale della larghezza del token.',
      images:
        "Cambia un'immagine incollando un indirizzo, oppure seleziona un'immagine sulla mappa e premi Cambia lasciando vuoto l'indirizzo.",
    },
    levels: {
      row: 'Livello {n}',
      pool: 'Pozza',
      poolAt: 'a 0 punti ferita',
      line: 'Al {percent}% o meno: {amount}',
    },
    images: {
      default: 'predefinita',
      replaced: 'sostituita',
      off: 'disattivata',
      extra: {
        spatter: 'Altre immagini di schizzi',
        pool: 'Altre immagini di pozze',
      },
      none: 'Nessuna.',
      inUse: 'Immagini in uso: {spatters} schizzi, {pools} pozze.',
    },
    status: {
      unnamedPage: 'Pagina senza nome',
      unnamed: 'Token senza nome',
      fromSetting: 'la tua impostazione',
      fromDefault: 'il valore predefinito',
      bar: 'Barra {bar} (da {from})',
      counts: 'Sangue per pagina',
      countsNote:
        'Il numero di immagini di sangue su ogni pagina. Una pagina ne conserva al massimo {cap}; le più vecchie vengono rimosse per prime.',
      noBlood: 'Nessun sangue da nessuna parte.',
      pagesOff: 'Pagine disattivate: {pages}',
      mods: 'Altri Mod trovati',
      noMods: 'Nessuno.',
    },
    help: {
      menu: 'Apre il menu.',
      onOff: 'Attiva o disattiva il sangue per tutta la partita.',
      page: 'Attiva o disattiva il sangue per la pagina in cui ti trovi.',
      clear:
        'Rimuove il sangue: sulla tua pagina (predefinito), attorno ai token selezionati o su tutte le pagine. --sweep rimuove anche il sangue di cui il Mod ha perso traccia e quello lasciato dalla versione 0.8.',
      undo: "Rimuove il sangue dell'ultimo colpo o movimento.",
      front: "Riporta il sangue della tua pagina davanti all'immagine della mappa.",
      spatter: 'Mette uno schizzo su ogni token selezionato.',
      pool: 'Mette una pozza sotto ogni token selezionato.',
      trail: "Mette una scia lungo l'ultimo movimento di ogni token selezionato.",
      setColour:
        'Imposta il colore del sangue dei personaggi dei token selezionati: red, green, black, blue, purple, orange, yellow, white o un colore esadecimale come #3a7d2c.',
      setBleed:
        'Fa sanguinare, o non sanguinare mai, i personaggi dei token selezionati. Con Chi sanguina impostato su Solo i token scelti, è così che si scelgono.',
      setClear:
        'Rimuove le regole di colore e di sanguinamento dei personaggi dei token selezionati.',
      level:
        'Cambia un livello di sangue: la sua percentuale dei punti ferita massimi e la sua quantità.',
      levelManage: 'Aggiunge un livello, ne rimuove uno o torna ai livelli predefiniti.',
      amount:
        'Imposta che cosa significa una quantità: minimo e massimo di schizzi per colpo (1-5), dimensione in percentuale della larghezza del token (25-300), probabilità a ogni colpo e probabilità di scia a ogni movimento (0-100).',
      amountReset: 'Torna alle quantità predefinite.',
      imageSet:
        "Sostituisce una delle nove immagini predefinite (da spatter1 a spatter6, da pool1 a pool3), la ripristina o la disattiva. Senza indirizzo si usa l'immagine selezionata.",
      imageAdd: 'Aggiunge altre immagini da un indirizzo o dalle immagini selezionate.',
      imageManage:
        "Mostra le immagini, rimuove un'immagine aggiunta o torna alle nove predefinite.",
      config: 'Mostra le impostazioni o ne cambia una.',
      configReset: 'Riporta ogni impostazione al valore predefinito.',
      status:
        'Mostra il sangue su ogni pagina, i livelli, la barra dei punti ferita e gli altri Mod trovati.',
      journal: 'Ricrea le dispense Help e Pannello comandi.',
      help: 'Mostra questo elenco.',
      ids: 'Aggiungi --ids id1,id2 a un comando per indicare i token invece di selezionarli.',
    },
    messages: {
      readyHint:
        'Il sangue compare sulla mappa man mano che i token vengono feriti. Scrivi <code>{command}</code> per aprire il menu. Non serve alcuna configurazione.',
      noImages:
        'Blood and Honor non ha immagini da usare: sono tutte disattivate. Apri !blood image list e ripristinane una.',
      cleared: 'Sangue rimosso: {count}.',
      undone: 'Sangue rimosso: {count}.',
      nothingToUndo: "Non c'è niente da annullare.",
      front: 'Sangue portato in primo piano: {count}.',
      ruleCleared: 'Regole rimosse per {names}.',
      bleedOn: '{names}: sanguinerà.',
      bleedOff: '{names}: non sanguinerà mai.',
      colourSet: 'Colore del sangue per {names}: {colour}.',
      colourDefault: '{names}: ora si usa il colore del sangue predefinito.',
      levelsReset: 'I livelli di sangue sono tornati ai valori predefiniti.',
      levelAdded: 'Livello aggiunto: al {percent}% o meno, {amount}.',
      levelRemoved: 'Livello {n} rimosso.',
      levelSet: 'Livello impostato: al {percent}% o meno, {amount}.',
      amountsReset: 'Le quantità di sangue sono tornate ai valori predefiniti.',
      amountSet:
        '{name}: da {min} a {max} schizzi, dimensione {size}%, {hit}% a ogni colpo, {move}% a ogni movimento.',
      imagesReset: 'Ripristinate le nove immagini predefinite.',
      imageDefault: '{slot} è tornato alla sua immagine predefinita.',
      imageOff: '{slot} è disattivato.',
      imageSet: '{slot} ora usa la tua immagine.',
      imagesAdded: 'Immagini aggiunte: {count}.',
      imageRemoved: 'Immagine rimossa.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Ogni impostazione è tornata al valore predefinito.',
      journalRebuilt: 'Dispense {help} e {deck} ricreate.',
    },
    ready: {
      body: 'Blood and Honor {version} è pronto.',
      hint: "Per vedere un breve riquadro di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    errors: {
      hint: 'Scrivi !blood help per vedere i comandi.',
      gmOnly: 'Solo il Master può usare questo comando.',
      noTokens: 'Seleziona prima uno o più token.',
      onOrOff: 'Indica on oppure off.',
      badScope: 'Indica page, selected oppure all.',
      badAmountName: '{name} non è una quantità. Usa light, moderate o heavy.',
      badSet: 'Usa set colour, set bleed o set clear.',
      badColour:
        '{colour} non è un colore. Usa red, green, black, blue, purple, orange, yellow, white o un colore esadecimale.',
      unknownCommand: 'Comando sconosciuto: {command}.',
      levelsFull: 'Non possono esserci più di {max} livelli.',
      badLevel:
        'Un livello richiede una percentuale da 1 a 100 e una quantità: light, moderate, heavy oppure off.',
      levelExists: "C'è già un livello al {percent}%.",
      noSuchLevel: 'Il livello {n} non esiste.',
      lastLevel: "L'ultimo livello non può essere rimosso. Imposta invece la sua quantità su off.",
      badAmount:
        'Nessuna modifica. Schizzi: da 1 a 5, con il minimo non superiore al massimo. Dimensione: da 25 a 300. Probabilità: da 0 a 100. Solo numeri interi.',
      badSlot:
        '{slot} non è uno slot immagine. Usa da spatter1 a spatter6 oppure da pool1 a pool3.',
      selectOneImage:
        "Seleziona un'immagine sulla mappa, oppure indica l'indirizzo di un'immagine.",
      badAddress:
        "Questa immagine non può essere usata. Deve essere un'immagine caricata in una libreria di Roll20 (non una grafica del Marketplace né di un altro sito).",
      badKind: 'Indica spatter oppure pool.',
      selectImages:
        "Seleziona una o più immagini sulla mappa, oppure indica l'indirizzo di un'immagine.",
      imagesFull: "Non c'è spazio per altre immagini di questo tipo.",
      imageDuplicate: "Questa immagine è già nell'elenco.",
      noSuchImage: "In questo elenco non c'è l'immagine {n}.",
      unknownSetting: 'Impostazione sconosciuta: {setting}.',
      settingRejected: '{value} non è un valore valido per {setting}.',
    },
    deck: {
      subtitle: 'Pannello comandi',
      menuTitle: 'Menu',
      menuDesc: "Il menu, che cosa c'è su ogni pagina, le impostazioni e l'aiuto.",
      switchTitle: 'Interruttori',
      switchDesc: 'Il sangue per tutta la partita, o per la pagina in cui ti trovi.',
      clearTitle: 'Pulisci',
      clearDesc: 'Rimuove il sangue dalla tua pagina o attorno ai token selezionati.',
      byHandTitle: 'Metti il sangue a mano',
      byHandDesc: "Seleziona prima i token. Una scia segue l'ultimo movimento.",
      selectedTitle: 'Token selezionati',
      selectedDesc: 'Regole per i personaggi dei token selezionati.',
      toolsTitle: 'Configurazione',
      toolsDesc: 'Livelli di sangue, quantità, immagini e dispense.',
      footer: 'Le istruzioni complete sono nella dispensa {help}.',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Sangue sulla mappa mentre lo scontro va avanti',
      overview: {
        heading: 'Panoramica',
        body: 'Blood and Honor lascia sangue sulla mappa senza alcun comando: uno schizzo quando un token ferito viene colpito, una scia quando si muove e una pozza quando scende a 0 punti ferita. Il sangue è fatto di normali immagini sul livello Mappa, quindi resta dove è caduto finché non lo pulisci.',
      },
      quickStart: {
        heading: 'Avvio rapido',
        steps: [
          "Installa il Mod. Le immagini di sangue predefinite sono incluse, quindi non c'è niente da modificare.",
          'Tieni i punti ferita in una barra del token che abbia un massimo. Su Auto il Mod segue la barra usata da DeathTracker o HealthColors; altrimenti la barra 1.',
          'Porta un token a metà dei suoi punti ferita o meno e comparirà il sangue. Se lo muovi lascerà una scia; se lo porti a 0 lascerà una pozza.',
          'Scrivi !blood per aprire il menu: da lì puoi pulire il sangue e scegliere chi sanguina, i livelli, i colori e le immagini.',
        ],
      },
      bleeding: {
        heading: 'Che cosa sanguina, e quando',
        points: [
          'Sanguinano solo i token sul livello Token con un valore di punti ferita e un massimo. Una barra vuota non conta mai come 0.',
          'Schizzo: i punti ferita sono scesi e il token è dentro un livello di sangue. Più forte è il colpo, più grande è lo schizzo.',
          'Scia: il token si è mosso mentre era dentro un livello di sangue. Le gocce seguono il percorso fatto, punti di passaggio compresi.',
          'Pozza: i punti ferita sono passati da sopra 0 a 0 o meno, una volta per ogni caduta. Con DeathTracker, la pozza può aspettare che il token sia morto.',
          'Chi sanguina è un’impostazione: tutti, solo i giocatori, solo i PNG o solo i token che scegli.',
          'Un token curato sopra il primo livello smette di sanguinare. Un token a 0 non lascia scia.',
          'Le dimensioni del sangue seguono il token: una creatura Grande lascia macchie più grandi.',
        ],
      },
      levels: {
        heading: 'Livelli e quantità di sangue',
        points: [
          'Un livello è una parte dei punti ferita massimi e una quantità di sangue. I valori predefiniti: Leggero al 50% o meno, Moderato al 30%, Intenso al 10% e una pozza a 0.',
          'Cambia, aggiungi o rimuovi livelli (da uno a cinque) dal riquadro Livelli o con !blood level.',
          'Anche Leggero, Moderato e Intenso sono impostazioni: quanti schizzi dà un colpo, la loro dimensione, la probabilità di sangue a ogni colpo e la probabilità di scia a ogni movimento. Vedi il riquadro Quantità o !blood amount.',
          'Con DeathTracker installato, il primo livello può iniziare dalla soglia Sanguinante di DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Pulire il sangue',
        points: [
          'Pulisci pagina rimuove il sangue dalla pagina in cui ti trovi. Pulisci attorno ai selezionati rimuove il sangue vicino ai token selezionati. Pulisci tutte le pagine rimuove tutto.',
          "Annulla l'ultimo rimuove il sangue dell'ultimo colpo o movimento.",
          'Ogni pagina ha un tetto (150 come valore predefinito). Oltre il tetto se ne vanno prima le gocce di scia più vecchie, poi gli schizzi, poi le pozze.',
          'Si può impostare una durata in minuti, dopo la quale il sangue viene rimosso da solo.',
          'Il sangue che elimini a mano viene semplicemente tolto dal registro. Il sangue può essere spostato, ridimensionato e ruotato come qualsiasi immagine della mappa.',
          'I giocatori non possono pulire il sangue a meno che tu non lo permetta nelle impostazioni; in quel caso !blood clear funziona per la pagina in cui si trovano.',
          'Combat Encounter Director 1.0.3 e successivi può pulire il sangue quando ripristina una pagina o carica un incontro.',
        ],
      },
      rules: {
        heading: 'Colori e regole per un personaggio',
        points: [
          "Il colore del sangue predefinito è un'impostazione: rosso, verde, nero, blu, viola, arancione, giallo, bianco o qualsiasi colore esadecimale.",
          'Seleziona i token e usa Colore del sangue, Sanguina o Non sanguina mai per impostare una regola. La regola è conservata per il personaggio, quindi ogni copia di un mostro la segue. Un token senza personaggio conserva la propria regola.',
          'Le parole della versione 0.8 nelle note del Master di un token funzionano ancora: noblood, e bloodcolor_ seguito dal nome di un colore.',
          'Disattiva una pagina per non avere sangue lì, per esempio in una città o su una mappa del mondo.',
          'Una scia mostra dove è andata una creatura ferita. Se questo rischia di rivelare un mostro nascosto, imposta Chi sanguina su Solo i giocatori o disattiva la pagina.',
        ],
      },
      images: {
        heading: 'Immagini',
        points: [
          'Sono incluse sei immagini di schizzi e tre immagini di pozze. Le scie usano gli schizzi.',
          'Ogni segno viene ruotato di un angolo casuale quando viene posato, così la stessa immagine appare diversa ogni volta.',
          'Ognuna delle nove può essere sostituita con una tua immagine, ripristinata o disattivata, dal riquadro Immagini o con !blood image set.',
          "Per usare la tua grafica: trascinala sulla mappa, selezionala e premi Cambia lasciando vuoto l'indirizzo. Altre immagini si aggiungono allo stesso modo con Aggiungi selezionati.",
          'Si possono usare solo immagini caricate in una libreria di Roll20. Roll20 non permette ai Mod di piazzare grafica del Marketplace.',
          'Il sangue rosso usa le immagini rosse così come sono. Gli altri colori usano una serie grigio scuro che viene tinta. Una tua immagine vale per tutti i colori, con il colore come tinta.',
        ],
      },
      otherMods: {
        heading: 'Uso con altri Mod',
        points: [
          'DeathTracker 1.0 o successivo: su Auto si usa la stessa barra dei punti ferita; il primo livello di sangue può seguire la sua soglia Sanguinante; e la pozza può essere messa quando segna un token come morto (per un personaggio giocante, dopo tre tiri salvezza contro morte falliti).',
          'HealthColors: su Auto si usa la sua barra dei punti ferita quando DeathTracker non è installato. HealthColors colora il token, DeathTracker lo contrassegna, Blood and Honor segna il pavimento.',
          'TokenMod e SmartAoE: i punti ferita e i movimenti che cambiano vengono visti subito.',
          'AlterBars e altri Mod che cambiano una barra senza segnalarlo: i punti ferita dei token sulle pagine in cui si trovano i giocatori o il Master vengono ricontrollati poco dopo ogni comando di un Mod. Si può disattivare nelle impostazioni.',
          'Combat Encounter Director 1.0.3 o successivo: il ripristino e il caricamento di un incontro possono pulire il sangue.',
        ],
      },
      commands: {
        heading: 'Comandi',
        intro: 'Tutti i comandi sono per il Master. Ogni pulsante del menu esegue uno di questi.',
        colCommand: 'Comando',
        colDesc: 'Che cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        intro:
          'Cambia le impostazioni dal riquadro Impostazioni, o con !blood config seguito dal nome e da un valore. Si possono impostare anche nella pagina del Mod prima che la partita inizi.',
        colKey: 'Impostazione',
        colDesc: 'Che cosa fa',
        rows: {
          language: 'Lingua di menu, messaggi e dispense.',
          enabled: 'Interruttore generale per tutto il sangue automatico.',
          hpBar:
            'La barra che contiene i punti ferita: auto, 1, 2 o 3. Auto segue DeathTracker, poi HealthColors, poi la barra 1.',
          followBloodied:
            'On: il primo livello di sangue inizia dalla soglia Sanguinante di DeathTracker. Richiede DeathTracker.',
          bleeders:
            'Chi sanguina: all, players, npcs o selected (solo i token contrassegnati con set bleed on).',
          spatter: 'Schizzi quando un token dentro un livello di sangue viene colpito.',
          trail: 'Scie quando un token dentro un livello di sangue si muove.',
          pool: 'Una pozza quando un token scende a 0 punti ferita.',
          trailSpacing:
            'Caselle tra le gocce lungo un movimento (da 1 a 10). Un sanguinamento abbondante le dimezza.',
          trailMax: 'Massimo di gocce per un movimento (da 1 a 20).',
          poolOn:
            'Quando viene messa la pozza: zero (a 0 punti ferita) o dead (quando DeathTracker segna il token come morto).',
          pageCap:
            'Massimo di immagini di sangue su una pagina (da 10 a 500). Le più vecchie vengono rimosse per prime.',
          lifetime:
            'Minuti prima che il sangue venga rimosso da solo (da 0 a 1440). 0 lo mantiene finché non viene pulito.',
          colour: 'Colore del sangue predefinito: il nome di un colore o un colore esadecimale.',
          playersClear: 'Se i giocatori possono pulire il sangue sulla loro pagina.',
          watch: 'Cerca i cambi di punti ferita fatti da Mod che non li segnalano.',
          levels: 'Livelli di sangue per parte dei punti ferita massimi. Vedi !blood level.',
          amounts: 'Che cosa significano Leggero, Moderato e Intenso. Vedi !blood amount.',
          images: 'Le nove immagini predefinite e quelle aggiunte. Vedi !blood image.',
          showReadyMessage:
            "Se al Master viene sussurrato un riquadro a ogni avvio del Mod, con pulsanti per il menu, l'Aiuto, le Impostazioni e Nascondi al caricamento. Disattivato per impostazione predefinita.",
        },
      },
      api: {
        heading: 'Per altri Mod',
        intro:
          "Gli altri Mod possono chiamare queste funzioni sull'oggetto BloodAndHonor. Nessuna genera errori: un argomento sbagliato dà null, un elenco vuoto o 0.",
        colFunction: 'Funzione',
        colDesc: 'Che cosa fa',
        rows: {
          spatter:
            "Mette subito uno schizzo su un token. La dimensione è una percentuale della larghezza del token. Restituisce l'immagine.",
          pool: "Mette subito una pozza sotto un token. Restituisce l'immagine.",
          trail: "Mette una scia lungo un elenco di punti, o lungo l'ultimo movimento del token.",
          check:
            'Valuta un token dopo che il tuo Mod ha cambiato i suoi punti ferita (Roll20 non genera alcun evento in quel caso).',
          clear:
            'Rimuove il sangue da una pagina, attorno a un token o da tutte le pagine. Restituisce il conteggio.',
          count: 'Quanto sangue è registrato su una pagina.',
          isEnabled: 'Se il sangue è attivo, per la partita o per una pagina.',
        },
      },
      upgrading: {
        heading: 'Se arrivi dalla versione 0.8',
        points: [
          "Non c'è nessuno script da modificare. Le immagini sono incluse e la barra dei punti ferita è un'impostazione.",
          "!clearblood ora è !blood clear, ed elimina il sangue invece di spostarlo nell'angolo.",
          'Per rimuovere il sangue lasciato dalla 0.8, usa !blood clear all --sweep.',
          'noblood e bloodcolor_ nelle note del Master funzionano ancora. I colori ora corrispondono ai loro nomi.',
          'Le pozze vengono messe una volta per ogni caduta, non a ogni cambiamento a 0.',
        ],
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          'Niente sangue: controlla che Sangue sia attivo e che la pagina sia attiva, che il token abbia un valore e un massimo nella barra dei punti ferita e che Chi sanguina lo includa. !blood status mostra quale barra viene letta.',
          "Il sangue è stato messo ma non si vede: premi Porta in primo piano. L'immagine della mappa può essere disegnata sopra il sangue creato prima che qualcuno aprisse la pagina.",
          'Troppo sangue: abbassa il tetto, imposta una durata o abbassa le probabilità nel riquadro Quantità.',
          'I danni di un altro Mod non lasciano sangue: assicurati che «Controlla i punti ferita cambiati da altri Mod» sia attivo e che il token sia su una pagina in cui vi trovate tu o i giocatori.',
          'La tua immagine viene rifiutata: deve essere caricata nella tua libreria di Roll20. La grafica del Marketplace non può essere usata dai Mod.',
        ],
      },
      languages: {
        heading: 'Lingue',
        body: 'Scegli la lingua nel riquadro Impostazioni o con !blood config language seguito da un codice.',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colLanguage: 'Lingua',
        colNative: 'Nome originale',
        colCode: 'Codice',
      },
      credits: {
        heading: 'Riconoscimenti',
        original: 'Creato da',
        thread: 'Discussione sul forum',
        patches: 'Correzioni nelle versioni 0.8.1 e 0.8.2 di',
        maintainer: 'Versione 1.0 di',
        support: 'Segnala i problemi sul forum di Roll20 o su GitHub.',
      },
      footer: 'I pulsanti per ogni comando sono nella dispensa {deck}.',
    },
  };

  var localeJa = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - 設定',
      levels: '出血段階',
      amounts: '血の量',
      images: '血の画像',
      status: 'Blood and Honor - 状況',
      help: 'Blood and Honor - コマンド',
    },
    menu: {
      blood: '血',
      page: 'このページ: {page}',
      count: 'このページの血',
    },
    sections: {
      clear: '血を消す',
      byHand: '選択中のトークンに血を置く',
      selected: '選択中のトークンのルール',
      setUp: 'セットアップ',
      general: '全般',
      hp: 'ヒット・ポイント',
      blood: '血',
      limits: '上限',
    },
    buttons: {
      on: 'オン',
      off: 'オフ',
      turnOn: 'オンにする',
      turnOff: 'オフにする',
      bloodOn: '血をオン',
      bloodOff: '血をオフ',
      pageOn: 'ページをオン',
      pageOff: 'ページをオフ',
      clearPage: 'ページを消去',
      clearSelected: '選択の周囲を消去',
      clearAll: '全ページを消去',
      cancel: 'キャンセル',
      undo: '直前を取り消す',
      front: '最前面へ',
      spatter: '血しぶき',
      pool: '血だまり',
      trail: '血の跡',
      colour: '血の色',
      bleedOn: '出血する',
      bleedOff: '出血しない',
      clearRule: 'ルールを消去',
      settings: '設定',
      levels: '段階',
      amounts: '量',
      images: '画像',
      status: '状況',
      help: 'ヘルプ',
      menu: 'メニュー',
      back: '戻る',
      reset: 'リセット',
      rebuild: 'ハンドアウトを再作成',
      addLevel: '段階を追加',
      replace: '置き換え',
      default: '既定',
      remove: '削除',
      addSelected: '選択を追加',
      hideReady: '読み込み時に隠す',
    },
    prompts: {
      clearAll: 'すべてのページの血を消しますか？',
      amount: '血の量',
      colour: '血の色',
      reset: 'すべての設定をデフォルトに戻しますか？',
      percent: '最大ヒット・ポイントのこの % 以下',
      address: '画像のアドレス - 空欄にすると選択中の画像を使います',
      resetImages: '9 枚のデフォルト画像に戻しますか？',
    },
    choices: {
      defaultColour: 'デフォルトの色',
      hpBar: {
        auto: '自動',
        bar: 'バー {bar}',
        autoNow: '自動（バー {bar}）',
      },
      bleeders: {
        all: '全員',
        players: 'プレイヤーのみ',
        npcs: 'NPC のみ',
        selected: '指定したトークンのみ',
      },
      poolOn: {
        zero: 'ヒット・ポイントが 0 のとき',
        dead: 'DeathTracker が死亡としたとき',
      },
      minutes: '{n} 分',
      cells: '{n} マス',
    },
    colours: {
      red: '赤',
      green: '緑',
      black: '黒',
      blue: '青',
      purple: '紫',
      orange: 'オレンジ',
      yellow: '黄',
      white: '白',
    },
    amounts: {
      light: '少量',
      moderate: '中量',
      heavy: '大量',
      off: '血なし',
    },
    amountFields: {
      min: '1 回の被弾での血しぶきの最少数',
      max: '1 回の被弾での血しぶきの最多数',
      size: '血しぶきの大きさ（トークン幅の %）',
      hit: '被弾時に血が出る確率',
      move: '移動時に血の跡が残る確率',
    },
    settings: {
      language: '言語',
      enabled: '血',
      hpBar: 'ヒット・ポイントのバー',
      followBloodied: 'DeathTracker の「重傷」から開始',
      bleeders: '出血する対象',
      spatter: '被弾時の血しぶき',
      trail: '移動時の血の跡',
      pool: '倒れたときの血だまり',
      trailSpacing: '血の跡の間隔（マス）',
      trailMax: '1 回の移動での最多滴数',
      poolOn: '血だまりを置くとき',
      pageCap: '1 ページの血の上限',
      lifetime: '血が残る時間（分、0 = 残す）',
      colour: '血の色',
      playersClear: 'プレイヤーが血を消せる',
      watch: '他の Mod によるヒット・ポイントの変化を監視',
      showReadyMessage: '読み込み時に準備完了メッセージを表示',
    },
    notes: {
      barDefault:
        '自動: DeathTracker または HealthColors のバーが見つからないため、バー 1 を使います。',
      barFrom: '自動: {mod} が使うバー。',
      needsDeathTracker: 'DeathTracker 1.0 以降が必要です。',
      levels:
        'トークンはヒット・ポイントがいずれかの段階以下になると出血します。到達した最も低い段階が量を決めます。',
      followBloodied: '最初の段階は DeathTracker の「重傷」のしきい値から始まります: {percent}%。',
      amounts: '少量・中量・大量の意味。大きさはトークン幅に対する割合です。',
      images:
        '貼り付けたアドレスで画像を置き換えるか、マップ上の画像を 1 つ選択し、アドレスを空欄のまま「置き換え」を押します。',
    },
    levels: {
      row: '段階 {n}',
      pool: '血だまり',
      poolAt: 'ヒット・ポイントが 0 のとき',
      line: '{percent}% 以下: {amount}',
    },
    images: {
      default: '既定',
      replaced: '置き換え済み',
      off: 'オフ',
      extra: {
        spatter: '追加の血しぶき画像',
        pool: '追加の血だまり画像',
      },
      none: 'なし。',
      inUse: '使用中の画像: 血しぶき {spatters}、血だまり {pools}。',
    },
    status: {
      unnamedPage: '名前のないページ',
      unnamed: '名前のないトークン',
      fromSetting: 'あなたの設定',
      fromDefault: '既定',
      bar: 'バー {bar}（{from}による）',
      counts: 'ページごとの血',
      countsNote:
        '各ページにある血の画像の数です。1 ページに残るのは最大 {cap} 個で、古いものから削除されます。',
      noBlood: 'どこにも血はありません。',
      pagesOff: 'オフにしたページ: {pages}',
      mods: '見つかった他の Mod',
      noMods: 'なし。',
    },
    help: {
      menu: 'メニューを開きます。',
      onOff: 'ゲーム全体で血をオンまたはオフにします。',
      page: '今いるページで血をオンまたはオフにします。',
      clear:
        '血を消します: 自分のページ（既定）、選択中のトークンの周囲、またはすべてのページ。 --sweep を付けると、記録から漏れた血やバージョン 0.8 が残した血も消します。',
      undo: '直前の被弾または移動で出た血を消します。',
      front: '自分のページの血をマップ画像の手前に戻します。',
      spatter: '選択中の各トークンの位置に血しぶきを置きます。',
      pool: '選択中の各トークンの下に血だまりを置きます。',
      trail: '選択中の各トークンの直前の移動に沿って血の跡を置きます。',
      setColour:
        '選択中のトークンのキャラクターの血の色を設定します: red、green、black、blue、purple、orange、yellow、white、または #3a7d2c のような 16 進カラー。',
      setBleed:
        '選択中のトークンのキャラクターを、出血する、または出血しないようにします。「出血する対象」が「指定したトークンのみ」のときは、これで対象を指定します。',
      setClear: '選択中のトークンのキャラクターの色と出血のルールを消します。',
      level: '出血段階を変更します: 最大ヒット・ポイントに対する割合と血の量。',
      levelManage: '段階を追加または削除するか、デフォルトの段階に戻します。',
      amount:
        '量の意味を設定します: 1 回の被弾での血しぶきの最少数と最多数（1-5）、トークン幅に対する大きさの割合（25-300）、被弾時の確率と移動時に血の跡が残る確率（0-100）。',
      amountReset: 'デフォルトの量に戻します。',
      imageSet:
        '9 枚のデフォルト画像（spatter1 から spatter6、pool1 から pool3）のいずれかを置き換える、元に戻す、またはオフにします。アドレスがなければ選択中の画像を使います。',
      imageAdd: 'アドレスまたは選択中の画像から、画像を追加します。',
      imageManage: '画像を表示する、追加した画像を削除する、または 9 枚のデフォルトに戻します。',
      config: '設定を表示するか、1 つ変更します。',
      configReset: 'すべての設定をデフォルトに戻します。',
      status: '各ページの血、段階、ヒット・ポイントのバー、見つかった他の Mod を表示します。',
      journal: 'Help とコマンドデッキのハンドアウトを再作成します。',
      help: 'この一覧を表示します。',
      ids: 'コマンドに --ids id1,id2 を付けると、選択する代わりにトークンを指定できます。',
    },
    messages: {
      readyHint:
        'トークンが傷つくと、マップに血が置かれます。メニューを開くには <code>{command}</code> と入力します。セットアップは不要です。',
      noImages:
        'Blood and Honor が使える画像がありません: すべての画像がオフになっています。 !blood image list を開いて、どれかを元に戻してください。',
      cleared: '消した血: {count}。',
      undone: '消した血: {count}。',
      nothingToUndo: '取り消すものがありません。',
      front: '最前面に移した血: {count}。',
      ruleCleared: '{names} のルールを消しました。',
      bleedOn: '{names} は出血します。',
      bleedOff: '{names} は出血しません。',
      colourSet: '{names} の血の色: {colour}。',
      colourDefault: '{names} はデフォルトの血の色を使います。',
      levelsReset: '出血段階をデフォルトに戻しました。',
      levelAdded: '段階を追加しました: {percent}% 以下、{amount}。',
      levelRemoved: '段階 {n} を削除しました。',
      levelSet: '段階を設定しました: {percent}% 以下、{amount}。',
      amountsReset: '血の量をデフォルトに戻しました。',
      amountSet: '{name}: 血しぶき {min} ～ {max}、大きさ {size}%、被弾時 {hit}%、移動時 {move}%。',
      imagesReset: '9 枚のデフォルト画像に戻しました。',
      imageDefault: '{slot} をデフォルト画像に戻しました。',
      imageOff: '{slot} をオフにしました。',
      imageSet: '{slot} はあなたの画像を使います。',
      imagesAdded: '追加した画像: {count}。',
      imageRemoved: '画像を削除しました。',
      settingChanged: '{setting}: {value}。',
      resetDone: 'すべての設定をデフォルトに戻しました。',
      journalRebuilt: 'ハンドアウト {help} と {deck} を再作成しました。',
    },
    ready: {
      body: 'Blood and Honor {version} の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    errors: {
      hint: 'コマンドの一覧は !blood help と入力してください。',
      gmOnly: 'このコマンドは GM だけが使えます。',
      noTokens: '先にトークンを 1 つ以上選択してください。',
      onOrOff: 'on または off を指定してください。',
      badScope: 'page、selected、all のいずれかを指定してください。',
      badAmountName:
        '{name} は量ではありません。light、moderate、heavy のいずれかを使ってください。',
      badSet: 'set colour、set bleed、set clear のいずれかを使ってください。',
      badColour:
        '{colour} は色ではありません。red、green、black、blue、purple、orange、yellow、white、または 16 進カラーを使ってください。',
      unknownCommand: '不明なコマンド: {command}。',
      levelsFull: '段階は {max} 個までです。',
      badLevel:
        '段階には 1 から 100 の割合と、量（light、moderate、heavy、off のいずれか）が必要です。',
      levelExists: '{percent}% の段階はすでにあります。',
      noSuchLevel: '段階 {n} はありません。',
      lastLevel: '最後の段階は削除できません。代わりに量を off にしてください。',
      badAmount:
        '変更しませんでした。血しぶき: 1 から 5、最少は最多以下。大きさ: 25 から 300。確率: 0 から 100。整数のみ。',
      badSlot:
        '{slot} は画像スロットではありません。spatter1 から spatter6、または pool1 から pool3 を使ってください。',
      selectOneImage: 'マップ上の画像を 1 つ選択するか、画像のアドレスを指定してください。',
      badAddress:
        'その画像は使えません。Roll20 のライブラリにアップロードした画像である必要があります（Marketplace のアートや他のサイトの画像は使えません）。',
      badKind: 'spatter または pool を指定してください。',
      selectImages: 'マップ上の画像を 1 つ以上選択するか、画像のアドレスを指定してください。',
      imagesFull: 'その種類の画像はこれ以上追加できません。',
      imageDuplicate: 'その画像はすでに一覧にあります。',
      noSuchImage: 'その一覧に画像 {n} はありません。',
      unknownSetting: '不明な設定: {setting}。',
      settingRejected: '{value} は {setting} の値として正しくありません。',
    },
    deck: {
      subtitle: 'コマンドデッキ',
      menuTitle: 'メニュー',
      menuDesc: 'メニュー、各ページの状況、設定、ヘルプ。',
      switchTitle: 'スイッチ',
      switchDesc: 'ゲーム全体、または今いるページの血。',
      clearTitle: '消去',
      clearDesc: '自分のページ、または選択中のトークンの周囲から血を消します。',
      byHandTitle: '手動で血を置く',
      byHandDesc: '先にトークンを選択します。血の跡は直前の移動に沿います。',
      selectedTitle: '選択中のトークン',
      selectedDesc: '選択中のトークンのキャラクターのルール。',
      toolsTitle: 'セットアップ',
      toolsDesc: '出血段階、量、画像、ハンドアウト。',
      footer: '詳しい説明はハンドアウト {help} にあります。',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: '戦いが進むにつれてマップに血が残る',
      overview: {
        heading: '概要',
        body: 'Blood and Honor は、コマンドなしでマップに血を残します。傷ついたトークンが攻撃を受けると血しぶき、移動すると血の跡、ヒット・ポイントが 0 になると血だまりです。血はマップレイヤー上の普通の画像なので、消すまでその場に残ります。',
      },
      quickStart: {
        heading: 'クイックスタート',
        steps: [
          'Mod をインストールします。デフォルトの血の画像が含まれているので、編集するものはありません。',
          'ヒット・ポイントは、最大値のあるトークンのバーで管理します。自動のときは DeathTracker または HealthColors が使うバーに従い、なければバー 1 を使います。',
          'トークンのヒット・ポイントを半分以下に減らすと血が現れます。移動させると血の跡が残り、0 にすると血だまりが残ります。',
          'メニューを開くには !blood と入力します: 血の消去、出血する対象、段階、色、画像の変更ができます。',
        ],
      },
      bleeding: {
        heading: '何が、いつ出血するか',
        points: [
          'ヒット・ポイントの値と最大値を持つ、トークンレイヤー上のトークンだけが出血します。空のバーが 0 として読まれることはありません。',
          '血しぶき: ヒット・ポイントが減り、トークンが出血段階の範囲内にあるとき。大きなダメージほど大きな血しぶきになります。',
          '血の跡: トークンが出血段階の範囲内で移動したとき。滴は経由点を含め、通った経路に沿って残ります。',
          '血だまり: ヒット・ポイントが 0 より上から 0 以下になったとき、倒れるたびに 1 回。DeathTracker があれば、トークンが死亡するまで血だまりを待たせることができます。',
          '出血する対象は設定です: 全員、プレイヤーのみ、NPC のみ、または指定したトークンのみ。',
          '最初の段階より上まで回復したトークンは出血が止まります。0 のトークンは血の跡を残しません。',
          '血の大きさはトークンに合わせます: 大型のクリーチャーは大きな血を残します。',
        ],
      },
      levels: {
        heading: '出血段階と量',
        points: [
          '段階は、最大ヒット・ポイントに対する割合と血の量の組み合わせです。デフォルトは、50% 以下で少量、30% で中量、10% で大量、0 で血だまりです。',
          '段階（1 ～ 5 個）は、「段階」カードまたは !blood level で変更、追加、削除できます。',
          '少量・中量・大量も設定です: 1 回の被弾で出る血しぶきの数、その大きさ、被弾時に血が出る確率、移動時に血の跡が残る確率。「量」カードまたは !blood amount を参照してください。',
          'DeathTracker がインストールされていれば、最初の段階を DeathTracker の「重傷」のしきい値から始められます。',
        ],
      },
      clearing: {
        heading: '血を消す',
        points: [
          '「ページを消去」は今いるページの血を消します。「選択の周囲を消去」は選択中のトークンの近くの血を消します。「全ページを消去」はすべてを消します。',
          '「直前を取り消す」は直前の被弾または移動で出た血を消します。',
          '各ページには上限があります（デフォルトは 150）。上限を超えると、最も古い血の跡の滴、次に血しぶき、最後に血だまりの順に消えます。',
          '分単位で残る時間を設定でき、その時間が過ぎると血は自動的に消えます。',
          '手で削除した血は、記録からもきれいに消えます。血はマップ上の他の画像と同じように移動、サイズ変更、回転ができます。',
          'プレイヤーは、設定で許可しない限り血を消せません。許可すると、 !blood clear が今いるページに対して使えます。',
          'Combat Encounter Director 1.0.3 以降は、ページのリセット時や遭遇の読み込み時に血を消せます。',
        ],
      },
      rules: {
        heading: 'キャラクターごとの色とルール',
        points: [
          'デフォルトの血の色は設定です: red、green、black、blue、purple、orange、yellow、white、または任意の 16 進カラー。',
          'トークンを選択し、「血の色」「出血する」「出血しない」でルールを設定します。ルールはキャラクターに保存されるので、同じモンスターのコピーすべてに適用されます。キャラクターのないトークンは自分自身のルールを持ちます。',
          'バージョン 0.8 でトークンの GM ノートに書いた語は今も使えます: noblood、および bloodcolor_ に色名を続けたもの。',
          '街やワールドマップなど、血を出したくないページはオフにします。',
          '血の跡は傷ついたクリーチャーの行き先を示します。隠れているモンスターの位置がばれてしまう場合は、「出血する対象」を「プレイヤーのみ」にするか、ページをオフにしてください。',
        ],
      },
      images: {
        heading: '画像',
        points: [
          '血しぶきの画像が 6 枚、血だまりの画像が 3 枚含まれています。血の跡は血しぶきの画像を使います。',
          'それぞれの血痕は置かれるときにランダムな角度に回転するので、同じ画像でも毎回違って見えます。',
          '9 枚それぞれを、「画像」カードまたは !blood image set で、自分の画像に置き換える、元に戻す、オフにすることができます。',
          '自分のアートを使うには: マップに置いて選択し、アドレスを空欄のまま「置き換え」を押します。追加の画像も同じ方法で「選択を追加」から追加できます。',
          '使えるのは Roll20 のライブラリにアップロードした画像だけです。Roll20 は Mod が Marketplace のアートを配置することを許可していません。',
          '赤い血は赤い画像をそのまま使います。他の色は、濃い灰色の画像セットに色を付けて使います。自分の画像は、その色を色合いとしてすべての色に使われます。',
        ],
      },
      otherMods: {
        heading: '他の Mod との連携',
        points: [
          'DeathTracker 1.0 以降: 自動のとき同じヒット・ポイントのバーを使います。最初の出血段階を「重傷」のしきい値に合わせられます。また、DeathTracker がトークンを死亡とした時点（プレイヤー・キャラクターなら死亡セーヴに 3 回失敗した後）で血だまりを置けます。',
          'HealthColors: 自動のとき、DeathTracker がインストールされていなければ HealthColors のヒット・ポイントのバーを使います。HealthColors はトークンに色を付け、DeathTracker は印を付け、Blood and Honor は床に印を付けます。',
          'TokenMod と SmartAoE: これらが変更したヒット・ポイントや移動はすぐに反映されます。',
          'AlterBars など、通知せずにバーを変更する Mod: プレイヤーまたは GM がいるページのトークンのヒット・ポイントを、Mod のコマンドのたびに少し後で確認し直します。これは設定でオフにできます。',
          'Combat Encounter Director 1.0.3 以降: リセットと遭遇の読み込みで血を消せます。',
        ],
      },
      commands: {
        heading: 'コマンド',
        intro: 'コマンドはすべて GM 用です。メニューの各ボタンは、このいずれかを実行します。',
        colCommand: 'コマンド',
        colDesc: '内容',
      },
      settings: {
        heading: '設定',
        intro:
          '設定は「設定」カードから、または !blood config に名前と値を続けて変更します。ゲーム開始前に Mod のページで設定することもできます。',
        colKey: '設定',
        colDesc: '内容',
        rows: {
          language: 'メニュー、メッセージ、ハンドアウトの言語。',
          enabled: '自動で出る血すべてのメインスイッチ。',
          hpBar:
            'ヒット・ポイントを入れるバー: auto、1、2、3 のいずれか。auto は DeathTracker、次に HealthColors、次にバー 1 の順に従います。',
          followBloodied:
            'オン: 最初の出血段階が DeathTracker の「重傷」のしきい値から始まります。DeathTracker が必要です。',
          bleeders:
            '出血する対象: all、players、npcs、selected のいずれか（selected は set bleed on で指定したトークンのみ）。',
          spatter: '出血段階の範囲内のトークンが攻撃を受けたときの血しぶき。',
          trail: '出血段階の範囲内のトークンが移動したときの血の跡。',
          pool: 'トークンのヒット・ポイントが 0 になったときの血だまり。',
          trailSpacing: '移動に沿った滴の間隔（1 ～ 10 マス）。大量の出血では半分になります。',
          trailMax: '1 回の移動で残る滴の最多数（1 ～ 20）。',
          poolOn:
            '血だまりを置くとき: zero（ヒット・ポイントが 0 のとき）または dead（DeathTracker がトークンを死亡としたとき）。',
          pageCap: '1 ページに置ける血の画像の最多数（10 ～ 500）。古いものから消えます。',
          lifetime: '血が自動的に消えるまでの分数（0 ～ 1440）。0 は消去するまで残します。',
          colour: 'デフォルトの血の色: 色名または 16 進カラー。',
          playersClear: 'プレイヤーが自分のページの血を消せるかどうか。',
          watch: '変更を通知しない Mod によるヒット・ポイントの変化を調べます。',
          levels: '最大ヒット・ポイントに対する割合ごとの出血段階。 !blood level を参照。',
          amounts: '少量・中量・大量の意味。 !blood amount を参照。',
          images: '9 枚のデフォルト画像と追加した画像。 !blood image を参照。',
          showReadyMessage:
            'Mod が起動するたびに、メニュー・ヘルプ・設定・「読み込み時に隠す」のボタン付きカードを GM にささやくかどうか。デフォルトではオフです。',
        },
      },
      api: {
        heading: '他の Mod 向け',
        intro:
          '他の Mod は BloodAndHonor オブジェクトでこれらを呼び出せます。どれも例外を投げません: 不正な引数には null、空のリスト、または 0 を返します。',
        colFunction: '関数',
        colDesc: '内容',
        rows: {
          spatter:
            'トークンの位置に今すぐ血しぶきを置きます。大きさはトークン幅に対する割合です。置いた画像を返します。',
          pool: 'トークンの下に今すぐ血だまりを置きます。置いた画像を返します。',
          trail: '点のリストに沿って、またはトークンの直前の移動に沿って血の跡を置きます。',
          check:
            'あなたの Mod がヒット・ポイントを変更した後にトークンを判定します（Roll20 はその場合イベントを発生させません）。',
          clear:
            'ページ、トークンの周囲、またはすべてのページから血を消します。消した数を返します。',
          count: 'ページに記録されている血の数。',
          isEnabled: 'ゲームまたはページで血がオンかどうか。',
        },
      },
      upgrading: {
        heading: 'バージョン 0.8 からの移行',
        points: [
          '編集するスクリプトはありません。画像は含まれており、ヒット・ポイントのバーは設定です。',
          '!clearblood は !blood clear になり、血を隅に移動するのではなく削除します。',
          '0.8 が残した血を消すには、 !blood clear all --sweep を使います。',
          'GM ノートの noblood と bloodcolor_ は今も使えます。色は名前どおりになりました。',
          '血だまりは、0 での変更のたびではなく、倒れるたびに 1 回置かれます。',
        ],
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          '血が出ない: 「血」がオンでページもオンか、トークンのヒット・ポイントのバーに値と最大値があるか、「出血する対象」に含まれているかを確認してください。 !blood status で、どのバーを読んでいるかが分かります。',
          '血を置いたのに見えない: 「最前面へ」を押してください。誰かがページを開く前に作られた血の上に、マップ画像が描かれることがあります。',
          '血が多すぎる: 上限を下げる、残る時間を設定する、または「量」カードで確率を下げてください。',
          '他の Mod によるダメージで血が出ない: 「他の Mod によるヒット・ポイントの変化を監視」がオンになっていること、トークンがあなたまたはプレイヤーのいるページにあることを確認してください。',
          '自分の画像が拒否される: Roll20 のライブラリにアップロードした画像である必要があります。Marketplace のアートは Mod からは使えません。',
        ],
      },
      languages: {
        heading: '言語',
        body: '言語は「設定」カードで選ぶか、 !blood config language にコードを続けて指定します。',
        switch: 'コードをクリックするとその言語に切り替わります。',
        colLanguage: '言語',
        colNative: '現地語名',
        colCode: 'コード',
      },
      credits: {
        heading: 'クレジット',
        original: '作者',
        thread: 'フォーラムのスレッド',
        patches: '0.8.1 と 0.8.2 の修正',
        maintainer: 'バージョン 1.0',
        support: '問題は Roll20 フォーラムまたは GitHub で報告してください。',
      },
      footer: 'すべてのコマンドのボタンはハンドアウト {deck} にあります。',
    },
  };

  var localeKo = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - 설정',
      levels: '출혈 단계',
      amounts: '피의 양',
      images: '피 이미지',
      status: 'Blood and Honor - 상태',
      help: 'Blood and Honor - 명령어',
    },
    menu: {
      blood: '피',
      page: '현재 페이지: {page}',
      count: '이 페이지의 피',
    },
    sections: {
      clear: '피 지우기',
      byHand: '선택한 토큰에 피 놓기',
      selected: '선택한 토큰의 규칙',
      setUp: '구성',
      general: '일반',
      hp: '히트 포인트',
      blood: '피',
      limits: '한도',
    },
    buttons: {
      on: '켜짐',
      off: '꺼짐',
      turnOn: '켜기',
      turnOff: '끄기',
      bloodOn: '피 켜기',
      bloodOff: '피 끄기',
      pageOn: '페이지 켜기',
      pageOff: '페이지 끄기',
      clearPage: '페이지 지우기',
      clearSelected: '선택 주변 지우기',
      clearAll: '모든 페이지 지우기',
      cancel: '취소',
      undo: '마지막 실행 취소',
      front: '맨 앞으로',
      spatter: '혈흔',
      pool: '피 웅덩이',
      trail: '핏자국',
      colour: '피 색깔',
      bleedOn: '피를 흘림',
      bleedOff: '피를 흘리지 않음',
      clearRule: '규칙 지우기',
      settings: '설정',
      levels: '단계',
      amounts: '양',
      images: '이미지',
      status: '상태',
      help: '도움말',
      menu: '메뉴',
      back: '뒤로',
      reset: '초기화',
      rebuild: '핸드아웃 다시 만들기',
      addLevel: '단계 추가',
      replace: '교체',
      default: '기본값',
      remove: '제거',
      addSelected: '선택 항목 추가',
      hideReady: '불러올 때 숨기기',
    },
    prompts: {
      clearAll: '모든 페이지의 피를 지울까요?',
      amount: '피의 양',
      colour: '피 색깔',
      reset: '모든 설정을 기본값으로 되돌릴까요?',
      percent: '최대 히트 포인트의 이 % 이하',
      address: '이미지 주소 - 비워 두면 선택한 그래픽을 사용합니다',
      resetImages: '기본 이미지 9개로 되돌릴까요?',
    },
    choices: {
      defaultColour: '기본 색깔',
      hpBar: {
        auto: '자동',
        bar: '바 {bar}',
        autoNow: '자동 (바 {bar})',
      },
      bleeders: {
        all: '모두',
        players: '플레이어만',
        npcs: 'NPC만',
        selected: '지정한 토큰만',
      },
      poolOn: {
        zero: '히트 포인트가 0일 때',
        dead: 'DeathTracker가 사망으로 표시할 때',
      },
      minutes: '{n}분',
      cells: '{n}칸',
    },
    colours: {
      red: '빨강',
      green: '초록',
      black: '검정',
      blue: '파랑',
      purple: '보라',
      orange: '주황',
      yellow: '노랑',
      white: '하양',
    },
    amounts: {
      light: '적음',
      moderate: '보통',
      heavy: '많음',
      off: '피 없음',
    },
    amountFields: {
      min: '한 번 맞았을 때 최소 혈흔 수',
      max: '한 번 맞았을 때 최대 혈흔 수',
      size: '혈흔 크기 (토큰 너비의 %)',
      hit: '맞았을 때 피가 날 확률',
      move: '이동할 때 핏자국이 남을 확률',
    },
    settings: {
      language: '언어',
      enabled: '피',
      hpBar: '히트 포인트 바',
      followBloodied: 'DeathTracker의 중상에서 시작',
      bleeders: '피를 흘리는 대상',
      spatter: '맞았을 때 혈흔',
      trail: '이동할 때 핏자국',
      pool: '쓰러졌을 때 피 웅덩이',
      trailSpacing: '핏자국 간격 (칸)',
      trailMax: '한 번 이동할 때 최대 핏방울 수',
      poolOn: '피 웅덩이를 놓는 시점',
      pageCap: '페이지당 피의 최대 개수',
      lifetime: '피가 남는 시간 (분, 0 = 유지)',
      colour: '피 색깔',
      playersClear: '플레이어가 피를 지울 수 있음',
      watch: '다른 Mod의 히트 포인트 변경 감시',
      showReadyMessage: '불러올 때 준비 메시지 표시',
    },
    notes: {
      barDefault: '자동: DeathTracker나 HealthColors의 바를 찾지 못해 바 1을 사용합니다.',
      barFrom: '자동: {mod}이(가) 사용하는 바.',
      needsDeathTracker: 'DeathTracker 1.0 이상이 필요합니다.',
      levels:
        '토큰은 히트 포인트가 어떤 단계 이하가 되면 피를 흘립니다. 도달한 가장 낮은 단계가 양을 정합니다.',
      followBloodied: '첫 단계는 DeathTracker의 중상 기준값에서 시작합니다: {percent}%.',
      amounts: '적음, 보통, 많음의 의미. 크기는 토큰 너비에 대한 백분율입니다.',
      images:
        '붙여 넣은 주소로 이미지를 교체하거나, 맵에서 그래픽 하나를 선택하고 주소를 비워 둔 채 교체를 누르세요.',
    },
    levels: {
      row: '단계 {n}',
      pool: '피 웅덩이',
      poolAt: '히트 포인트가 0일 때',
      line: '{percent}% 이하: {amount}',
    },
    images: {
      default: '기본값',
      replaced: '교체됨',
      off: '꺼짐',
      extra: {
        spatter: '추가 혈흔 이미지',
        pool: '추가 피 웅덩이 이미지',
      },
      none: '없음.',
      inUse: '사용 중인 이미지: 혈흔 {spatters}개, 피 웅덩이 {pools}개.',
    },
    status: {
      unnamedPage: '이름 없는 페이지',
      unnamed: '이름 없는 토큰',
      fromSetting: '사용자 설정',
      fromDefault: '기본값',
      bar: '바 {bar} (출처: {from})',
      counts: '페이지별 피',
      countsNote:
        '각 페이지에 있는 피 이미지의 수입니다. 한 페이지에는 최대 {cap}개까지 남으며, 가장 오래된 것부터 제거됩니다.',
      noBlood: '어디에도 피가 없습니다.',
      pagesOff: '꺼진 페이지: {pages}',
      mods: '발견된 다른 Mod',
      noMods: '없음.',
    },
    help: {
      menu: '메뉴를 엽니다.',
      onOff: '게임 전체에서 피를 켜거나 끕니다.',
      page: '현재 있는 페이지에서 피를 켜거나 끕니다.',
      clear:
        '피를 지웁니다: 내 페이지(기본값), 선택한 토큰 주변, 또는 모든 페이지. --sweep을 붙이면 기록에서 빠진 피와 버전 0.8이 남긴 피도 지웁니다.',
      undo: '마지막 피격이나 이동으로 생긴 피를 지웁니다.',
      front: '내 페이지의 피를 맵 이미지 앞으로 다시 가져옵니다.',
      spatter: '선택한 각 토큰 위치에 혈흔을 놓습니다.',
      pool: '선택한 각 토큰 아래에 피 웅덩이를 놓습니다.',
      trail: '선택한 각 토큰의 마지막 이동 경로를 따라 핏자국을 놓습니다.',
      setColour:
        '선택한 토큰의 캐릭터에 피 색깔을 설정합니다: red, green, black, blue, purple, orange, yellow, white 또는 #3a7d2c 같은 16진수 색상.',
      setBleed:
        '선택한 토큰의 캐릭터가 피를 흘리게 하거나 흘리지 않게 합니다. ‘피를 흘리는 대상’이 ‘지정한 토큰만’으로 설정되어 있으면 이 명령으로 대상을 지정합니다.',
      setClear: '선택한 토큰의 캐릭터에서 색깔 규칙과 출혈 규칙을 지웁니다.',
      level: '출혈 단계를 변경합니다: 최대 히트 포인트에 대한 백분율과 피의 양.',
      levelManage: '단계를 추가하거나 제거하거나, 기본 단계로 되돌립니다.',
      amount:
        '양의 의미를 설정합니다: 한 번 맞았을 때 최소 및 최대 혈흔 수(1-5), 토큰 너비에 대한 크기 백분율(25-300), 맞았을 때의 확률과 이동할 때 핏자국이 남을 확률(0-100).',
      amountReset: '기본 양으로 되돌립니다.',
      imageSet:
        '기본 이미지 9개(spatter1 ~ spatter6, pool1 ~ pool3) 중 하나를 교체하거나, 복원하거나, 끕니다. 주소가 없으면 선택한 그래픽을 사용합니다.',
      imageAdd: '주소나 선택한 그래픽으로 이미지를 추가합니다.',
      imageManage: '이미지를 표시하거나, 추가한 이미지를 제거하거나, 기본 9개로 되돌립니다.',
      config: '설정을 표시하거나 하나를 변경합니다.',
      configReset: '모든 설정을 기본값으로 되돌립니다.',
      status: '각 페이지의 피, 단계, 히트 포인트 바, 발견된 다른 Mod를 표시합니다.',
      journal: 'Help 및 명령 덱 핸드아웃을 다시 만듭니다.',
      help: '이 목록을 표시합니다.',
      ids: '명령어에 --ids id1,id2를 붙이면 토큰을 선택하는 대신 직접 지정할 수 있습니다.',
    },
    messages: {
      readyHint:
        '토큰이 다치면 맵에 피가 놓입니다. 메뉴를 열려면 <code>{command}</code>을(를) 입력하세요. 따로 설정할 것은 없습니다.',
      noImages:
        'Blood and Honor가 사용할 이미지가 없습니다: 모든 이미지가 꺼져 있습니다. !blood image list를 열어 하나를 복원하세요.',
      cleared: '지운 피: {count}.',
      undone: '지운 피: {count}.',
      nothingToUndo: '실행 취소할 것이 없습니다.',
      front: '맨 앞으로 가져온 피: {count}.',
      ruleCleared: '규칙을 지웠습니다: {names}.',
      bleedOn: '이제 피를 흘립니다: {names}.',
      bleedOff: '이제 피를 흘리지 않습니다: {names}.',
      colourSet: '{names}의 피 색깔: {colour}.',
      colourDefault: '이제 기본 피 색깔을 사용합니다: {names}.',
      levelsReset: '출혈 단계를 기본값으로 되돌렸습니다.',
      levelAdded: '단계 추가: {percent}% 이하, {amount}.',
      levelRemoved: '단계 {n}을(를) 제거했습니다.',
      levelSet: '단계 설정: {percent}% 이하, {amount}.',
      amountsReset: '피의 양을 기본값으로 되돌렸습니다.',
      amountSet: '{name}: 혈흔 {min} ~ {max}개, 크기 {size}%, 피격 시 {hit}%, 이동 시 {move}%.',
      imagesReset: '기본 이미지 9개로 되돌렸습니다.',
      imageDefault: '{slot}: 기본 이미지로 되돌렸습니다.',
      imageOff: '{slot}: 꺼졌습니다.',
      imageSet: '{slot}: 이제 사용자 이미지를 사용합니다.',
      imagesAdded: '추가한 이미지: {count}.',
      imageRemoved: '이미지를 제거했습니다.',
      settingChanged: '{setting}: {value}.',
      resetDone: '모든 설정을 기본값으로 되돌렸습니다.',
      journalRebuilt: '핸드아웃 {help} 및 {deck}을(를) 다시 만들었습니다.',
    },
    ready: {
      body: 'Blood and Honor {version} 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    errors: {
      hint: '명령어 목록을 보려면 !blood help를 입력하세요.',
      gmOnly: 'GM만 이 명령어를 사용할 수 있습니다.',
      noTokens: '먼저 토큰을 하나 이상 선택하세요.',
      onOrOff: 'on 또는 off를 지정하세요.',
      badScope: 'page, selected 또는 all을 지정하세요.',
      badAmountName: '{name}: 양이 아닙니다. light, moderate 또는 heavy를 사용하세요.',
      badSet: 'set colour, set bleed 또는 set clear를 사용하세요.',
      badColour:
        '{colour}: 색깔이 아닙니다. red, green, black, blue, purple, orange, yellow, white 또는 16진수 색상을 사용하세요.',
      unknownCommand: '알 수 없는 명령어: {command}.',
      levelsFull: '단계는 {max}개를 넘을 수 없습니다.',
      badLevel:
        '단계에는 1에서 100 사이의 백분율과 양(light, moderate, heavy 또는 off)이 필요합니다.',
      levelExists: '{percent}% 단계가 이미 있습니다.',
      noSuchLevel: '단계 {n}이(가) 없습니다.',
      lastLevel: '마지막 단계는 제거할 수 없습니다. 대신 양을 off로 설정하세요.',
      badAmount:
        '변경하지 않았습니다. 혈흔: 1에서 5, 최소는 최대 이하. 크기: 25에서 300. 확률: 0에서 100. 정수만 가능합니다.',
      badSlot:
        '{slot}: 이미지 슬롯이 아닙니다. spatter1 ~ spatter6 또는 pool1 ~ pool3 중 하나를 사용하세요.',
      selectOneImage: '맵에서 그래픽 하나를 선택하거나 이미지 주소를 입력하세요.',
      badAddress:
        '그 이미지는 사용할 수 없습니다. Roll20 라이브러리에 업로드한 이미지여야 합니다(Marketplace 아트나 다른 사이트의 이미지는 안 됩니다).',
      badKind: 'spatter 또는 pool을 지정하세요.',
      selectImages: '맵에서 그래픽을 하나 이상 선택하거나 이미지 주소를 입력하세요.',
      imagesFull: '그 종류의 이미지를 더 넣을 자리가 없습니다.',
      imageDuplicate: '그 이미지는 이미 목록에 있습니다.',
      noSuchImage: '그 목록에 이미지 {n}이(가) 없습니다.',
      unknownSetting: '알 수 없는 설정: {setting}.',
      settingRejected: '{value}: {setting}에 사용할 수 없는 값입니다.',
    },
    deck: {
      subtitle: '명령 덱',
      menuTitle: '메뉴',
      menuDesc: '메뉴, 각 페이지의 상태, 설정, 도움말.',
      switchTitle: '스위치',
      switchDesc: '게임 전체 또는 현재 있는 페이지의 피.',
      clearTitle: '지우기',
      clearDesc: '내 페이지 또는 선택한 토큰 주변의 피를 지웁니다.',
      byHandTitle: '직접 피 놓기',
      byHandDesc: '먼저 토큰을 선택하세요. 핏자국은 마지막 이동 경로를 따릅니다.',
      selectedTitle: '선택한 토큰',
      selectedDesc: '선택한 토큰의 캐릭터에 적용되는 규칙.',
      toolsTitle: '구성',
      toolsDesc: '출혈 단계, 양, 이미지, 핸드아웃.',
      footer: '자세한 설명은 핸드아웃 {help}에 있습니다.',
    },
    handout: {
      versionLabel: '버전',
      subtitle: '전투가 이어지는 동안 맵에 남는 피',
      overview: {
        heading: '개요',
        body: 'Blood and Honor는 명령어 없이 맵에 피를 남깁니다. 다친 토큰이 맞으면 혈흔, 이동하면 핏자국, 히트 포인트가 0이 되면 피 웅덩이가 생깁니다. 피는 맵 레이어에 놓이는 일반 그래픽이므로 지울 때까지 떨어진 자리에 그대로 남습니다.',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          'Mod를 설치합니다. 기본 피 이미지가 포함되어 있어 편집할 것이 없습니다.',
          '히트 포인트는 최대값이 있는 토큰 바에 기록하세요. 자동일 때는 DeathTracker나 HealthColors가 사용하는 바를 따르고, 없으면 바 1을 사용합니다.',
          '토큰의 히트 포인트를 절반 이하로 깎으면 피가 나타납니다. 이동시키면 핏자국이 남고, 0으로 떨어뜨리면 피 웅덩이가 남습니다.',
          '메뉴를 열려면 !blood를 입력하세요: 피 지우기, 피를 흘리는 대상, 단계, 색깔, 이미지 변경.',
        ],
      },
      bleeding: {
        heading: '무엇이 언제 피를 흘리는가',
        points: [
          '히트 포인트 값과 최대값이 있고 토큰 레이어에 있는 토큰만 피를 흘립니다. 빈 바는 절대 0으로 읽지 않습니다.',
          '혈흔: 히트 포인트가 줄었고 토큰이 출혈 단계 안에 있을 때. 큰 피해일수록 혈흔도 커집니다.',
          '핏자국: 토큰이 출혈 단계 안에 있는 상태로 이동했을 때. 핏방울은 경유 지점을 포함해 지나간 경로를 따라 남습니다.',
          '피 웅덩이: 히트 포인트가 0보다 높은 값에서 0 이하로 떨어졌을 때, 쓰러질 때마다 한 번. DeathTracker가 있으면 토큰이 사망할 때까지 피 웅덩이를 미룰 수 있습니다.',
          '피를 흘리는 대상은 설정입니다: 모두, 플레이어만, NPC만, 또는 지정한 토큰만.',
          '첫 단계보다 높게 회복된 토큰은 출혈이 멈춥니다. 0인 토큰은 핏자국을 남기지 않습니다.',
          '피의 크기는 토큰을 따릅니다: 대형 크리처는 더 큰 피를 남깁니다.',
        ],
      },
      levels: {
        heading: '출혈 단계와 양',
        points: [
          '단계는 최대 히트 포인트에 대한 비율과 피의 양으로 이루어집니다. 기본값: 50% 이하에서 적음, 30%에서 보통, 10%에서 많음, 0에서 피 웅덩이.',
          '단계(1개에서 5개)는 단계 카드나 !blood level로 변경, 추가, 제거할 수 있습니다.',
          '적음, 보통, 많음도 설정입니다: 한 번 맞았을 때 생기는 혈흔 수, 크기, 맞았을 때 피가 날 확률, 이동할 때 핏자국이 남을 확률. 양 카드나 !blood amount를 참고하세요.',
          'DeathTracker가 설치되어 있으면 첫 단계를 DeathTracker의 중상 기준값에서 시작하게 할 수 있습니다.',
        ],
      },
      clearing: {
        heading: '피 지우기',
        points: [
          '페이지 지우기는 현재 있는 페이지의 피를 지웁니다. 선택 주변 지우기는 선택한 토큰 근처의 피를 지웁니다. 모든 페이지 지우기는 전부 지웁니다.',
          '마지막 실행 취소는 마지막 피격이나 이동으로 생긴 피를 지웁니다.',
          '페이지마다 한도가 있습니다(기본값 150). 한도를 넘으면 가장 오래된 핏자국 방울부터, 그다음 혈흔, 그다음 피 웅덩이 순으로 사라집니다.',
          '분 단위로 유지 시간을 설정할 수 있으며, 그 시간이 지나면 피가 저절로 지워집니다.',
          '직접 삭제한 피는 기록에서도 깔끔하게 지워집니다. 피는 맵의 다른 그래픽처럼 옮기고, 크기를 바꾸고, 회전할 수 있습니다.',
          '플레이어는 설정에서 허용하지 않는 한 피를 지울 수 없습니다. 허용하면 !blood clear가 플레이어가 있는 페이지에서 작동합니다.',
          'Combat Encounter Director 1.0.3 이상은 페이지를 초기화하거나 조우를 불러올 때 피를 지울 수 있습니다.',
        ],
      },
      rules: {
        heading: '캐릭터별 색깔과 규칙',
        points: [
          '기본 피 색깔은 설정입니다: red, green, black, blue, purple, orange, yellow, white 또는 아무 16진수 색상.',
          '토큰을 선택하고 피 색깔, 피를 흘림, 피를 흘리지 않음 버튼으로 규칙을 정하세요. 규칙은 캐릭터에 저장되므로 같은 몬스터의 모든 복사본에 적용됩니다. 캐릭터가 없는 토큰은 자기만의 규칙을 가집니다.',
          '버전 0.8에서 토큰의 GM 노트에 쓰던 단어도 여전히 작동합니다: noblood, 그리고 bloodcolor_ 뒤에 색깔 이름.',
          '마을이나 세계 지도처럼 피가 필요 없는 페이지는 꺼 두세요.',
          '핏자국은 다친 크리처가 어디로 갔는지 보여 줍니다. 숨어 있는 몬스터의 위치가 드러날 수 있다면 ‘피를 흘리는 대상’을 ‘플레이어만’으로 설정하거나 페이지를 끄세요.',
        ],
      },
      images: {
        heading: '이미지',
        points: [
          '혈흔 이미지 6개와 피 웅덩이 이미지 3개가 포함되어 있습니다. 핏자국은 혈흔 이미지를 사용합니다.',
          '각 자국은 놓일 때 무작위 각도로 회전하므로, 같은 이미지라도 매번 다르게 보입니다.',
          '9개 각각을 이미지 카드나 !blood image set으로 내 이미지로 교체하거나, 복원하거나, 끌 수 있습니다.',
          '내 아트를 쓰려면: 맵에 올려놓고 선택한 뒤, 주소를 비워 둔 채 교체를 누르세요. 추가 이미지도 같은 방법으로 선택 항목 추가를 눌러 넣을 수 있습니다.',
          'Roll20 라이브러리에 업로드한 이미지만 사용할 수 있습니다. Roll20은 Mod가 Marketplace 아트를 배치하는 것을 허용하지 않습니다.',
          '빨간 피는 빨간 이미지를 그대로 사용합니다. 다른 색깔은 진한 회색 세트에 색을 입혀 사용합니다. 내 이미지는 모든 색깔에 사용되며, 해당 색깔이 색조로 입혀집니다.',
        ],
      },
      otherMods: {
        heading: '다른 Mod와 함께 쓰기',
        points: [
          'DeathTracker 1.0 이상: 자동일 때 같은 히트 포인트 바를 사용합니다. 첫 출혈 단계가 중상 기준값을 따르게 할 수 있습니다. 또한 DeathTracker가 토큰을 사망으로 표시할 때(플레이어 캐릭터는 죽음 내성 굴림에 세 번 실패한 뒤) 피 웅덩이를 놓게 할 수 있습니다.',
          'HealthColors: 자동일 때 DeathTracker가 설치되어 있지 않으면 HealthColors의 히트 포인트 바를 사용합니다. HealthColors는 토큰에 색을 입히고, DeathTracker는 토큰에 표시를 하고, Blood and Honor는 바닥에 흔적을 남깁니다.',
          'TokenMod 및 SmartAoE: 이들이 바꾼 히트 포인트와 이동은 즉시 반영됩니다.',
          'AlterBars처럼 알리지 않고 바를 바꾸는 Mod: 플레이어나 GM이 있는 페이지의 토큰 히트 포인트를 Mod 명령어가 실행될 때마다 잠시 뒤에 다시 확인합니다. 설정에서 끌 수 있습니다.',
          'Combat Encounter Director 1.0.3 이상: 초기화와 조우 불러오기로 피를 지울 수 있습니다.',
        ],
      },
      commands: {
        heading: '명령어',
        intro: '모든 명령어는 GM용입니다. 메뉴의 모든 버튼은 이 중 하나를 실행합니다.',
        colCommand: '명령어',
        colDesc: '하는 일',
      },
      settings: {
        heading: '설정',
        intro:
          '설정은 설정 카드에서 바꾸거나, !blood config 뒤에 이름과 값을 붙여 바꿉니다. 게임을 시작하기 전에 Mod 페이지에서 설정할 수도 있습니다.',
        colKey: '설정',
        colDesc: '하는 일',
        rows: {
          language: '메뉴, 메시지, 핸드아웃의 언어.',
          enabled: '모든 자동 출혈의 주 스위치.',
          hpBar:
            '히트 포인트가 들어 있는 바: auto, 1, 2 또는 3. auto는 DeathTracker, 그다음 HealthColors, 그다음 바 1 순으로 따릅니다.',
          followBloodied:
            '켜짐: 첫 출혈 단계가 DeathTracker의 중상 기준값에서 시작합니다. DeathTracker가 필요합니다.',
          bleeders:
            '피를 흘리는 대상: all, players, npcs 또는 selected (set bleed on으로 표시한 토큰만).',
          spatter: '출혈 단계 안에 있는 토큰이 맞았을 때의 혈흔.',
          trail: '출혈 단계 안에 있는 토큰이 이동할 때의 핏자국.',
          pool: '토큰의 히트 포인트가 0으로 떨어질 때의 피 웅덩이.',
          trailSpacing:
            '이동 경로에서 핏방울 사이의 칸 수(1에서 10). 출혈량이 많음일 때는 절반이 됩니다.',
          trailMax: '한 번 이동할 때 남는 최대 핏방울 수(1에서 20).',
          poolOn:
            '피 웅덩이를 놓는 시점: zero (히트 포인트가 0일 때) 또는 dead (DeathTracker가 토큰을 사망으로 표시할 때).',
          pageCap: '한 페이지의 최대 피 그래픽 수(10에서 500). 가장 오래된 것부터 제거됩니다.',
          lifetime: '피가 저절로 지워지기까지의 분(0에서 1440). 0이면 지울 때까지 유지합니다.',
          colour: '기본 피 색깔: 색깔 이름 또는 16진수 색상.',
          playersClear: '플레이어가 자기 페이지의 피를 지울 수 있는지 여부.',
          watch: '변경을 알리지 않는 Mod가 바꾼 히트 포인트를 찾아 확인합니다.',
          levels: '최대 히트 포인트 비율에 따른 출혈 단계. !blood level 참고.',
          amounts: '적음, 보통, 많음의 의미. !blood amount 참고.',
          images: '기본 이미지 9개와 추가한 이미지. !blood image 참고.',
          showReadyMessage:
            'Mod가 시작될 때마다 메뉴, 도움말, 설정, 불러올 때 숨기기 버튼이 있는 카드를 GM에게 귓속말로 보낼지 여부입니다. 기본값은 꺼짐입니다.',
        },
      },
      api: {
        heading: '다른 Mod를 위한 기능',
        intro:
          '다른 Mod는 BloodAndHonor 객체에서 다음을 호출할 수 있습니다. 어느 것도 예외를 던지지 않습니다: 잘못된 인수에는 null, 빈 목록 또는 0을 돌려줍니다.',
        colFunction: '함수',
        colDesc: '하는 일',
        rows: {
          spatter:
            '지금 토큰 위치에 혈흔을 놓습니다. 크기는 토큰 너비에 대한 백분율입니다. 그래픽을 반환합니다.',
          pool: '지금 토큰 아래에 피 웅덩이를 놓습니다. 그래픽을 반환합니다.',
          trail: '점 목록을 따라, 또는 토큰의 마지막 이동 경로를 따라 핏자국을 놓습니다.',
          check:
            '호출하는 Mod가 히트 포인트를 바꾼 뒤 토큰을 판정합니다(Roll20은 이 경우 이벤트를 발생시키지 않습니다).',
          clear: '페이지, 토큰 주변, 또는 모든 페이지의 피를 지웁니다. 지운 개수를 반환합니다.',
          count: '페이지에 기록된 피의 개수.',
          isEnabled: '게임 또는 페이지에서 피가 켜져 있는지 여부.',
        },
      },
      upgrading: {
        heading: '버전 0.8에서 넘어오기',
        points: [
          '편집할 스크립트가 없습니다. 이미지가 포함되어 있고, 히트 포인트 바는 설정입니다.',
          '!clearblood는 이제 !blood clear 이며, 피를 구석으로 옮기는 대신 삭제합니다.',
          '0.8이 남긴 피를 지우려면 !blood clear all --sweep을 사용하세요.',
          'GM 노트의 noblood와 bloodcolor_는 여전히 작동합니다. 이제 색깔이 이름과 일치합니다.',
          '피 웅덩이는 0에서 값이 바뀔 때마다가 아니라 쓰러질 때마다 한 번 놓입니다.',
        ],
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          '피가 나오지 않음: 피가 켜져 있고 페이지도 켜져 있는지, 토큰의 히트 포인트 바에 값과 최대값이 있는지, 피를 흘리는 대상에 포함되는지 확인하세요. !blood status로 어느 바를 읽는지 볼 수 있습니다.',
          '피가 놓였는데 보이지 않음: 맨 앞으로를 누르세요. 누군가 페이지를 열기 전에 만들어진 피 위에 맵 이미지가 그려질 수 있습니다.',
          '피가 너무 많음: 한도를 낮추거나, 유지 시간을 설정하거나, 양 카드에서 확률을 낮추세요.',
          '다른 Mod의 피해로는 피가 남지 않음: ‘다른 Mod의 히트 포인트 변경 감시’가 켜져 있는지, 토큰이 GM이나 플레이어가 있는 페이지에 있는지 확인하세요.',
          '내 이미지가 거부됨: Roll20 라이브러리에 업로드한 이미지여야 합니다. Marketplace 아트는 Mod가 사용할 수 없습니다.',
        ],
      },
      languages: {
        heading: '언어',
        body: '언어는 설정 카드에서 고르거나 !blood config language 뒤에 코드를 붙여 지정합니다.',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colLanguage: '언어',
        colNative: '원어 이름',
        colCode: '코드',
      },
      credits: {
        heading: '제작진',
        original: '원작자',
        thread: '포럼 스레드',
        patches: '0.8.1 및 0.8.2 수정',
        maintainer: '버전 1.0',
        support: '문제는 Roll20 포럼이나 GitHub에 알려 주세요.',
      },
      footer: '모든 명령어의 버튼은 핸드아웃 {deck}에 있습니다.',
    },
  };

  var localePl = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Ustawienia',
      levels: 'Poziomy krwi',
      amounts: 'Ilości krwi',
      images: 'Obrazy krwi',
      status: 'Blood and Honor - Stan',
      help: 'Blood and Honor - Polecenia',
    },
    menu: {
      blood: 'Krew',
      page: 'Ta strona: {page}',
      count: 'Krew na tej stronie',
    },
    sections: {
      clear: 'Usuwanie krwi',
      byHand: 'Połóż krew przy zaznaczonych żetonach',
      selected: 'Reguły dla zaznaczonych żetonów',
      setUp: 'Konfiguracja',
      general: 'Ogólne',
      hp: 'Punkty wytrzymałości',
      blood: 'Krew',
      limits: 'Limity',
    },
    buttons: {
      on: 'Wł.',
      off: 'Wył.',
      turnOn: 'Włącz',
      turnOff: 'Wyłącz',
      bloodOn: 'Włącz krew',
      bloodOff: 'Wyłącz krew',
      pageOn: 'Włącz stronę',
      pageOff: 'Wyłącz stronę',
      clearPage: 'Wyczyść stronę',
      clearSelected: 'Wyczyść wokół zaznaczonych',
      clearAll: 'Wyczyść wszystkie strony',
      cancel: 'Anuluj',
      undo: 'Cofnij ostatnie',
      front: 'Przenieś na wierzch',
      spatter: 'Rozbryzg',
      pool: 'Kałuża',
      trail: 'Ślad',
      colour: 'Kolor krwi',
      bleedOn: 'Krwawi',
      bleedOff: 'Nigdy nie krwawi',
      clearRule: 'Usuń reguły',
      settings: 'Ustawienia',
      levels: 'Poziomy',
      amounts: 'Ilości',
      images: 'Obrazy',
      status: 'Stan',
      help: 'Pomoc',
      menu: 'Menu',
      back: 'Wstecz',
      reset: 'Przywróć',
      rebuild: 'Odbuduj materiały',
      addLevel: 'Dodaj poziom',
      replace: 'Zastąp',
      default: 'Oryginał',
      remove: 'Usuń',
      addSelected: 'Dodaj zaznaczone',
      hideReady: 'Ukryj przy wczytaniu',
    },
    prompts: {
      clearAll: 'Usunąć krew ze wszystkich stron?',
      amount: 'Ilość krwi',
      colour: 'Kolor krwi',
      reset: 'Przywrócić wszystkim ustawieniom wartości domyślne?',
      percent: 'Przy tym % maksymalnych punktów wytrzymałości lub poniżej',
      address: 'Adres obrazu - zostaw puste dla zaznaczonej grafiki',
      resetImages: 'Wrócić do dziewięciu domyślnych obrazów?',
    },
    choices: {
      defaultColour: 'Kolor domyślny',
      hpBar: {
        auto: 'Automatycznie',
        bar: 'Pasek {bar}',
        autoNow: 'Automatycznie (pasek {bar})',
      },
      bleeders: {
        all: 'Wszyscy',
        players: 'Tylko gracze',
        npcs: 'Tylko BN-i',
        selected: 'Tylko wybrane żetony',
      },
      poolOn: {
        zero: 'Przy 0 punktów wytrzymałości',
        dead: 'Gdy DeathTracker uzna postać za martwą',
      },
      minutes: '{n} min',
      cells: 'pola: {n}',
    },
    colours: {
      red: 'Czerwony',
      green: 'Zielony',
      black: 'Czarny',
      blue: 'Niebieski',
      purple: 'Fioletowy',
      orange: 'Pomarańczowy',
      yellow: 'Żółty',
      white: 'Biały',
    },
    amounts: {
      light: 'Lekka',
      moderate: 'Średnia',
      heavy: 'Obfita',
      off: 'Bez krwi',
    },
    amountFields: {
      min: 'Najmniej rozbryzgów przy trafieniu',
      max: 'Najwięcej rozbryzgów przy trafieniu',
      size: 'Rozmiar rozbryzgu (% szerokości żetonu)',
      hit: 'Szansa na krew przy trafieniu',
      move: 'Szansa na ślad przy ruchu',
    },
    settings: {
      language: 'Język',
      enabled: 'Krew',
      hpBar: 'Pasek punktów wytrzymałości',
      followBloodied: 'Start od progu Zakrwawiony z DeathTrackera',
      bleeders: 'Kto krwawi',
      spatter: 'Rozbryzg przy trafieniu',
      trail: 'Ślad przy ruchu',
      pool: 'Kałuża przy upadku',
      trailSpacing: 'Odstęp w śladzie (pola)',
      trailMax: 'Najwięcej kropli z jednego ruchu',
      poolOn: 'Kiedy kłaść kałużę',
      pageCap: 'Najwięcej krwi na stronie',
      lifetime: 'Czas istnienia krwi (minuty, 0 = bez limitu)',
      colour: 'Kolor krwi',
      playersClear: 'Gracze mogą usuwać krew',
      watch: 'Śledź zmiany punktów wytrzymałości z innych Modów',
      showReadyMessage: 'Pokazuj komunikat gotowości przy wczytaniu',
    },
    notes: {
      barDefault:
        'Automatycznie: nie znaleziono paska DeathTrackera ani HealthColors, więc używany jest pasek 1.',
      barFrom: 'Automatycznie: pasek, którego używa {mod}.',
      needsDeathTracker: 'Wymaga DeathTracker 1.0 lub nowszego.',
      levels:
        'Żeton krwawi, gdy jego punkty wytrzymałości są na danym poziomie lub poniżej. Najniższy osiągnięty poziom wyznacza ilość.',
      followBloodied:
        'Pierwszy poziom zaczyna się od progu Zakrwawiony z DeathTrackera: {percent}%.',
      amounts:
        'Co oznaczają ilości Lekka, Średnia i Obfita. Rozmiary to procent szerokości żetonu.',
      images:
        'Zastąp obraz wklejonym adresem albo zaznacz jedną grafikę na mapie i naciśnij Zastąp, zostawiając adres pusty.',
    },
    levels: {
      row: 'Poziom {n}',
      pool: 'Kałuża',
      poolAt: 'przy 0 punktów wytrzymałości',
      line: 'Przy {percent}% lub poniżej: {amount}',
    },
    images: {
      default: 'domyślny',
      replaced: 'zastąpiony',
      off: 'wyłączony',
      extra: {
        spatter: 'Dodatkowe obrazy rozbryzgów',
        pool: 'Dodatkowe obrazy kałuż',
      },
      none: 'Brak.',
      inUse: 'Obrazy w użyciu: rozbryzgi {spatters}, kałuże {pools}.',
    },
    status: {
      unnamedPage: 'Strona bez nazwy',
      unnamed: 'Żeton bez nazwy',
      fromSetting: 'twoje ustawienie',
      fromDefault: 'wartość domyślna',
      bar: 'Pasek {bar} (źródło: {from})',
      counts: 'Krew według stron',
      countsNote:
        'Liczba obrazów krwi na każdej stronie. Strona zachowuje najwyżej {cap}; najstarsze są usuwane jako pierwsze.',
      noBlood: 'Nigdzie nie ma krwi.',
      pagesOff: 'Wyłączone strony: {pages}',
      mods: 'Znalezione inne Mody',
      noMods: 'Brak.',
    },
    help: {
      menu: 'Otwórz menu.',
      onOff: 'Włącz lub wyłącz krew w całej grze.',
      page: 'Włącz lub wyłącz krew na stronie, na której jesteś.',
      clear:
        'Usuń krew: na swojej stronie (domyślnie), wokół zaznaczonych żetonów albo na wszystkich stronach. --sweep usuwa także krew, której zapis Mod utracił, oraz krew pozostawioną przez wersję 0.8.',
      undo: 'Usuń krew z ostatniego trafienia lub ruchu.',
      front: 'Przenieś krew na swojej stronie z powrotem przed obraz mapy.',
      spatter: 'Połóż rozbryzg przy każdym zaznaczonym żetonie.',
      pool: 'Połóż kałużę pod każdym zaznaczonym żetonem.',
      trail: 'Połóż ślad wzdłuż ostatniego ruchu każdego zaznaczonego żetonu.',
      setColour:
        'Ustaw kolor krwi postaci zaznaczonych żetonów: red, green, black, blue, purple, orange, yellow, white albo kolor szesnastkowy, na przykład #3a7d2c.',
      setBleed:
        'Spraw, by postacie zaznaczonych żetonów krwawiły albo nigdy nie krwawiły. Gdy Kto krwawi jest ustawione na Tylko wybrane żetony, tak właśnie się je wybiera.',
      setClear: 'Usuń reguły koloru i krwawienia postaci zaznaczonych żetonów.',
      level: 'Zmień poziom krwi: jego procent maksymalnych punktów wytrzymałości i jego ilość.',
      levelManage: 'Dodaj poziom, usuń poziom albo wróć do poziomów domyślnych.',
      amount:
        'Ustaw, co oznacza dana ilość: najmniej i najwięcej rozbryzgów przy trafieniu (1-5), rozmiar jako procent szerokości żetonu (25-300), szansa przy trafieniu i szansa na ślad przy ruchu (0-100).',
      amountReset: 'Wróć do domyślnych ilości.',
      imageSet:
        'Zastąp jeden z dziewięciu domyślnych obrazów (od spatter1 do spatter6, od pool1 do pool3), przywróć go albo wyłącz. Bez adresu używana jest zaznaczona grafika.',
      imageAdd: 'Dodaj kolejne obrazy z adresu albo z zaznaczonych grafik.',
      imageManage: 'Pokaż obrazy, usuń dodatkowy obraz albo wróć do dziewięciu domyślnych.',
      config: 'Pokaż ustawienia albo zmień jedno z nich.',
      configReset: 'Przywróć wszystkim ustawieniom wartości domyślne.',
      status:
        'Pokaż krew na każdej stronie, poziomy, pasek punktów wytrzymałości i znalezione inne Mody.',
      journal: 'Odbuduj materiały Help i Panel poleceń.',
      help: 'Pokaż tę listę.',
      ids: 'Dodaj --ids id1,id2 do polecenia, aby wskazać żetony zamiast je zaznaczać.',
    },
    messages: {
      readyHint:
        'Krew pojawia się na mapie, gdy żetony odnoszą rany. Wpisz <code>{command}</code>, aby otworzyć menu. Nie trzeba niczego konfigurować.',
      noImages:
        'Blood and Honor nie ma żadnych obrazów do użycia: wszystkie są wyłączone. Otwórz !blood image list i przywróć któryś.',
      cleared: 'Usunięta krew: {count}.',
      undone: 'Usunięta krew: {count}.',
      nothingToUndo: 'Nie ma czego cofać.',
      front: 'Krew przeniesiona na wierzch: {count}.',
      ruleCleared: 'Usunięto reguły dla: {names}.',
      bleedOn: 'Od teraz krwawi: {names}.',
      bleedOff: 'Nigdy nie krwawi: {names}.',
      colourSet: 'Kolor krwi dla {names}: {colour}.',
      colourDefault: 'Domyślny kolor krwi od teraz dla: {names}.',
      levelsReset: 'Poziomy krwi wróciły do wartości domyślnych.',
      levelAdded: 'Dodano poziom: przy {percent}% lub poniżej, {amount}.',
      levelRemoved: 'Usunięto poziom {n}.',
      levelSet: 'Ustawiono poziom: przy {percent}% lub poniżej, {amount}.',
      amountsReset: 'Ilości krwi wróciły do wartości domyślnych.',
      amountSet:
        '{name}: rozbryzgi od {min} do {max}, rozmiar {size}%, {hit}% przy trafieniu, {move}% przy ruchu.',
      imagesReset: 'Przywrócono dziewięć domyślnych obrazów.',
      imageDefault: '{slot} ma znów swój domyślny obraz.',
      imageOff: '{slot} jest wyłączony.',
      imageSet: '{slot} używa teraz twojego obrazu.',
      imagesAdded: 'Dodane obrazy: {count}.',
      imageRemoved: 'Usunięto obraz.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Wszystkie ustawienia wróciły do wartości domyślnych.',
      journalRebuilt: 'Odbudowano materiały {help} i {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    errors: {
      hint: 'Wpisz !blood help, aby zobaczyć polecenia.',
      gmOnly: 'Tylko MG może użyć tego polecenia.',
      noTokens: 'Najpierw zaznacz co najmniej jeden żeton.',
      onOrOff: 'Podaj on albo off.',
      badScope: 'Podaj page, selected albo all.',
      badAmountName: '{name} nie jest ilością. Użyj light, moderate albo heavy.',
      badSet: 'Użyj set colour, set bleed albo set clear.',
      badColour:
        '{colour} nie jest kolorem. Użyj red, green, black, blue, purple, orange, yellow, white albo koloru szesnastkowego.',
      unknownCommand: 'Nieznane polecenie: {command}.',
      levelsFull: 'Poziomów nie może być więcej niż {max}.',
      badLevel: 'Poziom wymaga procentu od 1 do 100 oraz ilości: light, moderate, heavy albo off.',
      levelExists: 'Poziom przy {percent}% już istnieje.',
      noSuchLevel: 'Nie ma poziomu {n}.',
      lastLevel: 'Ostatniego poziomu nie można usunąć. Zamiast tego ustaw jego ilość na off.',
      badAmount:
        'Nie zmieniono. Rozbryzgi: od 1 do 5, najmniej nie więcej niż najwięcej. Rozmiar: od 25 do 300. Szanse: od 0 do 100. Tylko liczby całkowite.',
      badSlot:
        '{slot} nie jest miejscem na obraz. Użyj od spatter1 do spatter6 albo od pool1 do pool3.',
      selectOneImage: 'Zaznacz jedną grafikę na mapie albo podaj adres obrazu.',
      badAddress:
        'Tego obrazu nie można użyć. Musi to być obraz przesłany do biblioteki Roll20 (nie grafika z Marketplace ani z innej strony).',
      badKind: 'Podaj spatter albo pool.',
      selectImages: 'Zaznacz co najmniej jedną grafikę na mapie albo podaj adres obrazu.',
      imagesFull: 'Nie ma miejsca na więcej obrazów tego rodzaju.',
      imageDuplicate: 'Ten obraz jest już na liście.',
      noSuchImage: 'Na tej liście nie ma obrazu {n}.',
      unknownSetting: 'Nieznane ustawienie: {setting}.',
      settingRejected: '{value} nie jest poprawną wartością dla {setting}.',
    },
    deck: {
      subtitle: 'Panel poleceń',
      menuTitle: 'Menu',
      menuDesc: 'Menu, zawartość każdej strony, ustawienia i pomoc.',
      switchTitle: 'Przełączniki',
      switchDesc: 'Krew w całej grze albo na stronie, na której jesteś.',
      clearTitle: 'Czyszczenie',
      clearDesc: 'Usuń krew ze swojej strony albo wokół zaznaczonych żetonów.',
      byHandTitle: 'Kładzenie krwi ręcznie',
      byHandDesc: 'Najpierw zaznacz żetony. Ślad biegnie wzdłuż ostatniego ruchu.',
      selectedTitle: 'Zaznaczone żetony',
      selectedDesc: 'Reguły dla postaci zaznaczonych żetonów.',
      toolsTitle: 'Konfiguracja',
      toolsDesc: 'Poziomy krwi, ilości, obrazy i materiały.',
      footer: 'Pełna instrukcja znajduje się w materiale {help}.',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Krew na mapie w trakcie walki',
      overview: {
        heading: 'Przegląd',
        body: 'Blood and Honor zostawia krew na mapie bez żadnych poleceń: rozbryzg, gdy ranny żeton zostaje trafiony, ślad, gdy się porusza, i kałużę, gdy spada do 0 punktów wytrzymałości. Krew to zwykłe grafiki na warstwie mapy (Map), więc zostaje tam, gdzie spadła, dopóki jej nie usuniesz.',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Zainstaluj Mod. Domyślne obrazy krwi są dołączone, więc niczego nie trzeba edytować.',
          'Punkty wytrzymałości trzymaj w pasku żetonu z ustawionym maksimum. W trybie automatycznym używany jest pasek, z którego korzysta DeathTracker lub HealthColors; w przeciwnym razie pasek 1.',
          'Zrań żeton do połowy punktów wytrzymałości lub mniej, a pojawi się krew. Przesuń go, a zostawi ślad. Sprowadź go do 0, a zostawi kałużę.',
          'Wpisz !blood, aby otworzyć menu: usuwanie krwi, wybór tego, kto krwawi, poziomy, kolory i obrazy.',
        ],
      },
      bleeding: {
        heading: 'Co krwawi i kiedy',
        points: [
          'Krwawią tylko żetony na warstwie żetonów, które mają wartość punktów wytrzymałości i wartość maksymalną. Pusty pasek nigdy nie jest odczytywany jako 0.',
          'Rozbryzg: punkty wytrzymałości spadły, a żeton jest na którymś poziomie krwi. Mocniejsze trafienie daje większy rozbryzg.',
          'Ślad: żeton ruszył się, będąc na którymś poziomie krwi. Krople znaczą przebytą drogę, łącznie z punktami pośrednimi.',
          'Kałuża: punkty wytrzymałości spadły z wartości powyżej 0 do 0 lub niżej, raz na każdy upadek. Z DeathTrackerem kałuża może poczekać, aż żeton będzie martwy.',
          'O tym, kto krwawi, decyduje ustawienie Kto krwawi: wszyscy, tylko gracze, tylko BN-i albo tylko wybrane przez ciebie żetony.',
          'Żeton wyleczony powyżej pierwszego poziomu przestaje krwawić. Żeton na 0 nie zostawia śladu.',
          'Plamy krwi rosną razem z żetonem: Duże stworzenie zostawia większe plamy.',
        ],
      },
      levels: {
        heading: 'Poziomy i ilości krwi',
        points: [
          'Poziom to część maksymalnych punktów wytrzymałości i ilość krwi. Domyślnie: Lekka przy 50% lub poniżej, Średnia przy 30%, Obfita przy 10% oraz kałuża przy 0.',
          'Poziomy (od jednego do pięciu) zmienisz, dodasz lub usuniesz na karcie Poziomy albo poleceniem !blood level.',
          'Lekka, Średnia i Obfita to także ustawienia: ile rozbryzgów daje trafienie, ich rozmiar, szansa na krew przy trafieniu i szansa na ślad przy ruchu. Zobacz kartę Ilości albo !blood amount.',
          'Gdy zainstalowany jest DeathTracker, pierwszy poziom może zaczynać się od jego progu Zakrwawiony.',
        ],
      },
      clearing: {
        heading: 'Usuwanie krwi',
        points: [
          'Wyczyść stronę usuwa krew ze strony, na której jesteś. Wyczyść wokół zaznaczonych usuwa krew w pobliżu zaznaczonych żetonów. Wyczyść wszystkie strony usuwa wszystko.',
          'Cofnij ostatnie usuwa krew z ostatniego trafienia lub ruchu.',
          'Każda strona ma limit (domyślnie 150). Po przekroczeniu limitu najpierw znikają najstarsze krople śladów, potem rozbryzgi, a na końcu kałuże.',
          'Można ustawić czas istnienia w minutach, po którym krew znika samoczynnie.',
          'Krew usuniętą ręcznie Mod po prostu przestaje śledzić. Krew można przesuwać, skalować i obracać jak każdą grafikę na mapie.',
          'Gracze nie mogą usuwać krwi, chyba że pozwolisz na to w ustawieniach; wtedy !blood clear działa na stronie, na której się znajdują.',
          'Combat Encounter Director 1.0.3 i nowszy może usuwać krew, gdy resetuje stronę lub wczytuje spotkanie.',
        ],
      },
      rules: {
        heading: 'Kolory i reguły dla postaci',
        points: [
          'Domyślny kolor krwi to ustawienie: red, green, black, blue, purple, orange, yellow, white albo dowolny kolor szesnastkowy.',
          'Zaznacz żetony i użyj przycisków Kolor krwi, Krwawi lub Nigdy nie krwawi, aby ustawić regułę. Reguła jest zapisywana dla postaci, więc stosuje się do każdej kopii potwora. Żeton bez postaci zachowuje własną regułę.',
          'Słowa z wersji 0.8 w notatkach MG żetonu nadal działają: noblood oraz bloodcolor_ z nazwą koloru.',
          'Wyłącz stronę, aby nie było na niej krwi, na przykład na mapie miasta lub świata.',
          'Ślad pokazuje, dokąd poszło ranne stworzenie. Jeśli zdradziłoby to ukrytego potwora, ustaw Kto krwawi na Tylko gracze albo wyłącz stronę.',
        ],
      },
      images: {
        heading: 'Obrazy',
        points: [
          'Dołączono sześć obrazów rozbryzgów i trzy obrazy kałuż. Ślady korzystają z rozbryzgów.',
          'Każda plama jest przy kładzeniu obracana o losowy kąt, więc ten sam obraz za każdym razem wygląda inaczej.',
          'Każdy z dziewięciu można zastąpić własnym obrazem, przywrócić lub wyłączyć na karcie Obrazy albo poleceniem !blood image set.',
          'Aby użyć własnej grafiki: upuść ją na mapę, zaznacz i naciśnij Zastąp, zostawiając adres pusty. Kolejne obrazy dodasz w ten sam sposób przyciskiem Dodaj zaznaczone.',
          'Można używać tylko obrazów przesłanych do biblioteki Roll20. Roll20 nie pozwala Modom umieszczać grafik z Marketplace.',
          'Czerwona krew używa czerwonych obrazów bez zmian. Inne kolory używają ciemnoszarego zestawu, który jest barwiony. Twój własny obraz jest używany dla każdego koloru, z tym kolorem jako zabarwieniem.',
        ],
      },
      otherMods: {
        heading: 'Współpraca z innymi Modami',
        points: [
          'DeathTracker 1.0 lub nowszy: w trybie automatycznym używany jest ten sam pasek punktów wytrzymałości; pierwszy poziom krwi może podążać za jego progiem Zakrwawiony; a kałużę można położyć wtedy, gdy oznaczy on żeton jako martwy (u postaci gracza po trzech nieudanych rzutach przeciw śmierci).',
          'HealthColors: w trybie automatycznym używany jest jego pasek punktów wytrzymałości, gdy DeathTracker nie jest zainstalowany. HealthColors barwi żeton, DeathTracker go oznacza, a Blood and Honor plami podłogę.',
          'TokenMod i SmartAoE: zmienione przez nie punkty wytrzymałości i ruchy są widziane od razu.',
          'AlterBars i inne Mody, które zmieniają pasek bez zgłaszania tego: punkty wytrzymałości żetonów na stronach, na których są gracze lub MG, są sprawdzane ponownie krótko po każdym poleceniu Moda. Można to wyłączyć w ustawieniach.',
          'Combat Encounter Director 1.0.3 lub nowszy: reset i wczytanie spotkania mogą usunąć krew.',
        ],
      },
      commands: {
        heading: 'Polecenia',
        intro: 'Wszystkie polecenia są dla MG. Każdy przycisk w menu uruchamia jedno z nich.',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      settings: {
        heading: 'Ustawienia',
        intro:
          'Ustawienia zmienisz na karcie Ustawienia albo poleceniem !blood config z nazwą i wartością. Można je też ustawić na stronie Moda przed rozpoczęciem gry.',
        colKey: 'Ustawienie',
        colDesc: 'Co robi',
        rows: {
          language: 'Język menu, komunikatów i materiałów.',
          enabled: 'Główny wyłącznik całej automatycznej krwi.',
          hpBar:
            'Pasek z punktami wytrzymałości: auto, 1, 2 lub 3. Auto podąża za DeathTrackerem, potem za HealthColors, potem używa paska 1.',
          followBloodied:
            'Włączone: pierwszy poziom krwi zaczyna się od progu Zakrwawiony z DeathTrackera. Wymaga DeathTrackera.',
          bleeders:
            'Kto krwawi: all, players, npcs albo selected (tylko żetony oznaczone przez set bleed on).',
          spatter: 'Rozbryzgi, gdy trafiony zostaje żeton będący na którymś poziomie krwi.',
          trail: 'Ślady, gdy rusza się żeton będący na którymś poziomie krwi.',
          pool: 'Kałuża, gdy żeton spada do 0 punktów wytrzymałości.',
          trailSpacing:
            'Pola między kroplami wzdłuż ruchu (od 1 do 10). Obfite krwawienie zmniejsza odstęp o połowę.',
          trailMax: 'Najwięcej kropli z jednego ruchu (od 1 do 20).',
          poolOn:
            'Kiedy kładziona jest kałuża: zero (przy 0 punktów wytrzymałości) albo dead (gdy DeathTracker oznaczy żeton jako martwy).',
          pageCap:
            'Najwięcej grafik krwi na jednej stronie (od 10 do 500). Najstarsze są usuwane jako pierwsze.',
          lifetime:
            'Minuty, po których krew jest usuwana samoczynnie (od 0 do 1440). 0 zachowuje ją do czasu usunięcia.',
          colour: 'Domyślny kolor krwi: nazwa koloru albo kolor szesnastkowy.',
          playersClear: 'Czy gracze mogą usuwać krew na swojej stronie.',
          watch:
            'Wyszukuj zmiany punktów wytrzymałości wprowadzone przez Mody, które ich nie zgłaszają.',
          levels:
            'Poziomy krwi według części maksymalnych punktów wytrzymałości. Zobacz !blood level.',
          amounts: 'Co oznaczają ilości Lekka, Średnia i Obfita. Zobacz !blood amount.',
          images: 'Dziewięć domyślnych obrazów i wszystkie dodatkowe. Zobacz !blood image.',
          showReadyMessage:
            'Czy przy każdym uruchomieniu Moda MG dostaje szeptem kartę z przyciskami menu, Pomocy, Ustawień i Ukryj przy wczytaniu. Domyślnie wyłączone.',
        },
      },
      api: {
        heading: 'Dla innych Modów',
        intro:
          'Inne Mody mogą wywoływać te funkcje na obiekcie BloodAndHonor. Żadna z nich nie zgłasza wyjątku: błędny argument daje null, pustą listę albo 0.',
        colFunction: 'Funkcja',
        colDesc: 'Co robi',
        rows: {
          spatter:
            'Kładzie teraz rozbryzg przy żetonie. Rozmiar to procent szerokości żetonu. Zwraca grafikę.',
          pool: 'Kładzie teraz kałużę pod żetonem. Zwraca grafikę.',
          trail: 'Kładzie ślad wzdłuż listy punktów albo wzdłuż ostatniego ruchu żetonu.',
          check:
            'Ocenia żeton po tym, jak twój Mod zmienił jego punkty wytrzymałości (Roll20 nie zgłasza wtedy zdarzenia).',
          clear:
            'Usuwa krew ze strony, z okolicy żetonu albo ze wszystkich stron. Zwraca liczbę usuniętych.',
          count: 'Ile krwi jest zapisane na stronie.',
          isEnabled: 'Czy krew jest włączona, w grze albo na stronie.',
        },
      },
      upgrading: {
        heading: 'Przejście z wersji 0.8',
        points: [
          'Nie ma skryptu do edytowania. Obrazy są dołączone, a pasek punktów wytrzymałości to ustawienie.',
          '!clearblood to teraz !blood clear i usuwa krew, zamiast przenosić ją do rogu.',
          'Aby usunąć krew pozostawioną przez 0.8, użyj !blood clear all --sweep.',
          'noblood i bloodcolor_ w notatkach MG nadal działają. Kolory odpowiadają teraz swoim nazwom.',
          'Kałuże są kładzione raz na każdy upadek, a nie przy każdej zmianie na poziomie 0.',
        ],
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'Brak krwi: sprawdź, czy Krew jest włączona i strona jest włączona, czy żeton ma wartość i maksimum w pasku punktów wytrzymałości oraz czy Kto krwawi go obejmuje. !blood status pokazuje, który pasek jest odczytywany.',
          'Krew została położona, ale jej nie widać: naciśnij Przenieś na wierzch. Obraz mapy może zostać narysowany nad krwią utworzoną, zanim ktokolwiek otworzył stronę.',
          'Za dużo krwi: obniż limit, ustaw czas istnienia albo zmniejsz szanse na karcie Ilości.',
          'Obrażenia z innego Moda nie zostawiają krwi: upewnij się, że ustawienie Śledź zmiany punktów wytrzymałości z innych Modów jest włączone i że żeton jest na stronie, na której jesteś ty lub gracze.',
          'Twój własny obraz jest odrzucany: musi być przesłany do twojej biblioteki Roll20. Mody nie mogą używać grafik z Marketplace.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Wybierz język na karcie Ustawienia albo poleceniem !blood config language z kodem języka.',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colLanguage: 'Język',
        colNative: 'Nazwa własna',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Autorzy',
        original: 'Autor oryginału',
        thread: 'Wątek na forum',
        patches: 'Poprawki w 0.8.1 i 0.8.2:',
        maintainer: 'Wersja 1.0:',
        support: 'Problemy zgłaszaj na forum Roll20 albo na GitHubie.',
      },
      footer: 'Przyciski do wszystkich poleceń są w materiale {deck}.',
    },
  };

  var localePtPT = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Definições',
      levels: 'Níveis de sangue',
      amounts: 'Quantidades de sangue',
      images: 'Imagens de sangue',
      status: 'Blood and Honor - Estado',
      help: 'Blood and Honor - Comandos',
    },
    menu: {
      blood: 'Sangue',
      page: 'Esta página: {page}',
      count: 'Sangue nesta página',
    },
    sections: {
      clear: 'Limpar sangue',
      byHand: 'Colocar sangue nos tokens selecionados',
      selected: 'Regras dos tokens selecionados',
      setUp: 'Configurar',
      general: 'Geral',
      hp: 'Pontos de vida',
      blood: 'Sangue',
      limits: 'Limites',
    },
    buttons: {
      on: 'Ativo',
      off: 'Inativo',
      turnOn: 'Ligar',
      turnOff: 'Desligar',
      bloodOn: 'Ligar sangue',
      bloodOff: 'Desligar sangue',
      pageOn: 'Ligar página',
      pageOff: 'Desligar página',
      clearPage: 'Limpar página',
      clearSelected: 'Limpar à volta dos selecionados',
      clearAll: 'Limpar todas as páginas',
      cancel: 'Cancelar',
      undo: 'Anular último',
      front: 'Trazer para a frente',
      spatter: 'Salpico',
      pool: 'Poça',
      trail: 'Rasto',
      colour: 'Cor do sangue',
      bleedOn: 'Sangra',
      bleedOff: 'Nunca sangra',
      clearRule: 'Limpar regras',
      settings: 'Definições',
      levels: 'Níveis',
      amounts: 'Quantidades',
      images: 'Imagens',
      status: 'Estado',
      help: 'Ajuda',
      menu: 'Menu',
      back: 'Voltar',
      reset: 'Repor',
      rebuild: 'Recriar folhetos',
      addLevel: 'Adicionar um nível',
      replace: 'Trocar',
      default: 'Original',
      remove: 'Remover',
      addSelected: 'Adicionar selecionados',
      hideReady: 'Ocultar ao carregar',
    },
    prompts: {
      clearAll: 'Remover o sangue de todas as páginas?',
      amount: 'Quantidade de sangue',
      colour: 'Cor do sangue',
      reset: 'Repor todas as definições nos valores predefinidos?',
      percent: 'Com esta % dos pontos de vida máximos ou menos',
      address: 'Endereço da imagem - deixe vazio para usar o gráfico selecionado',
      resetImages: 'Voltar às nove imagens predefinidas?',
    },
    choices: {
      defaultColour: 'Cor predefinida',
      hpBar: {
        auto: 'Automático',
        bar: 'Barra {bar}',
        autoNow: 'Automático (barra {bar})',
      },
      bleeders: {
        all: 'Todos',
        players: 'Apenas jogadores',
        npcs: 'Apenas PNJ',
        selected: 'Apenas tokens escolhidos',
      },
      poolOn: {
        zero: 'Com 0 pontos de vida',
        dead: 'Quando o DeathTracker indicar morte',
      },
      minutes: '{n} min',
      cells: '{n} quadrados',
    },
    colours: {
      red: 'Vermelho',
      green: 'Verde',
      black: 'Preto',
      blue: 'Azul',
      purple: 'Roxo',
      orange: 'Laranja',
      yellow: 'Amarelo',
      white: 'Branco',
    },
    amounts: {
      light: 'Ligeiro',
      moderate: 'Médio',
      heavy: 'Intenso',
      off: 'Sem sangue',
    },
    amountFields: {
      min: 'Mínimo de salpicos por golpe',
      max: 'Máximo de salpicos por golpe',
      size: 'Tamanho do salpico (% da largura do token)',
      hit: 'Probabilidade de sangue por golpe',
      move: 'Probabilidade de rasto por movimento',
    },
    settings: {
      language: 'Idioma',
      enabled: 'Sangue',
      hpBar: 'Barra de pontos de vida',
      followBloodied: 'Começar no Ensanguentado do DeathTracker',
      bleeders: 'Quem sangra',
      spatter: 'Salpico ao ser atingido',
      trail: 'Rasto ao mover-se',
      pool: 'Poça ao cair',
      trailSpacing: 'Espaçamento do rasto (quadrados)',
      trailMax: 'Máximo de gotas por movimento',
      poolOn: 'Colocar a poça',
      pageCap: 'Máximo de sangue por página',
      lifetime: 'Duração do sangue (minutos, 0 = para sempre)',
      colour: 'Cor do sangue',
      playersClear: 'Os jogadores podem limpar o sangue',
      watch: 'Vigiar alterações de pontos de vida de outros Mods',
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
    },
    notes: {
      barDefault:
        'Automático: não foi encontrada nenhuma barra do DeathTracker nem do HealthColors, por isso é usada a barra 1.',
      barFrom: 'Automático: a barra que o {mod} usa.',
      needsDeathTracker: 'Requer o DeathTracker 1.0 ou posterior.',
      levels:
        'Um token sangra quando os seus pontos de vida estão num nível ou abaixo dele. O nível mais baixo atingido define a quantidade.',
      followBloodied:
        'O primeiro nível começa no limiar de Ensanguentado do DeathTracker: {percent}%.',
      amounts:
        'O que significam Ligeiro, Médio e Intenso. Os tamanhos são uma percentagem da largura do token.',
      images:
        'Substitua uma imagem colando um endereço, ou selecione um gráfico no mapa e prima Trocar deixando o endereço vazio.',
    },
    levels: {
      row: 'Nível {n}',
      pool: 'Poça',
      poolAt: 'com 0 pontos de vida',
      line: 'Com {percent}% ou menos: {amount}',
    },
    images: {
      default: 'predefinida',
      replaced: 'substituída',
      off: 'desligada',
      extra: {
        spatter: 'Imagens adicionais de salpico',
        pool: 'Imagens adicionais de poça',
      },
      none: 'Nenhuma.',
      inUse: 'Imagens em uso: {spatters} salpicos, {pools} poças.',
    },
    status: {
      unnamedPage: 'Página sem nome',
      unnamed: 'Token sem nome',
      fromSetting: 'a sua definição',
      fromDefault: 'a predefinição',
      bar: 'Barra {bar} (segundo {from})',
      counts: 'Sangue por página',
      countsNote:
        'O número de imagens de sangue em cada página. Uma página mantém no máximo {cap}; as mais antigas são removidas primeiro.',
      noBlood: 'Não há sangue em lado nenhum.',
      pagesOff: 'Páginas desligadas: {pages}',
      mods: 'Outros Mods encontrados',
      noMods: 'Nenhum.',
    },
    help: {
      menu: 'Abre o menu.',
      onOff: 'Liga ou desliga o sangue para o jogo inteiro.',
      page: 'Liga ou desliga o sangue na página em que está.',
      clear:
        'Remove sangue: na sua página (a predefinição), à volta dos tokens selecionados ou em todas as páginas. --sweep remove também o sangue de que o Mod perdeu o rasto e o deixado pela versão 0.8.',
      undo: 'Remove o sangue do último golpe ou movimento.',
      front: 'Traz o sangue da sua página de volta para a frente da imagem do mapa.',
      spatter: 'Coloca um salpico em cada token selecionado.',
      pool: 'Coloca uma poça debaixo de cada token selecionado.',
      trail: 'Coloca um rasto ao longo do último movimento de cada token selecionado.',
      setColour:
        'Define a cor do sangue das personagens dos tokens selecionados: red, green, black, blue, purple, orange, yellow, white ou uma cor hexadecimal como #3a7d2c.',
      setBleed:
        'Faz com que as personagens dos tokens selecionados sangrem ou nunca sangrem. Com Quem sangra definido como Apenas tokens escolhidos, é assim que são escolhidos.',
      setClear: 'Remove as regras de cor e de sangramento das personagens dos tokens selecionados.',
      level:
        'Altera um nível de sangue: a sua percentagem dos pontos de vida máximos e a sua quantidade.',
      levelManage: 'Adiciona um nível, remove um ou volta aos níveis predefinidos.',
      amount:
        'Define o que significa uma quantidade: mínimo e máximo de salpicos por golpe (1-5), tamanho em percentagem da largura do token (25-300), probabilidade de sangue por golpe e probabilidade de rasto por movimento (0-100).',
      amountReset: 'Volta às quantidades predefinidas.',
      imageSet:
        'Substitui uma das nove imagens predefinidas (spatter1 a spatter6, pool1 a pool3), repõe-na ou desliga-a. Sem endereço, é usado o gráfico selecionado.',
      imageAdd: 'Adiciona mais imagens a partir de um endereço ou dos gráficos selecionados.',
      imageManage: 'Mostra as imagens, remove uma imagem adicional ou volta às nove predefinidas.',
      config: 'Mostra as definições ou altera uma delas.',
      configReset: 'Repõe todas as definições nos valores predefinidos.',
      status:
        'Mostra o sangue em cada página, os níveis, a barra de pontos de vida e os outros Mods encontrados.',
      journal: 'Recria os folhetos Help e Painel de comandos.',
      help: 'Mostra esta lista.',
      ids: 'Acrescente --ids id1,id2 a um comando para indicar tokens em vez de os selecionar.',
    },
    messages: {
      readyHint:
        'O sangue é colocado no mapa à medida que os tokens são feridos. Escreva <code>{command}</code> para abrir o menu. Não é necessária qualquer configuração.',
      noImages:
        'Blood and Honor não tem imagens para usar: todas as imagens estão desligadas. Abra !blood image list e reponha uma.',
      cleared: 'Sangue removido: {count}.',
      undone: 'Sangue removido: {count}.',
      nothingToUndo: 'Não há nada para anular.',
      front: 'Sangue trazido para a frente: {count}.',
      ruleCleared: 'Regras removidas de {names}.',
      bleedOn: 'Vão sangrar: {names}.',
      bleedOff: 'Nunca vão sangrar: {names}.',
      colourSet: 'Cor do sangue de {names}: {colour}.',
      colourDefault: 'Passam a usar a cor de sangue predefinida: {names}.',
      levelsReset: 'Os níveis de sangue voltaram aos valores predefinidos.',
      levelAdded: 'Nível adicionado: com {percent}% ou menos, {amount}.',
      levelRemoved: 'Nível {n} removido.',
      levelSet: 'Nível definido: com {percent}% ou menos, {amount}.',
      amountsReset: 'As quantidades de sangue voltaram aos valores predefinidos.',
      amountSet:
        '{name}: de {min} a {max} salpicos, tamanho {size}%, {hit}% por golpe, {move}% por movimento.',
      imagesReset: 'De volta às nove imagens predefinidas.',
      imageDefault: '{slot} voltou à imagem predefinida.',
      imageOff: '{slot} está desligada.',
      imageSet: '{slot} usa agora a sua imagem.',
      imagesAdded: 'Imagens adicionadas: {count}.',
      imageRemoved: 'Imagem removida.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Todas as definições voltaram aos valores predefinidos.',
      journalRebuilt: 'Folhetos recriados: {help} e {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    errors: {
      hint: 'Escreva !blood help para ver os comandos.',
      gmOnly: 'Só o Mestre pode usar este comando.',
      noTokens: 'Selecione primeiro um ou mais tokens.',
      onOrOff: 'Indique on ou off.',
      badScope: 'Indique page, selected ou all.',
      badAmountName: '{name} não é uma quantidade. Use light, moderate ou heavy.',
      badSet: 'Use set colour, set bleed ou set clear.',
      badColour:
        '{colour} não é uma cor. Use red, green, black, blue, purple, orange, yellow, white ou uma cor hexadecimal.',
      unknownCommand: 'Comando desconhecido: {command}.',
      levelsFull: 'Não pode haver mais de {max} níveis.',
      badLevel:
        'Um nível precisa de uma percentagem de 1 a 100 e de uma quantidade: light, moderate, heavy ou off.',
      levelExists: 'Já existe um nível em {percent}%.',
      noSuchLevel: 'Não existe o nível {n}.',
      lastLevel:
        'O último nível não pode ser removido. Em vez disso, defina a quantidade como off.',
      badAmount:
        'Nada foi alterado. Salpicos: de 1 a 5, com o mínimo não superior ao máximo. Tamanho: de 25 a 300. Probabilidades: de 0 a 100. Apenas números inteiros.',
      badSlot: '{slot} não é uma posição de imagem. Use spatter1 a spatter6 ou pool1 a pool3.',
      selectOneImage: 'Selecione um gráfico no mapa ou indique o endereço de uma imagem.',
      badAddress:
        'Essa imagem não pode ser usada. Tem de ser uma imagem carregada para uma biblioteca do Roll20 (não pode ser arte do Marketplace nem de outro site).',
      badKind: 'Indique spatter ou pool.',
      selectImages: 'Selecione um ou mais gráficos no mapa ou indique o endereço de uma imagem.',
      imagesFull: 'Não há espaço para mais imagens desse tipo.',
      imageDuplicate: 'Essa imagem já está na lista.',
      noSuchImage: 'Não existe a imagem {n} nessa lista.',
      unknownSetting: 'Definição desconhecida: {setting}.',
      settingRejected: '{value} não é um valor válido para {setting}.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      menuTitle: 'Menu',
      menuDesc: 'O menu, o que há em cada página, as definições e a ajuda.',
      switchTitle: 'Interruptores',
      switchDesc: 'Sangue para o jogo inteiro ou para a página em que está.',
      clearTitle: 'Limpar',
      clearDesc: 'Remove o sangue da sua página ou à volta dos tokens selecionados.',
      byHandTitle: 'Colocar sangue à mão',
      byHandDesc: 'Selecione primeiro os tokens. O rasto segue o último movimento.',
      selectedTitle: 'Tokens selecionados',
      selectedDesc: 'Regras para as personagens dos tokens selecionados.',
      toolsTitle: 'Configurar',
      toolsDesc: 'Níveis de sangue, quantidades, imagens e os folhetos.',
      footer: 'As instruções completas estão no folheto {help}.',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Sangue no mapa à medida que o combate avança',
      overview: {
        heading: 'Visão geral',
        body: 'Blood and Honor deixa sangue no mapa sem qualquer comando: um salpico quando um token ferido é atingido, um rasto quando se move e uma poça quando cai para 0 pontos de vida. O sangue é feito de gráficos normais na camada do Mapa, por isso fica onde caiu até o limpar.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Instale o Mod. As imagens de sangue predefinidas estão incluídas, por isso não há nada para editar.',
          'Mantenha os pontos de vida numa barra do token que tenha um máximo. Em Automático, o Mod usa a mesma barra do DeathTracker ou do HealthColors; se nenhum estiver instalado, a barra 1.',
          'Deixe um token com metade dos pontos de vida ou menos e o sangue aparece. Se ele se mover, deixa um rasto; se cair para 0, deixa uma poça.',
          'Escreva !blood para abrir o menu: aí pode limpar o sangue e escolher quem sangra, os níveis, as cores e as imagens.',
        ],
      },
      bleeding: {
        heading: 'O que sangra e quando',
        points: [
          'Só sangram os tokens na camada de Tokens que tenham um valor de pontos de vida e um máximo. Uma barra vazia nunca conta como 0.',
          'Salpico: os pontos de vida desceram e o token está dentro de um nível de sangue. Um golpe maior faz um salpico maior.',
          'Rasto: o token moveu-se enquanto estava dentro de um nível de sangue. As gotas seguem o caminho percorrido, incluindo os pontos de passagem.',
          'Poça: os pontos de vida passaram de acima de 0 para 0 ou menos, uma vez por cada queda. Com o DeathTracker, a poça pode esperar até o token estar morto.',
          'Quem sangra é uma definição: todos, apenas jogadores, apenas PNJ ou apenas os tokens que escolher.',
          'Um token curado acima do primeiro nível deixa de sangrar. Um token com 0 não deixa rasto.',
          'O tamanho do sangue acompanha o token: uma criatura Grande deixa manchas maiores.',
        ],
      },
      levels: {
        heading: 'Níveis e quantidades de sangue',
        points: [
          'Um nível é uma fração dos pontos de vida máximos e uma quantidade de sangue. As predefinições: Ligeiro com 50% ou menos, Médio com 30%, Intenso com 10% e uma poça com 0.',
          'Altere, adicione ou remova níveis (de um a cinco) no cartão Níveis ou com !blood level.',
          'Ligeiro, Médio e Intenso também são definições: quantos salpicos dá um golpe, o tamanho deles, a probabilidade de sangue por golpe e a probabilidade de rasto por movimento. Veja o cartão Quantidades ou !blood amount.',
          'Com o DeathTracker instalado, o primeiro nível pode começar no limiar de Ensanguentado do DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Limpar o sangue',
        points: [
          'Limpar página remove o sangue da página em que está. Limpar à volta dos selecionados remove o sangue perto dos tokens selecionados. Limpar todas as páginas remove tudo.',
          'Anular último remove o sangue do último golpe ou movimento.',
          'Cada página tem um limite (150 por predefinição). Acima do limite, saem primeiro as gotas de rasto mais antigas, depois os salpicos e depois as poças.',
          'Pode ser definida uma duração em minutos, após a qual o sangue é removido sozinho.',
          'O sangue que apagar à mão simplesmente sai do registo. O sangue pode ser movido, redimensionado e rodado como qualquer gráfico do mapa.',
          'Os jogadores não podem limpar o sangue, a menos que o permita nas definições; nesse caso, !blood clear funciona na página em que estão.',
          'O Combat Encounter Director 1.0.3 e posteriores pode limpar o sangue quando repõe uma página ou carrega um encontro.',
        ],
      },
      rules: {
        heading: 'Cores e regras de uma personagem',
        points: [
          'A cor predefinida do sangue é uma definição: red, green, black, blue, purple, orange, yellow, white ou qualquer cor hexadecimal.',
          'Selecione tokens e use Cor do sangue, Sangra ou Nunca sangra para definir uma regra. A regra fica guardada para a personagem, por isso todas as cópias de um monstro a seguem. Um token sem personagem guarda a sua própria regra.',
          'As palavras da versão 0.8 nas notas do Mestre de um token continuam a funcionar: noblood, e bloodcolor_ seguido do nome de uma cor.',
          'Desligue uma página para impedir o sangue nela, por exemplo numa cidade ou num mapa do mundo.',
          'Um rasto mostra para onde foi uma criatura ferida. Se isso puder denunciar um monstro escondido, defina Quem sangra como Apenas jogadores ou desligue a página.',
        ],
      },
      images: {
        heading: 'Imagens',
        points: [
          'Estão incluídas seis imagens de salpico e três imagens de poça. Os rastos usam os salpicos.',
          'Cada marca é rodada para um ângulo aleatório ao ser colocada, pelo que a mesma imagem parece diferente de cada vez.',
          'Cada uma das nove pode ser substituída por uma imagem sua, reposta ou desligada, no cartão Imagens ou com !blood image set.',
          'Para usar a sua própria arte: largue-a no mapa, selecione-a e prima Trocar deixando o endereço vazio. Podem ser adicionadas mais imagens da mesma forma com Adicionar selecionados.',
          'Só podem ser usadas imagens carregadas para uma biblioteca do Roll20. O Roll20 não permite que os Mods coloquem arte do Marketplace.',
          'O sangue vermelho usa as imagens vermelhas tal como são. As outras cores usam um conjunto cinzento-escuro que é tingido. Uma imagem sua é usada para todas as cores, com a cor aplicada como tonalidade.',
        ],
      },
      otherMods: {
        heading: 'Trabalhar com outros Mods',
        points: [
          'DeathTracker 1.0 ou posterior: em Automático é usada a mesma barra de pontos de vida; o primeiro nível de sangue pode seguir o limiar de Ensanguentado dele; e a poça pode ser colocada quando ele marca um token como morto (para uma personagem de jogador, depois de três falhas em testes de resistência contra a morte).',
          'HealthColors: em Automático, a barra de pontos de vida dele é usada quando o DeathTracker não está instalado. O HealthColors pinta o token, o DeathTracker marca-o e o Blood and Honor marca o chão.',
          'TokenMod e SmartAoE: os pontos de vida e os movimentos que alteram são detetados de imediato.',
          'AlterBars e outros Mods que alteram uma barra sem o comunicar: os pontos de vida dos tokens nas páginas em que estão os jogadores ou o Mestre são verificados de novo pouco depois de cada comando de Mod. Isto pode ser desligado nas definições.',
          'Combat Encounter Director 1.0.3 ou posterior: a reposição e o carregamento de um encontro podem limpar o sangue.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro: 'Todos os comandos são para o Mestre. Cada botão do menu executa um deles.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        intro:
          'Altere as definições no cartão Definições ou com !blood config seguido do nome e de um valor. Também podem ser definidas na página do Mod antes de o jogo começar.',
        colKey: 'Definição',
        colDesc: 'O que faz',
        rows: {
          language: 'Idioma dos menus, das mensagens e dos folhetos.',
          enabled: 'Interruptor geral de todo o sangue automático.',
          hpBar:
            'A barra que guarda os pontos de vida: auto, 1, 2 ou 3. Auto segue o DeathTracker, depois o HealthColors, depois a barra 1.',
          followBloodied:
            'Ativo: o primeiro nível de sangue começa no limiar de Ensanguentado do DeathTracker. Requer o DeathTracker.',
          bleeders:
            'Quem sangra: all, players, npcs ou selected (apenas tokens marcados com set bleed on).',
          spatter: 'Salpicos quando um token dentro de um nível de sangue é atingido.',
          trail: 'Rastos quando um token dentro de um nível de sangue se move.',
          pool: 'Uma poça quando um token cai para 0 pontos de vida.',
          trailSpacing:
            'Quadrados entre as gotas ao longo de um movimento (de 1 a 10). O sangramento intenso reduz este valor para metade.',
          trailMax: 'Máximo de gotas num movimento (de 1 a 20).',
          poolOn:
            'Quando a poça é colocada: zero (com 0 pontos de vida) ou dead (quando o DeathTracker marca o token como morto).',
          pageCap:
            'Máximo de gráficos de sangue numa página (de 10 a 500). Os mais antigos são removidos primeiro.',
          lifetime:
            'Minutos até o sangue ser removido sozinho (de 0 a 1440). 0 mantém o sangue até ser limpo.',
          colour: 'Cor predefinida do sangue: o nome de uma cor ou uma cor hexadecimal.',
          playersClear: 'Se os jogadores podem limpar o sangue da página deles.',
          watch: 'Procura alterações de pontos de vida feitas por Mods que não as comunicam.',
          levels: 'Níveis de sangue por fração dos pontos de vida máximos. Veja !blood level.',
          amounts: 'O que significam Ligeiro, Médio e Intenso. Veja !blood amount.',
          images: 'As nove imagens predefinidas e as adicionais. Veja !blood image.',
          showReadyMessage:
            'Se um cartão é sussurrado ao Mestre sempre que o Mod arranca, com botões para o menu, a Ajuda, as Definições e Ocultar ao carregar. Desativado por predefinição.',
        },
      },
      api: {
        heading: 'Para outros Mods',
        intro:
          'Outros Mods podem chamar estas funções no objeto BloodAndHonor. Nenhuma delas lança um erro: um argumento inválido devolve null, uma lista vazia ou 0.',
        colFunction: 'Função',
        colDesc: 'O que faz',
        rows: {
          spatter:
            'Coloca já um salpico num token. O tamanho é uma percentagem da largura do token. Devolve o gráfico.',
          pool: 'Coloca já uma poça debaixo de um token. Devolve o gráfico.',
          trail:
            'Coloca um rasto ao longo de uma lista de pontos ou ao longo do último movimento do token.',
          check:
            'Avalia um token depois de o seu Mod lhe ter alterado os pontos de vida (o Roll20 não dispara nenhum evento para isso).',
          clear:
            'Remove o sangue de uma página, à volta de um token ou de todas as páginas. Devolve a contagem.',
          count: 'Quanto sangue está registado numa página.',
          isEnabled: 'Se o sangue está ligado, para o jogo ou para uma página.',
        },
      },
      upgrading: {
        heading: 'Vindo da versão 0.8',
        points: [
          'Não há script para editar. As imagens estão incluídas e a barra de pontos de vida é uma definição.',
          '!clearblood é agora !blood clear, e apaga o sangue em vez de o mover para o canto.',
          'Para remover o sangue deixado pela 0.8, use !blood clear all --sweep.',
          'noblood e bloodcolor_ nas notas do Mestre continuam a funcionar. As cores correspondem agora aos seus nomes.',
          'As poças são colocadas uma vez por cada queda, não a cada alteração em 0.',
        ],
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'Sem sangue: verifique se o Sangue está ligado e a página está ligada, se o token tem um valor e um máximo na barra de pontos de vida e se Quem sangra o inclui. !blood status mostra qual a barra que é lida.',
          'O sangue foi colocado mas não se vê: prima Trazer para a frente. A imagem do mapa pode ser desenhada por cima do sangue criado antes de alguém abrir a página.',
          'Sangue a mais: baixe o limite, defina uma duração ou baixe as probabilidades no cartão Quantidades.',
          'O dano de outro Mod não deixa sangue: confirme que "Vigiar alterações de pontos de vida de outros Mods" está ligado e que o token está numa página onde esteja o Mestre ou os jogadores.',
          'A sua imagem é recusada: tem de ser carregada para a sua biblioteca do Roll20. A arte do Marketplace não pode ser usada por Mods.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha o idioma no cartão Definições ou com !blood config language seguido de um código.',
        switch: 'Clique num código para mudar para esse idioma.',
        colLanguage: 'Idioma',
        colNative: 'Nome próprio',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Criado por',
        thread: 'Tópico no fórum',
        patches: 'Correções nas versões 0.8.1 e 0.8.2 por',
        maintainer: 'Versão 1.0 por',
        support: 'Comunique os problemas no fórum do Roll20 ou no GitHub.',
      },
      footer: 'Os botões de todos os comandos estão no folheto {deck}.',
    },
  };

  var localePtBR = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Configurações',
      levels: 'Níveis de sangue',
      amounts: 'Quantidades de sangue',
      images: 'Imagens de sangue',
      status: 'Blood and Honor - Situação',
      help: 'Blood and Honor - Comandos',
    },
    menu: {
      blood: 'Sangue',
      page: 'Esta página: {page}',
      count: 'Sangue nesta página',
    },
    sections: {
      clear: 'Limpar sangue',
      byHand: 'Colocar sangue nos tokens selecionados',
      selected: 'Regras dos tokens selecionados',
      setUp: 'Configurar',
      general: 'Geral',
      hp: 'Pontos de vida',
      blood: 'Sangue',
      limits: 'Limites',
    },
    buttons: {
      on: 'Ativo',
      off: 'Inativo',
      turnOn: 'Ligar',
      turnOff: 'Desligar',
      bloodOn: 'Ligar sangue',
      bloodOff: 'Desligar sangue',
      pageOn: 'Ligar página',
      pageOff: 'Desligar página',
      clearPage: 'Limpar página',
      clearSelected: 'Limpar ao redor dos selecionados',
      clearAll: 'Limpar todas as páginas',
      cancel: 'Cancelar',
      undo: 'Desfazer último',
      front: 'Trazer para a frente',
      spatter: 'Respingo',
      pool: 'Poça',
      trail: 'Rastro',
      colour: 'Cor do sangue',
      bleedOn: 'Sangra',
      bleedOff: 'Nunca sangra',
      clearRule: 'Limpar regras',
      settings: 'Configurações',
      levels: 'Níveis',
      amounts: 'Quantidades',
      images: 'Imagens',
      status: 'Situação',
      help: 'Ajuda',
      menu: 'Menu',
      back: 'Voltar',
      reset: 'Redefinir',
      rebuild: 'Recriar folhetos',
      addLevel: 'Adicionar um nível',
      replace: 'Trocar',
      default: 'Padrão',
      remove: 'Remover',
      addSelected: 'Adicionar selecionados',
      hideReady: 'Ocultar ao carregar',
    },
    prompts: {
      clearAll: 'Remover o sangue de todas as páginas?',
      amount: 'Quantidade de sangue',
      colour: 'Cor do sangue',
      reset: 'Voltar todas as configurações ao padrão?',
      percent: 'Com esta % dos pontos de vida máximos ou menos',
      address: 'Endereço da imagem - deixe vazio para usar o gráfico selecionado',
      resetImages: 'Voltar às nove imagens padrão?',
    },
    choices: {
      defaultColour: 'Cor padrão',
      hpBar: {
        auto: 'Automático',
        bar: 'Barra {bar}',
        autoNow: 'Automático (barra {bar})',
      },
      bleeders: {
        all: 'Todos',
        players: 'Somente jogadores',
        npcs: 'Somente NPCs',
        selected: 'Somente tokens escolhidos',
      },
      poolOn: {
        zero: 'Com 0 pontos de vida',
        dead: 'Quando o DeathTracker indicar morte',
      },
      minutes: '{n} min',
      cells: '{n} quadrados',
    },
    colours: {
      red: 'Vermelho',
      green: 'Verde',
      black: 'Preto',
      blue: 'Azul',
      purple: 'Roxo',
      orange: 'Laranja',
      yellow: 'Amarelo',
      white: 'Branco',
    },
    amounts: {
      light: 'Leve',
      moderate: 'Médio',
      heavy: 'Intenso',
      off: 'Sem sangue',
    },
    amountFields: {
      min: 'Mínimo de respingos por golpe',
      max: 'Máximo de respingos por golpe',
      size: 'Tamanho do respingo (% da largura do token)',
      hit: 'Chance de sangue por golpe',
      move: 'Chance de rastro por movimento',
    },
    settings: {
      language: 'Idioma',
      enabled: 'Sangue',
      hpBar: 'Barra de pontos de vida',
      followBloodied: 'Começar no Ensanguentado do DeathTracker',
      bleeders: 'Quem sangra',
      spatter: 'Respingo ao ser atingido',
      trail: 'Rastro ao se mover',
      pool: 'Poça ao cair',
      trailSpacing: 'Espaçamento do rastro (quadrados)',
      trailMax: 'Máximo de gotas por movimento',
      poolOn: 'Colocar a poça',
      pageCap: 'Máximo de sangue por página',
      lifetime: 'Duração do sangue (minutos, 0 = para sempre)',
      colour: 'Cor do sangue',
      playersClear: 'Jogadores podem limpar o sangue',
      watch: 'Observar mudanças de pontos de vida de outros Mods',
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
    },
    notes: {
      barDefault:
        'Automático: nenhuma barra do DeathTracker ou do HealthColors foi encontrada, então a barra 1 é usada.',
      barFrom: 'Automático: a barra que o {mod} usa.',
      needsDeathTracker: 'Requer o DeathTracker 1.0 ou posterior.',
      levels:
        'Um token sangra quando seus pontos de vida estão em um nível ou abaixo dele. O nível mais baixo alcançado define a quantidade.',
      followBloodied:
        'O primeiro nível começa no limite de Ensanguentado do DeathTracker: {percent}%.',
      amounts:
        'O que significam Leve, Médio e Intenso. Os tamanhos são uma porcentagem da largura do token.',
      images:
        'Substitua uma imagem colando um endereço, ou selecione um gráfico no mapa e pressione Trocar deixando o endereço vazio.',
    },
    levels: {
      row: 'Nível {n}',
      pool: 'Poça',
      poolAt: 'com 0 pontos de vida',
      line: 'Com {percent}% ou menos: {amount}',
    },
    images: {
      default: 'padrão',
      replaced: 'substituída',
      off: 'desligada',
      extra: {
        spatter: 'Imagens adicionais de respingo',
        pool: 'Imagens adicionais de poça',
      },
      none: 'Nenhuma.',
      inUse: 'Imagens em uso: {spatters} respingos, {pools} poças.',
    },
    status: {
      unnamedPage: 'Página sem nome',
      unnamed: 'Token sem nome',
      fromSetting: 'sua configuração',
      fromDefault: 'o padrão',
      bar: 'Barra {bar} (conforme {from})',
      counts: 'Sangue por página',
      countsNote:
        'O número de imagens de sangue em cada página. Uma página mantém no máximo {cap}; as mais antigas são removidas primeiro.',
      noBlood: 'Não há sangue em lugar nenhum.',
      pagesOff: 'Páginas desligadas: {pages}',
      mods: 'Outros Mods encontrados',
      noMods: 'Nenhum.',
    },
    help: {
      menu: 'Abre o menu.',
      onOff: 'Liga ou desliga o sangue para o jogo inteiro.',
      page: 'Liga ou desliga o sangue na página em que você está.',
      clear:
        'Remove sangue: na sua página (o padrão), ao redor dos tokens selecionados ou em todas as páginas. --sweep também remove o sangue que o Mod perdeu de vista e o deixado pela versão 0.8.',
      undo: 'Remove o sangue do último golpe ou movimento.',
      front: 'Traz o sangue da sua página de volta para a frente da imagem do mapa.',
      spatter: 'Coloca um respingo em cada token selecionado.',
      pool: 'Coloca uma poça sob cada token selecionado.',
      trail: 'Coloca um rastro ao longo do último movimento de cada token selecionado.',
      setColour:
        'Define a cor do sangue dos personagens dos tokens selecionados: red, green, black, blue, purple, orange, yellow, white ou uma cor hexadecimal como #3a7d2c.',
      setBleed:
        'Faz os personagens dos tokens selecionados sangrarem ou nunca sangrarem. Com Quem sangra definido como Somente tokens escolhidos, é assim que eles são escolhidos.',
      setClear: 'Remove as regras de cor e de sangramento dos personagens dos tokens selecionados.',
      level:
        'Altera um nível de sangue: sua porcentagem dos pontos de vida máximos e sua quantidade.',
      levelManage: 'Adiciona um nível, remove um ou volta aos níveis padrão.',
      amount:
        'Define o que uma quantidade significa: mínimo e máximo de respingos por golpe (1-5), tamanho como porcentagem da largura do token (25-300), chance de sangue por golpe e chance de rastro por movimento (0-100).',
      amountReset: 'Volta às quantidades padrão.',
      imageSet:
        'Substitui uma das nove imagens padrão (spatter1 a spatter6, pool1 a pool3), restaura ou desliga a imagem. Sem endereço, o gráfico selecionado é usado.',
      imageAdd: 'Adiciona mais imagens a partir de um endereço ou dos gráficos selecionados.',
      imageManage: 'Mostra as imagens, remove uma imagem adicional ou volta às nove padrão.',
      config: 'Mostra as configurações ou altera uma delas.',
      configReset: 'Volta todas as configurações ao padrão.',
      status:
        'Mostra o sangue em cada página, os níveis, a barra de pontos de vida e os outros Mods encontrados.',
      journal: 'Recria os folhetos Help e Painel de comandos.',
      help: 'Mostra esta lista.',
      ids: 'Adicione --ids id1,id2 a um comando para indicar tokens em vez de selecioná-los.',
    },
    messages: {
      readyHint:
        'O sangue é colocado no mapa conforme os tokens são feridos. Digite <code>{command}</code> para abrir o menu. Nenhuma configuração é necessária.',
      noImages:
        'Blood and Honor não tem imagens para usar: todas as imagens estão desligadas. Abra !blood image list e restaure uma.',
      cleared: 'Sangue removido: {count}.',
      undone: 'Sangue removido: {count}.',
      nothingToUndo: 'Não há nada para desfazer.',
      front: 'Sangue trazido para a frente: {count}.',
      ruleCleared: 'Regras removidas de {names}.',
      bleedOn: 'Vão sangrar: {names}.',
      bleedOff: 'Nunca vão sangrar: {names}.',
      colourSet: 'Cor do sangue de {names}: {colour}.',
      colourDefault: 'Agora usam a cor de sangue padrão: {names}.',
      levelsReset: 'Os níveis de sangue voltaram ao padrão.',
      levelAdded: 'Nível adicionado: com {percent}% ou menos, {amount}.',
      levelRemoved: 'Nível {n} removido.',
      levelSet: 'Nível definido: com {percent}% ou menos, {amount}.',
      amountsReset: 'As quantidades de sangue voltaram ao padrão.',
      amountSet:
        '{name}: de {min} a {max} respingos, tamanho {size}%, {hit}% por golpe, {move}% por movimento.',
      imagesReset: 'De volta às nove imagens padrão.',
      imageDefault: '{slot} voltou à imagem padrão.',
      imageOff: '{slot} está desligada.',
      imageSet: '{slot} agora usa a sua imagem.',
      imagesAdded: 'Imagens adicionadas: {count}.',
      imageRemoved: 'Imagem removida.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Todas as configurações voltaram ao padrão.',
      journalRebuilt: 'Folhetos recriados: {help} e {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    errors: {
      hint: 'Digite !blood help para ver os comandos.',
      gmOnly: 'Somente o Mestre pode usar este comando.',
      noTokens: 'Selecione um ou mais tokens primeiro.',
      onOrOff: 'Informe on ou off.',
      badScope: 'Informe page, selected ou all.',
      badAmountName: '{name} não é uma quantidade. Use light, moderate ou heavy.',
      badSet: 'Use set colour, set bleed ou set clear.',
      badColour:
        '{colour} não é uma cor. Use red, green, black, blue, purple, orange, yellow, white ou uma cor hexadecimal.',
      unknownCommand: 'Comando desconhecido: {command}.',
      levelsFull: 'Não pode haver mais de {max} níveis.',
      badLevel:
        'Um nível precisa de uma porcentagem de 1 a 100 e de uma quantidade: light, moderate, heavy ou off.',
      levelExists: 'Já existe um nível em {percent}%.',
      noSuchLevel: 'Não existe o nível {n}.',
      lastLevel:
        'O último nível não pode ser removido. Em vez disso, defina a quantidade como off.',
      badAmount:
        'Nada foi alterado. Respingos: de 1 a 5, sem que o mínimo passe do máximo. Tamanho: de 25 a 300. Chances: de 0 a 100. Somente números inteiros.',
      badSlot: '{slot} não é uma posição de imagem. Use spatter1 a spatter6 ou pool1 a pool3.',
      selectOneImage: 'Selecione um gráfico no mapa ou informe o endereço de uma imagem.',
      badAddress:
        'Essa imagem não pode ser usada. Ela precisa ter sido enviada para uma biblioteca do Roll20 (não pode ser arte do Marketplace nem de outro site).',
      badKind: 'Informe spatter ou pool.',
      selectImages: 'Selecione um ou mais gráficos no mapa ou informe o endereço de uma imagem.',
      imagesFull: 'Não há espaço para mais imagens desse tipo.',
      imageDuplicate: 'Essa imagem já está na lista.',
      noSuchImage: 'Não existe a imagem {n} nessa lista.',
      unknownSetting: 'Configuração desconhecida: {setting}.',
      settingRejected: '{value} não é um valor válido para {setting}.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      menuTitle: 'Menu',
      menuDesc: 'O menu, o que há em cada página, as configurações e a ajuda.',
      switchTitle: 'Interruptores',
      switchDesc: 'Sangue para o jogo inteiro ou para a página em que você está.',
      clearTitle: 'Limpar',
      clearDesc: 'Remove o sangue da sua página ou ao redor dos tokens selecionados.',
      byHandTitle: 'Colocar sangue manualmente',
      byHandDesc: 'Selecione os tokens primeiro. O rastro segue o último movimento.',
      selectedTitle: 'Tokens selecionados',
      selectedDesc: 'Regras para os personagens dos tokens selecionados.',
      toolsTitle: 'Configurar',
      toolsDesc: 'Níveis de sangue, quantidades, imagens e os folhetos.',
      footer: 'As instruções completas estão no folheto {help}.',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Sangue no mapa conforme o combate avança',
      overview: {
        heading: 'Visão geral',
        body: 'Blood and Honor deixa sangue no mapa sem nenhum comando: um respingo quando um token ferido é atingido, um rastro quando ele se move e uma poça quando ele cai a 0 pontos de vida. O sangue é formado por gráficos comuns na camada do Mapa, então fica onde caiu até você limpar.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Instale o Mod. As imagens de sangue padrão já estão incluídas, então não há nada para editar.',
          'Mantenha os pontos de vida em uma barra do token que tenha um máximo. Em Automático, o Mod usa a mesma barra do DeathTracker ou do HealthColors; se nenhum estiver instalado, a barra 1.',
          'Deixe um token com metade dos pontos de vida ou menos e o sangue aparece. Se ele se mover, deixa um rastro; se cair a 0, deixa uma poça.',
          'Digite !blood para abrir o menu: nele você limpa o sangue e escolhe quem sangra, os níveis, as cores e as imagens.',
        ],
      },
      bleeding: {
        heading: 'O que sangra e quando',
        points: [
          'Só sangram os tokens na camada de Tokens que tenham um valor de pontos de vida e um máximo. Uma barra vazia nunca conta como 0.',
          'Respingo: os pontos de vida caíram e o token está dentro de um nível de sangue. Um golpe maior produz um respingo maior.',
          'Rastro: o token se moveu enquanto estava dentro de um nível de sangue. As gotas seguem o caminho percorrido, incluindo os pontos de passagem.',
          'Poça: os pontos de vida foram de acima de 0 para 0 ou menos, uma vez a cada queda. Com o DeathTracker, a poça pode esperar até o token estar morto.',
          'Quem sangra é uma configuração: todos, somente jogadores, somente NPCs ou somente os tokens que você escolher.',
          'Um token curado acima do primeiro nível para de sangrar. Um token com 0 não deixa rastro.',
          'O tamanho do sangue acompanha o token: uma criatura Grande deixa manchas maiores.',
        ],
      },
      levels: {
        heading: 'Níveis e quantidades de sangue',
        points: [
          'Um nível é uma fração dos pontos de vida máximos e uma quantidade de sangue. Os padrões: Leve com 50% ou menos, Médio com 30%, Intenso com 10% e uma poça com 0.',
          'Altere, adicione ou remova níveis (de um a cinco) no cartão Níveis ou com !blood level.',
          'Leve, Médio e Intenso também são configurações: quantos respingos um golpe produz, o tamanho deles, a chance de sangue por golpe e a chance de rastro por movimento. Veja o cartão Quantidades ou !blood amount.',
          'Com o DeathTracker instalado, o primeiro nível pode começar no limite de Ensanguentado do DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Limpando o sangue',
        points: [
          'Limpar página remove o sangue da página em que você está. Limpar ao redor dos selecionados remove o sangue perto dos tokens selecionados. Limpar todas as páginas remove tudo.',
          'Desfazer último remove o sangue do último golpe ou movimento.',
          'Cada página tem um limite (150 por padrão). Acima do limite, as gotas de rastro mais antigas saem primeiro, depois os respingos e depois as poças.',
          'É possível definir uma duração em minutos, depois da qual o sangue é removido sozinho.',
          'O sangue que você apaga manualmente simplesmente sai do registro. O sangue pode ser movido, redimensionado e girado como qualquer gráfico do mapa.',
          'Os jogadores não podem limpar o sangue, a menos que você permita nas configurações; nesse caso, !blood clear funciona na página em que eles estão.',
          'O Combat Encounter Director 1.0.3 e posteriores pode limpar o sangue ao redefinir uma página ou carregar um encontro.',
        ],
      },
      rules: {
        heading: 'Cores e regras de um personagem',
        points: [
          'A cor padrão do sangue é uma configuração: red, green, black, blue, purple, orange, yellow, white ou qualquer cor hexadecimal.',
          'Selecione tokens e use Cor do sangue, Sangra ou Nunca sangra para definir uma regra. A regra é guardada para o personagem, então todas as cópias de um monstro a seguem. Um token sem personagem guarda a própria regra.',
          'As palavras da versão 0.8 nas anotações do Mestre de um token continuam funcionando: noblood, e bloodcolor_ seguido do nome de uma cor.',
          'Desligue uma página para impedir o sangue ali, como em uma cidade ou um mapa-múndi.',
          'Um rastro mostra para onde uma criatura ferida foi. Se isso puder revelar um monstro escondido, defina Quem sangra como Somente jogadores ou desligue a página.',
        ],
      },
      images: {
        heading: 'Imagens',
        points: [
          'Seis imagens de respingo e três imagens de poça estão incluídas. Os rastros usam os respingos.',
          'Cada marca é girada em um ângulo aleatório ao ser colocada, de modo que a mesma imagem parece diferente a cada vez.',
          'Cada uma das nove pode ser substituída por uma imagem sua, restaurada ou desligada, no cartão Imagens ou com !blood image set.',
          'Para usar sua própria arte: solte-a no mapa, selecione-a e pressione Trocar deixando o endereço vazio. Mais imagens podem ser adicionadas da mesma forma com Adicionar selecionados.',
          'Só podem ser usadas imagens enviadas para uma biblioteca do Roll20. O Roll20 não permite que Mods coloquem arte do Marketplace.',
          'O sangue vermelho usa as imagens vermelhas como estão. As outras cores usam um conjunto cinza-escuro que recebe a tonalidade. Uma imagem sua é usada para todas as cores, com a cor aplicada como tonalidade.',
        ],
      },
      otherMods: {
        heading: 'Trabalhando com outros Mods',
        points: [
          'DeathTracker 1.0 ou posterior: em Automático, a mesma barra de pontos de vida é usada; o primeiro nível de sangue pode seguir o limite de Ensanguentado dele; e a poça pode ser colocada quando ele marca um token como morto (para um personagem de jogador, depois de três falhas em testes de resistência contra a morte).',
          'HealthColors: em Automático, a barra de pontos de vida dele é usada quando o DeathTracker não está instalado. O HealthColors colore o token, o DeathTracker o marca e o Blood and Honor marca o chão.',
          'TokenMod e SmartAoE: os pontos de vida e os movimentos que eles alteram são percebidos na hora.',
          'AlterBars e outros Mods que alteram uma barra sem avisar: os pontos de vida dos tokens nas páginas em que os jogadores ou o Mestre estão são verificados de novo logo depois de cada comando de Mod. Isso pode ser desligado nas configurações.',
          'Combat Encounter Director 1.0.3 ou posterior: a redefinição e o carregamento de um encontro podem limpar o sangue.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro: 'Todos os comandos são para o Mestre. Cada botão do menu executa um deles.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        intro:
          'Altere as configurações no cartão Configurações ou com !blood config seguido do nome e de um valor. Elas também podem ser definidas na página do Mod antes de o jogo começar.',
        colKey: 'Configuração',
        colDesc: 'O que faz',
        rows: {
          language: 'Idioma dos menus, das mensagens e dos folhetos.',
          enabled: 'Interruptor geral de todo o sangue automático.',
          hpBar:
            'A barra que guarda os pontos de vida: auto, 1, 2 ou 3. Auto segue o DeathTracker, depois o HealthColors, depois a barra 1.',
          followBloodied:
            'Ativo: o primeiro nível de sangue começa no limite de Ensanguentado do DeathTracker. Requer o DeathTracker.',
          bleeders:
            'Quem sangra: all, players, npcs ou selected (somente tokens marcados com set bleed on).',
          spatter: 'Respingos quando um token dentro de um nível de sangue é atingido.',
          trail: 'Rastros quando um token dentro de um nível de sangue se move.',
          pool: 'Uma poça quando um token cai a 0 pontos de vida.',
          trailSpacing:
            'Quadrados entre as gotas ao longo de um movimento (de 1 a 10). O sangramento intenso reduz esse valor pela metade.',
          trailMax: 'Máximo de gotas em um movimento (de 1 a 20).',
          poolOn:
            'Quando a poça é colocada: zero (com 0 pontos de vida) ou dead (quando o DeathTracker marca o token como morto).',
          pageCap:
            'Máximo de gráficos de sangue em uma página (de 10 a 500). Os mais antigos são removidos primeiro.',
          lifetime:
            'Minutos até o sangue ser removido sozinho (de 0 a 1440). 0 mantém o sangue até ele ser limpo.',
          colour: 'Cor padrão do sangue: o nome de uma cor ou uma cor hexadecimal.',
          playersClear: 'Se os jogadores podem limpar o sangue da página deles.',
          watch: 'Procura mudanças de pontos de vida feitas por Mods que não as informam.',
          levels: 'Níveis de sangue por fração dos pontos de vida máximos. Veja !blood level.',
          amounts: 'O que significam Leve, Médio e Intenso. Veja !blood amount.',
          images: 'As nove imagens padrão e as adicionais. Veja !blood image.',
          showReadyMessage:
            'Se um cartão é sussurrado ao Mestre sempre que o Mod inicia, com botões para o menu, a Ajuda, as Configurações e Ocultar ao carregar. Desativado por padrão.',
        },
      },
      api: {
        heading: 'Para outros Mods',
        intro:
          'Outros Mods podem chamar estas funções no objeto BloodAndHonor. Nenhuma delas lança erro: um argumento inválido resulta em null, uma lista vazia ou 0.',
        colFunction: 'Função',
        colDesc: 'O que faz',
        rows: {
          spatter:
            'Coloca um respingo em um token agora. O tamanho é uma porcentagem da largura do token. Retorna o gráfico.',
          pool: 'Coloca uma poça sob um token agora. Retorna o gráfico.',
          trail:
            'Coloca um rastro ao longo de uma lista de pontos ou ao longo do último movimento do token.',
          check:
            'Avalia um token depois que o seu Mod alterou os pontos de vida dele (o Roll20 não dispara evento para isso).',
          clear:
            'Remove o sangue de uma página, ao redor de um token ou de todas as páginas. Retorna a contagem.',
          count: 'Quanto sangue está registrado em uma página.',
          isEnabled: 'Se o sangue está ligado, para o jogo ou para uma página.',
        },
      },
      upgrading: {
        heading: 'Vindo da versão 0.8',
        points: [
          'Não há script para editar. As imagens estão incluídas e a barra de pontos de vida é uma configuração.',
          '!clearblood agora é !blood clear, e ele apaga o sangue em vez de movê-lo para o canto.',
          'Para remover o sangue deixado pela 0.8, use !blood clear all --sweep.',
          'noblood e bloodcolor_ nas anotações do Mestre continuam funcionando. Agora as cores correspondem aos nomes.',
          'As poças são colocadas uma vez a cada queda, não a cada alteração em 0.',
        ],
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'Sem sangue: verifique se o Sangue está ligado e a página está ligada, se o token tem um valor e um máximo na barra de pontos de vida e se Quem sangra o inclui. !blood status mostra qual barra é lida.',
          'O sangue foi colocado, mas não aparece: pressione Trazer para a frente. A imagem do mapa pode ser desenhada por cima do sangue criado antes de alguém abrir a página.',
          'Sangue demais: reduza o limite, defina uma duração ou reduza as chances no cartão Quantidades.',
          'O dano de outro Mod não deixa sangue: confirme que "Observar mudanças de pontos de vida de outros Mods" está ligado e que o token está em uma página em que você ou os jogadores estão.',
          'Sua imagem é recusada: ela precisa ter sido enviada para a sua biblioteca do Roll20. Arte do Marketplace não pode ser usada por Mods.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha o idioma no cartão Configurações ou com !blood config language seguido de um código.',
        switch: 'Clique em um código para mudar para esse idioma.',
        colLanguage: 'Idioma',
        colNative: 'Nome próprio',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Criado por',
        thread: 'Tópico no fórum',
        patches: 'Correções nas versões 0.8.1 e 0.8.2 por',
        maintainer: 'Versão 1.0 por',
        support: 'Relate problemas no fórum do Roll20 ou no GitHub.',
      },
      footer: 'Os botões de todos os comandos estão no folheto {deck}.',
    },
  };

  var localeRu = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Настройки',
      levels: 'Уровни крови',
      amounts: 'Количество крови',
      images: 'Изображения крови',
      status: 'Blood and Honor - Состояние',
      help: 'Blood and Honor - Команды',
    },
    menu: {
      blood: 'Кровь',
      page: 'Эта страница: {page}',
      count: 'Крови на этой странице',
    },
    sections: {
      clear: 'Убрать кровь',
      byHand: 'Положить кровь у выбранных токенов',
      selected: 'Правила для выбранных токенов',
      setUp: 'Настройка',
      general: 'Общее',
      hp: 'Хиты',
      blood: 'Кровь',
      limits: 'Ограничения',
    },
    buttons: {
      on: 'Вкл.',
      off: 'Выкл.',
      turnOn: 'Включить',
      turnOff: 'Выключить',
      bloodOn: 'Включить кровь',
      bloodOff: 'Выключить кровь',
      pageOn: 'Включить страницу',
      pageOff: 'Выключить страницу',
      clearPage: 'Очистить страницу',
      clearSelected: 'Очистить вокруг выбранных',
      clearAll: 'Очистить все страницы',
      cancel: 'Отмена',
      undo: 'Отменить последнее',
      front: 'На передний план',
      spatter: 'Брызги',
      pool: 'Лужа',
      trail: 'След',
      colour: 'Цвет крови',
      bleedOn: 'Кровоточит',
      bleedOff: 'Никогда не кровоточит',
      clearRule: 'Сбросить правила',
      settings: 'Настройки',
      levels: 'Уровни',
      amounts: 'Количество',
      images: 'Изображения',
      status: 'Состояние',
      help: 'Справка',
      menu: 'Меню',
      back: 'Назад',
      reset: 'Сбросить',
      rebuild: 'Пересоздать раздаточные материалы',
      addLevel: 'Добавить уровень',
      replace: 'Сменить',
      default: 'Обычное',
      remove: 'Удалить',
      addSelected: 'Добавить выбранные',
      hideReady: 'Скрыть при загрузке',
    },
    prompts: {
      clearAll: 'Убрать кровь на всех страницах?',
      amount: 'Количество крови',
      colour: 'Цвет крови',
      reset: 'Вернуть все настройки к значениям по умолчанию?',
      percent: 'При этом % от максимума хитов или ниже',
      address: 'Адрес изображения — оставьте пустым для выбранного изображения',
      resetImages: 'Вернуть девять стандартных изображений?',
    },
    choices: {
      defaultColour: 'Цвет по умолчанию',
      hpBar: {
        auto: 'Авто',
        bar: 'Полоска {bar}',
        autoNow: 'Авто (полоска {bar})',
      },
      bleeders: {
        all: 'Все',
        players: 'Только игроки',
        npcs: 'Только НИП',
        selected: 'Только отмеченные токены',
      },
      poolOn: {
        zero: 'При 0 хитов',
        dead: 'Когда DeathTracker сообщает о смерти',
      },
      minutes: '{n} мин',
      cells: '{n} кл.',
    },
    colours: {
      red: 'Красный',
      green: 'Зелёный',
      black: 'Чёрный',
      blue: 'Синий',
      purple: 'Фиолетовый',
      orange: 'Оранжевый',
      yellow: 'Жёлтый',
      white: 'Белый',
    },
    amounts: {
      light: 'Слабое',
      moderate: 'Среднее',
      heavy: 'Сильное',
      off: 'Без крови',
    },
    amountFields: {
      min: 'Минимум брызг за попадание',
      max: 'Максимум брызг за попадание',
      size: 'Размер брызг (% от ширины токена)',
      hit: 'Шанс крови при попадании',
      move: 'Шанс следа при перемещении',
    },
    settings: {
      language: 'Язык',
      enabled: 'Кровь',
      hpBar: 'Полоска хитов',
      followBloodied: 'Начинать с порога «Окровавлен» из DeathTracker',
      bleeders: 'Кто кровоточит',
      spatter: 'Брызги при попадании',
      trail: 'След при перемещении',
      pool: 'Лужа при падении',
      trailSpacing: 'Шаг следа (клетки)',
      trailMax: 'Максимум капель за одно перемещение',
      poolOn: 'Когда класть лужу',
      pageCap: 'Максимум крови на странице',
      lifetime: 'Время жизни крови (минуты, 0 = не убирать)',
      colour: 'Цвет крови',
      playersClear: 'Игроки могут убирать кровь',
      watch: 'Следить за изменениями хитов от других Модов',
      showReadyMessage: 'Показывать сообщение о готовности при загрузке',
    },
    notes: {
      barDefault:
        'Авто: полоска DeathTracker или HealthColors не найдена, поэтому используется полоска 1.',
      barFrom: 'Авто: полоска, которую использует {mod}.',
      needsDeathTracker: 'Нужен DeathTracker 1.0 или новее.',
      levels:
        'Токен кровоточит, когда его хиты на уровне или ниже. Количество крови задаёт самый низкий из достигнутых уровней.',
      followBloodied:
        'Первый уровень начинается с порога «Окровавлен» из DeathTracker: {percent}%.',
      amounts:
        'Что означают «Слабое», «Среднее» и «Сильное». Размеры заданы в процентах от ширины токена.',
      images:
        'Замените изображение, вставив адрес, либо выберите одно изображение на карте и нажмите «Сменить», оставив адрес пустым.',
    },
    levels: {
      row: 'Уровень {n}',
      pool: 'Лужа',
      poolAt: 'при 0 хитов',
      line: 'При {percent}% или ниже: {amount}',
    },
    images: {
      default: 'стандартное',
      replaced: 'заменено',
      off: 'выключено',
      extra: {
        spatter: 'Дополнительные изображения брызг',
        pool: 'Дополнительные изображения луж',
      },
      none: 'Нет.',
      inUse: 'Используется изображений: брызги — {spatters}, лужи — {pools}.',
    },
    status: {
      unnamedPage: 'Страница без названия',
      unnamed: 'Токен без имени',
      fromSetting: 'ваша настройка',
      fromDefault: 'значение по умолчанию',
      bar: 'Полоска {bar} (источник: {from})',
      counts: 'Кровь по страницам',
      countsNote:
        'Количество изображений крови на каждой странице. На странице остаётся не более {cap}; самые старые удаляются первыми.',
      noBlood: 'Крови нигде нет.',
      pagesOff: 'Выключенные страницы: {pages}',
      mods: 'Найденные другие Моды',
      noMods: 'Нет.',
    },
    help: {
      menu: 'Открыть меню.',
      onOff: 'Включить или выключить кровь для всей игры.',
      page: 'Включить или выключить кровь на странице, где вы находитесь.',
      clear:
        'Убрать кровь: на вашей странице (по умолчанию), вокруг выбранных токенов или на всех страницах. --sweep также убирает кровь, выпавшую из учёта, и кровь, оставленную версией 0.8.',
      undo: 'Убрать кровь от последнего попадания или перемещения.',
      front: 'Вернуть кровь на вашей странице поверх изображения карты.',
      spatter: 'Положить брызги у каждого выбранного токена.',
      pool: 'Положить лужу под каждым выбранным токеном.',
      trail: 'Положить след вдоль последнего перемещения каждого выбранного токена.',
      setColour:
        'Задать цвет крови персонажам выбранных токенов: red, green, black, blue, purple, orange, yellow, white или шестнадцатеричный цвет, например #3a7d2c.',
      setBleed:
        'Сделать так, чтобы персонажи выбранных токенов кровоточили или никогда не кровоточили. Если в настройке «Кто кровоточит» выбрано «Только отмеченные токены», токены отмечаются именно так.',
      setClear: 'Убрать правила цвета и кровотечения у персонажей выбранных токенов.',
      level: 'Изменить уровень крови: его процент от максимума хитов и количество крови.',
      levelManage: 'Добавить уровень, удалить уровень или вернуть стандартные уровни.',
      amount:
        'Задать, что означает количество: минимум и максимум брызг за попадание (1-5), размер в процентах от ширины токена (25-300), шанс при попадании и шанс следа при перемещении (0-100).',
      amountReset: 'Вернуть стандартные значения количества.',
      imageSet:
        'Сменить одно из девяти стандартных изображений (от spatter1 до spatter6, от pool1 до pool3), восстановить его или выключить. Если адрес не указан, берётся выбранное изображение.',
      imageAdd: 'Добавить дополнительные изображения по адресу или из выбранных изображений.',
      imageManage:
        'Показать изображения, удалить дополнительное изображение или вернуть девять стандартных.',
      config: 'Показать настройки или изменить одну из них.',
      configReset: 'Вернуть все настройки к значениям по умолчанию.',
      status: 'Показать кровь на каждой странице, уровни, полоску хитов и найденные другие Моды.',
      journal: 'Пересоздать раздаточные материалы Help и Панель команд.',
      help: 'Показать этот список.',
      ids: 'Добавьте к команде --ids id1,id2, чтобы указать токены, не выбирая их.',
    },
    messages: {
      readyHint:
        'Кровь появляется на карте, когда токены получают ранения. Введите <code>{command}</code>, чтобы открыть меню. Настраивать ничего не нужно.',
      noImages:
        'Blood and Honor нечего использовать: все изображения выключены. Откройте !blood image list и восстановите хотя бы одно.',
      cleared: 'Убрано крови: {count}.',
      undone: 'Убрано крови: {count}.',
      nothingToUndo: 'Отменять нечего.',
      front: 'Перенесено на передний план: {count}.',
      ruleCleared: 'Правила сброшены: {names}.',
      bleedOn: 'Будут кровоточить: {names}.',
      bleedOff: 'Никогда не будут кровоточить: {names}.',
      colourSet: 'Цвет крови для {names}: {colour}.',
      colourDefault: 'Теперь используют цвет крови по умолчанию: {names}.',
      levelsReset: 'Уровни крови возвращены к стандартным.',
      levelAdded: 'Уровень добавлен: при {percent}% или ниже, {amount}.',
      levelRemoved: 'Уровень {n} удалён.',
      levelSet: 'Уровень задан: при {percent}% или ниже, {amount}.',
      amountsReset: 'Количество крови возвращено к стандартным значениям.',
      amountSet:
        '{name}: брызг от {min} до {max}, размер {size}%, {hit}% при попадании, {move}% при перемещении.',
      imagesReset: 'Возвращены девять стандартных изображений.',
      imageDefault: '{slot}: возвращено стандартное изображение.',
      imageOff: '{slot}: выключено.',
      imageSet: '{slot}: теперь используется ваше изображение.',
      imagesAdded: 'Добавлено изображений: {count}.',
      imageRemoved: 'Изображение удалено.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Все настройки возвращены к значениям по умолчанию.',
      journalRebuilt: 'Раздаточные материалы пересозданы: {help} и {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    errors: {
      hint: 'Введите !blood help, чтобы увидеть команды.',
      gmOnly: 'Эту команду может использовать только Мастер.',
      noTokens: 'Сначала выберите один или несколько токенов.',
      onOrOff: 'Укажите on или off.',
      badScope: 'Укажите page, selected или all.',
      badAmountName: '{name} — не количество. Используйте light, moderate или heavy.',
      badSet: 'Используйте set colour, set bleed или set clear.',
      badColour:
        '{colour} — не цвет. Используйте red, green, black, blue, purple, orange, yellow, white или шестнадцатеричный цвет.',
      unknownCommand: 'Неизвестная команда: {command}.',
      levelsFull: 'Уровней не может быть больше {max}.',
      badLevel: 'Уровню нужны процент от 1 до 100 и количество: light, moderate, heavy или off.',
      levelExists: 'Уровень на {percent}% уже есть.',
      noSuchLevel: 'Уровня {n} нет.',
      lastLevel: 'Последний уровень удалить нельзя. Вместо этого задайте ему количество off.',
      badAmount:
        'Не изменено. Брызги: от 1 до 5, минимум не больше максимума. Размер: от 25 до 300. Шансы: от 0 до 100. Только целые числа.',
      badSlot:
        '{slot} — не ячейка изображения. Используйте от spatter1 до spatter6 или от pool1 до pool3.',
      selectOneImage: 'Выберите одно изображение на карте или укажите адрес изображения.',
      badAddress:
        'Это изображение использовать нельзя. Оно должно быть загружено в библиотеку Roll20 (не из Marketplace и не с другого сайта).',
      badKind: 'Укажите spatter или pool.',
      selectImages:
        'Выберите одно или несколько изображений на карте или укажите адрес изображения.',
      imagesFull: 'Для изображений этого вида больше нет места.',
      imageDuplicate: 'Это изображение уже есть в списке.',
      noSuchImage: 'Изображения {n} в этом списке нет.',
      unknownSetting: 'Неизвестная настройка: {setting}.',
      settingRejected: '{value} — недопустимое значение для {setting}.',
    },
    deck: {
      subtitle: 'Панель команд',
      menuTitle: 'Меню',
      menuDesc: 'Меню, что есть на каждой странице, настройки и справка.',
      switchTitle: 'Переключатели',
      switchDesc: 'Кровь для всей игры или для страницы, где вы находитесь.',
      clearTitle: 'Очистка',
      clearDesc: 'Убрать кровь с вашей страницы или вокруг выбранных токенов.',
      byHandTitle: 'Положить кровь вручную',
      byHandDesc: 'Сначала выберите токены. След идёт вдоль последнего перемещения.',
      selectedTitle: 'Выбранные токены',
      selectedDesc: 'Правила для персонажей выбранных токенов.',
      toolsTitle: 'Настройка',
      toolsDesc: 'Уровни крови, количество, изображения и раздаточные материалы.',
      footer: 'Полные инструкции — в раздаточном материале {help}.',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Кровь на карте по ходу боя',
      overview: {
        heading: 'Обзор',
        body: 'Blood and Honor сам оставляет кровь на карте, без всяких команд: брызги, когда по раненому токену попадают, след, когда он перемещается, и лужу, когда его хиты падают до 0. Кровь — это обычные изображения на слое карты, поэтому она остаётся там, где пролилась, пока вы её не уберёте.',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Установите Мод. Стандартные изображения крови уже в комплекте, так что править ничего не нужно.',
          'Храните хиты в полоске токена, у которой задан максимум. В режиме «Авто» берётся полоска, которую использует DeathTracker или HealthColors, а если их нет — полоска 1.',
          'Нанесите токену урон до половины хитов или ниже — и появится кровь. Переместите его — и он оставит след. Опустите его хиты до 0 — и он оставит лужу.',
          'Введите !blood, чтобы открыть меню: там можно убрать кровь, выбрать, кто кровоточит, настроить уровни, цвета и изображения.',
        ],
      },
      bleeding: {
        heading: 'Что кровоточит и когда',
        points: [
          'Кровоточат только токены на слое токенов, у которых есть значение хитов и максимум. Пустая полоска никогда не считается нулём.',
          'Брызги: хиты уменьшились, а токен находится на одном из уровней крови. Чем сильнее попадание, тем крупнее брызги.',
          'След: токен переместился, находясь на одном из уровней крови. Капли ложатся вдоль пройденного пути, включая промежуточные точки.',
          'Лужа: хиты упали со значения выше 0 до 0 или ниже — один раз за каждое падение. С DeathTracker лужа может подождать, пока токен не умрёт.',
          'Кто кровоточит, решает настройка «Кто кровоточит»: все, только игроки, только НИП или только отмеченные вами токены.',
          'Токен, вылеченный выше первого уровня, перестаёт кровоточить. Токен с 0 хитов не оставляет следа.',
          'Размер пятен зависит от токена: Большое существо оставляет пятна крупнее.',
        ],
      },
      levels: {
        heading: 'Уровни и количество крови',
        points: [
          'Уровень — это доля от максимума хитов плюс количество крови. По умолчанию: «Слабое» при 50% или ниже, «Среднее» при 30%, «Сильное» при 10% и лужа при 0.',
          'Меняйте, добавляйте и удаляйте уровни (от одного до пяти) в карточке «Уровни» или командой !blood level.',
          '«Слабое», «Среднее» и «Сильное» тоже настраиваются: сколько брызг даёт попадание, их размер, шанс крови при попадании и шанс следа при перемещении. Смотрите карточку «Количество» или !blood amount.',
          'Если установлен DeathTracker, первый уровень может начинаться с его порога «Окровавлен».',
        ],
      },
      clearing: {
        heading: 'Уборка крови',
        points: [
          '«Очистить страницу» убирает кровь на странице, где вы находитесь. «Очистить вокруг выбранных» убирает кровь рядом с выбранными токенами. «Очистить все страницы» убирает всё.',
          '«Отменить последнее» убирает кровь от последнего попадания или перемещения.',
          'У каждой страницы есть предел (по умолчанию 150). При превышении сначала убираются самые старые капли следов, затем брызги, затем лужи.',
          'Можно задать время жизни в минутах, после которого кровь исчезает сама.',
          'Кровь, удалённую вручную, Мод просто перестаёт учитывать. Кровь можно перемещать, масштабировать и поворачивать, как любое изображение на карте.',
          'Игроки не могут убирать кровь, пока вы не разрешите это в настройках; тогда !blood clear работает на странице, где они находятся.',
          'Combat Encounter Director 1.0.3 и новее может убирать кровь, когда сбрасывает страницу или загружает столкновение.',
        ],
      },
      rules: {
        heading: 'Цвета и правила для персонажа',
        points: [
          'Цвет крови по умолчанию — это настройка: red, green, black, blue, purple, orange, yellow, white или любой шестнадцатеричный цвет.',
          'Выберите токены и нажмите «Цвет крови», «Кровоточит» или «Никогда не кровоточит», чтобы задать правило. Правило хранится у персонажа, поэтому ему следуют все копии монстра. Токен без персонажа хранит собственное правило.',
          'Слова версии 0.8 в заметках Мастера у токена по-прежнему работают: noblood и bloodcolor_ с названием цвета.',
          'Выключите страницу, если кровь там не нужна, например в городе или на карте мира.',
          'След показывает, куда ушло раненое существо. Если это может выдать спрятанного монстра, выберите в настройке «Кто кровоточит» значение «Только игроки» или выключите страницу.',
        ],
      },
      images: {
        heading: 'Изображения',
        points: [
          'В комплекте шесть изображений брызг и три изображения луж. Для следов используются брызги.',
          'Каждое пятно при появлении поворачивается на случайный угол, поэтому одно и то же изображение каждый раз выглядит по-разному.',
          'Каждое из девяти можно заменить своим изображением, восстановить или выключить в карточке «Изображения» или командой !blood image set.',
          'Чтобы использовать свой рисунок, перетащите его на карту, выберите и нажмите «Сменить», оставив адрес пустым. Так же можно добавить дополнительные изображения кнопкой «Добавить выбранные».',
          'Можно использовать только изображения, загруженные в библиотеку Roll20. Roll20 не позволяет Модам размещать изображения из Marketplace.',
          'Красная кровь использует красные изображения как есть. Для остальных цветов берётся тёмно-серый набор, который тонируется. Ваше собственное изображение используется для всех цветов, а цвет накладывается как оттенок.',
        ],
      },
      otherMods: {
        heading: 'Работа с другими Модами',
        points: [
          'DeathTracker 1.0 или новее: в режиме «Авто» используется та же полоска хитов; первый уровень крови может следовать его порогу «Окровавлен»; а лужу можно класть, когда он помечает токен мёртвым (для персонажа игрока — после трёх проваленных спасбросков от смерти).',
          'HealthColors: в режиме «Авто» его полоска хитов используется, когда DeathTracker не установлен. HealthColors окрашивает токен, DeathTracker помечает его, а Blood and Honor пачкает пол.',
          'TokenMod и SmartAoE: хиты и перемещения, которые они меняют, замечаются сразу.',
          'AlterBars и другие Моды, которые меняют полоску, не сообщая об этом: хиты токенов на страницах, где находятся игроки или Мастер, перепроверяются вскоре после каждой команды Мода. Это можно выключить в настройках.',
          'Combat Encounter Director 1.0.3 или новее: сброс страницы и загрузка столкновения могут убирать кровь.',
        ],
      },
      commands: {
        heading: 'Команды',
        intro: 'Все команды предназначены для Мастера. Каждая кнопка меню выполняет одну из них.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        intro:
          'Меняйте настройки в карточке «Настройки» или командой !blood config, указав название и значение. Их также можно задать на странице Мода до начала игры.',
        colKey: 'Настройка',
        colDesc: 'Что делает',
        rows: {
          language: 'Язык меню, сообщений и раздаточных материалов.',
          enabled: 'Главный переключатель всей автоматической крови.',
          hpBar:
            'Полоска, в которой хранятся хиты: auto, 1, 2 или 3. Auto следует за DeathTracker, затем за HealthColors, затем берёт полоску 1.',
          followBloodied:
            'Включено: первый уровень крови начинается с порога «Окровавлен» из DeathTracker. Нужен DeathTracker.',
          bleeders:
            'Кто кровоточит: all, players, npcs или selected (только токены, отмеченные командой set bleed on).',
          spatter: 'Брызги, когда попадают по токену, находящемуся на одном из уровней крови.',
          trail: 'Следы, когда перемещается токен, находящийся на одном из уровней крови.',
          pool: 'Лужа, когда хиты токена падают до 0.',
          trailSpacing:
            'Клеток между каплями вдоль перемещения (от 1 до 10). При сильном кровотечении шаг вдвое меньше.',
          trailMax: 'Максимум капель за одно перемещение (от 1 до 20).',
          poolOn:
            'Когда кладётся лужа: zero (при 0 хитов) или dead (когда DeathTracker помечает токен мёртвым).',
          pageCap:
            'Максимум изображений крови на одной странице (от 10 до 500). Самые старые убираются первыми.',
          lifetime:
            'Через сколько минут кровь исчезает сама (от 0 до 1440). 0 — остаётся, пока её не уберут.',
          colour: 'Цвет крови по умолчанию: название цвета или шестнадцатеричный цвет.',
          playersClear: 'Могут ли игроки убирать кровь на своей странице.',
          watch: 'Искать изменения хитов, сделанные Модами, которые о них не сообщают.',
          levels: 'Уровни крови по доле от максимума хитов. Смотрите !blood level.',
          amounts: 'Что означают «Слабое», «Среднее» и «Сильное». Смотрите !blood amount.',
          images: 'Девять стандартных изображений и все дополнительные. Смотрите !blood image.',
          showReadyMessage:
            'Отправлять ли Мастеру шёпотом карточку при каждом запуске Мода, с кнопками меню, справки, настроек и «Скрыть при загрузке». По умолчанию выключено.',
        },
      },
      api: {
        heading: 'Для других Модов',
        intro:
          'Другие Моды могут вызывать эти функции у объекта BloodAndHonor. Ни одна из них не выбрасывает исключений: при неверном аргументе возвращается null, пустой список или 0.',
        colFunction: 'Функция',
        colDesc: 'Что делает',
        rows: {
          spatter:
            'Сразу положить брызги у токена. Размер задаётся в процентах от ширины токена. Возвращает изображение.',
          pool: 'Сразу положить лужу под токеном. Возвращает изображение.',
          trail: 'Положить след вдоль списка точек или вдоль последнего перемещения токена.',
          check:
            'Оценить токен после того, как ваш Мод изменил его хиты (Roll20 не создаёт для этого события).',
          clear:
            'Убрать кровь со страницы, вокруг токена или со всех страниц. Возвращает количество.',
          count: 'Сколько крови учтено на странице.',
          isEnabled: 'Включена ли кровь для игры или для страницы.',
        },
      },
      upgrading: {
        heading: 'Переход с версии 0.8',
        points: [
          'Править скрипт не нужно. Изображения в комплекте, а полоска хитов — это настройка.',
          '!clearblood теперь называется !blood clear и удаляет кровь, а не сдвигает её в угол.',
          'Чтобы убрать кровь, оставленную версией 0.8, используйте !blood clear all --sweep.',
          'noblood и bloodcolor_ в заметках Мастера по-прежнему работают. Цвета теперь соответствуют своим названиям.',
          'Лужи кладутся один раз за каждое падение, а не при каждом изменении на 0.',
        ],
      },
      troubleshooting: {
        heading: 'Решение проблем',
        points: [
          'Нет крови: проверьте, что «Кровь» включена и страница включена, что у токена в полоске хитов есть значение и максимум и что настройка «Кто кровоточит» его охватывает. !blood status показывает, какая полоска читается.',
          'Кровь положена, но её не видно: нажмите «На передний план». Изображение карты может оказаться поверх крови, созданной до того, как кто-либо открыл страницу.',
          'Слишком много крови: уменьшите предел, задайте время жизни или уменьшите шансы в карточке «Количество».',
          'Урон от другого Мода не оставляет крови: убедитесь, что настройка «Следить за изменениями хитов от других Модов» включена и что токен находится на странице, где находитесь вы или игроки.',
          'Ваше изображение отклонено: оно должно быть загружено в вашу библиотеку Roll20. Изображения из Marketplace Моды использовать не могут.',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Выберите язык в карточке «Настройки» или командой !blood config language, указав код.',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
        colLanguage: 'Язык',
        colNative: 'Самоназвание',
        colCode: 'Код',
      },
      credits: {
        heading: 'Авторы',
        original: 'Автор оригинала:',
        thread: 'Тема на форуме',
        patches: 'Исправления в 0.8.1 и 0.8.2:',
        maintainer: 'Версия 1.0:',
        support: 'Сообщайте о проблемах на форуме Roll20 или на GitHub.',
      },
      footer: 'Кнопки для всех команд — в раздаточном материале {deck}.',
    },
  };

  var localeEs = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Ajustes',
      levels: 'Niveles de sangre',
      amounts: 'Cantidades de sangre',
      images: 'Imágenes de sangre',
      status: 'Blood and Honor - Estado',
      help: 'Blood and Honor - Comandos',
    },
    menu: {
      blood: 'Sangre',
      page: 'Esta página: {page}',
      count: 'Sangre en esta página',
    },
    sections: {
      clear: 'Limpiar sangre',
      byHand: 'Poner sangre en las fichas seleccionadas',
      selected: 'Reglas para las fichas seleccionadas',
      setUp: 'Configurar',
      general: 'General',
      hp: 'Puntos de golpe',
      blood: 'Sangre',
      limits: 'Límites',
    },
    buttons: {
      on: 'Activo',
      off: 'Inactivo',
      turnOn: 'Activar',
      turnOff: 'Desactivar',
      bloodOn: 'Sangre activada',
      bloodOff: 'Sangre desactivada',
      pageOn: 'Página activada',
      pageOff: 'Página desactivada',
      clearPage: 'Limpiar página',
      clearSelected: 'Limpiar alrededor de la selección',
      clearAll: 'Limpiar todas las páginas',
      cancel: 'Cancelar',
      undo: 'Deshacer lo último',
      front: 'Traer al frente',
      spatter: 'Salpicadura',
      pool: 'Charco',
      trail: 'Rastro',
      colour: 'Color de la sangre',
      bleedOn: 'Sangra',
      bleedOff: 'Nunca sangra',
      clearRule: 'Borrar reglas',
      settings: 'Ajustes',
      levels: 'Niveles',
      amounts: 'Cantidades',
      images: 'Imágenes',
      status: 'Estado',
      help: 'Ayuda',
      menu: 'Menú',
      back: 'Atrás',
      reset: 'Restablecer',
      rebuild: 'Reconstruir documentos',
      addLevel: 'Añadir un nivel',
      replace: 'Sustituir',
      default: 'Por defecto',
      remove: 'Quitar',
      addSelected: 'Añadir selección',
      hideReady: 'Ocultar al cargar',
    },
    prompts: {
      clearAll: '¿Quitar la sangre de todas las páginas?',
      amount: 'Cantidad de sangre',
      colour: 'Color de la sangre',
      reset: '¿Devolver todos los ajustes a sus valores por defecto?',
      percent: 'En este % de los puntos de golpe máximos o por debajo',
      address: 'Dirección de la imagen - déjala vacía para usar el gráfico seleccionado',
      resetImages: '¿Volver a las nueve imágenes por defecto?',
    },
    choices: {
      defaultColour: 'Color por defecto',
      hpBar: {
        auto: 'Auto',
        bar: 'Barra {bar}',
        autoNow: 'Auto (barra {bar})',
      },
      bleeders: {
        all: 'Todos',
        players: 'Solo jugadores',
        npcs: 'Solo PNJ',
        selected: 'Solo las fichas elegidas',
      },
      poolOn: {
        zero: 'A 0 puntos de golpe',
        dead: 'Cuando DeathTracker lo da por muerto',
      },
      minutes: '{n} min',
      cells: '{n} casillas',
    },
    colours: {
      red: 'Rojo',
      green: 'Verde',
      black: 'Negro',
      blue: 'Azul',
      purple: 'Morado',
      orange: 'Naranja',
      yellow: 'Amarillo',
      white: 'Blanco',
    },
    amounts: {
      light: 'Leve',
      moderate: 'Media',
      heavy: 'Intensa',
      off: 'Sin sangre',
    },
    amountFields: {
      min: 'Mínimo de salpicaduras por golpe',
      max: 'Máximo de salpicaduras por golpe',
      size: 'Tamaño de la salpicadura (% del ancho de la ficha)',
      hit: 'Probabilidad de sangre al recibir un golpe',
      move: 'Probabilidad de rastro al moverse',
    },
    settings: {
      language: 'Idioma',
      enabled: 'Sangre',
      hpBar: 'Barra de puntos de golpe',
      followBloodied: 'Empezar en el Ensangrentado de DeathTracker',
      bleeders: 'Quién sangra',
      spatter: 'Salpicadura al recibir un golpe',
      trail: 'Rastro al moverse',
      pool: 'Charco al caer',
      trailSpacing: 'Separación del rastro (casillas)',
      trailMax: 'Máximo de gotas por movimiento',
      poolOn: 'Poner el charco',
      pageCap: 'Máximo de sangre en una página',
      lifetime: 'Duración de la sangre (minutos, 0 = permanente)',
      colour: 'Color de la sangre',
      playersClear: 'Los jugadores pueden limpiar la sangre',
      watch: 'Vigilar los cambios de puntos de golpe de otros Mods',
      showReadyMessage: 'Mostrar el mensaje de listo al cargar',
    },
    notes: {
      barDefault:
        'Auto: no se ha encontrado una barra de DeathTracker ni de HealthColors, así que se usa la barra 1.',
      barFrom: 'Auto: la barra que usa {mod}.',
      needsDeathTracker: 'Requiere DeathTracker 1.0 o posterior.',
      levels:
        'Una ficha sangra cuando sus puntos de golpe están en un nivel o por debajo. El nivel más bajo alcanzado fija la cantidad.',
      followBloodied:
        'El primer nivel empieza en el umbral Ensangrentado de DeathTracker: {percent}%.',
      amounts:
        'Qué significan Leve, Media y Intensa. Los tamaños son un porcentaje del ancho de la ficha.',
      images:
        'Sustituye una imagen pegando una dirección, o selecciona un gráfico en el mapa y pulsa Sustituir dejando la dirección vacía.',
    },
    levels: {
      row: 'Nivel {n}',
      pool: 'Charco',
      poolAt: 'a 0 puntos de golpe',
      line: 'En {percent}% o por debajo: {amount}',
    },
    images: {
      default: 'por defecto',
      replaced: 'sustituida',
      off: 'desactivada',
      extra: {
        spatter: 'Más imágenes de salpicadura',
        pool: 'Más imágenes de charco',
      },
      none: 'Ninguna.',
      inUse: 'Imágenes en uso: {spatters} salpicaduras, {pools} charcos.',
    },
    status: {
      unnamedPage: 'Página sin nombre',
      unnamed: 'Ficha sin nombre',
      fromSetting: 'tu ajuste',
      fromDefault: 'el valor por defecto',
      bar: 'Barra {bar} (según {from})',
      counts: 'Sangre por página',
      countsNote:
        'El número de imágenes de sangre en cada página. Una página conserva {cap} como máximo; las más antiguas se quitan primero.',
      noBlood: 'No hay sangre en ninguna parte.',
      pagesOff: 'Páginas desactivadas: {pages}',
      mods: 'Otros Mods encontrados',
      noMods: 'Ninguno.',
    },
    help: {
      menu: 'Abre el menú.',
      onOff: 'Activa o desactiva la sangre para toda la partida.',
      page: 'Activa o desactiva la sangre en la página en la que estás.',
      clear:
        'Quita la sangre: de tu página (por defecto), de alrededor de las fichas seleccionadas o de todas las páginas. --sweep quita también la sangre de la que el Mod ha perdido la pista y la que dejó la versión 0.8.',
      undo: 'Quita la sangre del último golpe o movimiento.',
      front: 'Vuelve a poner la sangre de tu página por delante de la imagen del mapa.',
      spatter: 'Pone una salpicadura en cada ficha seleccionada.',
      pool: 'Pone un charco bajo cada ficha seleccionada.',
      trail: 'Pone un rastro a lo largo del último movimiento de cada ficha seleccionada.',
      setColour:
        'Fija el color de la sangre de los personajes de las fichas seleccionadas: red, green, black, blue, purple, orange, yellow, white o un color hexadecimal como #3a7d2c.',
      setBleed:
        'Hace que los personajes de las fichas seleccionadas sangren o no sangren nunca. Con Quién sangra en Solo las fichas elegidas, así es como se eligen.',
      setClear:
        'Quita las reglas de color y de sangrado de los personajes de las fichas seleccionadas.',
      level:
        'Cambia un nivel de sangre: su porcentaje de los puntos de golpe máximos y su cantidad.',
      levelManage: 'Añade un nivel, quita uno o vuelve a los niveles por defecto.',
      amount:
        'Fija qué significa una cantidad: mínimo y máximo de salpicaduras por golpe (1-5), tamaño como porcentaje del ancho de la ficha (25-300), probabilidad al recibir un golpe y probabilidad de rastro al moverse (0-100).',
      amountReset: 'Vuelve a las cantidades por defecto.',
      imageSet:
        'Sustituye una de las nueve imágenes por defecto (spatter1 a spatter6, pool1 a pool3), la restaura o la desactiva. Sin dirección, se usa el gráfico seleccionado.',
      imageAdd: 'Añade más imágenes desde una dirección o desde los gráficos seleccionados.',
      imageManage:
        'Muestra las imágenes, quita una imagen añadida o vuelve a las nueve por defecto.',
      config: 'Muestra los ajustes o cambia uno.',
      configReset: 'Devuelve todos los ajustes a sus valores por defecto.',
      status:
        'Muestra la sangre de cada página, los niveles, la barra de puntos de golpe y los otros Mods encontrados.',
      journal: 'Reconstruye los documentos de Ayuda y Panel de comandos.',
      help: 'Muestra esta lista.',
      ids: 'Añade --ids id1,id2 a un comando para indicar las fichas en lugar de seleccionarlos.',
    },
    messages: {
      readyHint:
        'La sangre se pone en el mapa a medida que las fichas resultan heridas. Escribe <code>{command}</code> para abrir el menú. No hace falta configurar nada.',
      noImages:
        'Blood and Honor no tiene imágenes que usar: todas están desactivadas. Abre !blood image list y restaura alguna.',
      cleared: 'Sangre quitada: {count}.',
      undone: 'Sangre quitada: {count}.',
      nothingToUndo: 'No hay nada que deshacer.',
      front: 'Sangre traída al frente: {count}.',
      ruleCleared: 'Reglas borradas para {names}.',
      bleedOn: '{names}: sangra.',
      bleedOff: '{names}: nunca sangra.',
      colourSet: 'Color de la sangre para {names}: {colour}.',
      colourDefault: '{names}: ahora con el color de sangre por defecto.',
      levelsReset: 'Los niveles de sangre han vuelto a sus valores por defecto.',
      levelAdded: 'Nivel añadido: en {percent}% o por debajo, {amount}.',
      levelRemoved: 'Nivel {n} quitado.',
      levelSet: 'Nivel fijado: en {percent}% o por debajo, {amount}.',
      amountsReset: 'Las cantidades de sangre han vuelto a sus valores por defecto.',
      amountSet:
        '{name}: de {min} a {max} salpicaduras, tamaño {size}%, {hit}% al recibir un golpe, {move}% al moverse.',
      imagesReset: 'De vuelta a las nueve imágenes por defecto.',
      imageDefault: '{slot} vuelve a su imagen por defecto.',
      imageOff: '{slot} está desactivada.',
      imageSet: '{slot} usa ahora tu imagen.',
      imagesAdded: 'Imágenes añadidas: {count}.',
      imageRemoved: 'Imagen quitada.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Todos los ajustes han vuelto a sus valores por defecto.',
      journalRebuilt: 'Se han reconstruido los documentos {help} y {deck}.',
    },
    ready: {
      body: 'Blood and Honor {version} está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    errors: {
      hint: 'Escribe !blood help para ver los comandos.',
      gmOnly: 'Solo el DJ puede usar este comando.',
      noTokens: 'Selecciona primero una o más fichas.',
      onOrOff: 'Indica on u off.',
      badScope: 'Indica page, selected o all.',
      badAmountName: '{name} no es una cantidad. Usa light, moderate o heavy.',
      badSet: 'Usa set colour, set bleed o set clear.',
      badColour:
        '{colour} no es un color. Usa red, green, black, blue, purple, orange, yellow, white o un color hexadecimal.',
      unknownCommand: 'Comando desconocido: {command}.',
      levelsFull: 'No puede haber más de {max} niveles.',
      badLevel:
        'Un nivel necesita un porcentaje de 1 a 100 y una cantidad: light, moderate, heavy u off.',
      levelExists: 'Ya hay un nivel en {percent}%.',
      noSuchLevel: 'No existe el nivel {n}.',
      lastLevel: 'El último nivel no se puede quitar. Pon su cantidad en off.',
      badAmount:
        'Sin cambios. Salpicaduras: de 1 a 5, sin que el mínimo supere al máximo. Tamaño: de 25 a 300. Probabilidades: de 0 a 100. Solo números enteros.',
      badSlot: '{slot} no es un hueco de imagen. Usa spatter1 a spatter6 o pool1 a pool3.',
      selectOneImage: 'Selecciona un gráfico en el mapa o indica una dirección de imagen.',
      badAddress:
        'Esa imagen no se puede usar. Debe ser una imagen subida a una biblioteca de Roll20 (no arte del Marketplace ni de otro sitio).',
      badKind: 'Indica spatter o pool.',
      selectImages: 'Selecciona uno o más gráficos en el mapa o indica una dirección de imagen.',
      imagesFull: 'No hay sitio para más imágenes de ese tipo.',
      imageDuplicate: 'Esa imagen ya está en la lista.',
      noSuchImage: 'No hay ninguna imagen {n} en esa lista.',
      unknownSetting: 'Ajuste desconocido: {setting}.',
      settingRejected: '{value} no es un valor válido para {setting}.',
    },
    deck: {
      subtitle: 'Panel de comandos',
      menuTitle: 'Menú',
      menuDesc: 'El menú, lo que hay en cada página, los ajustes y la ayuda.',
      switchTitle: 'Interruptores',
      switchDesc: 'Sangre para toda la partida o para la página en la que estás.',
      clearTitle: 'Limpiar',
      clearDesc: 'Quita la sangre de tu página o de alrededor de las fichas seleccionadas.',
      byHandTitle: 'Poner sangre a mano',
      byHandDesc: 'Selecciona primero las fichas. Un rastro sigue el último movimiento.',
      selectedTitle: 'Fichas seleccionadas',
      selectedDesc: 'Reglas para los personajes de las fichas seleccionadas.',
      toolsTitle: 'Configurar',
      toolsDesc: 'Niveles de sangre, cantidades, imágenes y los documentos.',
      footer: 'Las instrucciones completas están en el documento {help}.',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Sangre en el mapa a medida que avanza el combate',
      overview: {
        heading: 'Resumen',
        body: 'Blood and Honor deja sangre en el mapa sin necesidad de comandos: una salpicadura cuando una ficha herida recibe un golpe, un rastro cuando se mueve y un charco cuando cae a 0 puntos de golpe. La sangre son gráficos normales en la capa de mapa, así que se queda donde cayó hasta que la limpies.',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Instala el Mod. Incluye imágenes de sangre por defecto, así que no hay nada que editar.',
          'Lleva los puntos de golpe en una barra de la ficha que tenga máximo. En Auto, el Mod sigue la barra que usa DeathTracker o HealthColors; si no hay ninguno, la barra 1.',
          'Daña una ficha hasta la mitad de sus puntos de golpe o menos y aparecerá sangre. Muévela y dejará un rastro. Bájala a 0 y dejará un charco.',
          'Escribe !blood para abrir el menú: desde ahí puedes limpiar la sangre y elegir quién sangra, los niveles, los colores y las imágenes.',
        ],
      },
      bleeding: {
        heading: 'Qué sangra y cuándo',
        points: [
          'Solo sangran las fichas de la capa de fichas que tienen un valor de puntos de golpe y un máximo. Una barra vacía nunca cuenta como 0.',
          'Salpicadura: los puntos de golpe han bajado y la ficha está dentro de un nivel de sangre. Cuanto más fuerte el golpe, mayor la salpicadura.',
          'Rastro: la ficha se ha movido estando dentro de un nivel de sangre. Las gotas siguen el camino recorrido, puntos de ruta incluidos.',
          'Charco: los puntos de golpe han pasado de más de 0 a 0 o menos, una vez por cada caída. Con DeathTracker, el charco puede esperar hasta que la ficha esté muerta.',
          'Quién sangra es un ajuste: todos, solo jugadores, solo PNJ o solo las fichas que elijas.',
          'Una ficha curada por encima del primer nivel deja de sangrar. Una ficha a 0 no deja rastro.',
          'El tamaño de la sangre sigue a la ficha: una criatura Grande deja manchas más grandes.',
        ],
      },
      levels: {
        heading: 'Niveles y cantidades de sangre',
        points: [
          'Un nivel es una parte de los puntos de golpe máximos y una cantidad de sangre. Por defecto: Leve al 50% o menos, Media al 30%, Intensa al 10% y un charco a 0.',
          'Cambia, añade o quita niveles (de uno a cinco) desde la tarjeta Niveles o con !blood level.',
          'Leve, Media y Intensa también son ajustes: cuántas salpicaduras da un golpe, su tamaño, la probabilidad de sangre al recibir un golpe y la probabilidad de rastro al moverse. Consulta la tarjeta Cantidades o !blood amount.',
          'Con DeathTracker instalado, el primer nivel puede empezar en el umbral Ensangrentado de DeathTracker.',
        ],
      },
      clearing: {
        heading: 'Limpiar la sangre',
        points: [
          'Limpiar página quita la sangre de la página en la que estás. Limpiar alrededor de la selección quita la sangre cercana a las fichas seleccionadas. Limpiar todas las páginas lo quita todo.',
          'Deshacer lo último quita la sangre del último golpe o movimiento.',
          'Cada página tiene un límite (150 por defecto). Al superarlo, se van primero las gotas de rastro más antiguas, luego las salpicaduras y luego los charcos.',
          'Se puede fijar una duración en minutos, tras la cual la sangre se quita sola.',
          'La sangre que borras a mano simplemente deja de registrarse. La sangre se puede mover, redimensionar y girar como cualquier gráfico del mapa.',
          'Los jugadores no pueden limpiar la sangre a menos que lo permitas en los ajustes; entonces !blood clear funciona en la página en la que están.',
          'Combat Encounter Director 1.0.3 y posteriores puede limpiar la sangre cuando restablece una página o carga un encuentro.',
        ],
      },
      rules: {
        heading: 'Colores y reglas para un personaje',
        points: [
          'El color de sangre por defecto es un ajuste: red, green, black, blue, purple, orange, yellow, white o cualquier color hexadecimal.',
          'Selecciona fichas y usa Color de la sangre, Sangra o Nunca sangra para fijar una regla. La regla se guarda para el personaje, así que todas las copias de un monstruo la siguen. Una ficha sin personaje conserva su propia regla.',
          'Las palabras de la versión 0.8 en las notas del DJ de una ficha siguen funcionando: noblood, y bloodcolor_ seguido de un nombre de color.',
          'Desactiva una página para que no haya sangre en ella, por ejemplo en una ciudad o un mapa del mundo.',
          'Un rastro muestra por dónde ha ido una criatura herida. Si eso delatara a un monstruo oculto, pon Quién sangra en Solo jugadores o desactiva la página.',
        ],
      },
      images: {
        heading: 'Imágenes',
        points: [
          'Se incluyen seis imágenes de salpicadura y tres de charco. Los rastros usan las salpicaduras.',
          'Cada marca se gira a un ángulo aleatorio al colocarse, de modo que la misma imagen se ve distinta cada vez.',
          'Cada una de las nueve se puede sustituir por una imagen propia, restaurar o desactivar, desde la tarjeta Imágenes o con !blood image set.',
          'Para usar tu propio arte: suéltalo en el mapa, selecciónalo y pulsa Sustituir dejando la dirección vacía. Se pueden añadir más imágenes de la misma forma con Añadir selección.',
          'Solo se pueden usar imágenes subidas a una biblioteca de Roll20. Roll20 no permite que los Mods coloquen arte del Marketplace.',
          'La sangre roja usa las imágenes rojas tal cual. Los demás colores usan un juego en gris oscuro que se tiñe. Una imagen propia sirve para todos los colores, con el color como tinte.',
        ],
      },
      otherMods: {
        heading: 'Funcionamiento con otros Mods',
        points: [
          'DeathTracker 1.0 o posterior: en Auto se usa la misma barra de puntos de golpe; el primer nivel de sangre puede seguir su umbral Ensangrentado; y el charco puede ponerse cuando marca una ficha como muerta (para un personaje jugador, tras tres tiradas de salvación contra muerte falladas).',
          'HealthColors: en Auto se usa su barra de puntos de golpe cuando DeathTracker no está instalado. HealthColors colorea la ficha, DeathTracker lo marca, Blood and Honor marca el suelo.',
          'TokenMod y SmartAoE: los puntos de golpe y los movimientos que cambian se detectan al instante.',
          'AlterBars y otros Mods que cambian una barra sin avisar: los puntos de golpe de las fichas de las páginas en las que están los jugadores o el DJ se vuelven a comprobar poco después de cada comando de Mod. Esto se puede desactivar en los ajustes.',
          'Combat Encounter Director 1.0.3 o posterior: el restablecimiento y la carga de un encuentro pueden limpiar la sangre.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro: 'Todos los comandos son para el DJ. Cada botón del menú ejecuta uno de ellos.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        intro:
          'Cambia los ajustes desde la tarjeta Ajustes, o con !blood config seguido del nombre y un valor. También se pueden fijar en la página del Mod antes de que empiece la partida.',
        colKey: 'Ajuste',
        colDesc: 'Qué hace',
        rows: {
          language: 'Idioma de los menús, los mensajes y los documentos.',
          enabled: 'Interruptor general de toda la sangre automática.',
          hpBar:
            'La barra que contiene los puntos de golpe: auto, 1, 2 o 3. Auto sigue a DeathTracker, luego a HealthColors y luego la barra 1.',
          followBloodied:
            'Activo: el primer nivel de sangre empieza en el umbral Ensangrentado de DeathTracker. Requiere DeathTracker.',
          bleeders:
            'Quién sangra: all, players, npcs o selected (solo las fichas marcadas con set bleed on).',
          spatter: 'Salpicaduras cuando una ficha dentro de un nivel de sangre recibe un golpe.',
          trail: 'Rastros cuando una ficha dentro de un nivel de sangre se mueve.',
          pool: 'Un charco cuando una ficha cae a 0 puntos de golpe.',
          trailSpacing:
            'Casillas entre gotas a lo largo de un movimiento (de 1 a 10). El sangrado abundante la reduce a la mitad.',
          trailMax: 'Máximo de gotas por movimiento (de 1 a 20).',
          poolOn:
            'Cuándo se pone el charco: zero (a 0 puntos de golpe) o dead (cuando DeathTracker marca la ficha como muerta).',
          pageCap:
            'Máximo de gráficos de sangre en una página (de 10 a 500). Los más antiguos se quitan primero.',
          lifetime:
            'Minutos hasta que la sangre se quita sola (de 0 a 1440). Con 0 se conserva hasta que se limpie.',
          colour: 'Color de sangre por defecto: un nombre de color o un color hexadecimal.',
          playersClear: 'Si los jugadores pueden limpiar la sangre de su página.',
          watch: 'Busca cambios de puntos de golpe hechos por Mods que no los comunican.',
          levels:
            'Niveles de sangre según la parte de los puntos de golpe máximos. Consulta !blood level.',
          amounts: 'Qué significan Leve, Media y Intensa. Consulta !blood amount.',
          images: 'Las nueve imágenes por defecto y las añadidas. Consulta !blood image.',
          showReadyMessage:
            'Si se susurra al DJ una tarjeta cada vez que se inicia el Mod, con botones para el menú, la Ayuda, los Ajustes y Ocultar al cargar. Inactivo por defecto.',
        },
      },
      api: {
        heading: 'Para otros Mods',
        intro:
          'Otros Mods pueden llamar a estas funciones en el objeto BloodAndHonor. Ninguna lanza errores: un argumento incorrecto devuelve null, una lista vacía o 0.',
        colFunction: 'Función',
        colDesc: 'Qué hace',
        rows: {
          spatter:
            'Pone una salpicadura en una ficha ahora. El tamaño es un porcentaje del ancho de la ficha. Devuelve el gráfico.',
          pool: 'Pone un charco bajo una ficha ahora. Devuelve el gráfico.',
          trail:
            'Pone un rastro a lo largo de una lista de puntos, o a lo largo del último movimiento de la ficha.',
          check:
            'Evalúa una ficha después de que tu Mod haya cambiado sus puntos de golpe (Roll20 no genera ningún evento para eso).',
          clear:
            'Quita la sangre de una página, de alrededor de una ficha o de todas las páginas. Devuelve el recuento.',
          count: 'Cuánta sangre hay registrada en una página.',
          isEnabled: 'Si la sangre está activada, para la partida o para una página.',
        },
      },
      upgrading: {
        heading: 'Si vienes de la versión 0.8',
        points: [
          'No hay ningún script que editar. Las imágenes están incluidas y la barra de puntos de golpe es un ajuste.',
          '!clearblood es ahora !blood clear, y borra la sangre en lugar de moverla a la esquina.',
          'Para quitar la sangre que dejó la 0.8, usa !blood clear all --sweep.',
          'noblood y bloodcolor_ en las notas del DJ siguen funcionando. Los colores ahora coinciden con sus nombres.',
          'Los charcos se ponen una vez por cada caída, no en cada cambio a 0.',
        ],
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'No hay sangre: comprueba que Sangre está activada y la página también, que la ficha tiene un valor y un máximo en la barra de puntos de golpe, y que Quién sangra lo incluye. !blood status muestra qué barra se lee.',
          'Se ha puesto sangre pero no se ve: pulsa Traer al frente. La imagen del mapa puede dibujarse encima de la sangre creada antes de que alguien abriera la página.',
          'Demasiada sangre: baja el límite, fija una duración o baja las probabilidades en la tarjeta Cantidades.',
          'El daño de otro Mod no deja sangre: asegúrate de que «Vigilar los cambios de puntos de golpe de otros Mods» está activado y de que la ficha está en una página en la que estáis tú o los jugadores.',
          'Tu propia imagen se rechaza: debe estar subida a tu biblioteca de Roll20. Los Mods no pueden usar arte del Marketplace.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Elige el idioma en la tarjeta Ajustes o con !blood config language seguido de un código.',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colLanguage: 'Idioma',
        colNative: 'Nombre propio',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Creado por',
        thread: 'Hilo del foro',
        patches: 'Correcciones en 0.8.1 y 0.8.2 por',
        maintainer: 'Versión 1.0 por',
        support: 'Informa de los problemas en el foro de Roll20 o en GitHub.',
      },
      footer: 'Los botones de todos los comandos están en el documento {deck}.',
    },
  };

  var localeSv = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Inställningar',
      levels: 'Blodnivåer',
      amounts: 'Blodmängder',
      images: 'Blodbilder',
      status: 'Blood and Honor - Status',
      help: 'Blood and Honor - Kommandon',
    },
    menu: {
      blood: 'Blod',
      page: 'Den här sidan: {page}',
      count: 'Blod på den här sidan',
    },
    sections: {
      clear: 'Rensa blod',
      byHand: 'Lägg blod vid de markerade tokens',
      selected: 'Regler för de markerade tokens',
      setUp: 'Anpassa',
      general: 'Allmänt',
      hp: 'Kroppspoäng',
      blood: 'Blod',
      limits: 'Gränser',
    },
    buttons: {
      on: 'På',
      off: 'Av',
      turnOn: 'Slå på',
      turnOff: 'Stäng av',
      bloodOn: 'Blod på',
      bloodOff: 'Blod av',
      pageOn: 'Sidan på',
      pageOff: 'Sidan av',
      clearPage: 'Rensa sidan',
      clearSelected: 'Rensa runt markerade',
      clearAll: 'Rensa alla sidor',
      cancel: 'Avbryt',
      undo: 'Ångra senaste',
      front: 'Lägg överst',
      spatter: 'Stänk',
      pool: 'Pöl',
      trail: 'Spår',
      colour: 'Blodfärg',
      bleedOn: 'Blöder',
      bleedOff: 'Blöder aldrig',
      clearRule: 'Rensa regler',
      settings: 'Inställningar',
      levels: 'Nivåer',
      amounts: 'Mängder',
      images: 'Bilder',
      status: 'Status',
      help: 'Hjälp',
      menu: 'Meny',
      back: 'Tillbaka',
      reset: 'Återställ',
      rebuild: 'Bygg om handouts',
      addLevel: 'Lägg till en nivå',
      replace: 'Ersätt',
      default: 'Standard',
      remove: 'Ta bort',
      addSelected: 'Lägg till markerade',
      hideReady: 'Dölj vid start',
    },
    prompts: {
      clearAll: 'Ta bort blodet på alla sidor?',
      amount: 'Mängd blod',
      colour: 'Blodfärg',
      reset: 'Återställa alla inställningar till standard?',
      percent: 'Vid eller under denna % av maximala kroppspoäng',
      address: 'Bildadress - lämna tomt för att använda den markerade bilden',
      resetImages: 'Gå tillbaka till de nio standardbilderna?',
    },
    choices: {
      defaultColour: 'Standardfärg',
      hpBar: {
        auto: 'Auto',
        bar: 'Mätare {bar}',
        autoNow: 'Auto (mätare {bar})',
      },
      bleeders: {
        all: 'Alla',
        players: 'Bara spelare',
        npcs: 'Bara SLP',
        selected: 'Bara utvalda tokens',
      },
      poolOn: {
        zero: 'Vid 0 kroppspoäng',
        dead: 'När DeathTracker säger död',
      },
      minutes: '{n} min',
      cells: '{n} rutor',
    },
    colours: {
      red: 'Röd',
      green: 'Grön',
      black: 'Svart',
      blue: 'Blå',
      purple: 'Lila',
      orange: 'Orange',
      yellow: 'Gul',
      white: 'Vit',
    },
    amounts: {
      light: 'Lätt',
      moderate: 'Måttlig',
      heavy: 'Kraftig',
      off: 'Inget blod',
    },
    amountFields: {
      min: 'Minsta antal stänk vid en träff',
      max: 'Största antal stänk vid en träff',
      size: 'Stänkstorlek (% av tokenens bredd)',
      hit: 'Chans till blod vid en träff',
      move: 'Chans till spår vid en förflyttning',
    },
    settings: {
      language: 'Språk',
      enabled: 'Blod',
      hpBar: 'Mätare för kroppspoäng',
      followBloodied: 'Börja vid DeathTrackers Blödande',
      bleeders: 'Vilka som blöder',
      spatter: 'Stänk vid träff',
      trail: 'Spår vid förflyttning',
      pool: 'Pöl vid fall',
      trailSpacing: 'Avstånd i spåret (rutor)',
      trailMax: 'Flest droppar från en förflyttning',
      poolOn: 'När pölen läggs',
      pageCap: 'Mest blod på en sida',
      lifetime: 'Blodets livslängd (minuter, 0 = behåll)',
      colour: 'Blodfärg',
      playersClear: 'Spelare får rensa blod',
      watch: 'Bevaka andra Mods ändringar av kroppspoäng',
      showReadyMessage: 'Visa startkortet vid start',
    },
    notes: {
      barDefault:
        'Auto: ingen mätare från DeathTracker eller HealthColors hittades, så mätare 1 används.',
      barFrom: 'Auto: den mätare som {mod} använder.',
      needsDeathTracker: 'Kräver DeathTracker 1.0 eller senare.',
      levels:
        'En token blöder när dess kroppspoäng ligger på eller under en nivå. Den lägsta nivå som nåtts bestämmer mängden.',
      followBloodied: 'Den första nivån börjar vid DeathTrackers tröskel för Blödande: {percent}%.',
      amounts:
        'Vad Lätt, Måttlig och Kraftig betyder. Storlekarna är en procentandel av tokenens bredd.',
      images:
        'Ersätt en bild med en inklistrad adress, eller markera en bild på kartan och tryck på Ersätt med adressen tom.',
    },
    levels: {
      row: 'Nivå {n}',
      pool: 'Pöl',
      poolAt: 'vid 0 kroppspoäng',
      line: 'Vid eller under {percent}%: {amount}',
    },
    images: {
      default: 'standard',
      replaced: 'ersatt',
      off: 'av',
      extra: {
        spatter: 'Ytterligare stänkbilder',
        pool: 'Ytterligare pölbilder',
      },
      none: 'Inga.',
      inUse: 'Bilder som används: {spatters} stänk, {pools} pölar.',
    },
    status: {
      unnamedPage: 'Namnlös sida',
      unnamed: 'Namnlös token',
      fromSetting: 'din inställning',
      fromDefault: 'standardvärdet',
      bar: 'Mätare {bar} (från {from})',
      counts: 'Blod per sida',
      countsNote:
        'Antalet blodbilder på varje sida. En sida behåller högst {cap}; de äldsta tas bort först.',
      noBlood: 'Inget blod någonstans.',
      pagesOff: 'Avstängda sidor: {pages}',
      mods: 'Andra Mods som hittats',
      noMods: 'Inga.',
    },
    help: {
      menu: 'Öppna menyn.',
      onOff: 'Slå på eller stäng av blod för hela spelet.',
      page: 'Slå på eller stäng av blod för sidan du är på.',
      clear:
        'Ta bort blod: på din sida (standard), runt de markerade tokens eller på alla sidor. --sweep tar också bort blod som registret har tappat bort och blod som version 0.8 lämnat kvar.',
      undo: 'Ta bort blodet från den senaste träffen eller förflyttningen.',
      front: 'Lägg tillbaka blodet på din sida framför kartbilden.',
      spatter: 'Lägg ett stänk vid varje markerad token.',
      pool: 'Lägg en pöl under varje markerad token.',
      trail: 'Lägg ett spår längs varje markerad tokens senaste förflyttning.',
      setColour:
        'Ange blodfärgen för rollpersonerna bakom de markerade tokens: red, green, black, blue, purple, orange, yellow, white eller en hexfärg som #3a7d2c.',
      setBleed:
        'Låt rollpersonerna bakom de markerade tokens blöda eller aldrig blöda. När Vilka som blöder är satt till Bara utvalda tokens är det så här de väljs ut.',
      setClear: 'Ta bort färg- och blödningsreglerna för rollpersonerna bakom de markerade tokens.',
      level: 'Ändra en blodnivå: dess procentandel av maximala kroppspoäng och dess mängd.',
      levelManage: 'Lägg till en nivå, ta bort en eller gå tillbaka till standardnivåerna.',
      amount:
        'Ange vad en mängd betyder: minsta och största antal stänk vid en träff (1-5), storlek i procent av tokenens bredd (25-300), chans vid en träff och chans till spår vid en förflyttning (0-100).',
      amountReset: 'Gå tillbaka till standardmängderna.',
      imageSet:
        'Ersätt en av de nio standardbilderna (spatter1 till spatter6, pool1 till pool3), återställ den eller stäng av den. Utan adress används den markerade bilden.',
      imageAdd: 'Lägg till ytterligare bilder från en adress eller från de markerade bilderna.',
      imageManage:
        'Visa bilderna, ta bort en ytterligare bild eller gå tillbaka till de nio standardbilderna.',
      config: 'Visa inställningarna eller ändra en.',
      configReset: 'Återställ alla inställningar till standard.',
      status:
        'Visa blodet på varje sida, nivåerna, mätaren för kroppspoäng och andra Mods som hittats.',
      journal: 'Bygg om handouterna Help och Kommandopanel.',
      help: 'Visa den här listan.',
      ids: 'Lägg till --ids id1,id2 i ett kommando för att ange tokens i stället för att markera dem.',
    },
    messages: {
      readyHint:
        'Blod läggs på kartan när tokens blir sårade. Skriv <code>{command}</code> för att öppna menyn. Inga förberedelser behövs.',
      noImages:
        'Blood and Honor har inga bilder att använda: alla bilder är avstängda. Öppna !blood image list och återställ en.',
      cleared: 'Blod borttaget: {count}.',
      undone: 'Blod borttaget: {count}.',
      nothingToUndo: 'Det finns inget att ångra.',
      front: 'Blod lagt överst: {count}.',
      ruleCleared: 'Reglerna rensade för {names}.',
      bleedOn: 'Kommer att blöda: {names}.',
      bleedOff: 'Kommer aldrig att blöda: {names}.',
      colourSet: 'Blodfärg för {names}: {colour}.',
      colourDefault: 'Använder nu standardfärgen för blod: {names}.',
      levelsReset: 'Blodnivåerna är återställda till standard.',
      levelAdded: 'Nivå tillagd: vid eller under {percent}%, {amount}.',
      levelRemoved: 'Nivå {n} borttagen.',
      levelSet: 'Nivå inställd: vid eller under {percent}%, {amount}.',
      amountsReset: 'Blodmängderna är återställda till standard.',
      amountSet:
        '{name}: {min} till {max} stänk, storlek {size}%, {hit}% vid en träff, {move}% vid en förflyttning.',
      imagesReset: 'Tillbaka till de nio standardbilderna.',
      imageDefault: '{slot} har fått tillbaka sin standardbild.',
      imageOff: '{slot} är avstängd.',
      imageSet: '{slot} använder nu din bild.',
      imagesAdded: 'Bilder tillagda: {count}.',
      imageRemoved: 'Bilden borttagen.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Alla inställningar är återställda till standard.',
      journalRebuilt: 'Handouterna {help} och {deck} har byggts om.',
    },
    ready: {
      body: 'Blood and Honor {version} är redo.',
      hint: 'Slå på "{setting}" under Inställningar om du vill få ett litet startkort varje gång API-sandlådan startar.',
    },
    errors: {
      hint: 'Skriv !blood help för att se kommandona.',
      gmOnly: 'Bara SL kan använda det här kommandot.',
      noTokens: 'Markera en eller flera tokens först.',
      onOrOff: 'Ange on eller off.',
      badScope: 'Ange page, selected eller all.',
      badAmountName: '{name} är ingen mängd. Använd light, moderate eller heavy.',
      badSet: 'Använd set colour, set bleed eller set clear.',
      badColour:
        '{colour} är ingen färg. Använd red, green, black, blue, purple, orange, yellow, white eller en hexfärg.',
      unknownCommand: 'Okänt kommando: {command}.',
      levelsFull: 'Det kan inte finnas fler än {max} nivåer.',
      badLevel:
        'En nivå behöver en procentandel från 1 till 100 och en mängd: light, moderate, heavy eller off.',
      levelExists: 'Det finns redan en nivå vid {percent}%.',
      noSuchLevel: 'Det finns ingen nivå {n}.',
      lastLevel: 'Den sista nivån kan inte tas bort. Sätt dess mängd till off i stället.',
      badAmount:
        'Inget ändrat. Stänk: 1 till 5, minsta inte fler än största. Storlek: 25 till 300. Chanser: 0 till 100. Endast heltal.',
      badSlot: '{slot} är ingen bildplats. Använd spatter1 till spatter6 eller pool1 till pool3.',
      selectOneImage: 'Markera en bild på kartan eller ange en bildadress.',
      badAddress:
        'Den bilden kan inte användas. Den måste vara uppladdad till ett Roll20-bibliotek (inte bilder från Marketplace eller en annan webbplats).',
      badKind: 'Ange spatter eller pool.',
      selectImages: 'Markera en eller flera bilder på kartan eller ange en bildadress.',
      imagesFull: 'Det finns inte plats för fler bilder av den sorten.',
      imageDuplicate: 'Den bilden finns redan i listan.',
      noSuchImage: 'Det finns ingen bild {n} i den listan.',
      unknownSetting: 'Okänd inställning: {setting}.',
      settingRejected: '{value} är inget giltigt värde för {setting}.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      menuTitle: 'Meny',
      menuDesc: 'Menyn, vad som finns på varje sida, inställningarna och hjälpen.',
      switchTitle: 'Reglage',
      switchDesc: 'Blod för hela spelet eller för sidan du är på.',
      clearTitle: 'Rensa',
      clearDesc: 'Ta bort blod från din sida eller runt de markerade tokens.',
      byHandTitle: 'Lägg blod för hand',
      byHandDesc: 'Markera tokens först. Ett spår följer den senaste förflyttningen.',
      selectedTitle: 'Markerade tokens',
      selectedDesc: 'Regler för rollpersonerna bakom de markerade tokens.',
      toolsTitle: 'Anpassa',
      toolsDesc: 'Blodnivåer, mängder, bilder och handouterna.',
      footer: 'Fullständiga instruktioner finns i handouten {help}.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Blod på kartan medan striden pågår',
      overview: {
        heading: 'Översikt',
        body: 'Blood and Honor lämnar blod på kartan utan några kommandon: ett stänk när en sårad token träffas, ett spår när den förflyttar sig och en pöl när den faller till 0 kroppspoäng. Blodet är vanliga bilder på kartlagret, så det ligger kvar där det föll tills du rensar det.',
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Installera Modden. Standardbilder för blod ingår, så det finns inget att redigera.',
          'Ha kroppspoängen i en av tokens mätare, med ett maxvärde. På Auto följs den mätare som DeathTracker eller HealthColors använder; annars mätare 1.',
          'Skada en token så att den har hälften av sina kroppspoäng eller mindre, så dyker blod upp. Flytta den, så lämnar den ett spår. Sänk den till 0, så lämnar den en pöl.',
          'Skriv !blood för att öppna menyn: rensa blod, ändra vilka som blöder, nivåerna, färgerna och bilderna.',
        ],
      },
      bleeding: {
        heading: 'Vad som blöder, och när',
        points: [
          'Bara tokens på tokenlagret som har ett värde för kroppspoäng och ett maxvärde blöder. En tom mätare läses aldrig som 0.',
          'Stänk: kroppspoängen sjönk och tokenen befinner sig inom en blodnivå. En större träff ger ett större stänk.',
          'Spår: tokenen förflyttade sig medan den befann sig inom en blodnivå. Dropparna följer vägen den tog, inklusive vägpunkter.',
          'Pöl: kroppspoängen gick från över 0 till 0 eller lägre, en gång för varje fall. Med DeathTracker kan pölen vänta tills tokenen är död.',
          'Vilka som blöder är en inställning: alla, bara spelare, bara SLP eller bara de tokens du väljer ut.',
          'En token som helas över den första nivån slutar blöda. En token på 0 lämnar inget spår.',
          'Blodets storlek följer tokenen: en Stor varelse lämnar större blod.',
        ],
      },
      levels: {
        heading: 'Blodnivåer och mängder',
        points: [
          'En nivå är en andel av maximala kroppspoäng och en mängd blod. Standard: Lätt vid 50% eller lägre, Måttlig vid 30%, Kraftig vid 10% och en pöl vid 0.',
          'Ändra, lägg till eller ta bort nivåer (en till fem) från kortet Nivåer eller med !blood level.',
          'Lätt, Måttlig och Kraftig är också inställningar: hur många stänk en träff ger, deras storlek, chansen till blod vid en träff och chansen till spår vid en förflyttning. Se kortet Mängder eller !blood amount.',
          'Med DeathTracker installerat kan den första nivån börja vid DeathTrackers tröskel för Blödande.',
        ],
      },
      clearing: {
        heading: 'Rensa blod',
        points: [
          'Rensa sidan tar bort blodet på sidan du är på. Rensa runt markerade tar bort blodet nära de markerade tokens. Rensa alla sidor tar bort allt.',
          'Ångra senaste tar bort blodet från den senaste träffen eller förflyttningen.',
          'Varje sida har ett tak (150 som standard). Över taket försvinner de äldsta spårdropparna först, sedan stänk, sedan pölar.',
          'En livslängd i minuter kan ställas in, och därefter tas blodet bort av sig självt.',
          'Blod som du raderar för hand försvinner också snyggt ur registret. Blod kan flyttas, storleksändras och roteras som vilken bild som helst på kartan.',
          'Spelare kan inte rensa blod om du inte tillåter det i inställningarna; då fungerar !blood clear för sidan de är på.',
          'Combat Encounter Director 1.0.3 och senare kan rensa blod när den återställer en sida eller läser in ett möte.',
        ],
      },
      rules: {
        heading: 'Färger och regler för en rollperson',
        points: [
          'Standardfärgen för blod är en inställning: red, green, black, blue, purple, orange, yellow, white eller valfri hexfärg.',
          'Markera tokens och använd Blodfärg, Blöder eller Blöder aldrig för att sätta en regel. Regeln sparas för rollpersonen, så varje kopia av ett monster följer den. En token utan rollperson behåller sin egen regel.',
          'Orden från version 0.8 i en tokens SL-anteckningar fungerar fortfarande: noblood, och bloodcolor_ följt av ett färgnamn.',
          'Stäng av en sida för att stoppa blod där, till exempel för en stad eller en världskarta.',
          'Ett spår visar vart en sårad varelse tog vägen. Om det skulle avslöja ett gömt monster, sätt Vilka som blöder till Bara spelare eller stäng av sidan.',
        ],
      },
      images: {
        heading: 'Bilder',
        points: [
          'Sex stänkbilder och tre pölbilder ingår. Spår använder stänken.',
          'Varje märke vrids till en slumpmässig vinkel när det läggs, så att samma bild ser olika ut varje gång.',
          'Var och en av de nio kan ersättas med din egen bild, återställas eller stängas av, från kortet Bilder eller med !blood image set.',
          'Så använder du egna bilder: släpp bilden på kartan, markera den och tryck på Ersätt med adressen tom. Ytterligare bilder kan läggas till på samma sätt med Lägg till markerade.',
          'Bara bilder som laddats upp till ett Roll20-bibliotek kan användas. Roll20 låter inte Mods placera ut bilder från Marketplace.',
          'Rött blod använder de röda bilderna som de är. Andra färger använder en mörkgrå uppsättning som färgtonas. En egen bild används för alla färger, med färgen som toning.',
        ],
      },
      otherMods: {
        heading: 'Samarbete med andra Mods',
        points: [
          'DeathTracker 1.0 eller senare: på Auto används samma mätare för kroppspoäng; den första blodnivån kan följa dess tröskel för Blödande; och pölen kan läggas när den markerar en token som död (för en rollperson efter tre misslyckade dödsräddningsslag).',
          'HealthColors: på Auto används dess mätare för kroppspoäng när DeathTracker inte är installerat. HealthColors färgar tokenen, DeathTracker markerar den och Blood and Honor markerar golvet.',
          'TokenMod och SmartAoE: kroppspoäng och förflyttningar som de ändrar upptäcks direkt.',
          'AlterBars och andra Mods som ändrar en mätare utan att säga till: kroppspoängen för tokens på de sidor där spelarna eller SL befinner sig kontrolleras igen strax efter varje Mod-kommando. Detta kan stängas av i inställningarna.',
          'Combat Encounter Director 1.0.3 eller senare: återställning och inläsning av ett möte kan rensa blodet.',
        ],
      },
      commands: {
        heading: 'Kommandon',
        intro: 'Alla kommandon är till för SL. Varje knapp i menyn kör ett av dem.',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        intro:
          'Ändra inställningar från kortet Inställningar eller med !blood config följt av namnet och ett värde. De kan också ställas in på Mod-sidan innan spelet startar.',
        colKey: 'Inställning',
        colDesc: 'Vad den gör',
        rows: {
          language: 'Språk för menyer, meddelanden och handouts.',
          enabled: 'Huvudbrytare för allt automatiskt blod.',
          hpBar:
            'Mätaren som innehåller kroppspoängen: auto, 1, 2 eller 3. Auto följer DeathTracker, sedan HealthColors, sedan mätare 1.',
          followBloodied:
            'På: den första blodnivån börjar vid DeathTrackers tröskel för Blödande. Kräver DeathTracker.',
          bleeders:
            'Vilka som blöder: all, players, npcs eller selected (bara tokens som markerats med set bleed on).',
          spatter: 'Stänk när en token inom en blodnivå träffas.',
          trail: 'Spår när en token inom en blodnivå förflyttar sig.',
          pool: 'En pöl när en token faller till 0 kroppspoäng.',
          trailSpacing:
            'Rutor mellan dropparna längs en förflyttning (1 till 10). Kraftig blödning halverar avståndet.',
          trailMax: 'Flest droppar från en förflyttning (1 till 20).',
          poolOn:
            'När pölen läggs: zero (vid 0 kroppspoäng) eller dead (när DeathTracker markerar tokenen som död).',
          pageCap: 'Flest blodbilder på en sida (10 till 500). De äldsta tas bort först.',
          lifetime:
            'Minuter innan blodet tas bort av sig självt (0 till 1440). 0 behåller det tills det rensas.',
          colour: 'Standardfärg för blod: ett färgnamn eller en hexfärg.',
          playersClear: 'Om spelare får rensa blodet på sin sida.',
          watch: 'Leta efter ändringar av kroppspoäng som görs av Mods som inte rapporterar dem.',
          levels: 'Blodnivåer efter andel av maximala kroppspoäng. Se !blood level.',
          amounts: 'Vad Lätt, Måttlig och Kraftig betyder. Se !blood amount.',
          images: 'De nio standardbilderna och eventuella ytterligare bilder. Se !blood image.',
          showReadyMessage:
            'Om SL får ett kort viskat varje gång Modden startar, med knappar för menyn, Hjälp, Inställningar och Dölj vid start. Av som standard.',
        },
      },
      api: {
        heading: 'För andra Mods',
        intro:
          'Andra Mods kan anropa de här funktionerna på objektet BloodAndHonor. Ingen av dem kastar ett fel: ett felaktigt argument ger null, en tom lista eller 0.',
        colFunction: 'Funktion',
        colDesc: 'Vad den gör',
        rows: {
          spatter:
            'Lägg ett stänk vid en token nu. Storleken är en procentandel av tokenens bredd. Returnerar bilden.',
          pool: 'Lägg en pöl under en token nu. Returnerar bilden.',
          trail:
            'Lägg ett spår längs en lista med punkter eller längs tokens senaste förflyttning.',
          check:
            'Bedöm en token efter att din Mod har ändrat dess kroppspoäng (Roll20 utlöser ingen händelse för det).',
          clear:
            'Ta bort blod från en sida, runt en token eller från alla sidor. Returnerar antalet.',
          count: 'Hur mycket blod som är registrerat på en sida.',
          isEnabled: 'Om blod är påslaget, för spelet eller för en sida.',
        },
      },
      upgrading: {
        heading: 'Om du kommer från version 0.8',
        points: [
          'Det finns inget skript att redigera. Bilder ingår, och mätaren för kroppspoäng är en inställning.',
          '!clearblood heter nu !blood clear, och det raderar blodet i stället för att flytta det till hörnet.',
          'För att ta bort blod som 0.8 lämnat kvar, använd !blood clear all --sweep.',
          'noblood och bloodcolor_ i SL-anteckningar fungerar fortfarande. Färgerna stämmer nu med sina namn.',
          'Pölar läggs en gång för varje fall, inte vid varje ändring på 0.',
        ],
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'Inget blod: kontrollera att Blod är på och att sidan är på, att tokenen har ett värde och ett maxvärde i mätaren för kroppspoäng och att Vilka som blöder omfattar den. !blood status visar vilken mätare som läses.',
          'Blod har lagts men syns inte: tryck på Lägg överst. Kartbilden kan ritas över blod som skapades innan någon öppnade sidan.',
          'För mycket blod: sänk taket, ställ in en livslängd eller sänk chanserna på kortet Mängder.',
          'Skada från en annan Mod lämnar inget blod: se till att Bevaka andra Mods ändringar av kroppspoäng är på och att tokenen finns på en sida där du eller spelarna är.',
          'Din egen bild nekas: den måste vara uppladdad till ditt Roll20-bibliotek. Bilder från Marketplace kan inte användas av Mods.',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Välj språk på kortet Inställningar eller med !blood config language följt av en kod.',
        switch: 'Klicka på en kod för att byta till det språket.',
        colLanguage: 'Språk',
        colNative: 'Eget namn',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Medverkande',
        original: 'Skapad av',
        thread: 'Forumtråd',
        patches: 'Rättningar i 0.8.1 och 0.8.2 av',
        maintainer: 'Version 1.0 av',
        support: 'Rapportera gärna problem på Roll20-forumet eller på GitHub.',
      },
      footer: 'Knappar för alla kommandon finns i handouten {deck}.',
    },
  };

  var localeTr = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Ayarlar',
      levels: 'Kan Seviyeleri',
      amounts: 'Kan Miktarları',
      images: 'Kan Görselleri',
      status: 'Blood and Honor - Durum',
      help: 'Blood and Honor - Komutlar',
    },
    menu: {
      blood: 'Kan',
      page: 'Bu sayfa: {page}',
      count: 'Bu sayfadaki kan',
    },
    sections: {
      clear: 'Kanı temizle',
      byHand: 'Seçili tokenlara kan bırak',
      selected: 'Seçili tokenlar için kurallar',
      setUp: 'Kurulum',
      general: 'Genel',
      hp: 'Can puanı',
      blood: 'Kan',
      limits: 'Sınırlar',
    },
    buttons: {
      on: 'Açık',
      off: 'Kapalı',
      turnOn: 'Aç',
      turnOff: 'Kapat',
      bloodOn: 'Kanı aç',
      bloodOff: 'Kanı kapat',
      pageOn: 'Sayfayı aç',
      pageOff: 'Sayfayı kapat',
      clearPage: 'Sayfayı temizle',
      clearSelected: 'Seçililerin çevresini temizle',
      clearAll: 'Tüm sayfaları temizle',
      cancel: 'İptal',
      undo: 'Sonuncuyu geri al',
      front: 'Öne getir',
      spatter: 'Sıçrama',
      pool: 'Kan gölü',
      trail: 'Kan izi',
      colour: 'Kan rengi',
      bleedOn: 'Kanar',
      bleedOff: 'Asla kanamaz',
      clearRule: 'Kuralları temizle',
      settings: 'Ayarlar',
      levels: 'Seviyeler',
      amounts: 'Miktarlar',
      images: 'Görseller',
      status: 'Durum',
      help: 'Yardım',
      menu: 'Menü',
      back: 'Geri',
      reset: 'Sıfırla',
      rebuild: 'Belgeleri yeniden oluştur',
      addLevel: 'Seviye ekle',
      replace: 'Değiştir',
      default: 'Orijinal',
      remove: 'Kaldır',
      addSelected: 'Seçilileri ekle',
      hideReady: 'Başlangıçta gizle',
    },
    prompts: {
      clearAll: 'Tüm sayfalardaki kan kaldırılsın mı?',
      amount: 'Kan miktarı',
      colour: 'Kan rengi',
      reset: 'Tüm ayarlar varsayılana döndürülsün mü?',
      percent: 'En yüksek can puanının bu yüzdesinde veya altında',
      address: 'Görsel adresi - seçili görseli kullanmak için boş bırakın',
      resetImages: 'Dokuz varsayılan görsele dönülsün mü?',
    },
    choices: {
      defaultColour: 'Varsayılan renk',
      hpBar: {
        auto: 'Otomatik',
        bar: 'Çubuk {bar}',
        autoNow: 'Otomatik (çubuk {bar})',
      },
      bleeders: {
        all: 'Herkes',
        players: 'Yalnızca oyuncular',
        npcs: "Yalnızca NPC'ler",
        selected: 'Yalnızca seçtiğiniz tokenlar',
      },
      poolOn: {
        zero: '0 can puanında',
        dead: 'DeathTracker öldü dediğinde',
      },
      minutes: '{n} dk',
      cells: '{n} kare',
    },
    colours: {
      red: 'Kırmızı',
      green: 'Yeşil',
      black: 'Siyah',
      blue: 'Mavi',
      purple: 'Mor',
      orange: 'Turuncu',
      yellow: 'Sarı',
      white: 'Beyaz',
    },
    amounts: {
      light: 'Hafif',
      moderate: 'Orta',
      heavy: 'Ağır',
      off: 'Kan yok',
    },
    amountFields: {
      min: 'Bir vuruşta en az sıçrama',
      max: 'Bir vuruşta en çok sıçrama',
      size: 'Sıçrama boyutu (token genişliğinin yüzdesi)',
      hit: 'Vuruşta kan çıkma olasılığı',
      move: 'Harekette iz bırakma olasılığı',
    },
    settings: {
      language: 'Dil',
      enabled: 'Kan',
      hpBar: 'Can puanı çubuğu',
      followBloodied: "DeathTracker'ın Kanlı eşiğinde başla",
      bleeders: 'Kimler kanar',
      spatter: 'Vurulunca sıçrama',
      trail: 'Hareket edince iz',
      pool: 'Düşünce kan gölü',
      trailSpacing: 'İz aralığı (kare)',
      trailMax: 'Bir harekette en çok damla',
      poolOn: 'Kan gölü ne zaman',
      pageCap: 'Bir sayfada en çok kan',
      lifetime: 'Kanın ömrü (dakika, 0 = kalıcı)',
      colour: 'Kan rengi',
      playersClear: 'Oyuncular kanı temizleyebilir',
      watch: "Diğer Mod'ların can puanı değişikliklerini izle",
      showReadyMessage: 'Başlangıçta hazır mesajını göster',
    },
    notes: {
      barDefault:
        'Otomatik: DeathTracker veya HealthColors çubuğu bulunamadı, bu yüzden çubuk 1 kullanılıyor.',
      barFrom: 'Otomatik: {mod} hangi çubuğu kullanıyorsa o.',
      needsDeathTracker: 'DeathTracker 1.0 veya üstü gerekir.',
      levels:
        'Bir token, can puanı bir seviyeye veya altına indiğinde kanar. Ulaşılan en düşük seviye miktarı belirler.',
      followBloodied: "İlk seviye DeathTracker'ın Kanlı eşiğinde başlar: %{percent}.",
      amounts: "Hafif, Orta ve Ağır'ın anlamı. Boyutlar token genişliğinin yüzdesidir.",
      images:
        'Bir görseli yapıştırdığınız adresle değiştirin ya da haritada tek bir görsel seçip adresi boş bırakarak Değiştir düğmesine basın.',
    },
    levels: {
      row: 'Seviye {n}',
      pool: 'Kan gölü',
      poolAt: '0 can puanında',
      line: '%{percent} veya altında: {amount}',
    },
    images: {
      default: 'varsayılan',
      replaced: 'değiştirildi',
      off: 'kapalı',
      extra: {
        spatter: 'Ek sıçrama görselleri',
        pool: 'Ek kan gölü görselleri',
      },
      none: 'Yok.',
      inUse: 'Kullanılan görseller: {spatters} sıçrama, {pools} kan gölü.',
    },
    status: {
      unnamedPage: 'Adsız sayfa',
      unnamed: 'Adsız token',
      fromSetting: 'sizin ayarınız',
      fromDefault: 'varsayılan',
      bar: 'Çubuk {bar} (kaynak: {from})',
      counts: 'Sayfalara göre kan',
      countsNote:
        'Her sayfadaki kan görsellerinin sayısı. Bir sayfada en çok {cap} tane tutulur; en eskiler önce kaldırılır.',
      noBlood: 'Hiçbir yerde kan yok.',
      pagesOff: 'Kapatılan sayfalar: {pages}',
      mods: "Bulunan diğer Mod'lar",
      noMods: 'Yok.',
    },
    help: {
      menu: 'Menüyü açar.',
      onOff: 'Kanı tüm oyun için açar veya kapatır.',
      page: 'Kanı bulunduğunuz sayfa için açar veya kapatır.',
      clear:
        'Kanı kaldırır: sayfanızda (varsayılan), seçili tokenların çevresinde veya tüm sayfalarda. --sweep, kaydı kaybolmuş kanı ve 0.8 sürümünden kalan kanı da kaldırır.',
      undo: 'Son vuruşun veya hareketin kanını kaldırır.',
      front: 'Sayfanızdaki kanı yeniden harita görselinin önüne getirir.',
      spatter: 'Seçili her tokenın olduğu yere bir sıçrama bırakır.',
      pool: 'Seçili her tokenın altına bir kan gölü bırakır.',
      trail: 'Seçili her tokenın son hareketi boyunca bir iz bırakır.',
      setColour:
        'Seçili tokenların karakterlerinin kan rengini ayarlar: red, green, black, blue, purple, orange, yellow, white veya #3a7d2c gibi bir hex renk.',
      setBleed:
        'Seçili tokenların karakterlerinin kanamasını ya da asla kanamamasını sağlar. Kimler kanar ayarı Yalnızca seçtiğiniz tokenlar ise tokenlar bu şekilde seçilir.',
      setClear: 'Seçili tokenların karakterlerinin renk ve kanama kurallarını kaldırır.',
      level: 'Bir kan seviyesini değiştirir: en yüksek can puanının yüzdesi ve kan miktarı.',
      levelManage: 'Seviye ekler, bir seviyeyi kaldırır veya varsayılan seviyelere döner.',
      amount:
        'Bir miktarın ne anlama geldiğini ayarlar: bir vuruşta en az ve en çok sıçrama (1-5), token genişliğinin yüzdesi olarak boyut (25-300), vuruşta kan olasılığı ve harekette iz olasılığı (0-100).',
      amountReset: 'Varsayılan miktarlara döner.',
      imageSet:
        'Dokuz varsayılan görselden birini (spatter1 - spatter6, pool1 - pool3) değiştirir, eski haline getirir veya kapatır. Adres verilmezse seçili görsel kullanılır.',
      imageAdd: 'Bir adresten veya seçili görsellerden ek görseller ekler.',
      imageManage: 'Görselleri gösterir, bir ek görseli kaldırır veya dokuz varsayılana döner.',
      config: 'Ayarları gösterir veya birini değiştirir.',
      configReset: 'Tüm ayarları varsayılana döndürür.',
      status:
        "Her sayfadaki kanı, seviyeleri, can puanı çubuğunu ve bulunan diğer Mod'ları gösterir.",
      journal: 'Help ve Komut Paneli belgelerini yeniden oluşturur.',
      help: 'Bu listeyi gösterir.',
      ids: 'Tokenları seçmek yerine kimlikleriyle belirtmek için komuta --ids id1,id2 ekleyin.',
    },
    messages: {
      readyHint:
        'Tokenlar yaralandıkça haritada kendiliğinden kan belirir. Menü için <code>{command}</code> yazın. Hiçbir ayar yapmanız gerekmez.',
      noImages:
        'Blood and Honor için kullanılacak görsel yok: tüm görseller kapalı. !blood image list komutunu açıp en az birini eski haline getirin.',
      cleared: 'Kaldırılan kan: {count}.',
      undone: 'Kaldırılan kan: {count}.',
      nothingToUndo: 'Geri alınacak bir şey yok.',
      front: 'Öne getirilen kan: {count}.',
      ruleCleared: 'Şunlar için kurallar temizlendi: {names}.',
      bleedOn: 'Artık kanar: {names}.',
      bleedOff: 'Artık asla kanamaz: {names}.',
      colourSet: '{names} için kan rengi: {colour}.',
      colourDefault: 'Artık varsayılan kan rengini kullanıyor: {names}.',
      levelsReset: 'Kan seviyeleri varsayılana döndü.',
      levelAdded: 'Seviye eklendi: %{percent} veya altında, {amount}.',
      levelRemoved: 'Seviye {n} kaldırıldı.',
      levelSet: 'Seviye ayarlandı: %{percent} veya altında, {amount}.',
      amountsReset: 'Kan miktarları varsayılana döndü.',
      amountSet:
        '{name}: {min} ile {max} arası sıçrama, boyut %{size}, vuruşta %{hit}, harekette %{move}.',
      imagesReset: 'Dokuz varsayılan görsele dönüldü.',
      imageDefault: '{slot} varsayılan görseline döndü.',
      imageOff: '{slot} kapatıldı.',
      imageSet: '{slot} artık sizin görselinizi kullanıyor.',
      imagesAdded: 'Eklenen görsel: {count}.',
      imageRemoved: 'Görsel kaldırıldı.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Tüm ayarlar varsayılana döndü.',
      journalRebuilt: '{help} ve {deck} belgeleri yeniden oluşturuldu.',
    },
    ready: {
      body: 'Blood and Honor {version} hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    errors: {
      hint: 'Komutlar için !blood help yazın.',
      gmOnly: 'Bu komutu yalnızca GM kullanabilir.',
      noTokens: 'Önce bir veya daha fazla token seçin.',
      onOrOff: 'on veya off yazın.',
      badScope: 'page, selected veya all yazın.',
      badAmountName: '{name} bir miktar değil. light, moderate veya heavy kullanın.',
      badSet: 'set colour, set bleed veya set clear kullanın.',
      badColour:
        '{colour} bir renk değil. red, green, black, blue, purple, orange, yellow, white veya bir hex renk kullanın.',
      unknownCommand: 'Bilinmeyen komut: {command}.',
      levelsFull: 'En fazla {max} seviye olabilir.',
      badLevel:
        'Bir seviye için 1 ile 100 arasında bir yüzde ve bir miktar gerekir: light, moderate, heavy veya off.',
      levelExists: '%{percent} değerinde zaten bir seviye var.',
      noSuchLevel: 'Seviye {n} yok.',
      lastLevel: 'Son seviye kaldırılamaz. Bunun yerine miktarını off yapın.',
      badAmount:
        'Değiştirilmedi. Sıçrama: 1 ile 5 arası, en az değer en çok değeri geçemez. Boyut: 25 ile 300 arası. Olasılıklar: 0 ile 100 arası. Yalnızca tam sayılar.',
      badSlot: '{slot} bir görsel yuvası değil. spatter1 - spatter6 veya pool1 - pool3 kullanın.',
      selectOneImage: 'Haritada tek bir görsel seçin veya bir görsel adresi verin.',
      badAddress:
        'Bu görsel kullanılamaz. Bir Roll20 kitaplığına yüklenmiş bir görsel olmalıdır (Marketplace görseli veya başka bir siteden görsel olamaz).',
      badKind: 'spatter veya pool yazın.',
      selectImages: 'Haritada bir veya daha fazla görsel seçin ya da bir görsel adresi verin.',
      imagesFull: 'Bu türden daha fazla görsele yer yok.',
      imageDuplicate: 'Bu görsel zaten listede.',
      noSuchImage: 'O listede {n} numaralı görsel yok.',
      unknownSetting: 'Bilinmeyen ayar: {setting}.',
      settingRejected: '{value}, {setting} için geçerli bir değer değil.',
    },
    deck: {
      subtitle: 'Komut Paneli',
      menuTitle: 'Menü',
      menuDesc: 'Menü, her sayfada ne olduğu, ayarlar ve yardım.',
      switchTitle: 'Anahtarlar',
      switchDesc: 'Tüm oyun için veya bulunduğunuz sayfa için kan.',
      clearTitle: 'Temizle',
      clearDesc: 'Sayfanızdaki veya seçili tokenların çevresindeki kanı kaldırın.',
      byHandTitle: 'Elle kan bırak',
      byHandDesc: 'Önce tokenları seçin. İz, son hareketi takip eder.',
      selectedTitle: 'Seçili tokenlar',
      selectedDesc: 'Seçili tokenların karakterleri için kurallar.',
      toolsTitle: 'Kurulum',
      toolsDesc: 'Kan seviyeleri, miktarlar, görseller ve belgeler.',
      footer: 'Tüm yönergeler {help} belgesindedir.',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Savaş sürerken haritada kan',
      overview: {
        heading: 'Genel bakış',
        body: 'Blood and Honor, hiçbir komut gerekmeden haritada kan bırakır: yaralı bir token vurulduğunda bir sıçrama, hareket ettiğinde bir iz, can puanı 0 olduğunda da bir kan gölü. Kan, Harita katmanındaki sıradan görsellerden oluşur; bu yüzden siz temizleyene kadar döküldüğü yerde kalır.',
      },
      quickStart: {
        heading: 'Hızlı başlangıç',
        steps: [
          "Mod'u kurun. Varsayılan kan görselleri birlikte gelir; düzenlemeniz gereken bir şey yoktur.",
          'Can puanını, en yüksek değeri tanımlı bir token çubuğunda tutun. Otomatik ayarında DeathTracker veya HealthColors hangi çubuğu kullanıyorsa o izlenir; ikisi de yoksa çubuk 1.',
          'Bir tokenın can puanını yarıya veya altına düşürün, kan belirir. Hareket ettirin, iz bırakır. 0 yapın, kan gölü bırakır.',
          'Menü için !blood yazın: buradan kanı temizleyebilir, kimlerin kanayacağını, seviyeleri, renkleri ve görselleri ayarlayabilirsiniz.',
        ],
      },
      bleeding: {
        heading: 'Ne kanar ve ne zaman',
        points: [
          'Yalnızca Token katmanında bulunan, can puanı değeri ve en yüksek değeri olan tokenlar kanar. Boş bir çubuk asla 0 sayılmaz.',
          'Sıçrama: can puanı düştü ve token bir kan seviyesinde. Vuruş ne kadar büyükse sıçrama da o kadar büyük olur.',
          'İz: token bir kan seviyesindeyken hareket etti. Damlalar, ara noktalar dahil, izlediği yolu takip eder.',
          "Kan gölü: can puanı 0'ın üstünden 0'a veya altına indi; her düşüş için bir kez. DeathTracker ile kan gölü token ölene kadar bekleyebilir.",
          "Kimlerin kanayacağını Kimler kanar ayarı belirler: herkes, yalnızca oyuncular, yalnızca NPC'ler veya yalnızca sizin seçtiğiniz tokenlar.",
          'İlk seviyenin üstüne iyileştirilen bir tokenın kanaması durur. Can puanı 0 olan bir token iz bırakmaz.',
          'Kan lekelerinin boyutu tokena göre ayarlanır: Büyük bir yaratık daha büyük lekeler bırakır.',
        ],
      },
      levels: {
        heading: 'Kan seviyeleri ve miktarları',
        points: [
          "Bir seviye, en yüksek can puanının bir oranı ile bir kan miktarından oluşur. Varsayılanlar: %50 veya altında Hafif, %30'da Orta, %10'da Ağır ve 0'da kan gölü.",
          'Seviyeleri (bir ile beş arası) Seviyeler kartından veya !blood level ile değiştirin, ekleyin ya da kaldırın.',
          'Hafif, Orta ve Ağır da ayarlanabilir: bir vuruşun kaç sıçrama verdiği, boyutları, vuruşta kan olasılığı ve harekette iz olasılığı. Miktarlar kartına veya !blood amount komutuna bakın.',
          "DeathTracker kuruluysa ilk seviye DeathTracker'ın Kanlı eşiğinde başlayabilir.",
        ],
      },
      clearing: {
        heading: 'Kanı temizleme',
        points: [
          'Sayfayı temizle, bulunduğunuz sayfadaki kanı kaldırır. Seçililerin çevresini temizle, seçili tokenların yakınındaki kanı kaldırır. Tüm sayfaları temizle her şeyi kaldırır.',
          'Sonuncuyu geri al, son vuruşun veya hareketin kanını kaldırır.',
          'Her sayfanın bir üst sınırı vardır (varsayılan 150). Sınır aşılınca önce en eski iz damlaları, sonra sıçramalar, en son da kan gölleri kaldırılır.',
          'Dakika cinsinden bir ömür ayarlanabilir; süre dolunca kan kendiliğinden kaybolur.',
          'Elle sildiğiniz kanı Mod artık takip etmez. Kan, herhangi bir harita görseli gibi taşınabilir, yeniden boyutlandırılabilir ve döndürülebilir.',
          'Ayarlarda izin vermediğiniz sürece oyuncular kanı temizleyemez; izin verirseniz !blood clear bulundukları sayfada çalışır.',
          'Combat Encounter Director 1.0.3 ve üstü, bir sayfayı sıfırladığında veya bir karşılaşma yüklediğinde kanı temizleyebilir.',
        ],
      },
      rules: {
        heading: 'Bir karakter için renkler ve kurallar',
        points: [
          'Varsayılan kan rengi bir ayardır: red, green, black, blue, purple, orange, yellow, white veya herhangi bir hex renk.',
          'Bir kural koymak için tokenları seçip Kan rengi, Kanar veya Asla kanamaz düğmesini kullanın. Kural karakterde saklanır, böylece bir canavarın her kopyası ona uyar. Karakteri olmayan bir token kendi kuralını saklar.',
          '0.8 sürümünün bir tokenın GM notlarına yazılan sözcükleri hâlâ çalışır: noblood ve ardından bir renk adı gelen bloodcolor_.',
          'Kasaba veya dünya haritası gibi kan istemediğiniz yerlerde sayfayı kapatın.',
          'İz, yaralı bir yaratığın nereye gittiğini gösterir. Bu, gizli bir canavarı ele verecekse Kimler kanar ayarını Yalnızca oyuncular yapın veya sayfayı kapatın.',
        ],
      },
      images: {
        heading: 'Görseller',
        points: [
          'Altı sıçrama görseli ve üç kan gölü görseli birlikte gelir. İzler sıçrama görsellerini kullanır.',
          'Her leke yerleştirilirken rastgele bir açıyla döndürülür, böylece aynı görsel her seferinde farklı görünür.',
          'Dokuz görselin her biri, Görseller kartından veya !blood image set ile kendi görselinizle değiştirilebilir, eski haline getirilebilir veya kapatılabilir.',
          'Kendi çiziminizi kullanmak için haritaya sürükleyin, seçin ve adresi boş bırakarak Değiştir düğmesine basın. Ek görseller de aynı şekilde Seçilileri ekle ile eklenebilir.',
          "Yalnızca bir Roll20 kitaplığına yüklenmiş görseller kullanılabilir. Roll20, Mod'ların Marketplace görsellerini yerleştirmesine izin vermez.",
          'Kırmızı kan, kırmızı görselleri olduğu gibi kullanır. Diğer renkler, renklendirilen koyu gri bir takım kullanır. Kendi görseliniz her renk için kullanılır ve renk ona ton olarak uygulanır.',
        ],
      },
      otherMods: {
        heading: "Diğer Mod'larla birlikte çalışma",
        points: [
          'DeathTracker 1.0 veya üstü: Otomatik ayarında aynı can puanı çubuğu kullanılır; ilk kan seviyesi onun Kanlı eşiğini izleyebilir; kan gölü de DeathTracker bir tokenı ölü olarak işaretlediğinde bırakılabilir (bir oyuncu karakteri için üç başarısız ölüm kurtarma atışından sonra).',
          'HealthColors: DeathTracker kurulu değilse Otomatik ayarında onun can puanı çubuğu kullanılır. HealthColors tokenı renklendirir, DeathTracker onu işaretler, Blood and Honor ise zemini kana bular.',
          'TokenMod ve SmartAoE: değiştirdikleri can puanları ve hareketler anında görülür.',
          "AlterBars ve bir çubuğu haber vermeden değiştiren diğer Mod'lar: oyuncuların veya GM'in bulunduğu sayfalardaki tokenların can puanlarına, her Mod komutundan kısa süre sonra yeniden bakılır. Bu, ayarlardan kapatılabilir.",
          'Combat Encounter Director 1.0.3 veya üstü: sayfa sıfırlama ve karşılaşma yükleme kanı temizleyebilir.',
        ],
      },
      commands: {
        heading: 'Komutlar',
        intro: 'Tüm komutlar GM içindir. Menüdeki her düğme bunlardan birini çalıştırır.',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        intro:
          'Ayarları Ayarlar kartından ya da !blood config ve ardından ayarın adı ile bir değer yazarak değiştirin. Oyun başlamadan önce Mod sayfasından da ayarlanabilirler.',
        colKey: 'Ayar',
        colDesc: 'Ne yapar',
        rows: {
          language: 'Menülerin, iletilerin ve belgelerin dili.',
          enabled: 'Tüm otomatik kan için ana anahtar.',
          hpBar:
            "Can puanını tutan çubuk: auto, 1, 2 veya 3. auto önce DeathTracker'ı, sonra HealthColors'ı izler; ikisi de yoksa çubuk 1'i kullanır.",
          followBloodied:
            "Açık: ilk kan seviyesi DeathTracker'ın Kanlı eşiğinde başlar. DeathTracker gerekir.",
          bleeders:
            'Kimler kanar: all, players, npcs veya selected (yalnızca set bleed on ile işaretlenmiş tokenlar).',
          spatter: 'Bir kan seviyesindeki token vurulduğunda sıçramalar.',
          trail: 'Bir kan seviyesindeki token hareket ettiğinde izler.',
          pool: 'Bir tokenın can puanı 0 olduğunda bir kan gölü.',
          trailSpacing:
            'Bir hareket boyunca damlalar arasındaki kare sayısı (1 ile 10 arası). Ağır kanama bunu yarıya indirir.',
          trailMax: 'Bir harekette en çok damla (1 ile 20 arası).',
          poolOn:
            'Kan gölünün ne zaman bırakılacağı: zero (0 can puanında) veya dead (DeathTracker tokenı ölü olarak işaretlediğinde).',
          pageCap: 'Bir sayfada en çok kan görseli (10 ile 500 arası). Önce en eskiler kaldırılır.',
          lifetime:
            'Kan kendiliğinden kaybolmadan önce geçecek dakika (0 ile 1440 arası). 0, kanın temizlenene kadar kalması demektir.',
          colour: 'Varsayılan kan rengi: bir renk adı veya bir hex renk.',
          playersClear: 'Oyuncuların kendi sayfalarındaki kanı temizleyip temizleyemeyeceği.',
          watch: "Bildirmeyen Mod'ların yaptığı can puanı değişikliklerini arar.",
          levels: 'En yüksek can puanının oranına göre kan seviyeleri. Bkz. !blood level.',
          amounts: "Hafif, Orta ve Ağır'ın anlamı. Bkz. !blood amount.",
          images: 'Dokuz varsayılan görsel ve varsa ek görseller. Bkz. !blood image.',
          showReadyMessage:
            "Mod her başladığında GM'e menü, Yardım, Ayarlar ve Başlangıçta gizle düğmeleri olan bir kartın fısıldanıp fısıldanmayacağı. Varsayılan olarak kapalı.",
        },
      },
      api: {
        heading: "Diğer Mod'lar için",
        intro:
          "Diğer Mod'lar bunları BloodAndHonor nesnesi üzerinden çağırabilir. Hiçbiri hata fırlatmaz: hatalı bir bağımsız değişken null, boş bir liste veya 0 döndürür.",
        colFunction: 'İşlev',
        colDesc: 'Ne yapar',
        rows: {
          spatter:
            'Bir tokenın olduğu yere hemen bir sıçrama bırakır. Boyut, token genişliğinin yüzdesidir. Görseli döndürür.',
          pool: 'Bir tokenın altına hemen bir kan gölü bırakır. Görseli döndürür.',
          trail: 'Bir nokta listesi boyunca veya tokenın son hareketi boyunca bir iz bırakır.',
          check:
            "Mod'unuz can puanını değiştirdikten sonra bir tokenı değerlendirir (Roll20 bunun için olay üretmez).",
          clear:
            'Bir sayfadaki, bir tokenın çevresindeki veya tüm sayfalardaki kanı kaldırır. Sayıyı döndürür.',
          count: 'Bir sayfada ne kadar kan kayıtlı olduğu.',
          isEnabled: 'Kanın oyun için veya bir sayfa için açık olup olmadığı.',
        },
      },
      upgrading: {
        heading: '0.8 sürümünden geçiş',
        points: [
          'Düzenlenecek bir betik yok. Görseller birlikte gelir ve can puanı çubuğu bir ayardır.',
          '!clearblood artık !blood clear oldu ve kanı köşeye taşımak yerine siler.',
          "0.8'den kalan kanı kaldırmak için !blood clear all --sweep kullanın.",
          'GM notlarındaki noblood ve bloodcolor_ hâlâ çalışır. Renkler artık adlarıyla eşleşiyor.',
          'Kan gölleri, 0 değerindeki her değişiklikte değil, her düşüş için bir kez bırakılır.',
        ],
      },
      troubleshooting: {
        heading: 'Sorun giderme',
        points: [
          'Kan yok: Kan ayarının ve sayfanın açık olduğunu, tokenın can puanı çubuğunda bir değer ve bir en yüksek değer bulunduğunu ve Kimler kanar ayarının onu kapsadığını denetleyin. !blood status hangi çubuğun okunduğunu gösterir.',
          'Kan bırakıldı ama görünmüyor: Öne getir düğmesine basın. Harita görseli, sayfayı kimse açmadan önce oluşturulan kanın üstüne çizilebilir.',
          'Çok fazla kan: üst sınırı düşürün, bir ömür ayarlayın veya Miktarlar kartında olasılıkları düşürün.',
          "Başka bir Mod'un verdiği hasar kan bırakmıyor: Diğer Mod'ların can puanı değişikliklerini izle ayarının açık olduğundan ve tokenın sizin veya oyuncuların bulunduğu bir sayfada olduğundan emin olun.",
          "Kendi görseliniz reddediliyor: Roll20 kitaplığınıza yüklenmiş olmalıdır. Marketplace görselleri Mod'lar tarafından kullanılamaz.",
        ],
      },
      languages: {
        heading: 'Diller',
        body: 'Dili Ayarlar kartından ya da !blood config language ve ardından bir kod yazarak seçin.',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colLanguage: 'Dil',
        colNative: 'Kendi adı',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Emeği geçenler',
        original: 'Oluşturan',
        thread: 'Forum başlığı',
        patches: '0.8.1 ve 0.8.2 düzeltmeleri:',
        maintainer: '1.0 sürümü:',
        support: "Lütfen sorunları Roll20 forumunda veya GitHub'da bildirin.",
      },
      footer: 'Her komutun düğmesi {deck} belgesindedir.',
    },
  };

  var localeUk = {
    titles: {
      menu: 'Blood and Honor',
      settings: 'Blood and Honor - Налаштування',
      levels: 'Рівні крові',
      amounts: 'Кількість крові',
      images: 'Зображення крові',
      status: 'Blood and Honor - Стан',
      help: 'Blood and Honor - Команди',
    },
    menu: {
      blood: 'Кров',
      page: 'Ця сторінка: {page}',
      count: 'Крові на цій сторінці',
    },
    sections: {
      clear: 'Прибрати кров',
      byHand: 'Додати кров біля вибраних токенів',
      selected: 'Правила для вибраних токенів',
      setUp: 'Налаштування',
      general: 'Загальне',
      hp: 'Хіти',
      blood: 'Кров',
      limits: 'Обмеження',
    },
    buttons: {
      on: 'Увімк.',
      off: 'Вимк.',
      turnOn: 'Увімкнути',
      turnOff: 'Вимкнути',
      bloodOn: 'Увімкнути кров',
      bloodOff: 'Вимкнути кров',
      pageOn: 'Увімкнути сторінку',
      pageOff: 'Вимкнути сторінку',
      clearPage: 'Очистити сторінку',
      clearSelected: 'Очистити біля вибраних',
      clearAll: 'Очистити всі сторінки',
      cancel: 'Скасувати',
      undo: 'Скасувати останнє',
      front: 'На передній план',
      spatter: 'Бризки',
      pool: 'Калюжа',
      trail: 'Слід',
      colour: 'Колір крові',
      bleedOn: 'Кровоточить',
      bleedOff: 'Ніколи не кровоточить',
      clearRule: 'Скинути правила',
      settings: 'Налаштування',
      levels: 'Рівні',
      amounts: 'Кількість',
      images: 'Зображення',
      status: 'Стан',
      help: 'Довідка',
      menu: 'Меню',
      back: 'Назад',
      reset: 'Скинути',
      rebuild: 'Перестворити роздаткові матеріали',
      addLevel: 'Додати рівень',
      replace: 'Змінити',
      default: 'Типове',
      remove: 'Вилучити',
      addSelected: 'Додати вибране',
      hideReady: 'Не показувати при запуску',
    },
    prompts: {
      clearAll: 'Прибрати кров на всіх сторінках?',
      amount: 'Кількість крові',
      colour: 'Колір крові',
      reset: 'Повернути всі налаштування до стандартних?',
      percent: 'На цьому % максимуму хітів або нижче',
      address: 'Адреса зображення — порожня означає вибране зображення',
      resetImages: "Повернутися до дев'яти стандартних зображень?",
    },
    choices: {
      defaultColour: 'Стандартний колір',
      hpBar: {
        auto: 'Авто',
        bar: 'Смужка {bar}',
        autoNow: 'Авто (смужка {bar})',
      },
      bleeders: {
        all: 'Усі',
        players: 'Лише гравці',
        npcs: 'Лише NPC',
        selected: 'Лише обрані токени',
      },
      poolOn: {
        zero: 'На 0 хітів',
        dead: 'Коли DeathTracker позначає мертвим',
      },
      minutes: '{n} хв',
      cells: '{n} кл.',
    },
    colours: {
      red: 'Червоний',
      green: 'Зелений',
      black: 'Чорний',
      blue: 'Синій',
      purple: 'Фіолетовий',
      orange: 'Помаранчевий',
      yellow: 'Жовтий',
      white: 'Білий',
    },
    amounts: {
      light: 'Легка',
      moderate: 'Помірна',
      heavy: 'Сильна',
      off: 'Без крові',
    },
    amountFields: {
      min: 'Найменше бризок за удар',
      max: 'Найбільше бризок за удар',
      size: 'Розмір бризок (% ширини токена)',
      hit: 'Шанс крові від удару',
      move: 'Шанс сліду під час руху',
    },
    settings: {
      language: 'Мова',
      enabled: 'Кров',
      hpBar: 'Смужка хітів',
      followBloodied: 'Починати з порога «Закривавлений» у DeathTracker',
      bleeders: 'Хто кровоточить',
      spatter: 'Бризки від удару',
      trail: 'Слід під час руху',
      pool: 'Калюжа після падіння',
      trailSpacing: 'Крок сліду (клітинки)',
      trailMax: 'Найбільше крапель за один рух',
      poolOn: 'Коли додавати калюжу',
      pageCap: 'Найбільше крові на сторінці',
      lifetime: 'Час життя крові (хвилини, 0 = назавжди)',
      colour: 'Колір крові',
      playersClear: 'Гравці можуть прибирати кров',
      watch: 'Стежити за змінами хітів від інших Модів',
      showReadyMessage: 'Показувати повідомлення про готовність при запуску',
    },
    notes: {
      barDefault:
        'Авто: смужку DeathTracker або HealthColors не знайдено, тому використовується смужка 1.',
      barFrom: 'Авто: смужка, яку використовує {mod}.',
      needsDeathTracker: 'Потрібен DeathTracker 1.0 або новіший.',
      levels:
        'Токен кровоточить, коли його хіти на рівні або нижче. Кількість визначає найнижчий досягнутий рівень.',
      followBloodied:
        'Перший рівень починається з порога «Закривавлений» у DeathTracker: {percent}%.',
      amounts: 'Що означають Легка, Помірна та Сильна. Розміри вказано у відсотках ширини токена.',
      images:
        'Замініть зображення вставленою адресою або виберіть одне зображення на мапі й натисніть «Змінити», залишивши адресу порожньою.',
    },
    levels: {
      row: 'Рівень {n}',
      pool: 'Калюжа',
      poolAt: 'на 0 хітів',
      line: '{percent}% або нижче: {amount}',
    },
    images: {
      default: 'стандартне',
      replaced: 'замінено',
      off: 'вимкнено',
      extra: {
        spatter: 'Додаткові зображення бризок',
        pool: 'Додаткові зображення калюж',
      },
      none: 'Немає.',
      inUse: 'Зображень у вжитку: бризок — {spatters}, калюж — {pools}.',
    },
    status: {
      unnamedPage: 'Сторінка без назви',
      unnamed: 'Токен без назви',
      fromSetting: 'ваше налаштування',
      fromDefault: 'стандартне значення',
      bar: 'Смужка {bar} (джерело: {from})',
      counts: 'Кров за сторінками',
      countsNote:
        'Кількість зображень крові на кожній сторінці. На сторінці зберігається не більше {cap}; найстаріші видаляються першими.',
      noBlood: 'Крові ніде немає.',
      pagesOff: 'Вимкнені сторінки: {pages}',
      mods: 'Знайдені інші Моди',
      noMods: 'Немає.',
    },
    help: {
      menu: 'Відкрити меню.',
      onOff: 'Увімкнути або вимкнути кров для всієї гри.',
      page: 'Увімкнути або вимкнути кров для сторінки, на якій ви перебуваєте.',
      clear:
        'Прибрати кров: на вашій сторінці (стандартно), біля вибраних токенів або на всіх сторінках. --sweep також прибирає кров, запис про яку втрачено, і кров, що лишилася від версії 0.8.',
      undo: 'Прибрати кров від останнього удару чи руху.',
      front: 'Повернути кров на вашій сторінці поверх зображення мапи.',
      spatter: 'Додати бризки біля кожного вибраного токена.',
      pool: 'Додати калюжу під кожним вибраним токеном.',
      trail: 'Додати слід уздовж останнього руху кожного вибраного токена.',
      setColour:
        'Задати колір крові персонажів вибраних токенів: red, green, black, blue, purple, orange, yellow, white або hex-колір, наприклад #3a7d2c.',
      setBleed:
        'Зробити так, щоб персонажі вибраних токенів кровоточили або ніколи не кровоточили. Якщо «Хто кровоточить» має значення «Лише обрані токени», саме так їх і обирають.',
      setClear: 'Скинути правила кольору та кровотечі персонажів вибраних токенів.',
      level: 'Змінити рівень крові: його відсоток від максимуму хітів і кількість.',
      levelManage: 'Додати рівень, вилучити рівень або повернутися до стандартних рівнів.',
      amount:
        'Задати, що означає кількість: найменше й найбільше бризок за удар (1-5), розмір у відсотках ширини токена (25-300), шанс крові від удару та шанс сліду під час руху (0-100).',
      amountReset: 'Повернутися до стандартних кількостей.',
      imageSet:
        "Змінити одне з дев'яти стандартних зображень (від spatter1 до spatter6, від pool1 до pool3), відновити його або вимкнути. Якщо адресу не вказано, береться вибране зображення.",
      imageAdd: 'Додати ще зображення за адресою або з вибраних зображень.',
      imageManage:
        "Показати зображення, вилучити додаткове зображення або повернутися до дев'яти стандартних.",
      config: 'Показати налаштування або змінити одне з них.',
      configReset: 'Повернути всі налаштування до стандартних.',
      status: 'Показати кров на кожній сторінці, рівні, смужку хітів і знайдені інші Моди.',
      journal: 'Перестворити роздаткові матеріали Help і Панель команд.',
      help: 'Показати цей список.',
      ids: 'Додайте до команди --ids id1,id2, щоб указати токени, не вибираючи їх.',
    },
    messages: {
      readyHint:
        'Кров з’являється на мапі, коли токени зазнають поранень. Введіть <code>{command}</code>, щоб відкрити меню. Налаштовувати нічого не потрібно.',
      noImages:
        'Blood and Honor не має зображень для використання: усі зображення вимкнено. Відкрийте !blood image list і відновіть хоча б одне.',
      cleared: 'Прибрано крові: {count}.',
      undone: 'Прибрано крові: {count}.',
      nothingToUndo: 'Немає чого скасовувати.',
      front: 'Перенесено на передній план: {count}.',
      ruleCleared: 'Правила скинуто для: {names}.',
      bleedOn: 'Тепер кровоточать: {names}.',
      bleedOff: 'Тепер ніколи не кровоточать: {names}.',
      colourSet: 'Колір крові для {names}: {colour}.',
      colourDefault: 'Тепер зі стандартним кольором крові: {names}.',
      levelsReset: 'Рівні крові повернуто до стандартних.',
      levelAdded: 'Рівень додано: {percent}% або нижче, {amount}.',
      levelRemoved: 'Рівень {n} вилучено.',
      levelSet: 'Рівень задано: {percent}% або нижче, {amount}.',
      amountsReset: 'Кількості крові повернуто до стандартних.',
      amountSet:
        '{name}: бризок від {min} до {max}, розмір {size}%, {hit}% від удару, {move}% під час руху.',
      imagesReset: "Повернуто дев'ять стандартних зображень.",
      imageDefault: '{slot} знову має стандартне зображення.',
      imageOff: '{slot} вимкнено.',
      imageSet: '{slot} тепер використовує ваше зображення.',
      imagesAdded: 'Додано зображень: {count}.',
      imageRemoved: 'Зображення вилучено.',
      settingChanged: '{setting}: {value}.',
      resetDone: 'Усі налаштування повернуто до стандартних.',
      journalRebuilt: 'Роздаткові матеріали {help} і {deck} перестворено.',
    },
    ready: {
      body: 'Blood and Honor {version} готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    errors: {
      hint: 'Введіть !blood help, щоб побачити команди.',
      gmOnly: 'Цю команду може використовувати лише Майстер.',
      noTokens: 'Спершу виберіть один або кілька токенів.',
      onOrOff: 'Вкажіть on або off.',
      badScope: 'Вкажіть page, selected або all.',
      badAmountName: '{name} не є кількістю. Використовуйте light, moderate або heavy.',
      badSet: 'Використовуйте set colour, set bleed або set clear.',
      badColour:
        '{colour} не є кольором. Використовуйте red, green, black, blue, purple, orange, yellow, white або hex-колір.',
      unknownCommand: 'Невідома команда: {command}.',
      levelsFull: 'Рівнів може бути не більше ніж {max}.',
      badLevel: 'Рівню потрібен відсоток від 1 до 100 і кількість: light, moderate, heavy або off.',
      levelExists: 'Рівень на {percent}% уже існує.',
      noSuchLevel: 'Рівня {n} немає.',
      lastLevel: 'Останній рівень не можна вилучити. Натомість задайте йому кількість off.',
      badAmount:
        'Не змінено. Бризки: від 1 до 5, найменше не більше за найбільше. Розмір: від 25 до 300. Шанси: від 0 до 100. Лише цілі числа.',
      badSlot:
        '{slot} не є слотом зображення. Використовуйте від spatter1 до spatter6 або від pool1 до pool3.',
      selectOneImage: 'Виберіть одне зображення на мапі або вкажіть адресу зображення.',
      badAddress:
        'Це зображення не можна використати. Воно має бути завантажене до бібліотеки Roll20 (не з Marketplace і не з іншого сайту).',
      badKind: 'Вкажіть spatter або pool.',
      selectImages: 'Виберіть одне або кілька зображень на мапі або вкажіть адресу зображення.',
      imagesFull: 'Для зображень цього виду більше немає місця.',
      imageDuplicate: 'Це зображення вже є у списку.',
      noSuchImage: 'У цьому списку немає зображення {n}.',
      unknownSetting: 'Невідоме налаштування: {setting}.',
      settingRejected: '{value} не є припустимим значенням для {setting}.',
    },
    deck: {
      subtitle: 'Панель команд',
      menuTitle: 'Меню',
      menuDesc: 'Меню, що є на кожній сторінці, налаштування та довідка.',
      switchTitle: 'Перемикачі',
      switchDesc: 'Кров для всієї гри або для сторінки, на якій ви перебуваєте.',
      clearTitle: 'Очищення',
      clearDesc: 'Прибрати кров зі своєї сторінки або біля вибраних токенів.',
      byHandTitle: 'Додати кров вручну',
      byHandDesc: 'Спершу виберіть токени. Слід іде за останнім рухом.',
      selectedTitle: 'Вибрані токени',
      selectedDesc: 'Правила для персонажів вибраних токенів.',
      toolsTitle: 'Налаштування',
      toolsDesc: 'Рівні крові, кількості, зображення та роздаткові матеріали.',
      footer: 'Повні інструкції — у роздатковому матеріалі {help}.',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Кров на мапі, поки триває бій',
      overview: {
        heading: 'Огляд',
        body: 'Blood and Honor сам залишає кров на мапі, без жодних команд: бризки, коли по пораненому токену влучають, слід, коли він рухається, і калюжу, коли його хіти падають до 0. Кров — це звичайні зображення на шарі мапи, тож вона лишається там, де пролилася, доки ви її не приберете.',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Установіть Мод. Стандартні зображення крові вже є в комплекті, тож редагувати нічого не треба.',
          'Тримайте хіти у смужці токена, для якої задано максимум. У режимі «Авто» береться смужка, яку використовує DeathTracker або HealthColors, а якщо їх немає — смужка 1.',
          'Завдайте токену шкоди до половини хітів або менше — і з’явиться кров. Пересуньте його — він залишить слід. Опустіть хіти до 0 — він залишить калюжу.',
          'Введіть !blood, щоб відкрити меню: там можна прибрати кров, вибрати, хто кровоточить, налаштувати рівні, кольори та зображення.',
        ],
      },
      bleeding: {
        heading: 'Що кровоточить і коли',
        points: [
          'Кровоточать лише токени на шарі токенів, які мають значення хітів і максимум. Порожня смужка ніколи не вважається нулем.',
          'Бризки: хіти впали, а токен перебуває на одному з рівнів крові. Що сильніший удар, то більші бризки.',
          'Слід: токен рухався, перебуваючи на одному з рівнів крові. Краплі лягають уздовж пройденого шляху, разом із проміжними точками.',
          'Калюжа: хіти впали зі значення вище 0 до 0 або нижче — один раз за кожне падіння. З DeathTracker калюжа може зачекати, доки токен не помре.',
          'Хто кровоточить, визначає налаштування «Хто кровоточить»: усі, лише гравці, лише NPC або лише обрані вами токени.',
          'Токен, вилікуваний вище першого рівня, перестає кровоточити. Токен на 0 хітів сліду не залишає.',
          'Розмір плям залежить від токена: Велика істота залишає більші плями.',
        ],
      },
      levels: {
        heading: 'Рівні та кількість крові',
        points: [
          'Рівень — це частка максимуму хітів разом із кількістю крові. Стандартно: Легка на 50% або нижче, Помірна на 30%, Сильна на 10% і калюжа на 0.',
          "Змінюйте, додавайте або вилучайте рівні (від одного до п'яти) на картці «Рівні» або командою !blood level.",
          'Легка, Помірна та Сильна — це теж налаштування: скільки бризок дає удар, їхній розмір, шанс крові від удару та шанс сліду під час руху. Дивіться картку «Кількість» або !blood amount.',
          'Якщо встановлено DeathTracker, перший рівень може починатися з його порога «Закривавлений».',
        ],
      },
      clearing: {
        heading: 'Прибирання крові',
        points: [
          '«Очистити сторінку» прибирає кров на сторінці, на якій ви перебуваєте. «Очистити біля вибраних» прибирає кров поблизу вибраних токенів. «Очистити всі сторінки» прибирає все.',
          '«Скасувати останнє» прибирає кров від останнього удару чи руху.',
          'Кожна сторінка має ліміт (стандартно 150). Коли його перевищено, спершу зникають найстаріші краплі сліду, потім бризки, потім калюжі.',
          'Можна задати час життя у хвилинах, після якого кров зникає сама.',
          'Кров, яку ви видалили вручну, Мод просто перестає відстежувати. Кров можна пересувати, змінювати її розмір та обертати, як будь-яке зображення на мапі.',
          'Гравці не можуть прибирати кров, якщо ви не дозволите це в налаштуваннях; тоді !blood clear працює для сторінки, на якій вони перебувають.',
          'Combat Encounter Director 1.0.3 і новіший може прибирати кров, коли скидає сторінку або завантажує сутичку.',
        ],
      },
      rules: {
        heading: 'Кольори та правила для персонажа',
        points: [
          'Стандартний колір крові — це налаштування: red, green, black, blue, purple, orange, yellow, white або будь-який hex-колір.',
          'Виберіть токени й скористайтеся кнопками «Колір крові», «Кровоточить» або «Ніколи не кровоточить», щоб задати правило. Правило зберігається для персонажа, тож його дотримується кожна копія чудовиська. Токен без персонажа зберігає власне правило.',
          'Слова версії 0.8 у нотатках Майстра для токена досі працюють: noblood, а також bloodcolor_ з назвою кольору.',
          'Вимкніть сторінку, якщо кров там не потрібна, наприклад у місті чи на мапі світу.',
          'Слід показує, куди пішла поранена істота. Якщо це може видати приховане чудовисько, задайте для «Хто кровоточить» значення «Лише гравці» або вимкніть сторінку.',
        ],
      },
      images: {
        heading: 'Зображення',
        points: [
          'У комплекті шість зображень бризок і три зображення калюж. Сліди використовують зображення бризок.',
          'Кожна пляма під час появи повертається на випадковий кут, тому те саме зображення щоразу виглядає по-іншому.',
          "Кожне з дев'яти можна замінити власним зображенням, відновити або вимкнути на картці «Зображення» або командою !blood image set.",
          'Щоб використати власний малюнок, перетягніть його на мапу, виберіть і натисніть «Змінити», залишивши адресу порожньою. Так само можна додати ще зображення кнопкою «Додати вибране».',
          'Можна використовувати лише зображення, завантажені до бібліотеки Roll20. Roll20 не дозволяє Модам розміщувати зображення з Marketplace.',
          'Червона кров використовує червоні зображення як є. Інші кольори використовують темно-сірий набір, який тонується. Ваше власне зображення використовується для кожного кольору, а колір накладається як відтінок.',
        ],
      },
      otherMods: {
        heading: 'Робота з іншими Модами',
        points: [
          'DeathTracker 1.0 або новіший: у режимі «Авто» використовується та сама смужка хітів; перший рівень крові може йти за його порогом «Закривавлений»; а калюжу можна додавати тоді, коли він позначає токен мертвим (для персонажа гравця — після трьох провалених рятівних кидків від смерті).',
          'HealthColors: у режимі «Авто» його смужка хітів використовується, коли DeathTracker не встановлено. HealthColors забарвлює токен, DeathTracker позначає його, а Blood and Honor заплямовує підлогу.',
          'TokenMod і SmartAoE: змінені ними хіти та рухи помітні одразу.',
          'AlterBars та інші Моди, які змінюють смужку, не повідомляючи про це: хіти токенів на сторінках, де перебувають гравці або Майстер, перевіряються ще раз невдовзі після кожної команди Мода. Це можна вимкнути в налаштуваннях.',
          'Combat Encounter Director 1.0.3 або новіший: скидання сторінки та завантаження сутички можуть прибирати кров.',
        ],
      },
      commands: {
        heading: 'Команди',
        intro: 'Усі команди призначені для Майстра. Кожна кнопка в меню виконує одну з них.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        intro:
          'Змінюйте налаштування на картці «Налаштування» або командою !blood config, після якої йдуть назва та значення. Їх також можна задати на сторінці Мода до початку гри.',
        colKey: 'Налаштування',
        colDesc: 'Що робить',
        rows: {
          language: 'Мова меню, повідомлень і роздаткових матеріалів.',
          enabled: 'Головний перемикач для всієї автоматичної крові.',
          hpBar:
            'Смужка, у якій зберігаються хіти: auto, 1, 2 або 3. Auto бере смужку DeathTracker, потім HealthColors, потім смужку 1.',
          followBloodied:
            'Увімкнено: перший рівень крові починається з порога «Закривавлений» у DeathTracker. Потрібен DeathTracker.',
          bleeders:
            'Хто кровоточить: all, players, npcs або selected (лише токени, позначені через set bleed on).',
          spatter: 'Бризки, коли влучають у токен, що перебуває на одному з рівнів крові.',
          trail: 'Сліди, коли рухається токен, що перебуває на одному з рівнів крові.',
          pool: 'Калюжа, коли хіти токена падають до 0.',
          trailSpacing:
            'Клітинок між краплями вздовж руху (від 1 до 10). Сильна кровотеча зменшує крок удвічі.',
          trailMax: 'Найбільше крапель за один рух (від 1 до 20).',
          poolOn:
            'Коли додається калюжа: zero (на 0 хітів) або dead (коли DeathTracker позначає токен мертвим).',
          pageCap:
            'Найбільше зображень крові на одній сторінці (від 10 до 500). Найстаріші прибираються першими.',
          lifetime:
            'Через скільки хвилин кров зникає сама (від 0 до 1440). 0 залишає її, доки її не приберуть.',
          colour: 'Стандартний колір крові: назва кольору або hex-колір.',
          playersClear: 'Чи можуть гравці прибирати кров на своїй сторінці.',
          watch: 'Шукати зміни хітів, зроблені Модами, які про них не повідомляють.',
          levels: 'Рівні крові за часткою максимуму хітів. Див. !blood level.',
          amounts: 'Що означають Легка, Помірна та Сильна. Див. !blood amount.',
          images: "Дев'ять стандартних зображень і всі додаткові. Див. !blood image.",
          showReadyMessage:
            'Чи надсилати Майстру пошепки картку під час кожного запуску Мода, з кнопками меню, довідки, налаштувань і «Не показувати при запуску». Типово вимкнено.',
        },
      },
      api: {
        heading: 'Для інших Модів',
        intro:
          "Інші Моди можуть викликати ці функції в об'єкта BloodAndHonor. Жодна з них не кидає винятків: хибний аргумент дає null, порожній список або 0.",
        colFunction: 'Функція',
        colDesc: 'Що робить',
        rows: {
          spatter:
            'Одразу додати бризки біля токена. Розмір — це відсоток ширини токена. Повертає зображення.',
          pool: 'Одразу додати калюжу під токеном. Повертає зображення.',
          trail: 'Додати слід уздовж списку точок або вздовж останнього руху токена.',
          check:
            'Оцінити токен після того, як ваш Мод змінив його хіти (Roll20 не створює для цього події).',
          clear:
            'Прибрати кров зі сторінки, навколо токена або з усіх сторінок. Повертає кількість.',
          count: 'Скільки крові записано на сторінці.',
          isEnabled: 'Чи увімкнено кров для гри або для сторінки.',
        },
      },
      upgrading: {
        heading: 'Перехід із версії 0.8',
        points: [
          'Редагувати скрипт не потрібно. Зображення вже в комплекті, а смужка хітів — це налаштування.',
          '!clearblood тепер !blood clear, і ця команда видаляє кров, а не переносить її в кут.',
          'Щоб прибрати кров, що лишилася від 0.8, використайте !blood clear all --sweep.',
          'noblood і bloodcolor_ у нотатках Майстра досі працюють. Кольори тепер відповідають своїм назвам.',
          'Калюжі додаються один раз за кожне падіння, а не за кожної зміни на 0.',
        ],
      },
      troubleshooting: {
        heading: 'Усунення проблем',
        points: [
          'Немає крові: перевірте, що «Кров» увімкнено і сторінку увімкнено, що токен має значення та максимум у смужці хітів і що «Хто кровоточить» його охоплює. !blood status показує, яка смужка читається.',
          'Кров додано, але її не видно: натисніть «На передній план». Зображення мапи може малюватися поверх крові, створеної до того, як хтось відкрив сторінку.',
          'Забагато крові: зменште ліміт, задайте час життя або зменште шанси на картці «Кількість».',
          'Шкода від іншого Мода не залишає крові: переконайтеся, що налаштування «Стежити за змінами хітів від інших Модів» увімкнено і що токен перебуває на сторінці, де є ви або гравці.',
          'Ваше власне зображення відхилено: воно має бути завантажене до вашої бібліотеки Roll20. Зображення з Marketplace Моди використовувати не можуть.',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Оберіть мову на картці «Налаштування» або командою !blood config language, після якої йде код.',
        switch: 'Натисніть код, щоб перейти на цю мову.',
        colLanguage: 'Мова',
        colNative: 'Власна назва',
        colCode: 'Код',
      },
      credits: {
        heading: 'Автори',
        original: 'Автор оригіналу:',
        thread: 'Тема на форумі',
        patches: 'Виправлення у 0.8.1 та 0.8.2:',
        maintainer: 'Версія 1.0:',
        support: 'Про проблеми, будь ласка, повідомляйте на форумі Roll20 або на GitHub.',
      },
      footer: 'Кнопки для кожної команди — у роздатковому матеріалі {deck}.',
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

  /**
   * Returns what goes before a sum or a comparison ("3 / 150", "≤ 50%") so a
   * right-to-left language does not turn it round: an invisible left-to-right
   * mark.
   *
   * @param {string} locale Locale code.
   * @returns {string} The mark, empty for left-to-right locales.
   */
  function getLtrMark(locale) {
    return isRtl(locale) ? String.fromCodePoint(0x200e) : '';
  }

  // Keeps code left to right inside right-to-left text.
  const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

  // A chat command with the plain words and options after it. The group makes
  // split() keep the commands.
  const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: -{0,2}[a-z][\w-]*)*)/i;

  // An option on its own, such as --sweep, with a list after it (--ids id1,id2).
  const OPTION_IN_TEXT = /--[a-z]+(?: \w+(?:,\w+)+)?/gi;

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
   * Marks the commands and options in a piece of text as left to right.
   *
   * @param {string} text Text (no tags).
   * @returns {string} HTML.
   */
  function codeSpans(text) {
    const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
    // Every second part is a command
    return text
      .split(COMMAND_IN_TEXT)
      .map((part, i) => (i % 2 ? ltr(part) : part.replaceAll(OPTION_IN_TEXT, ltr)))
      .join('');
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
    let inCode = false;
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (tag === 'code' || tag === '/code') {
        inCode = tag === 'code';
      }
      const opened = tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
      return `<${opened}>${inCode ? text : codeSpans(text)}`;
    });
    return codeSpans(start) + parts.join('');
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
  // queries and macros. Token and page names are shown through this.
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
  };

  /**
   * Escapes text so Roll20's chat shows it as written instead of running it.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeForChat(text) {
    return String(text).replaceAll(/[&<>"'[\]{}@%?#|`~]/g, (c) => CHAT_ENTITIES[c]);
  }

  /**
   * Parses a number. Roll20 keeps bar values as numbers or as text ("10"), so
   * everything goes through here. Empty text is not a number (0.8 read an empty
   * bar as 0 and laid a pool).
   *
   * @param {*} raw Raw value.
   * @returns {number|null} Finite number, or null when the value is empty or not a number.
   */
  function toNumber(raw) {
    if (typeof raw === 'number') {
      return Number.isFinite(raw) ? raw : null;
    }
    const text = toText(raw);
    if (text === '' || !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(text)) {
      return null;
    }
    return Number(text);
  }

  /**
   * Parses a whole number inside a range.
   *
   * @param {*} raw Raw value (a trailing % is allowed).
   * @param {number} min Lowest value allowed.
   * @param {number} max Highest value allowed.
   * @returns {number|null} The number, or null when it is not a whole number in the range.
   */
  function toWholeInRange(raw, min, max) {
    const n = toNumber(toText(raw).replace(/%$/, ''));
    return n === null || !Number.isInteger(n) || n < min || n > max ? null : n;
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
    if (['on', 'true', 'yes', '1', 'checked'].includes(text)) {
      return true;
    }
    if (['off', 'false', 'no', '0'].includes(text)) {
      return false;
    }
    return null;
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
   * Reads a colour: one of the named colours or #rgb / #rrggbb (the # may be
   * left out).
   *
   * @param {*} raw Colour as typed.
   * @returns {string|null} A colour name or a lower-case #rrggbb, or null when not a colour.
   */
  function parseColour(raw) {
    const text = toText(raw).toLowerCase();
    if (Object.hasOwn(COLOUR_NAMES, text)) {
      return text;
    }
    const hex = text.replace(/^#/, '');
    if (/^[0-9a-f]{3}$/.test(hex)) {
      return `#${[...hex].map((c) => c + c).join('')}`;
    }
    return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : null;
  }

  /**
   * Returns the #rrggbb of a colour name or hex colour.
   *
   * @param {string} colour Colour name or #rrggbb.
   * @returns {string} #rrggbb.
   */
  function colourHex(colour) {
    return Object.hasOwn(COLOUR_NAMES, colour) ? COLOUR_NAMES[colour] : colour;
  }

  /**
   * Works out the tint that turns the dark-grey image set into a colour. Roll20
   * shows the even mix of image and tint, so tint = 2 x wanted - grey.
   *
   * @param {string} hex Wanted colour as #rrggbb.
   * @returns {string} Tint as #rrggbb.
   */
  function greyTint(hex) {
    const channel = (i) => {
      const wanted = Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
      return clamp(2 * wanted - GREY_MID, 0, 255)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${channel(0)}${channel(1)}${channel(2)}`;
  }

  /**
   * Reads a graphic's GM notes as plain text. Roll20 keeps them
   * URL-escaped, and the notes editor wraps them in HTML.
   *
   * @param {object} graphic Roll20 graphic.
   * @returns {string} Notes text.
   */
  function readNotes(graphic) {
    const raw = toText(graphic.get('gmnotes'));
    let text;
    try {
      text = decodeURIComponent(raw);
    } catch {
      text = unescapeLegacy(raw);
    }
    return stripTags(text).replaceAll('&nbsp;', ' ').trim();
  }

  /**
   * Decodes the old %XX and %uXXXX escapes that decodeURIComponent refuses,
   * leaving anything else as it is.
   *
   * @param {string} raw Escaped text.
   * @returns {string} Decoded text.
   */
  function unescapeLegacy(raw) {
    return raw.replaceAll(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (_, wide, narrow) =>
      String.fromCodePoint(Number.parseInt(wide || narrow, 16))
    );
  }

  /**
   * Replaces each HTML tag with a space. A "<" with no ">" after it is kept as
   * text.
   *
   * @param {string} text HTML.
   * @returns {string} Text.
   */
  function stripTags(text) {
    let out = '';
    let from = 0;
    let open = text.indexOf('<');
    let close = open === -1 ? -1 : text.indexOf('>', open);
    while (close !== -1) {
      out += `${text.slice(from, open)} `;
      from = close + 1;
      open = text.indexOf('<', from);
      close = open === -1 ? -1 : text.indexOf('>', open);
    }
    return out + text.slice(from);
  }

  /**
   * Says whether a graphic is a token (not a card or a drawing).
   *
   * @param {*} obj Anything.
   * @returns {boolean} True for a token.
   */
  function isToken(obj) {
    return (
      !!obj &&
      typeof obj.get === 'function' &&
      obj.get('_type') === 'graphic' &&
      obj.get('_subtype') === 'token'
    );
  }

  // A Roll20 library image: files.d20.io (or its old s3 form), an image ID, a
  // key, a size name and a file type. Marketplace art has another path and
  // cannot be used by Mods.
  const LIBRARY_ADDRESS =
    /^https:\/\/(?:s3\.amazonaws\.com\/)?files\.d20\.io\/images\/(\d+)\/([\w-]+)\/(?:thumb|med|max|original)\.(png|jpe?g|gif|webp)(\?\d*)?$/i;

  /**
   * Turns an image address into the form Roll20's createObj keeps: the `thumb`
   * size of a library image. Anything else (Marketplace art, another site) is
   * refused.
   *
   * @param {*} raw Address as pasted, or read from a graphic.
   * @returns {string|null} The thumb address, or null when the image cannot be used.
   */
  function normaliseAddress(raw) {
    const m = LIBRARY_ADDRESS.exec(toText(raw));
    if (!m) {
      return null;
    }
    return `${IMAGE_BASE}${m[1]}/${m[2]}/thumb.${m[3].toLowerCase()}${m[4] || ''}`;
  }

  // Persistent state: state.BloodAndHonor. Settings, blood levels and amounts,
  // image choices, rules per character, pages switched off and the record of
  // every blood graphic the Mod has made.

  /**
   * @typedef {object} Level
   * @property {number} percent At or below this percentage of maximum hit points.
   * @property {string} amount 'light', 'moderate', 'heavy' or 'off'.
   */

  /**
   * @typedef {object} Amount
   * @property {number} min Fewest spatters on a hit.
   * @property {number} max Most spatters on a hit.
   * @property {number} size Spatter size as a percentage of the token's width.
   * @property {number} hit Chance of blood on a hit (percent).
   * @property {number} move Chance of a trail on a move (percent).
   */

  /**
   * @typedef {object} Decal
   * @property {string} id Graphic ID.
   * @property {string} kind 'spatter', 'trail' or 'pool'.
   * @property {number} at When it was made (ms).
   * @property {number} g The hit or move that made it, for undo.
   */

  /**
   * Copies the default levels.
   *
   * @returns {Level[]} Levels.
   */
  function defaultLevels() {
    return DEFAULT_LEVELS.map((l) => ({ ...l }));
  }

  /**
   * Copies the default amounts.
   *
   * @returns {Record<string, Amount>} Amounts.
   */
  function defaultAmounts() {
    return Object.fromEntries(AMOUNT_NAMES.map((n) => [n, { ...DEFAULT_AMOUNTS[n] }]));
  }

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
      images: { extra: { spatter: [], pool: [] } },
      levels: defaultLevels(),
      amounts: defaultAmounts(),
      rules: {},
      pages: {},
      decals: {},
      last: null,
      nextGroup: 1,
      notices: { useroptions: {}, noImages: false },
    };
  }

  /**
   * Checks one blood level.
   *
   * @param {*} percent Percentage as typed.
   * @param {*} amount Amount as typed.
   * @returns {Level|null} The level, or null when either part is not valid.
   */
  function checkLevel(percent, amount) {
    const p = toWholeInRange(percent, 1, 100);
    const a = toText(amount).toLowerCase();
    return p === null || !LEVEL_AMOUNTS.includes(a) ? null : { percent: p, amount: a };
  }

  /**
   * Cleans a list of levels: valid ones only, highest percentage first, one per
   * percentage, at most five. An empty result gives the defaults.
   *
   * @param {*} raw Stored levels.
   * @returns {Level[]} Levels.
   */
  function cleanLevels(raw) {
    const seen = new Set();
    const out = [];
    for (const item of Array.isArray(raw) ? raw : []) {
      const level = isRecord(item) ? checkLevel(item.percent, item.amount) : null;
      if (level && !seen.has(level.percent)) {
        seen.add(level.percent);
        out.push(level);
      }
    }
    out.sort((a, b) => b.percent - a.percent);
    return out.length ? out.slice(0, MAX_LEVELS) : defaultLevels();
  }

  /**
   * Reads levels written as text, such as "50:light, 30:moderate, 10:heavy".
   *
   * @param {*} raw Text.
   * @returns {Level[]|null} Levels, or null when any part is not valid.
   */
  function parseLevels(raw) {
    const parts = toText(raw)
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length || parts.length > MAX_LEVELS) {
      return null;
    }
    const levels = parts.map((part) => {
      const [percent, amount] = part.split(/[:=\s]+/);
      return checkLevel(percent, amount);
    });
    if (levels.some((l) => !l) || new Set(levels.map((l) => l.percent)).size !== levels.length) {
      return null;
    }
    return levels.sort((a, b) => b.percent - a.percent);
  }

  /**
   * Checks an amount: every field a whole number in its range, and the fewest
   * spatters no more than the most.
   *
   * @param {*} raw Fields by name.
   * @returns {Amount|null} The amount, or null when a field is not valid.
   */
  function checkAmount(raw) {
    if (!isRecord(raw)) {
      return null;
    }
    const out = {};
    for (const field of AMOUNT_FIELDS) {
      const [min, max] = AMOUNT_RANGES[field];
      const n = toWholeInRange(raw[field], min, max);
      if (n === null) {
        return null;
      }
      out[field] = n;
    }
    return out.min > out.max ? null : out;
  }

  /**
   * Reads an amount written as five numbers: fewest, most, size, hit chance,
   * move chance.
   *
   * @param {*} raw Text, or a list of words.
   * @returns {Amount|null} The amount, or null when not valid.
   */
  function parseAmount(raw) {
    const words = Array.isArray(raw) ? raw : toText(raw).split(/[\s,;/]+/);
    const values = words.map((w) => toText(w)).filter(Boolean);
    if (values.length !== AMOUNT_FIELDS.length) {
      return null;
    }
    return checkAmount(Object.fromEntries(AMOUNT_FIELDS.map((f, i) => [f, values[i]])));
  }

  /**
   * Cleans the stored image choices.
   *
   * @param {*} raw Stored images.
   * @returns {object} Clean images.
   */
  function cleanImages(raw) {
    const r = isRecord(raw) ? raw : {};
    const out = { extra: { spatter: [], pool: [] } };
    for (const slot of IMAGE_SLOTS) {
      if (r[slot] === 'off') {
        out[slot] = 'off';
      } else if (typeof r[slot] === 'string' && normaliseAddress(r[slot])) {
        out[slot] = normaliseAddress(r[slot]);
      }
    }
    for (const kind of ['spatter', 'pool']) {
      const list = isRecord(r.extra) && Array.isArray(r.extra[kind]) ? r.extra[kind] : [];
      out.extra[kind] = [...new Set(list.map(normaliseAddress).filter(Boolean))].slice(
        0,
        MAX_EXTRA_IMAGES
      );
    }
    return out;
  }

  /**
   * Returns a stored value when it is a plain object, else an empty one.
   *
   * @param {*} value Stored value.
   * @returns {object} The object.
   */
  function recordOf(value) {
    return isRecord(value) ? value : {};
  }

  /**
   * Cleans stored amounts: each valid one is kept, the rest are defaults.
   *
   * @param {*} raw Stored amounts.
   * @returns {Record<string, Amount>} Amounts.
   */
  function cleanAmounts(raw) {
    const amounts = defaultAmounts();
    for (const name of AMOUNT_NAMES) {
      const amount = checkAmount(recordOf(raw)[name] ?? null);
      if (amount) {
        amounts[name] = amount;
      }
    }
    return amounts;
  }

  /**
   * Cleans the stored rules for characters and tokens.
   *
   * @param {*} raw Stored rules.
   * @returns {object} Rules that still say something.
   */
  function cleanRules(raw) {
    const rules = {};
    for (const [id, rule] of Object.entries(recordOf(raw))) {
      const kept = cleanRule(rule);
      if (kept) {
        rules[id] = kept;
      }
    }
    return rules;
  }

  /**
   * Cleans the stored list of pages switched off.
   *
   * @param {*} raw Stored pages.
   * @returns {object} Pages switched off.
   */
  function cleanPages(raw) {
    const pages = {};
    for (const [id, page] of Object.entries(recordOf(raw))) {
      if (isRecord(page) && page.off === true) {
        pages[id] = { off: true };
      }
    }
    return pages;
  }

  /**
   * Cleans the stored record of blood graphics.
   *
   * @param {*} raw Stored decals by page.
   * @returns {Record<string, Decal[]>} Decals by page.
   */
  function cleanDecals(raw) {
    const decals = {};
    for (const [pageId, list] of Object.entries(recordOf(raw))) {
      const kept = (Array.isArray(list) ? list : [])
        .filter((d) => isRecord(d) && typeof d.id === 'string' && KINDS.includes(d.kind))
        .map((d) => ({ id: d.id, kind: d.kind, at: toNumber(d.at) ?? 0, g: toNumber(d.g) ?? 0 }));
      if (kept.length) {
        decals[pageId] = kept;
      }
    }
    return decals;
  }

  /**
   * Cleans stored settings: anything a hand edit broke goes back to its
   * default, and unknown settings are dropped.
   *
   * @param {*} raw Stored settings.
   * @returns {object} Settings.
   */
  function cleanSettings(raw) {
    const stored = { ...recordOf(raw) };
    // 1.0.0 called the ready message "startupMessage".
    if (!('showReadyMessage' in stored) && 'startupMessage' in stored) {
      stored.showReadyMessage = stored.startupMessage;
    }
    const settings = {};
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      const checked = checkSetting(key, key in stored ? stored[key] : DEFAULT_SETTINGS[key]);
      settings[key] = checked.ok ? checked.value : DEFAULT_SETTINGS[key];
    }
    return settings;
  }

  /**
   * Cleans a stored state, filling in anything missing.
   *
   * @param {*} raw Stored state.
   * @returns {{state: object, fresh: boolean}} Clean state, and whether it is new.
   */
  function migrateState(raw) {
    const base = createDefaultState();
    if (!isRecord(raw)) {
      return { state: base, fresh: true };
    }
    const clean = {
      ...base,
      schemaVersion: SCHEMA_VERSION,
      settings: cleanSettings(raw.settings),
      images: cleanImages(raw.images),
      levels: cleanLevels(raw.levels),
      amounts: cleanAmounts(raw.amounts),
      rules: cleanRules(raw.rules),
      pages: cleanPages(raw.pages),
      decals: cleanDecals(raw.decals),
      // A stored state means the Mod has run here before: no welcome card.
      notices: { ...base.notices, installed: true, ...recordOf(raw.notices) },
      nextGroup: Number.isInteger(raw.nextGroup) && raw.nextGroup > 0 ? raw.nextGroup : 1,
      last: isRecord(raw.last) && typeof raw.last.pageId === 'string' ? raw.last : null,
    };
    return { state: clean, fresh: false };
  }

  /**
   * Cleans one stored rule.
   *
   * @param {*} raw Stored rule.
   * @returns {{bleed?: boolean, colour?: string}|null} Rule, or null when it says nothing.
   */
  function cleanRule(raw) {
    if (!isRecord(raw)) {
      return null;
    }
    const out = {};
    if (typeof raw.bleed === 'boolean') {
      out.bleed = raw.bleed;
    }
    const colour = parseColour(raw.colour);
    if (colour) {
      out.colour = colour;
    }
    return Object.keys(out).length ? out : null;
  }

  /**
   * Loads and cleans state.BloodAndHonor.
   *
   * @returns {{fresh: boolean}} Whether this is a new install.
   */
  function initialiseState() {
    const { state: clean, fresh } = migrateState(state[STATE_KEY]);
    clean.version = SCRIPT_VERSION;
    state[STATE_KEY] = clean;
    return { fresh };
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
   * Returns the settings.
   *
   * @returns {object} Settings.
   */
  function getSettings() {
    return getState().settings;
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
   * Checks and cleans a setting value.
   *
   * @param {string} key Setting name.
   * @param {*} value Proposed value.
   * @returns {{ok: boolean, value?: *}} The clean value when accepted.
   */
  function checkSetting(key, value) {
    if (!Object.hasOwn(DEFAULT_SETTINGS, key)) {
      return { ok: false };
    }
    return accepted(settingChecker(key)(key, value));
  }

  /**
   * Wraps a checked value: null means rejected.
   *
   * @param {*} value Clean value, or null.
   * @returns {{ok: boolean, value?: *}} Result.
   */
  function accepted(value) {
    return value === null || value === undefined ? { ok: false } : { ok: true, value };
  }

  /**
   * Checks the hit point bar setting: auto, or a bar number ("bar 2" allowed).
   *
   * @param {string} key Setting name.
   * @param {*} value Proposed value.
   * @returns {string|number|null} Clean value, or null.
   */
  function checkHpBar(key, value) {
    const v = toText(value)
      .toLowerCase()
      .replace(/^bar\s*/, '');
    if (!SETTING_CHOICES.hpBar.includes(v)) {
      return null;
    }
    return v === 'auto' ? 'auto' : Number(v);
  }

  /**
   * Checks a setting with a list of choices.
   *
   * @param {string} key Setting name.
   * @param {*} value Proposed value.
   * @returns {string|null} Clean value, or null.
   */
  function checkChoice(key, value) {
    const v = toText(value).toLowerCase();
    return SETTING_CHOICES[key].includes(v) ? v : null;
  }

  /**
   * Checks a whole-number setting. "off" is how a lifetime of 0 is written.
   *
   * @param {string} key Setting name.
   * @param {*} value Proposed value.
   * @returns {number|null} Clean value, or null.
   */
  function checkNumber(key, value) {
    const [min, max] = NUMBER_SETTINGS[key];
    const text = toText(value).toLowerCase();
    return key === 'lifetime' && text === 'off' ? 0 : toWholeInRange(text, min, max);
  }

  /**
   * Picks the checker for a setting.
   *
   * @param {string} key Setting name.
   * @returns {(key: string, value: *) => *} Checker giving the clean value or null.
   */
  function settingChecker(key) {
    if (key === 'language') {
      return (_, value) => normalizeLocale(value) || null;
    }
    if (BOOLEAN_SETTINGS.includes(key)) {
      return (_, value) => parseBoolean(value);
    }
    if (key === 'hpBar') {
      return checkHpBar;
    }
    if (key in SETTING_CHOICES) {
      return checkChoice;
    }
    if (key in NUMBER_SETTINGS) {
      return checkNumber;
    }
    if (key === 'colour') {
      return (_, value) => parseColour(value);
    }
    return () => null;
  }

  /**
   * Changes a setting after checking its value.
   *
   * @param {string} key Setting name.
   * @param {*} value New value.
   * @returns {boolean} True when the value was accepted.
   */
  function setSetting(key, value) {
    const checked = checkSetting(key, value);
    if (!checked.ok) {
      return false;
    }
    getSettings()[key] = checked.value;
    return true;
  }

  /**
   * Finds the One-Click useroptions branch for this Mod. Roll20 keys it by the
   * lower-cased script name.
   *
   * @returns {object|null} The options, or null when there are none.
   */
  function oneClickOptions() {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
      return null;
    }
    const key = Object.keys(globalconfig).find(
      (k) => k.toLowerCase().replaceAll(/[^a-z]/g, '') === 'bloodandhonor'
    );
    const branch = key ? globalconfig[key] : null;
    if (!isRecord(branch)) {
      return null;
    }
    return isRecord(branch.useroptions) ? branch.useroptions : branch;
  }

  // One-Click options that are not plain settings, and how each is applied.
  const SPECIAL_OPTIONS = {
    levels: (raw) => {
      const levels = parseLevels(raw);
      if (levels) {
        getState().levels = levels;
      }
      return !!levels;
    },
    ...Object.fromEntries(
      AMOUNT_NAMES.map((name) => [
        `amount${name[0].toUpperCase()}${name.slice(1)}`,
        (raw) => {
          const amount = parseAmount(raw);
          if (amount) {
            getState().amounts[name] = amount;
          }
          return !!amount;
        },
      ])
    ),
    ...Object.fromEntries(IMAGE_SLOTS.map((slot) => [slot, (raw) => setImage(slot, raw)])),
  };

  /**
   * Reads one One-Click value. A ticked checkbox arrives as its value string;
   * an unticked one as an empty string (or false), which means "off".
   *
   * @param {string} key Option name.
   * @param {*} value Value from globalconfig.
   * @returns {*} The value to apply.
   */
  function oneClickValue(key, value) {
    if (BOOLEAN_SETTINGS.includes(key) && (value === false || toText(value) === '')) {
      return 'off';
    }
    return value;
  }

  /**
   * Applies the One-Click useroptions the GM has changed since they were last
   * applied, so settings changed in chat survive a restart.
   *
   * @returns {string[]} Options applied.
   */
  function applyGlobalConfig() {
    const options = oneClickOptions();
    if (!options) {
      return [];
    }
    const s = getState();
    const applied = recordOf(s.notices.useroptions);
    const keys = [...Object.keys(DEFAULT_SETTINGS), ...Object.keys(SPECIAL_OPTIONS)].filter(
      (key) => key in options
    );
    const changed = [];
    for (const key of keys) {
      const raw = oneClickValue(key, options[key]);
      if (raw !== applied[key]) {
        applied[key] = raw;
        if (applyOption(key, raw)) {
          changed.push(key);
        }
      }
    }
    s.notices.useroptions = applied;
    return changed;
  }

  /**
   * Applies one One-Click option. A blank image or text option means "leave
   * as it is".
   *
   * @param {string} key Option name.
   * @param {*} raw Value.
   * @returns {boolean} True when it changed something.
   */
  function applyOption(key, raw) {
    if (key in SPECIAL_OPTIONS) {
      return toText(raw) !== '' && SPECIAL_OPTIONS[key](raw);
    }
    return setSetting(key, raw);
  }

  /**
   * Sets, restores or switches off one of the nine default image slots.
   *
   * @param {string} slot Slot name, such as 'spatter3'.
   * @param {*} raw An image address, 'default' or 'off'.
   * @returns {boolean} True when the value was accepted.
   */
  function setImage(slot, raw) {
    if (!IMAGE_SLOTS.includes(slot)) {
      return false;
    }
    const images = getState().images;
    const text = toText(raw);
    if (text.toLowerCase() === 'default') {
      delete images[slot];
      return true;
    }
    if (text.toLowerCase() === 'off') {
      images[slot] = 'off';
      return true;
    }
    const address = normaliseAddress(text);
    if (!address) {
      return false;
    }
    images[slot] = address;
    return true;
  }

  /**
   * Returns the rule for a character or token.
   *
   * @param {string} id Character ID, or token ID for a token with no character.
   * @returns {{bleed?: boolean, colour?: string}|null} Rule.
   */
  function getRule(id) {
    return getState().rules[id] || null;
  }

  /**
   * Changes part of the rule for a character or token. A null value removes
   * that part; a rule with nothing left is dropped.
   *
   * @param {string} id Character or token ID.
   * @param {{bleed?: boolean|null, colour?: string|null}} changes Parts to change.
   * @returns {void}
   */
  function setRule(id, changes) {
    const rules = getState().rules;
    const rule = { ...rules[id] };
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === undefined) {
        delete rule[key];
      } else {
        rule[key] = value;
      }
    }
    if (Object.keys(rule).length) {
      rules[id] = rule;
    } else {
      delete rules[id];
    }
  }

  /**
   * Says whether blood is switched off for a page.
   *
   * @param {string} pageId Page ID.
   * @returns {boolean} True when the page is off.
   */
  function isPageOff(pageId) {
    return getState().pages[pageId]?.off === true;
  }

  /**
   * Switches blood off for a page.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function setPageOff(pageId) {
    getState().pages[pageId] = { off: true };
  }

  /**
   * Switches blood back on for a page.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function setPageOn(pageId) {
    delete getState().pages[pageId];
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
   * Returns the side a row's value or button sits at: the far edge from its
   * label, which starts the line.
   *
   * @returns {'left'|'right'} Side.
   */
  function farSide() {
    return isRtl(getLang()) ? 'left' : 'right';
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
      `<div style="${directed(style)}">${escapeHtml(message)}</div>`,
      getLang()
    );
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
    const html = keepCodeLtr(
      `<div style="${directed(style)}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`,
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
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, getLang());
  }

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
   * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a swatch).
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
    // Escaped on purpose: copied as text, U+F900 can be normalised to U+8C48,
    // which breaks the range.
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
   * columns at the far edge, so the buttons of every row form straight
   * columns of one width and height. A row may leave a column empty.
   *
   * @param {Array<{label: string, labelHtml?: string, value?: string, buttons?: Array<object|null|undefined>}>} rows
   *   Rows: label text (escaped), or trusted labelHtml; trusted value HTML; buttons from button().
   * @param {{widths?: number[], valuePx?: number, lines?: number}} [layout] Button column widths in pixels,
   *   the value column's width (0 for none) and a height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const widths = layout.widths || [VALUE_BUTTON_PX];
    const valuePx = layout.valuePx || 0;
    const side = farSide();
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
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-${side}:4px;border:none">${label}</td>`,
      ];
      if (valuePx) {
        cells.push(
          `<td style="width:${valuePx}px;text-align:${side};white-space:nowrap;vertical-align:middle;padding-${side}:6px;border:none">${row.value || ''}</td>`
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
   * @param {boolean} [keepTogether=false] Keeps the value on one line and lets the label take what is left, for a button whose words should not wrap.
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml, keepTogether = false) {
    const labelWidth = keepTogether ? '' : 'width:50%;';
    const valueWidth = keepTogether ? 'white-space:nowrap;' : 'width:50%;';
    return [
      '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
      `<td style="color:${COLOR_MUTED};${labelWidth}font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
      `<td style="text-align:${farSide()};${valueWidth}vertical-align:middle">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  // Every random choice goes through here, so tests can fix the rolls.

  /**
   * Rolls a whole number from 1 to max with Roll20's own dice.
   *
   * @param {number} max Highest result (1 or more).
   * @returns {number} Result.
   */
  function roll(max) {
    const sides = Math.max(1, Math.floor(max));
    return sides === 1 ? 1 : randomInteger(sides);
  }

  /**
   * Rolls a chance.
   *
   * @param {number} percent Chance from 0 to 100.
   * @returns {boolean} True when it comes up.
   */
  function chance(percent) {
    if (percent >= 100) {
      return true;
    }
    return percent > 0 && roll(100) <= percent;
  }

  /**
   * Rolls a whole number between two bounds, both included.
   *
   * @param {number} min Lowest result.
   * @param {number} max Highest result.
   * @returns {number} Result.
   */
  function rollBetween(min, max) {
    return max > min ? min + roll(max - min + 1) - 1 : min;
  }

  // Blood images: the nine default slots (a red set and a dark-grey set to
  // tint), the GM's replacements, and the GM's further images.

  /**
   * Returns the address of one of our default images.
   *
   * @param {string} slot Slot name, such as 'spatter3'.
   * @param {'red'|'grey'} [set='red'] Image set.
   * @returns {string} Address.
   */
  function defaultAddress(slot, set = 'red') {
    return `${IMAGE_BASE}${DEFAULT_IMAGES[set][slot]}/thumb.png`;
  }

  /**
   * Returns the slots for a kind of blood. Trails use the spatters.
   *
   * @param {string} kind 'spatter', 'trail' or 'pool'.
   * @returns {string[]} Slot names.
   */
  function slotsFor(kind) {
    return kind === KIND.POOL ? POOL_SLOTS : SPATTER_SLOTS;
  }

  /**
   * Lists the images that can be used for a kind of blood.
   *
   * @param {string} kind 'spatter', 'trail' or 'pool'.
   * @returns {{slot?: string, address?: string}[]} A default slot, or a GM's own address.
   */
  function candidates(kind) {
    const images = getState().images;
    const out = [];
    for (const slot of slotsFor(kind)) {
      if (images[slot] === 'off') {
        continue;
      }
      out.push(images[slot] ? { address: images[slot] } : { slot });
    }
    for (const address of images.extra[kind === KIND.POOL ? 'pool' : 'spatter']) {
      out.push({ address });
    }
    return out;
  }

  /**
   * Picks an image and tint for blood of a colour. Red uses the red set with no
   * tint; every other colour uses the dark-grey set with a tint worked out for
   * it. A GM's own image is used for every colour, tinted as Roll20 does.
   *
   * @param {string} kind 'spatter', 'trail' or 'pool'.
   * @param {string} colour Colour name or #rrggbb.
   * @param {(max: number) => number} roll Returns a whole number from 1 to max.
   * @returns {{imgsrc: string, tint: string}|null} Image and tint, or null when every image is off.
   */
  function pickImage(kind, colour, roll) {
    const list = candidates(kind);
    if (!list.length) {
      return null;
    }
    const choice = list[roll(list.length) - 1];
    const red = colour === DEFAULT_COLOUR;
    if (choice.slot) {
      return red
        ? { imgsrc: defaultAddress(choice.slot, 'red'), tint: 'transparent' }
        : { imgsrc: defaultAddress(choice.slot, 'grey'), tint: greyTint(colourHex(colour)) };
    }
    return { imgsrc: choice.address, tint: red ? 'transparent' : colourHex(colour) };
  }

  /**
   * Adds a further image.
   *
   * @param {'spatter'|'pool'} kind Kind.
   * @param {*} raw Image address.
   * @returns {'added'|'duplicate'|'full'|'bad'} What happened.
   */
  function addExtraImage(kind, raw) {
    const address = normaliseAddress(raw);
    if (!address) {
      return 'bad';
    }
    const list = getState().images.extra[kind];
    // The number after ? changes each time Roll20 saves; the path is the image.
    const path = address.split('?')[0];
    if (list.some((a) => a.split('?')[0] === path)) {
      return 'duplicate';
    }
    if (list.length >= MAX_EXTRA_IMAGES) {
      return 'full';
    }
    list.push(address);
    return 'added';
  }

  /**
   * Removes a further image by its number in the list (from 1).
   *
   * @param {'spatter'|'pool'} kind Kind.
   * @param {number} n Number in the list.
   * @returns {boolean} True when one was removed.
   */
  function removeExtraImage(kind, n) {
    const list = getState().images.extra[kind];
    if (!Number.isInteger(n) || n < 1 || n > list.length) {
      return false;
    }
    list.splice(n - 1, 1);
    return true;
  }

  /**
   * Goes back to the nine default images and no further ones.
   *
   * @returns {void}
   */
  function resetImages() {
    getState().images = { extra: { spatter: [], pool: [] } };
  }

  // Blood graphics: making them on the map layer, the record of each one, the
  // cap per page, the lifetime, clearing, undo, and bringing blood back in front
  // of the map image.

  // Graphics waiting to be removed, and the timer working through them.
  const removeQueue = [];
  let removeTimer = null;
  // Pages waiting for their blood to be brought forward: page ID to timer.
  const resurfaceTimers = new Map();
  // Pages whose map images have been given a place in the draw order this session.
  const anchoredPages = new Set();
  let lifetimeTimer = null;

  /**
   * Returns the size of a page's grid cell in pixels.
   *
   * @param {object|null} page Roll20 page.
   * @returns {number} Pixels.
   */
  function cellSize(page) {
    const increment = toNumber(page?.get('snapping_increment'));
    return CELL_PX * (increment !== null && increment > 0 ? increment : 1);
  }

  /**
   * Returns the record of blood on a page (oldest first).
   *
   * @param {string} pageId Page ID.
   * @param {boolean} [create=false] Make an empty record when there is none.
   * @returns {object[]} Records.
   */
  function records(pageId, create = false) {
    const decals = getState().decals;
    if (!decals[pageId] && create) {
      decals[pageId] = [];
    }
    return decals[pageId] || [];
  }

  /**
   * Starts a new group: the blood made by one hit or one move, which `undo`
   * removes together.
   *
   * @returns {number} Group number.
   */
  function newGroup() {
    const s = getState();
    const g = s.nextGroup;
    s.nextGroup = g >= Number.MAX_SAFE_INTEGER ? 1 : g + 1;
    return g;
  }

  /**
   * Tells the GM, once, that no blood can be made because every image is
   * switched off.
   *
   * @returns {void}
   */
  function warnNoImages() {
    const notices = getState().notices;
    if (!notices.noImages) {
      notices.noImages = true;
      whisperWarning(null, t('messages.noImages', getLang()));
    }
  }

  /**
   * Makes one blood graphic on the map layer, in front of the map image.
   *
   * @param {object} o Options.
   * @param {string} o.kind 'spatter', 'trail' or 'pool'.
   * @param {string} o.pageId Page ID.
   * @param {number} o.x Centre, pixels from the left.
   * @param {number} o.y Centre, pixels from the top.
   * @param {number} o.size Width and height in pixels.
   * @param {string} o.colour Colour name or #rrggbb.
   * @param {number} o.group Group number, for undo.
   * @returns {object|null} The graphic, or null when it could not be made.
   */
  function layDecal({ kind, pageId, x, y, size, colour, group }) {
    const page = getObj('page', pageId);
    if (!page || !KINDS.includes(kind)) {
      return null;
    }
    const image = pickImage(kind, colour, roll);
    if (!image) {
      warnNoImages();
      return null;
    }
    const side = Math.max(8, Math.round(size));
    const half = side / 2;
    const pageWidth = (toNumber(page.get('width')) ?? 25) * CELL_PX;
    const pageHeight = (toNumber(page.get('height')) ?? 25) * CELL_PX;
    try {
      anchorMapImages(pageId);
    } catch (e) {
      // Never let the draw order stop blood being laid.
      log(`BloodAndHonor: could not place the map images: ${e?.message || e}`);
    }
    const graphic = createObj('graphic', {
      _subtype: 'token',
      _pageid: pageId,
      layer: 'map',
      imgsrc: image.imgsrc,
      left: clamp(Math.round(x), half, Math.max(half, pageWidth - half)),
      top: clamp(Math.round(y), half, Math.max(half, pageHeight - half)),
      width: side,
      height: side,
      rotation: roll(360) - 1,
      name: DECAL_NAME,
      gmnotes: `${DECAL_NOTE_PREFIX}${kind}`,
      tint_color: image.tint,
      controlledby: '',
      isdrawing: true,
    });
    if (!graphic) {
      return null;
    }
    // A new graphic is drawn last, so it is in front already; toFront makes
    // sure of it. Blood is never sent to the back: that puts it under the map image.
    toFront(graphic);
    records(pageId, true).push({ id: graphic.id, kind, at: Date.now(), g: group });
    getState().last = { pageId, g: group };
    enforceCap(pageId);
    return graphic;
  }

  /**
   * Works through the removal queue, a batch at a time.
   *
   * @returns {void}
   */
  function pumpRemovals() {
    removeTimer = null;
    for (const id of removeQueue.splice(0, REMOVE_BATCH)) {
      const graphic = getObj('graphic', id);
      if (graphic) {
        graphic.remove();
      }
    }
    if (removeQueue.length) {
      removeTimer = setTimeout(pumpRemovals, REMOVE_INTERVAL_MS);
    }
  }

  /**
   * Queues graphics for removal. The first batch goes at once.
   *
   * @param {string[]} ids Graphic IDs.
   * @returns {void}
   */
  function queueRemoval(ids) {
    if (!ids.length) {
      return;
    }
    removeQueue.push(...ids);
    if (removeTimer === null) {
      pumpRemovals();
    }
  }

  /**
   * Forgets and removes blood on a page.
   *
   * @param {string} pageId Page ID.
   * @param {string[]} ids Graphic IDs.
   * @returns {number} How many were recorded and are being removed.
   */
  function removeDecals(pageId, ids) {
    const gone = new Set(ids);
    if (!gone.size) {
      return 0;
    }
    const decals = getState().decals;
    const list = records(pageId);
    const kept = list.filter((d) => !gone.has(d.id));
    const n = list.length - kept.length;
    if (kept.length) {
      decals[pageId] = kept;
    } else {
      delete decals[pageId];
    }
    queueRemoval([...gone]);
    return n;
  }

  /**
   * Drops the record of a graphic that has been deleted, by us or by hand.
   *
   * @param {object} graphic Roll20 graphic.
   * @returns {void}
   */
  function forgetDecal(graphic) {
    const pageId = toText(graphic.get('_pageid'));
    const decals = getState().decals;
    const list = decals[pageId];
    if (!list) {
      return;
    }
    const kept = list.filter((d) => d.id !== graphic.id);
    if (kept.length === list.length) {
      return;
    }
    if (kept.length) {
      decals[pageId] = kept;
    } else {
      delete decals[pageId];
    }
  }

  /**
   * Drops everything recorded for a page that has been deleted.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function forgetPage(pageId) {
    const s = getState();
    delete s.decals[pageId];
    delete s.pages[pageId];
    if (s.last?.pageId === pageId) {
      s.last = null;
    }
  }

  /**
   * Keeps a page under its cap: the oldest trail drops go first, then the
   * oldest spatters, then the oldest pools.
   *
   * @param {string} pageId Page ID.
   * @returns {number} How many were removed.
   */
  function enforceCap(pageId) {
    const over = records(pageId).length - getSettings().pageCap;
    if (over <= 0) {
      return 0;
    }
    const list = records(pageId);
    const ids = [];
    for (const kind of CAP_ORDER) {
      for (const d of list) {
        if (ids.length >= over) {
          break;
        }
        if (d.kind === kind) {
          ids.push(d.id);
        }
      }
    }
    return removeDecals(pageId, ids);
  }

  /**
   * Removes blood older than the lifetime setting.
   *
   * @returns {number} How many were removed.
   */
  function sweepLifetime() {
    const minutes = getSettings().lifetime;
    if (!minutes) {
      return 0;
    }
    const cutoff = Date.now() - minutes * 60000;
    let n = 0;
    for (const [pageId, list] of Object.entries(getState().decals)) {
      n += removeDecals(
        pageId,
        list.filter((d) => d.at < cutoff).map((d) => d.id)
      );
    }
    return n;
  }

  /**
   * Starts the once-a-minute lifetime check.
   *
   * @returns {void}
   */
  function startLifetimeTimer() {
    if (lifetimeTimer !== null) {
      return;
    }
    const tick = () => {
      try {
        sweepLifetime();
      } catch (e) {
        log(`BloodAndHonor: lifetime check failed: ${e?.stack || e}`);
      }
      lifetimeTimer = setTimeout(tick, LIFETIME_CHECK_MS);
    };
    lifetimeTimer = setTimeout(tick, LIFETIME_CHECK_MS);
  }

  /**
   * Says whether a graphic is blood by its GM notes: ours, or 0.8's.
   *
   * @param {object} graphic Roll20 graphic.
   * @returns {boolean} True for blood.
   */
  function looksLikeBlood(graphic) {
    const notes = readNotes(graphic);
    return notes.startsWith(DECAL_NOTE_PREFIX) || notes === LEGACY_DECAL_NOTE;
  }

  /**
   * Removes blood.
   *
   * @param {object} [o] What to clear.
   * @param {string} [o.pageId] Clear this page.
   * @param {boolean} [o.all] Clear every page.
   * @param {string} [o.tokenId] Clear the blood around this token.
   * @param {boolean} [o.sweep] Also remove graphics that are blood by their GM notes but not in the record (after a state reset, or left by 0.8).
   * @returns {number} How many graphics are being removed.
   */
  function clearBlood({ pageId, all = false, tokenId, sweep = false } = {}) {
    const decals = getState().decals;
    if (tokenId) {
      const token = getObj('graphic', tokenId);
      if (!token) {
        return 0;
      }
      const page = toText(token.get('_pageid'));
      const x = toNumber(token.get('left')) ?? 0;
      const y = toNumber(token.get('top')) ?? 0;
      const reach =
        1.5 *
        Math.max(toNumber(token.get('width')) ?? CELL_PX, toNumber(token.get('height')) ?? CELL_PX);
      const near = (g) =>
        Math.hypot((toNumber(g.get('left')) ?? 0) - x, (toNumber(g.get('top')) ?? 0) - y) <= reach;
      const ids = records(page)
        .filter((d) => {
          const g = getObj('graphic', d.id);
          return !g || near(g);
        })
        .map((d) => d.id);
      let n = removeDecals(page, ids);
      if (sweep) {
        const extra = findObjs({ _type: 'graphic', _pageid: page })
          .filter((g) => !ids.includes(g.id) && looksLikeBlood(g) && near(g))
          .map((g) => g.id);
        queueRemoval(extra);
        n += extra.length;
      }
      return n;
    }

    let pageIds = [];
    if (all) {
      pageIds = Object.keys(decals);
    } else if (pageId) {
      pageIds = [pageId];
    }
    let n = 0;
    const taken = new Set();
    for (const id of pageIds) {
      const ids = records(id).map((d) => d.id);
      ids.forEach((i) => taken.add(i));
      n += removeDecals(id, ids);
    }
    if (sweep && (all || pageId)) {
      const filter = all ? { _type: 'graphic' } : { _type: 'graphic', _pageid: pageId };
      const extra = findObjs(filter)
        .filter((g) => !taken.has(g.id) && looksLikeBlood(g))
        .map((g) => g.id);
      queueRemoval(extra);
      n += extra.length;
    }
    if (all || getState().last?.pageId === pageId) {
      getState().last = null;
    }
    return n;
  }

  /**
   * Removes the blood made by the last hit or move.
   *
   * @returns {number} How many graphics are being removed.
   */
  function undoLast() {
    const s = getState();
    const last = s.last;
    if (!last) {
      return 0;
    }
    s.last = null;
    return removeDecals(
      last.pageId,
      records(last.pageId)
        .filter((d) => d.g === last.g)
        .map((d) => d.id)
    );
  }

  /**
   * Counts the blood recorded on a page.
   *
   * @param {string} pageId Page ID.
   * @returns {number} Count.
   */
  function countBlood(pageId) {
    return records(pageId).length;
  }

  /**
   * Counts the blood recorded on every page.
   *
   * @returns {{pageId: string, count: number}[]} Counts, for pages that have any.
   */
  function countAll() {
    return Object.entries(getState().decals).map(([pageId, list]) => ({
      pageId,
      count: list.length,
    }));
  }

  /**
   * Gives a place at the back of the draw order to map-layer graphics that have
   * none. On a page nobody has opened yet, Jumpgate leaves the map image out of
   * the page's draw order and then draws it over everything that is in it, so
   * blood laid there (by a command, or after damage from another Mod) could not
   * be seen, and bringing the blood forward did not help. Graphics that already
   * have a place are left where they are.
   *
   * @param {string} pageId Page ID.
   * @param {boolean} [again=false] Look again even if the page was done this session.
   * @returns {number} How many map graphics were given a place.
   */
  function anchorMapImages(pageId, again = false) {
    if (anchoredPages.has(pageId) && !again) {
      return 0;
    }
    const page = getObj('page', pageId);
    if (!page) {
      return 0;
    }
    anchoredPages.add(pageId);
    const order = new Set(toText(page.get('_zorder')).split(',').filter(Boolean));
    const ours = new Set(records(pageId).map((d) => d.id));
    const unplaced = findObjs({ _type: 'graphic', _pageid: pageId, layer: 'map' }).filter(
      (g) => !order.has(g.id) && !ours.has(g.id)
    );
    // The last one sent to the back ends up lowest, so go through them backwards
    // to keep the order they were found in.
    for (const g of unplaced.reverse()) {
      toBack(g);
    }
    return unplaced.length;
  }

  /**
   * Brings blood back in front of the map image. Jumpgate can add the map
   * image to a page's draw order after blood was made (when a client first
   * opens the page), which hides the blood under it. Any of our blood that sits
   * behind a map-layer graphic that is not ours is brought to the front again,
   * oldest first so newer blood stays on top.
   *
   * @param {string} pageId Page ID.
   * @param {boolean} [force=false] Bring all blood forward whatever the order says.
   * @returns {number} How many graphics were brought forward.
   */
  function resurface(pageId, force = false) {
    const page = getObj('page', pageId);
    const list = records(pageId);
    if (!page || !list.length) {
      return 0;
    }
    anchorMapImages(pageId, force);
    const order = toText(page.get('_zorder')).split(',').filter(Boolean);
    const ours = new Set(list.map((d) => d.id));
    const position = new Map();
    let lastForeign = -1;
    order.forEach((id, i) => {
      position.set(id, i);
      if (!ours.has(id)) {
        // IDs of removed graphics can linger in the order; they find nothing.
        const g = getObj('graphic', id);
        if (g?.get('layer') === 'map') {
          lastForeign = i;
        }
      }
    });
    if (lastForeign < 0 && !force) {
      return 0;
    }
    let n = 0;
    for (const d of list) {
      if (force || (position.get(d.id) ?? -1) < lastForeign) {
        const g = getObj('graphic', d.id);
        if (g) {
          toFront(g);
          n += 1;
        }
      }
    }
    return n;
  }

  /**
   * Brings a page's blood forward shortly, once however many changes arrive.
   *
   * @param {string} pageId Page ID.
   * @returns {void}
   */
  function scheduleResurface(pageId) {
    if (resurfaceTimers.has(pageId) || !records(pageId).length) {
      return;
    }
    resurfaceTimers.set(
      pageId,
      setTimeout(() => {
        resurfaceTimers.delete(pageId);
        try {
          resurface(pageId);
        } catch (e) {
          log(`BloodAndHonor: could not bring blood forward: ${e?.stack || e}`);
        }
      }, RESURFACE_DELAY_MS)
    );
  }

  // Other Mods: DeathTracker and HealthColors (read-only: which bar holds hit
  // points, what counts as Bloodied, when a token is dead), and the Mods that
  // tell observers about the token changes they make.

  // Mods that offer ObserveTokenChange(fn) and call fn(token, prev) after they
  // change a token. Roll20 raises no event for changes made by a Mod.
  const OBSERVED_MODS = ['TokenMod', 'SmartAoE'];

  /**
   * Returns another Mod's public object. Most Mods declare theirs with `const`
   * at the top of their script, which makes a name every script can see but no
   * property of globalThis, so each is looked up by its own name. A Mod that
   * loads after this one cannot be read until it has started (hence the catch).
   *
   * @param {string} name Global name.
   * @returns {object|null} The object, or null when the Mod is not installed.
   */
  function modObject(name) {
    let obj = null;
    try {
      switch (name) {
        case 'DeathTracker':
          obj = typeof DeathTracker !== 'undefined' ? DeathTracker : null;
          break;
        case 'HealthColors':
          obj = typeof HealthColors !== 'undefined' ? HealthColors : null;
          break;
        case 'TokenMod':
          obj = typeof TokenMod !== 'undefined' ? TokenMod : null;
          break;
        case 'SmartAoE':
          obj = typeof SmartAoE !== 'undefined' ? SmartAoE : null;
          break;
        case 'AlterBars':
          obj = typeof AlterBars !== 'undefined' ? AlterBars : null;
          break;
        default:
          break;
      }
    } catch {
      obj = null;
    }
    return obj && (typeof obj === 'object' || typeof obj === 'function') ? obj : null;
  }

  /**
   * Says whether DeathTracker 1.0 or later is installed (the version with
   * status listeners).
   *
   * @returns {boolean} True when it is.
   */
  function deathTrackerInstalled() {
    return typeof modObject('DeathTracker')?.onStatusChange === 'function';
  }

  /**
   * Says whether HealthColors is installed.
   *
   * @returns {boolean} True when it is.
   */
  function healthColorsInstalled() {
    return !!modObject('HealthColors');
  }

  /**
   * Reads DeathTracker's settings.
   *
   * @returns {object|null} Settings, or null when DeathTracker is not installed.
   */
  function deathTrackerSettings() {
    if (!deathTrackerInstalled() || typeof state === 'undefined') {
      return null;
    }
    const s = state.DeathTracker;
    return isRecord(s) && isRecord(s.settings) ? s.settings : null;
  }

  /**
   * Finds the hit point bar another Mod uses: DeathTracker's first, then
   * HealthColors'.
   *
   * @returns {{bar: number, from: string}|null} Bar number and the Mod it came from.
   */
  function sharedHpBar() {
    const dt = toNumber(deathTrackerSettings()?.hpBar);
    if (dt !== null && [1, 2, 3].includes(dt)) {
      return { bar: dt, from: 'DeathTracker' };
    }
    if (healthColorsInstalled() && typeof state !== 'undefined' && isRecord(state.HealthColors)) {
      const m = /^bar([123])$/.exec(String(state.HealthColors.auraBar || ''));
      if (m) {
        return { bar: Number(m[1]), from: 'HealthColors' };
      }
    }
    return null;
  }

  /**
   * Reads DeathTracker's Bloodied threshold.
   *
   * @returns {number|null} Percentage of maximum hit points, or null when unknown or off.
   */
  function deathTrackerBloodied() {
    const n = toNumber(deathTrackerSettings()?.bloodiedPercent);
    return n !== null && n > 0 && n <= 100 ? n : null;
  }

  /**
   * Asks DeathTracker to tell us when a token's status changes.
   *
   * @param {(change: {token: object, status: string, previous: string|null}) => void} fn Listener.
   * @returns {boolean} True when DeathTracker took it.
   */
  function listenToDeathTracker(fn) {
    if (!deathTrackerInstalled()) {
      return false;
    }
    modObject('DeathTracker').onStatusChange(fn);
    return true;
  }

  /**
   * Registers a token-change handler with every installed Mod that reports its
   * own changes.
   *
   * @param {(token: object, prev: object) => void} fn Handler.
   * @returns {string[]} Names of the Mods found.
   */
  function observeOtherMods(fn) {
    const found = [];
    for (const name of OBSERVED_MODS) {
      const mod = modObject(name);
      if (typeof mod?.ObserveTokenChange === 'function') {
        mod.ObserveTokenChange(fn);
        found.push(name);
      }
    }
    return found;
  }

  /**
   * Lists the Mods we work with that are installed.
   *
   * @returns {string[]} Names.
   */
  function modsFound() {
    const found = [];
    if (deathTrackerInstalled()) {
      found.push('DeathTracker');
    }
    if (healthColorsInstalled()) {
      found.push('HealthColors');
    }
    for (const name of [...OBSERVED_MODS, 'AlterBars']) {
      if (modObject(name)) {
        found.push(name);
      }
    }
    return found;
  }

  // Hit points from the bar the GM chose (or, on "auto", the bar DeathTracker
  // or HealthColors uses). A blank value, or a blank or zero maximum, means the
  // token's hit points are not tracked and it never bleeds.

  /**
   * @typedef {object} HitPoints
   * @property {number|null} value Current hit points, or null when the bar is empty or not a number.
   * @property {number|null} max Maximum, or null when blank, zero or not a number.
   */

  /**
   * Returns the hit point bar in use and where the choice came from.
   *
   * @returns {{bar: number, from: string}} Bar number (1 to 3) and 'setting', 'default' or a Mod's name.
   */
  function hpBarSource() {
    const setting = getSettings().hpBar;
    if (setting !== 'auto') {
      return { bar: setting, from: 'setting' };
    }
    return sharedHpBar() || { bar: 1, from: 'default' };
  }

  /**
   * Returns the hit point bar in use.
   *
   * @returns {number} Bar number (1 to 3).
   */
  function hpBar() {
    return hpBarSource().bar;
  }

  /**
   * Reads the maximum of the attribute a bar is linked to. Legacy sheets link by
   * attribute ID; the 2024 sheet links by name.
   *
   * @param {object} token Roll20 graphic.
   * @param {string} link Bar link.
   * @returns {number|null} Maximum.
   */
  function linkedMax(token, link) {
    const byId = getObj('attribute', link);
    if (byId) {
      return toNumber(byId.get('max'));
    }
    const characterId = toText(token.get('represents'));
    if (!characterId) {
      return null;
    }
    const [attr] = findObjs({ _type: 'attribute', _characterid: characterId, name: link });
    return attr ? toNumber(attr.get('max')) : null;
  }

  /**
   * Reads a token's hit points.
   *
   * @param {object} token Roll20 graphic.
   * @param {number} [bar] Bar number; the bar in use when left out.
   * @returns {HitPoints} Hit points.
   */
  function readHp(token, bar = hpBar()) {
    const value = toNumber(token.get(`bar${bar}_value`));
    let max = toNumber(token.get(`bar${bar}_max`));
    if (max === null || max <= 0) {
      const link = toText(token.get(`bar${bar}_link`));
      max = link ? linkedMax(token, link) : null;
    }
    return { value, max: max !== null && max > 0 ? max : null };
  }

  /**
   * Returns the bar value a change event saw before, as a number.
   *
   * @param {object|null} prev Previous attributes from a change event.
   * @param {number} [bar] Bar number; the bar in use when left out.
   * @returns {number|null} Previous hit points.
   */
  function previousHp(prev, bar = hpBar()) {
    return prev ? toNumber(prev[`bar${bar}_value`]) : null;
  }

  // Who bleeds, and in what colour: the GM's setting for the whole game, a
  // stored rule per character (or per token with no character), and 0.8's words
  // in a token's GM notes.

  /**
   * Returns the ID rules are stored against: the token's character, or the
   * token itself when it represents none. Every copy of a monster then follows
   * one rule.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string} Character or token ID.
   */
  function ruleKey(token) {
    return toText(token.get('represents')) || token.id;
  }

  /**
   * Lists the players who control a token: its character's controllers when it
   * represents one, else the token's own.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string[]} Player IDs, or 'all'.
   */
  function controllers(token) {
    const characterId = toText(token.get('represents'));
    const character = characterId ? getObj('character', characterId) : null;
    const raw = character ? character.get('controlledby') : token.get('controlledby');
    return toText(raw)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  /**
   * Says whether a token belongs to a player: a player (not a GM) controls it
   * or its character, or everyone does.
   *
   * @param {object} token Roll20 graphic.
   * @returns {boolean} True for a player's token.
   */
  function isPlayerToken(token) {
    return controllers(token).some((id) => id === 'all' || !playerIsGM(id));
  }

  /**
   * Says whether a token bleeds.
   *
   * @param {object} token Roll20 graphic.
   * @returns {boolean} True when it does.
   */
  function bleeds(token) {
    const rule = getRule(ruleKey(token));
    if (rule?.bleed === false) {
      return false;
    }
    if (/\bnoblood\b/i.test(readNotes(token))) {
      return false;
    }
    switch (getSettings().bleeders) {
      case 'players':
        return isPlayerToken(token);
      case 'npcs':
        return !isPlayerToken(token);
      case 'selected':
        return rule?.bleed === true;
      default:
        return true;
    }
  }

  /**
   * Returns a token's blood colour: its stored rule, then `bloodcolor_<name>`
   * in its GM notes (0.8's way), then the game's default.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string} Colour name or #rrggbb.
   */
  function colourFor(token) {
    const rule = getRule(ruleKey(token));
    if (rule?.colour) {
      return rule.colour;
    }
    const m = /\bbloodcolou?r_(#?\w+)/i.exec(readNotes(token));
    const noted = m ? parseColour(m[1]) : null;
    if (noted && (Object.hasOwn(COLOUR_NAMES, noted) || m[1].startsWith('#'))) {
      return noted;
    }
    return getSettings().colour;
  }

  // When blood is laid: a spatter when a wounded token is hit, a trail when it
  // moves, a pool when it drops. Also the same three laid by hand.

  // The hit points last handled for each token. A change that arrives by two
  // routes (an event and the watch, say) is handled once.
  const seen = new Map();
  // Distance moved since a token's last drop (pixels), and when it last left a trail.
  const carried = new Map();
  const trailedAt = new Map();

  /**
   * Returns the hit points last handled for a token.
   *
   * @param {string} id Token ID.
   * @returns {number|null|undefined} Hit points, null for an empty bar, undefined when never seen.
   */
  function seenHp(id) {
    return seen.get(id);
  }

  /**
   * Remembers a token's hit points without judging it.
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function noteHp(token) {
    seen.set(token.id, readHp(token).value);
  }

  /**
   * Forgets a token that has been deleted.
   *
   * @param {string} id Token ID.
   * @returns {void}
   */
  function forgetToken(id) {
    seen.delete(id);
    carried.delete(id);
    trailedAt.delete(id);
  }

  /**
   * Says whether blood is on for a page.
   *
   * @param {string} [pageId] Page ID; left out, only the master switch is checked.
   * @returns {boolean} True when blood is laid there.
   */
  function isEnabled(pageId) {
    return getSettings().enabled === true && !(pageId && isPageOff(pageId));
  }

  /**
   * Returns the blood levels in use, highest percentage first. With "follow
   * Bloodied" on, the first level starts at DeathTracker's Bloodied threshold.
   *
   * @returns {{percent: number, amount: string}[]} Levels.
   */
  function activeLevels() {
    const levels = getState().levels.map((l) => ({ ...l }));
    if (getSettings().followBloodied && levels.length) {
      const bloodied = deathTrackerBloodied();
      if (bloodied !== null) {
        levels[0].percent = bloodied;
        levels.sort((a, b) => b.percent - a.percent);
      }
    }
    return levels;
  }

  /**
   * Finds the amount of blood for a health percentage: the lowest level the
   * percentage has reached.
   *
   * @param {number} percent Hit points as a percentage of maximum.
   * @returns {string|null} 'light', 'moderate' or 'heavy'; null above the first level or when that level is off.
   */
  function levelFor(percent) {
    let amount = null;
    for (const level of activeLevels()) {
      if (percent <= level.percent) {
        amount = level.amount;
      }
    }
    return amount === 'off' ? null : amount;
  }

  /**
   * Reads where a token is and how big it is.
   *
   * @param {object} token Roll20 graphic.
   * @returns {{pageId: string, x: number, y: number, width: number, height: number}} Position and size in pixels.
   */
  function footprint(token) {
    return {
      pageId: toText(token.get('_pageid')),
      x: toNumber(token.get('left')) ?? 0,
      y: toNumber(token.get('top')) ?? 0,
      width: toNumber(token.get('width')) ?? CELL_PX,
      height: toNumber(token.get('height')) ?? CELL_PX,
    };
  }

  /**
   * Says whether a token is one blood is laid for automatically.
   *
   * @param {object} token Roll20 graphic.
   * @param {boolean} [anyLayer=false] Skip the "on the token layer" test.
   * @returns {boolean} True when it may bleed.
   */
  function mayBleed(token, anyLayer = false) {
    return (
      isToken(token) &&
      isEnabled(toText(token.get('_pageid'))) &&
      (anyLayer || token.get('layer') === 'objects') &&
      bleeds(token)
    );
  }

  /**
   * Lays spatters at a token.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} [o] Options.
   * @param {number} [o.count=1] How many.
   * @param {number} [o.size=100] Size as a percentage of the token's width.
   * @param {string} [o.colour] Colour; the token's own when left out.
   * @param {number} [o.group] Group number, for undo.
   * @returns {object[]} The graphics made.
   */
  function spatterAt(token, { count = 1, size = 100, colour, group = newGroup() } = {}) {
    const at = footprint(token);
    const made = [];
    for (let i = 0; i < count; i += 1) {
      const g = layDecal({
        kind: KIND.SPATTER,
        pageId: at.pageId,
        // Somewhere inside the token's footprint.
        x: at.x + roll(Math.round(at.width) + 1) - 1 - at.width / 2,
        y: at.y + roll(Math.round(at.height) + 1) - 1 - at.height / 2,
        size: (at.width * size) / 100,
        colour: colour || colourFor(token),
        group,
      });
      if (g) {
        made.push(g);
      }
    }
    return made;
  }

  /**
   * Lays a pool under a token.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} [o] Options.
   * @param {string} [o.colour] Colour; the token's own when left out.
   * @param {number} [o.group] Group number, for undo.
   * @returns {object|null} The graphic made.
   */
  function poolAt(token, { colour, group = newGroup() } = {}) {
    const at = footprint(token);
    return layDecal({
      kind: KIND.POOL,
      pageId: at.pageId,
      x: at.x,
      y: at.y,
      size: Math.max(at.width, at.height) * POOL_SIZE,
      colour: colour || colourFor(token),
      group,
    });
  }

  /**
   * Reads a `lastmove` value: a flat list `x0,y0,x1,y1,…` of the points a move
   * passed through before its end.
   *
   * @param {*} raw Value of the token's lastmove.
   * @returns {{x: number, y: number}[]} Points.
   */
  function parseLastMove(raw) {
    const numbers = toText(raw)
      .split(',')
      .map((n) => toNumber(n));
    const points = [];
    for (let i = 0; i + 1 < numbers.length; i += 2) {
      if (numbers[i] !== null && numbers[i + 1] !== null) {
        points.push({ x: numbers[i], y: numbers[i + 1] });
      }
    }
    return points;
  }

  /**
   * Returns the path of a token's last move, ending where it is now.
   *
   * @param {object} token Roll20 graphic.
   * @returns {{x: number, y: number}[]} Points.
   */
  function lastPath(token) {
    const at = footprint(token);
    return [...parseLastMove(token.get('lastmove')), { x: at.x, y: at.y }];
  }

  /**
   * Measures a path.
   *
   * @param {{x: number, y: number}[]} path Points.
   * @returns {number} Length in pixels.
   */
  function pathLength(path) {
    let total = 0;
    for (let i = 1; i < path.length; i += 1) {
      total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    }
    return total;
  }

  /**
   * Finds the points along a path at a first distance and then every so often.
   *
   * @param {{x: number, y: number}[]} path Points.
   * @param {number} first Distance of the first point from the start (pixels).
   * @param {number} spacing Distance between points (pixels).
   * @param {number} most Most points to return.
   * @returns {{x: number, y: number}[]} Points on the path.
   */
  function pointsAlong(path, first, spacing, most) {
    const out = [];
    let next = Math.max(0, first);
    let walked = 0;
    for (let i = 1; i < path.length && out.length < most; i += 1) {
      const a = path[i - 1];
      const b = path[i];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      while (length > 0 && next <= walked + length && out.length < most) {
        const share = (next - walked) / length;
        out.push({ x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share });
        next += spacing;
      }
      walked += length;
    }
    return out;
  }

  /**
   * Lays drops at points.
   *
   * @param {object} token Roll20 graphic.
   * @param {{x: number, y: number}[]} points Where.
   * @param {string} [colour] Colour; the token's own when left out.
   * @param {number} [group] Group number, for undo.
   * @returns {object[]} The graphics made.
   */
  function dropsAt(token, points, colour, group = newGroup()) {
    const at = footprint(token);
    const size = Math.max(at.width * TRAIL_SIZE, 12);
    const wobble = Math.max(1, Math.round(size / 2));
    const made = [];
    for (const p of points) {
      const g = layDecal({
        kind: KIND.TRAIL,
        pageId: at.pageId,
        x: p.x + roll(wobble + 1) - 1 - wobble / 2,
        y: p.y + roll(wobble + 1) - 1 - wobble / 2,
        size,
        colour: colour || colourFor(token),
        group,
      });
      if (g) {
        made.push(g);
      }
    }
    return made;
  }

  /**
   * Lays a trail along a path, by hand: a drop every `trailSpacing` cells, up
   * to `trailMax`, with no roll.
   *
   * @param {object} token Roll20 graphic.
   * @param {{x: number, y: number}[]} [points] The path; the token's last move when left out.
   * @param {object} [o] Options.
   * @param {string} [o.colour] Colour; the token's own when left out.
   * @returns {object[]} The graphics made.
   */
  function trailAlong(token, points, { colour } = {}) {
    const path = Array.isArray(points) && points.length ? points : lastPath(token);
    const clean = path.filter(
      (p) => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y))
    );
    if (!clean.length) {
      return [];
    }
    const settings = getSettings();
    const spacing = settings.trailSpacing * cellSize(getObj('page', toText(token.get('_pageid'))));
    const spots =
      clean.length === 1 || pathLength(clean) < spacing / 2
        ? [clean.at(-1)]
        : pointsAlong(clean, spacing / 2, spacing, settings.trailMax);
    return dropsAt(token, spots, colour);
  }

  /**
   * Judges a token whose hit points changed: a pool when it dropped to 0, a
   * spatter when it was hit inside a blood level.
   *
   * @param {object} token Roll20 graphic.
   * @param {number|null} [prevHp] Hit points before; when left out, the value last seen.
   * @param {object} [o] Options.
   * @param {number} [o.now] Hit points now, when the bar may not show them yet.
   * @returns {object[]} The graphics made.
   */
  function judgeHp(token, prevHp, { now } = {}) {
    if (!isToken(token)) {
      return [];
    }
    const { value: read, max } = readHp(token);
    const value = now ?? read;
    const before = seen.get(token.id);
    seen.set(token.id, value);
    if (value === null || max === null || before === value) {
      return [];
    }
    const prev = prevHp === undefined ? (before ?? null) : prevHp;
    if (prev === null || value >= prev || !mayBleed(token)) {
      return [];
    }
    const settings = getSettings();
    if (value <= 0) {
      // Once per fall. With "pool on dead", DeathTracker says when.
      const ours = settings.poolOn === 'zero' || !deathTrackerInstalled();
      if (prev > 0 && settings.pool && ours) {
        const pool = poolAt(token);
        return pool ? [pool] : [];
      }
      return [];
    }
    const name = levelFor((value / max) * 100);
    if (!name || !settings.spatter) {
      return [];
    }
    const amount = getState().amounts[name];
    if (!chance(amount.hit)) {
      return [];
    }
    // Inside the level's size, a bigger hit makes a bigger spatter.
    const share = clamp((prev - value) / max, 0, 1);
    return spatterAt(token, {
      count: rollBetween(amount.min, amount.max),
      size: amount.size * (HIT_SIZE_MIN + (HIT_SIZE_MAX - HIT_SIZE_MIN) * share),
    });
  }

  /**
   * Judges a token that moved: drops along its path when it is inside a blood
   * level. The distance since its last drop is carried from move to move, since
   * arrow keys report one cell at a time.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} prev Previous attributes from the change event.
   * @returns {object[]} The graphics made.
   */
  function judgeMove(token, prev) {
    if (!isToken(token) || !prev || !getSettings().trail || !mayBleed(token)) {
      return [];
    }
    const { value, max } = readHp(token);
    if (value === null || max === null || value <= 0) {
      return [];
    }
    const name = levelFor((value / max) * 100);
    if (!name) {
      return [];
    }
    const settings = getSettings();
    const amount = getState().amounts[name];
    const cell = cellSize(getObj('page', toText(token.get('_pageid'))));
    // Heavy bleeding leaves its drops closer together.
    const spacing = settings.trailSpacing * cell * (name === 'heavy' ? 0.5 : 1);
    // A move made by a person rewrites lastmove; one made by a Mod may not, and
    // then the path is from where the token was.
    const moved = toText(token.get('lastmove')) !== toText(prev.lastmove);
    const start = { x: toNumber(prev.left) ?? 0, y: toNumber(prev.top) ?? 0 };
    const at = footprint(token);
    const path = moved ? lastPath(token) : [start, { x: at.x, y: at.y }];
    const length = pathLength(path);
    if (length <= 0) {
      return [];
    }
    const before = carried.get(token.id) || 0;
    const total = Math.min(before + length, spacing * settings.trailMax);
    const time = Date.now();
    if (total < spacing || time - (trailedAt.get(token.id) ?? -Infinity) < TRAIL_COOLDOWN_MS) {
      carried.set(token.id, total);
      return [];
    }
    carried.set(token.id, 0);
    if (!chance(amount.move)) {
      return [];
    }
    trailedAt.set(token.id, time);
    const first = clamp(spacing - before, 0, length);
    return dropsAt(token, pointsAlong(path, first, spacing, settings.trailMax));
  }

  /**
   * Hears from DeathTracker that a token's status changed. With "pool on
   * dead", a pool is laid when the status becomes dead: for a PC that is after
   * three failed death saves. DeathTracker may already have moved the token to
   * another layer, so the layer is not tested.
   *
   * @param {{token: object, status: string, previous: string|null}} change The change.
   * @returns {object|null} The pool made.
   */
  function onDeathTrackerStatus(change) {
    const settings = getSettings();
    if (
      change?.status !== 'dead' ||
      change.previous === 'dead' ||
      !settings.pool ||
      settings.poolOn !== 'dead' ||
      !mayBleed(change.token, true)
    ) {
      return null;
    }
    return poolAt(change.token);
  }

  // Chat cards: the main menu, settings, blood levels, amounts, images, status
  // and help.

  // Every command, with the key of its description under help.*. Shared by the
  // help card and the Help handout.
  const COMMAND_LIST = [
    ['', 'menu'],
    ['on | off', 'onOff'],
    ['page on | off', 'page'],
    ['clear [page | selected | all] [--sweep]', 'clear'],
    ['undo', 'undo'],
    ['front', 'front'],
    ['spatter [light | moderate | heavy]', 'spatter'],
    ['pool', 'pool'],
    ['trail', 'trail'],
    ['set colour <colour | default>', 'setColour'],
    ['set bleed on | off', 'setBleed'],
    ['set clear', 'setClear'],
    ['level <n> <percent> <light | moderate | heavy | off>', 'level'],
    ['level add | remove <n> | reset', 'levelManage'],
    ['amount <light | moderate | heavy> <min> <max> <size> <hit> <move>', 'amount'],
    ['amount reset', 'amountReset'],
    ['image set <slot> [address | default | off]', 'imageSet'],
    ['image add <spatter | pool> [address]', 'imageAdd'],
    ['image list | remove <spatter | pool> <n> | reset', 'imageManage'],
    ['config [setting value]', 'config'],
    ['config reset', 'configReset'],
    ['status', 'status'],
    ['journal rebuild', 'journal'],
    ['help', 'help'],
  ];

  // Button columns of the levels card (percent, amount, remove) and the images
  // card (Replace, Default, Off), in pixels. Within a card every button column
  // has the same width.
  const LEVEL_BUTTON_PX = [62, 62, 62];
  const IMAGE_BUTTON_PX = [62, 62, 62];

  // The settings card's sections and what is in each.
  const SETTING_SECTIONS = [
    ['general', ['enabled', 'bleeders', 'colour', 'language', 'showReadyMessage']],
    ['hp', ['hpBar', 'followBloodied', 'watch']],
    ['blood', ['spatter', 'trail', 'pool', 'poolOn', 'trailSpacing', 'trailMax']],
    ['limits', ['pageCap', 'lifetime', 'playersClear']],
  ];

  /**
   * Turns text into something safe inside a roll query option.
   *
   * @param {string} text Text.
   * @returns {string} Text without characters a query would split on.
   */
  function queryText(text) {
    return toText(text)
      .replaceAll(/[|,{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  /**
   * Builds one option of a roll query: a label and the value it sends.
   *
   * @param {string} label Label (made safe here).
   * @param {string|number} value Value sent.
   * @returns {string} Option text.
   */
  function option(label, value) {
    return queryText(label) + ',' + value;
  }

  /**
   * Builds a roll query that asks for a value.
   *
   * @param {string} prompt Question (made safe here).
   * @param {string|string[]} options Options from option(), or a default value.
   * @returns {string} Query text.
   */
  function query(prompt, options) {
    const list = Array.isArray(options) ? options.join('|') : options;
    return '?{' + queryText(prompt) + '|' + list + '}';
  }

  /**
   * Builds a query that asks for an amount (light, moderate, heavy and,
   * optionally, off).
   *
   * @param {string} lang Locale.
   * @param {string[]} [names=AMOUNT_NAMES] Amounts offered.
   * @returns {string} Query text.
   */
  function amountQuery(lang, names = AMOUNT_NAMES) {
    return query(
      t('prompts.amount', lang),
      names.map((a) => option(t('amounts.' + a, lang), a))
    );
  }

  /**
   * Builds a query that asks "are you sure?" before a big change.
   *
   * @param {string} promptKey Key of the question.
   * @param {string} goKey Key of the button that goes ahead.
   * @param {string} go Value sent to go ahead.
   * @param {string} stay Value sent to cancel.
   * @param {string} lang Locale.
   * @returns {string} Query text.
   */
  function confirmQuery(promptKey, goKey, go, stay, lang) {
    return query(t(promptKey, lang), [
      option(t('buttons.cancel', lang), stay),
      option(t(goKey, lang), go),
    ]);
  }

  /**
   * Returns the page a player is looking at: the GM's last page, or for a
   * player the page they have been put on.
   *
   * @param {string} playerId Player ID.
   * @returns {string} Page ID.
   */
  function pageOf(playerId) {
    const campaign = Campaign();
    const player = getObj('player', playerId);
    if (player && playerIsGM(playerId)) {
      return toText(player.get('_lastpage')) || toText(campaign.get('playerpageid'));
    }
    const own = campaign.get('playerspecificpages');
    return (isRecord(own) && toText(own[playerId])) || toText(campaign.get('playerpageid'));
  }

  /**
   * Returns a page's name for chat.
   *
   * @param {string} pageId Page ID.
   * @param {string} lang Locale.
   * @returns {string} Escaped name.
   */
  function pageName(pageId, lang) {
    const page = getObj('page', pageId);
    return escapeForChat(truncate(toText(page?.get('name')) || t('status.unnamedPage', lang), 28));
  }

  /**
   * Builds a coloured On or Off label.
   *
   * @param {boolean} on Whether it is on.
   * @param {string} lang Locale.
   * @returns {string} HTML.
   */
  function onOff(on, lang) {
    return `<span style="color:${on ? COLOR_SUCCESS : COLOR_FAILURE};font-weight:bold">${escapeHtml(t(on ? 'buttons.on' : 'buttons.off', lang))}</span>`;
  }

  // Small print under a row or at the foot of a card.
  const note = buildNote;

  /**
   * Describes a colour.
   *
   * @param {string} colour Colour name or #rrggbb.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function colourLabel(colour, lang) {
    return Object.hasOwn(COLOUR_NAMES, colour) ? t(`colours.${colour}`, lang) : colour;
  }

  /**
   * Builds a colour swatch.
   *
   * @param {string} colour Colour name or #rrggbb.
   * @returns {string} HTML.
   */
  function swatch(colour) {
    return `<span style="display:inline-block;width:0.8em;height:0.8em;border-radius:50%;background:${colourHex(colour)};border:1px solid #000;vertical-align:-0.05em;margin-right:4px"></span>`;
  }

  /**
   * Builds the options of a colour query.
   *
   * @param {string} lang Locale.
   * @returns {string} Options, separated by |.
   */
  function colourOptions(lang) {
    return Object.keys(COLOUR_NAMES)
      .map((name) => option(t('colours.' + name, lang), name))
      .join('|');
  }

  /**
   * Sends the main menu.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showMenu(playerId) {
    const lang = getLang();
    const settings = getSettings();
    const pageId = pageOf(playerId);
    const pageOn = !isPageOff(pageId);
    const b = (key, cmd) =>
      button(t(`buttons.${key}`, lang), `${COMMAND} ${cmd}`, { primary: true });
    const b2 = (key, cmd) => button(t(`buttons.${key}`, lang), `${COMMAND} ${cmd}`);
    const pageCommand = pageOn ? 'page off' : 'page on';
    whisper(playerId, t('titles.menu', lang), [
      buildButtonRows([
        {
          labelHtml: `${escapeHtml(t('menu.blood', lang))} · ${onOff(settings.enabled, lang)}`,
          buttons: [b2(settings.enabled ? 'turnOff' : 'turnOn', settings.enabled ? 'off' : 'on')],
        },
        {
          labelHtml: `${escapeHtml(t('menu.page', lang, { page: pageName(pageId, lang) }))} · ${onOff(pageOn, lang)}`,
          buttons: [b2(pageOn ? 'turnOff' : 'turnOn', pageCommand)],
        },
      ]),
      buildRow(
        t('menu.count', lang),
        `${getLtrMark(lang)}<strong>${countBlood(pageId)}</strong> / ${settings.pageCap}`
      ),
      buildSectionLabel(t('sections.clear', lang)),
      buildButtonGrid([
        b('clearPage', 'clear page'),
        b('clearSelected', 'clear selected'),
        b2(
          'clearAll',
          'clear ' + confirmQuery('prompts.clearAll', 'buttons.clearAll', 'all', 'none', lang)
        ),
        b2('undo', 'undo'),
        b2('front', 'front'),
      ]),
      buildSectionLabel(t('sections.byHand', lang)),
      buildButtonGrid(
        [b('spatter', 'spatter ' + amountQuery(lang)), b('pool', 'pool'), b('trail', 'trail')],
        3
      ),
      buildSectionLabel(t('sections.selected', lang)),
      buildButtonGrid([
        b2(
          'colour',
          'set colour ' +
            query(t('prompts.colour', lang), [
              option(t('choices.defaultColour', lang), 'default'),
              colourOptions(lang),
            ])
        ),
        b2('bleedOn', 'set bleed on'),
        b2('bleedOff', 'set bleed off'),
        b2('clearRule', 'set clear'),
      ]),
      buildSectionLabel(t('sections.setUp', lang)),
      buildButtonGrid([
        b2('settings', 'config'),
        b2('levels', 'level'),
        b2('amounts', 'amount'),
        b2('images', 'image list'),
        b2('status', 'status'),
        b2('help', 'help'),
      ]),
      note(`v${SCRIPT_VERSION}`),
    ]);
  }

  /**
   * Describes a setting's value.
   *
   * @param {string} key Setting.
   * @param {*} value Value.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function describeValue(key, value, lang) {
    if (BOOLEAN_SETTINGS.includes(key)) {
      return t(value ? 'buttons.on' : 'buttons.off', lang);
    }
    if (key === 'hpBar') {
      if (value !== 'auto') {
        return t('choices.hpBar.bar', lang, { bar: value });
      }
      return t('choices.hpBar.autoNow', lang, { bar: hpBarSource().bar });
    }
    if (key in SETTING_CHOICES) {
      return t(`choices.${key}.${value}`, lang);
    }
    if (key === 'colour') {
      return colourLabel(value, lang);
    }
    if (key === 'lifetime') {
      return value > 0 ? t('choices.minutes', lang, { n: value }) : t('buttons.off', lang);
    }
    if (key === 'trailSpacing') {
      return t('choices.cells', lang, { n: value });
    }
    if (key === 'language') {
      const def = LOCALE_DEFINITIONS.find((d) => d.code === value);
      return def?.nativeName || def?.name || value;
    }
    return toText(value);
  }

  /**
   * Builds the command a setting's button runs (with a query for its value).
   *
   * @param {string} key Setting.
   * @param {*} value Current value.
   * @param {string} lang Locale.
   * @returns {string} Command.
   */
  function settingCommand(key, value, lang) {
    const set = `${COMMAND} config ${key}`;
    const label = t(`settings.${key}`, lang);
    if (BOOLEAN_SETTINGS.includes(key)) {
      return `${set} ${value ? 'off' : 'on'} --menu`;
    }
    let ask = null;
    if (key === 'hpBar') {
      ask = query(
        label,
        SETTING_CHOICES.hpBar.map((v) =>
          v === 'auto'
            ? option(t('choices.hpBar.auto', lang), 'auto')
            : option(t('choices.hpBar.bar', lang, { bar: v }), v)
        )
      );
    } else if (key in SETTING_CHOICES) {
      ask = query(
        label,
        SETTING_CHOICES[key].map((v) => option(t(`choices.${key}.${v}`, lang), v))
      );
    } else if (key === 'colour') {
      ask = query(label, colourOptions(lang));
    } else if (key in NUMBER_SETTINGS) {
      const [min, max] = NUMBER_SETTINGS[key];
      ask = query(`${label} ${min}-${max}`, String(value));
    } else if (key === 'language') {
      ask = query(
        label,
        LOCALE_DEFINITIONS.map((d) => option(d.nativeName || d.name, d.code))
      );
    }
    return ask ? `${set} ${ask} --menu` : set;
  }

  /**
   * Builds the button of one setting, showing its value.
   *
   * @param {string} key Setting.
   * @param {object} s Settings.
   * @param {string} lang Locale.
   * @returns {object} Button from button().
   */
  function settingButton(key, s, lang) {
    return button(
      truncate(describeValue(key, s[key], lang), 26),
      settingCommand(key, s[key], lang),
      {
        prefixHtml: key === 'colour' ? swatch(s.colour) : '',
      }
    );
  }

  /**
   * Returns the small print shown under a setting, if any.
   *
   * @param {string} key Setting.
   * @param {object} s Settings.
   * @param {string} lang Locale.
   * @returns {string} Note HTML, or ''.
   */
  function settingNote(key, s, lang) {
    if (key === 'hpBar' && s.hpBar === 'auto') {
      const from = hpBarSource().from;
      return note(
        from === 'default' ? t('notes.barDefault', lang) : t('notes.barFrom', lang, { mod: from })
      );
    }
    if ((key === 'followBloodied' || key === 'poolOn') && !deathTrackerInstalled()) {
      return note(t('notes.needsDeathTracker', lang));
    }
    return '';
  }

  /**
   * Builds one section of the settings card: its rows, split where a note
   * sits under a setting.
   *
   * @param {string[]} keys Settings in the section.
   * @param {object} s Settings.
   * @param {string} lang Locale.
   * @param {number} lines Button height in lines.
   * @returns {string[]} HTML parts.
   */
  function settingSection(keys, s, lang, lines) {
    const parts = [];
    let rows = [];
    for (const key of keys) {
      rows.push({ label: t(`settings.${key}`, lang), buttons: [settingButton(key, s, lang)] });
      const extra = settingNote(key, s, lang);
      if (extra) {
        parts.push(buildButtonRows(rows, { lines }), extra);
        rows = [];
      }
    }
    if (rows.length) {
      parts.push(buildButtonRows(rows, { lines }));
    }
    return parts;
  }

  /**
   * Sends the settings card. Every value button has one width and one height
   * (enough for the longest value), so they form one straight column.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showSettings(playerId) {
    const lang = getLang();
    const s = getSettings();
    const allKeys = SETTING_SECTIONS.flatMap(([, keys]) => keys);
    const lines = buttonLines(
      allKeys.map((key) => settingButton(key, s, lang)),
      VALUE_BUTTON_PX
    );
    const parts = SETTING_SECTIONS.flatMap(([section, keys]) => [
      buildSectionLabel(t(`sections.${section}`, lang)),
      ...settingSection(keys, s, lang, lines),
    ]);
    parts.push(
      buildDivider(),
      buildButtonGrid([
        button(t('buttons.levels', lang), `${COMMAND} level`),
        button(t('buttons.amounts', lang), `${COMMAND} amount`),
        button(t('buttons.images', lang), `${COMMAND} image list`),
        button(t('buttons.rebuild', lang), `${COMMAND} journal rebuild`),
        button(
          t('buttons.reset', lang),
          `${COMMAND} config ` +
            confirmQuery('prompts.reset', 'buttons.reset', 'reset', 'none', lang)
        ),
        button(t('buttons.back', lang), COMMAND, { primary: true }),
      ])
    );
    whisper(playerId, t('titles.settings', lang), parts);
  }

  /**
   * Sends the blood levels card.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showLevels(playerId) {
    const lang = getLang();
    const levels = getState().levels;
    const askAmount = amountQuery(lang, LEVEL_AMOUNTS);
    const askPercent = (value) => query(t('prompts.percent', lang), String(value));
    const rows = levels.map((level, i) => {
      const n = i + 1;
      return {
        label: t('levels.row', lang, { n }),
        buttons: [
          button(
            `${getLtrMark(lang)}≤ ${level.percent}%`,
            `${COMMAND} level ${n} ${askPercent(level.percent)} ${level.amount} --menu`
          ),
          button(
            t(`amounts.${level.amount}`, lang),
            `${COMMAND} level ${n} ${level.percent} ${askAmount} --menu`
          ),
          levels.length > 1 ? button('✕', `${COMMAND} level remove ${n} --menu`) : null,
        ],
      };
    });
    const parts = [
      note(t('notes.levels', lang)),
      buildButtonRows(rows, { widths: LEVEL_BUTTON_PX }),
      buildRow(t('levels.pool', lang), `<span>${escapeHtml(t('levels.poolAt', lang))}</span>`),
    ];
    const bloodied = deathTrackerBloodied();
    if (getSettings().followBloodied && bloodied !== null) {
      parts.push(note(t('notes.followBloodied', lang, { percent: activeLevels()[0].percent })));
    }
    parts.push(
      buildDivider(),
      buildButtonGrid([
        levels.length < MAX_LEVELS
          ? button(
              t('buttons.addLevel', lang),
              `${COMMAND} level add ${askPercent(20)} ${askAmount} --menu`
            )
          : null,
        button(t('buttons.reset', lang), `${COMMAND} level reset --menu`),
        button(t('buttons.amounts', lang), `${COMMAND} amount`),
        button(t('buttons.back', lang), COMMAND, { primary: true }),
      ])
    );
    whisper(playerId, t('titles.levels', lang), parts);
  }

  /**
   * Sends the amounts card.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showAmounts(playerId) {
    const lang = getLang();
    const amounts = getState().amounts;
    const parts = [note(t('notes.amounts', lang))];
    for (const name of AMOUNT_NAMES) {
      const rows = AMOUNT_FIELDS.map((field) => {
        const [min, max] = AMOUNT_RANGES[field];
        const value = amounts[name][field];
        const unit = field === 'min' || field === 'max' ? '' : '%';
        return {
          label: t(`amountFields.${field}`, lang),
          buttons: [
            button(
              `${value}${unit}`,
              `${COMMAND} amount ${name} ${field} ` +
                query(`${t('amountFields.' + field, lang)} ${min}-${max}`, String(value)) +
                ' --menu'
            ),
          ],
        };
      });
      parts.push(buildSectionLabel(t(`amounts.${name}`, lang)), buildButtonRows(rows));
    }
    parts.push(
      buildDivider(),
      buildButtonGrid(
        [
          button(t('buttons.reset', lang), `${COMMAND} amount reset --menu`),
          button(t('buttons.levels', lang), `${COMMAND} level`),
          button(t('buttons.back', lang), COMMAND, { primary: true }),
        ],
        3
      )
    );
    whisper(playerId, t('titles.amounts', lang), parts);
  }

  /**
   * Builds a small picture of a blood image.
   *
   * @param {string} address Image address.
   * @returns {string} HTML.
   */
  function thumb(address) {
    return `<img src="${escapeHtml(address)}" style="width:32px;height:32px;vertical-align:middle;margin-right:4px" />`;
  }

  /**
   * Builds the label of an image row: the picture, then the slot and what is
   * in it.
   *
   * @param {string} picture Picture HTML, or ''.
   * @param {string} text Text (escaped here).
   * @returns {string} HTML.
   */
  function imageLabel(picture, text) {
    return `${picture}<span style="font-size:0.95em">${escapeHtml(text)}</span>`;
  }

  /**
   * Builds the row of one of the nine image slots: Replace, Default and Off
   * always sit in the same three columns, left empty when they do not apply.
   *
   * @param {string} slot Slot.
   * @param {*} value Stored value: '' (default), 'off' or an address.
   * @param {string} lang Locale.
   * @returns {object} Row for buildButtonRows.
   */
  function imageSlotRow(slot, value, lang) {
    let stateKey = 'default';
    if (value === 'off') {
      stateKey = 'off';
    } else if (value) {
      stateKey = 'replaced';
    }
    const picture = value === 'off' ? '' : thumb(value || defaultAddress(slot));
    const cmd = `${COMMAND} image set ${slot}`;
    return {
      labelHtml: imageLabel(picture, `${slot} · ${t('images.' + stateKey, lang)}`),
      buttons: [
        button(
          t('buttons.replace', lang),
          `${cmd} ${query(t('prompts.address', lang), '')} --menu`
        ),
        value ? button(t('buttons.default', lang), `${cmd} default --menu`) : null,
        value === 'off' ? null : button(t('buttons.off', lang), `${cmd} off --menu`),
      ],
    };
  }

  /**
   * Sends the images card.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showImages(playerId) {
    const lang = getLang();
    const images = getState().images;
    const parts = [
      note(t('notes.images', lang)),
      buildButtonRows(
        IMAGE_SLOTS.map((slot) => imageSlotRow(slot, images[slot], lang)).map((row) =>
          // No replaced image: no Default column, so no gap.
          IMAGE_SLOTS.some((slot) => images[slot])
            ? row
            : { ...row, buttons: row.buttons.filter((_, i) => i !== 1) }
        ),
        {
          widths: IMAGE_SLOTS.some((slot) => images[slot])
            ? IMAGE_BUTTON_PX
            : IMAGE_BUTTON_PX.slice(1),
        }
      ),
    ];
    for (const kind of ['spatter', 'pool']) {
      parts.push(buildSectionLabel(t(`images.extra.${kind}`, lang)));
      const list = images.extra[kind];
      if (list.length) {
        parts.push(
          buildButtonRows(
            list.map((address, i) => ({
              labelHtml: imageLabel(thumb(address), `${i + 1}`),
              buttons: [
                button(
                  t('buttons.remove', lang),
                  `${COMMAND} image remove ${kind} ${i + 1} --menu`
                ),
              ],
            }))
          )
        );
      } else {
        parts.push(note(t('images.none', lang)));
      }
      parts.push(
        buildButtonGrid([
          button(t('buttons.addSelected', lang), `${COMMAND} image add ${kind} --menu`),
        ])
      );
    }
    parts.push(
      buildDivider(),
      note(
        t('images.inUse', lang, {
          spatters: candidates('spatter').length,
          pools: candidates('pool').length,
        })
      ),
      buildButtonGrid([
        button(
          t('buttons.reset', lang),
          `${COMMAND} image ` +
            confirmQuery('prompts.resetImages', 'buttons.reset', 'reset', 'list', lang) +
            ' --menu'
        ),
        button(t('buttons.back', lang), COMMAND, { primary: true }),
      ])
    );
    whisper(playerId, t('titles.images', lang), parts);
  }

  /**
   * Describes the blood levels in one line each.
   *
   * @param {string} lang Locale.
   * @returns {string[]} Lines of text.
   */
  function levelLines(lang) {
    return activeLevels().map((level) =>
      t('levels.line', lang, {
        percent: level.percent,
        amount: t(`amounts.${level.amount}`, lang),
      })
    );
  }

  /**
   * Sends the status card.
   *
   * @param {string|null} playerId Player to tell (null for the GMs).
   * @returns {void}
   */
  function showStatus(playerId) {
    const lang = getLang();
    const s = getSettings();
    const source = hpBarSource();
    const FROM_KEYS = { setting: 'status.fromSetting', default: 'status.fromDefault' };
    const from = FROM_KEYS[source.from] ? t(FROM_KEYS[source.from], lang) : source.from;
    const counts = countAll();
    const mods = modsFound();
    const parts = [
      buildRow(t('menu.blood', lang), onOff(s.enabled, lang)),
      buildRow(
        t('settings.hpBar', lang),
        escapeHtml(t('status.bar', lang, { bar: source.bar, from }))
      ),
      buildRow(t('settings.bleeders', lang), escapeHtml(t(`choices.bleeders.${s.bleeders}`, lang))),
      buildRow(
        t('settings.poolOn', lang),
        escapeHtml(
          t(
            `choices.poolOn.${s.poolOn === 'dead' && !deathTrackerInstalled() ? 'zero' : s.poolOn}`,
            lang
          )
        )
      ),
      buildRow(
        t('settings.colour', lang),
        `${swatch(s.colour)}${escapeHtml(colourLabel(s.colour, lang))}`
      ),
      buildSectionLabel(t('titles.levels', lang)),
      ...levelLines(lang).map((line) => `<div style="font-size:0.9em">${escapeHtml(line)}</div>`),
      buildSectionLabel(t('status.counts', lang)),
    ];
    if (!counts.length) {
      parts.push(note(t('status.noBlood', lang)));
    }
    for (const { pageId, count } of counts) {
      parts.push(
        buildRow(
          pageName(pageId, lang) + (isPageOff(pageId) ? ` (${t('buttons.off', lang)})` : ''),
          `<strong>${count}</strong>`
        )
      );
    }
    parts.push(note(t('status.countsNote', lang, { cap: s.pageCap })));
    const offPages = Object.keys(getState().pages).filter((id) => getObj('page', id));
    if (offPages.length) {
      parts.push(
        note(
          t('status.pagesOff', lang, {
            pages: offPages.map((id) => toText(getObj('page', id).get('name'))).join(', '),
          })
        )
      );
    }
    parts.push(
      buildSectionLabel(t('status.mods', lang)),
      `<div style="font-size:0.9em">${escapeHtml(mods.length ? mods.join(', ') : t('status.noMods', lang))}</div>`,
      note(
        t('images.inUse', lang, {
          spatters: candidates('spatter').length,
          pools: candidates('pool').length,
        })
      ),
      buildDivider(),
      buildButtonGrid([button(t('buttons.menu', lang), COMMAND)])
    );
    whisper(playerId, t('titles.status', lang), parts);
  }

  /**
   * Sends the list of commands.
   *
   * @param {string|null} playerId Player to tell.
   * @returns {void}
   */
  function showHelp(playerId) {
    const lang = getLang();
    const indent = isRtl(lang) ? 'right' : 'left';
    const rows = COMMAND_LIST.map(
      ([cmd, key]) =>
        `<div style="margin:2px 0"><code>${escapeForChat((COMMAND + ' ' + cmd).trim())}</code><div style="font-size:0.85em;margin-${indent}:8px">${escapeHtml(t('help.' + key, lang))}</div></div>`
    );
    whisper(playerId, t('titles.help', lang), [
      ...rows,
      note(t('help.ids', lang)),
      buildDivider(),
      buildButtonGrid([button(t('buttons.menu', lang), COMMAND, { primary: true })]),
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
    // Section headers match the Command Deck's (STYLE.section).
    h2: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:16px 0 6px 0;font-size:1.15em;line-height:1.4;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    li: `color:${COLOR_TEXT};margin:3px 0;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    code: 'font-family:monospace;color:#d9c2ff;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

  // Aligned buttons: the Command Deck's groups are grids of four equal columns
  // (the handout body is about 460 px wide), and every language button in the
  // Help handout has one width.
  const DECK_COLUMNS = 4;
  const HANDOUT_BODY_PX = 460;
  const LOCALE_BUTTON_LAYOUT =
    'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

  // Settings rows in the Help handout: every setting, then the three kinds of
  // setting that have their own cards.
  const SETTING_ROWS = [...Object.keys(DEFAULT_SETTINGS), 'levels', 'amounts', 'images'];

  // The public functions, with the key of each description under handout.api.rows.*.
  const API_ROWS = [
    ['spatter(token, {size, colour})', 'spatter'],
    ['pool(token, {colour})', 'pool'],
    ['trail(token, points)', 'trail'],
    ['check(token, previousHp)', 'check'],
    ['clear({pageId, all, tokenId, sweep})', 'clear'],
    ['count(pageId)', 'count'],
    ['isEnabled(pageId)', 'isEnabled'],
  ];

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped here).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string} lang Locale.
   * @returns {string} HTML string.
   */
  function table(headings, rows, lang) {
    // A heading starts the line, over its column
    const th = isRtl(lang) ? `${STYLE.th}text-align:right;` : STYLE.th;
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
   * Builds a handout's header: the title and a line of small print under it
   * (both escaped here). The Mod's icon is the handout's journal avatar, which
   * Roll20 shows above the notes, so the header does not repeat it.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML string.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds the first cell of a Languages-table row: the flag and code, as a
   * button that switches to that language. The language in use has the main
   * button colour; the others are dark.
   *
   * @param {object} locale Locale definition.
   * @param {string} current Locale in use.
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current) {
    const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
    const command = `${COMMAND} config language ${locale.code}`;
    // One width for every code, so the buttons form a straight column.
    return `<a href="${escapeHtml(command)}" style="${style}${LOCALE_BUTTON_LAYOUT}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Builds the Help handout's credits.
   *
   * @param {(key: string) => string} h Escaped handout text by key.
   * @returns {string} HTML string.
   */
  function credits(h) {
    const { original, patches, maintainer } = AUTHOR_LINKS;
    const para = (html) => `<p style="${STYLE.p}">${html}</p>`;
    return [
      para(
        [
          h('credits.original'),
          link(original.profile, original.name),
          '•',
          link(original.github, 'Gist'),
          '•',
          link(original.thread, h('credits.thread')),
        ].join(' ')
      ),
      para(h('credits.patches') + ' ' + link(patches.profile, patches.name)),
      para(
        [
          h('credits.maintainer'),
          link(maintainer.profile, maintainer.name),
          '•',
          link(maintainer.github, 'GitHub'),
        ].join(' ')
      ),
      para(h('credits.support')),
    ].join('');
  }

  /**
   * Builds the Help handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildHelpHtml(locale) {
    const lang = getLocale(locale);
    const h = (key, vars) => escapeHtml(t('handout.' + key, lang, vars));
    const raw = (key) => tRaw('handout.' + key, lang);
    const code = (text) =>
      `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
    const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
    const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
    const points = (key) => section(key, list(raw(key + '.points')));
    const heads = (...keys) => keys.map((key) => t('handout.' + key, lang));

    const commands = COMMAND_LIST.map(([cmd, key]) => [
      code((COMMAND + ' ' + cmd).trim()),
      escapeHtml(t('help.' + key, lang)),
    ]);
    commands.push([code('--ids id1,id2'), escapeHtml(t('help.ids', lang))]);
    const settings = SETTING_ROWS.map((key) => [
      code(key),
      escapeHtml(t('handout.settings.rows.' + key, lang)),
    ]);
    const api = API_ROWS.map(([fn, key]) => [
      code('BloodAndHonor.' + fn),
      escapeHtml(t('handout.api.rows.' + key, lang)),
    ]);
    // Code (the switch button) | Language | Native name, as in every Mod.
    const locales = LOCALE_DEFINITIONS.map((def) => [
      buildLocaleButton(def, lang),
      escapeHtml(def.name),
      escapeHtml(def.nativeName || def.name),
    ]);

    const html = [
      `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
      handoutHeader(
        SCRIPT_NAME,
        `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`
      ),
      section('overview', p('overview.body')),
      section('quickStart', list(raw('quickStart.steps'), true)),
      points('bleeding'),
      points('levels'),
      points('clearing'),
      points('rules'),
      points('images'),
      points('otherMods'),
      section(
        'commands',
        p('commands.intro') +
          table(heads('commands.colCommand', 'commands.colDesc'), commands, lang)
      ),
      section(
        'settings',
        p('settings.intro') + table(heads('settings.colKey', 'settings.colDesc'), settings, lang)
      ),
      section('api', p('api.intro') + table(heads('api.colFunction', 'api.colDesc'), api, lang)),
      points('upgrading'),
      points('troubleshooting'),
      section(
        'languages',
        `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>` +
          table(
            heads('languages.colCode', 'languages.colLanguage', 'languages.colNative'),
            locales,
            lang
          )
      ),
      section('credits', credits(h)),
      `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>`,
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
    const btn = (key, cmd, dark = false) =>
      button(tr('buttons.' + key), (COMMAND + ' ' + cmd).trim(), { primary: !dark });
    // Every group is a grid of four equal columns, so the buttons line up down the handout.
    const group = (titleKey, descKey, buttons) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX)}`;

    return [
      `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
      handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`),
      group('deck.menuTitle', 'deck.menuDesc', [
        btn('menu', ''),
        btn('status', 'status', true),
        btn('settings', 'config', true),
        btn('help', 'help', true),
      ]),
      group('deck.switchTitle', 'deck.switchDesc', [
        btn('bloodOn', 'on'),
        btn('bloodOff', 'off'),
        btn('pageOn', 'page on', true),
        btn('pageOff', 'page off', true),
      ]),
      group('deck.clearTitle', 'deck.clearDesc', [
        btn('clearPage', 'clear page'),
        btn('clearSelected', 'clear selected'),
        btn('undo', 'undo', true),
        btn('front', 'front', true),
      ]),
      group('deck.byHandTitle', 'deck.byHandDesc', [
        btn('spatter', 'spatter'),
        btn('pool', 'pool'),
        btn('trail', 'trail'),
      ]),
      group('deck.selectedTitle', 'deck.selectedDesc', [
        btn('bleedOn', 'set bleed on'),
        btn('bleedOff', 'set bleed off'),
        btn('clearRule', 'set clear', true),
      ]),
      group('deck.toolsTitle', 'deck.toolsDesc', [
        btn('levels', 'level', true),
        btn('amounts', 'amount', true),
        btn('images', 'image list', true),
        btn('rebuild', 'journal rebuild', true),
      ]),
      `<div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Creates or updates a handout, removing duplicates with the same name. When
   * the Mod has a journal icon the handout gets it, and it is put back on older
   * handouts that have no icon or another one.
   *
   * @param {string} name Handout name.
   * @param {string} html Handout notes HTML.
   * @returns {void}
   */
  function upsertHandout(name, html) {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
    const handout =
      primary || createObj('handout', HANDOUT_ICON ? { name, avatar: HANDOUT_ICON } : { name });
    if (!handout) {
      return;
    }
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
  }

  /**
   * Finds the address that opens the Help handout from a chat button.
   *
   * @returns {string} Journal link, or '' when the handout does not exist.
   */
  function helpHandoutLink() {
    const [handout] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
    return handout ? `http://journal.roll20.net/handout/${handout.id}` : '';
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

  // Chat commands: !blood and its subcommands.

  /**
   * Splits a command line into words, keeping --flags apart.
   *
   * @param {string} content Message text.
   * @returns {{command: string, words: string[], flags: Record<string, string|true>}} Parts.
   */
  function parseCommand(content) {
    const parts = toText(content).split(/\s+/);
    const command = (parts.shift() || '').toLowerCase();
    const words = [];
    const flags = {};
    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      if (p.startsWith('--')) {
        const name = p.slice(2).toLowerCase();
        if (name === 'ids' && parts[i + 1] && !parts[i + 1].startsWith('--')) {
          flags.ids = parts[i + 1];
          i += 1;
        } else {
          flags[name] = true;
        }
      } else if (p) {
        words.push(p);
      }
    }
    return { command, words, flags };
  }

  /**
   * Returns the graphics a command works on: --ids, else the selection.
   *
   * @param {object} msg Chat message.
   * @param {object} flags Parsed flags.
   * @returns {object[]} Roll20 graphics.
   */
  function targets(msg, flags) {
    if (typeof flags.ids === 'string') {
      return flags.ids
        .split(',')
        .map((id) => getObj('graphic', id.trim()))
        .filter(Boolean);
    }
    return (msg.selected || [])
      .filter((s) => s._type === 'graphic')
      .map((s) => getObj('graphic', s._id))
      .filter(Boolean);
  }

  /**
   * Names the characters (or tokens) a rule was set for.
   *
   * @param {object[]} tokens Roll20 graphics.
   * @param {string} lang Locale.
   * @returns {string} Names, separated by commas.
   */
  function ruleNames(tokens, lang) {
    const names = new Set();
    for (const token of tokens) {
      const character = getObj('character', toText(token.get('represents')));
      names.add(
        toText(character ? character.get('name') : token.get('name')) || t('status.unnamed', lang)
      );
    }
    return [...names].join(', ');
  }

  /**
   * Builds a failed result.
   *
   * @param {string} lang Locale.
   * @param {string} key Text key.
   * @param {object} [vars] Values for the text.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function failed(lang, key, vars) {
    return { ok: false, text: t(key, lang, vars) };
  }

  /**
   * Describes a level that was added or changed.
   *
   * @param {string} key Text key.
   * @param {{percent: number, amount: string}} level Level.
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function levelDone(key, level, lang) {
    return {
      ok: true,
      text: t(key, lang, { percent: level.percent, amount: t(`amounts.${level.amount}`, lang) }),
    };
  }

  /**
   * Handles `!blood level add [percent] [amount]`.
   *
   * @param {string[]} words Words after "level".
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function addLevel(words, lang) {
    const s = getState();
    if (s.levels.length >= MAX_LEVELS) {
      return failed(lang, 'errors.levelsFull', { max: MAX_LEVELS });
    }
    const lowest = s.levels.at(-1);
    const level = checkLevel(
      words[1] ?? Math.max(1, Math.floor(lowest.percent / 2)),
      words[2] ?? 'heavy'
    );
    if (!level) {
      return failed(lang, 'errors.badLevel');
    }
    if (s.levels.some((l) => l.percent === level.percent)) {
      return failed(lang, 'errors.levelExists', { percent: level.percent });
    }
    s.levels = cleanLevels([...s.levels, level]);
    return levelDone('messages.levelAdded', level, lang);
  }

  /**
   * Handles `!blood level remove <n>`.
   *
   * @param {string[]} words Words after "level".
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function removeLevel(words, lang) {
    const s = getState();
    const n = toNumber(words[1]);
    if (!Number.isInteger(n) || n < 1 || n > s.levels.length) {
      return failed(lang, 'errors.noSuchLevel', { n: toText(words[1]) });
    }
    if (s.levels.length === 1) {
      return failed(lang, 'errors.lastLevel');
    }
    s.levels.splice(n - 1, 1);
    return { ok: true, text: t('messages.levelRemoved', lang, { n }) };
  }

  /**
   * Handles `!blood level <n> <percent> <amount>`.
   *
   * @param {string[]} words Words after "level".
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function setLevel(words, lang) {
    const s = getState();
    const sub = toText(words[0]).toLowerCase();
    const n = toNumber(sub);
    if (!Number.isInteger(n) || n < 1 || n > s.levels.length) {
      return failed(lang, 'errors.noSuchLevel', { n: sub });
    }
    const level = checkLevel(words[1], words[2]);
    if (!level) {
      return failed(lang, 'errors.badLevel');
    }
    if (s.levels.some((l, i) => i !== n - 1 && l.percent === level.percent)) {
      return failed(lang, 'errors.levelExists', { percent: level.percent });
    }
    s.levels[n - 1] = level;
    s.levels = cleanLevels(s.levels);
    return levelDone('messages.levelSet', level, lang);
  }

  /**
   * Handles `!blood level …`.
   *
   * @param {string[]} words Words after "level".
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Whether it worked, and what to say.
   */
  function changeLevels(words, lang) {
    const sub = toText(words[0]).toLowerCase();
    if (sub === 'reset') {
      getState().levels = defaultLevels();
      return { ok: true, text: t('messages.levelsReset', lang) };
    }
    if (sub === 'add') {
      return addLevel(words, lang);
    }
    if (sub === 'remove') {
      return removeLevel(words, lang);
    }
    return setLevel(words, lang);
  }

  /**
   * Handles `!blood amount …`.
   *
   * @param {string[]} words Words after "amount".
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Whether it worked, and what to say.
   */
  function changeAmounts(words, lang) {
    const s = getState();
    const name = toText(words[0]).toLowerCase();
    if (name === 'reset') {
      s.amounts = defaultAmounts();
      return { ok: true, text: t('messages.amountsReset', lang) };
    }
    if (!AMOUNT_NAMES.includes(name)) {
      return { ok: false, text: t('errors.badAmountName', lang, { name: toText(words[0]) }) };
    }
    const field = toText(words[1]).toLowerCase();
    // One field (`amount light size 75`), or all five in order.
    const proposed = AMOUNT_FIELDS.includes(field)
      ? { ...s.amounts[name], [field]: words[2] }
      : Object.fromEntries(AMOUNT_FIELDS.map((f, i) => [f, words[i + 1]]));
    const amount = checkAmount(proposed);
    if (!amount) {
      return { ok: false, text: t('errors.badAmount', lang) };
    }
    s.amounts[name] = amount;
    return {
      ok: true,
      text: t('messages.amountSet', lang, { name: t(`amounts.${name}`, lang), ...amount }),
    };
  }

  /**
   * Handles `!blood image set <slot> [address | default | off]`.
   *
   * @param {string[]} words Words after "image".
   * @param {object[]} selected Selected graphics.
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function setImageSlot(words, selected, lang) {
    const slot = toText(words[1]).toLowerCase();
    if (!IMAGE_SLOTS.includes(slot)) {
      return failed(lang, 'errors.badSlot', { slot: toText(words[1]) });
    }
    // No address: take the image of the selected graphic.
    let value = toText(words[2]);
    if (!value) {
      if (selected.length !== 1) {
        return failed(lang, 'errors.selectOneImage');
      }
      value = toText(selected[0].get('imgsrc'));
    }
    if (!setImage(slot, value)) {
      return failed(lang, 'errors.badAddress');
    }
    getState().notices.noImages = false;
    const key = { default: 'imageDefault', off: 'imageOff' }[value.toLowerCase()] || 'imageSet';
    return { ok: true, text: t(`messages.${key}`, lang, { slot }) };
  }

  /**
   * Handles `!blood image add <spatter | pool> [address]`.
   *
   * @param {string} kind 'spatter' or 'pool'.
   * @param {string[]} words Words after "image".
   * @param {object[]} selected Selected graphics.
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}} Result.
   */
  function addImages(kind, words, selected, lang) {
    const addresses = words[2] ? [words[2]] : selected.map((g) => g.get('imgsrc'));
    if (!addresses.length) {
      return failed(lang, 'errors.selectImages');
    }
    const results = addresses.map((a) => addExtraImage(kind, a));
    const added = results.filter((r) => r === 'added').length;
    if (!added) {
      if (results.includes('bad')) {
        return failed(lang, 'errors.badAddress');
      }
      return failed(lang, results.includes('full') ? 'errors.imagesFull' : 'errors.imageDuplicate');
    }
    getState().notices.noImages = false;
    return { ok: true, text: t('messages.imagesAdded', lang, { count: added }) };
  }

  /**
   * Handles `!blood image …`.
   *
   * @param {string[]} words Words after "image".
   * @param {object[]} selected Selected graphics.
   * @param {string} lang Locale.
   * @returns {{ok: boolean, text: string}|null} What to say; null when only the card is wanted.
   */
  function changeImages(words, selected, lang) {
    const sub = toText(words[0]).toLowerCase();
    if (sub === '' || sub === 'list') {
      return null;
    }
    if (sub === 'reset') {
      resetImages();
      getState().notices.noImages = false;
      return { ok: true, text: t('messages.imagesReset', lang) };
    }
    if (sub === 'set') {
      return setImageSlot(words, selected, lang);
    }
    if (sub !== 'add' && sub !== 'remove') {
      return failed(lang, 'errors.unknownCommand', { command: `image ${sub}` });
    }
    const kind = toText(words[1]).toLowerCase();
    if (kind !== 'spatter' && kind !== 'pool') {
      return failed(lang, 'errors.badKind');
    }
    if (sub === 'add') {
      return addImages(kind, words, selected, lang);
    }
    if (!removeExtraImage(kind, toNumber(words[2]))) {
      return failed(lang, 'errors.noSuchImage', { n: toText(words[2]) });
    }
    return { ok: true, text: t('messages.imageRemoved', lang) };
  }

  /**
   * Changes a setting from chat.
   *
   * @param {string} rawKey Setting name as typed.
   * @param {string} rawValue Value as typed.
   * @returns {{ok: boolean, text: string, key?: string}} Whether it worked, and what to say.
   */
  function changeSetting(rawKey, rawValue) {
    const lang = getLang();
    const key = Object.keys(DEFAULT_SETTINGS).find(
      (k) => k.toLowerCase() === toText(rawKey).toLowerCase()
    );
    if (!key) {
      return { ok: false, text: t('errors.unknownSetting', lang, { setting: rawKey }) };
    }
    if (!setSetting(key, rawValue)) {
      return {
        ok: false,
        text: t('errors.settingRejected', lang, { setting: key, value: rawValue }),
      };
    }
    const newLang = getLang();
    return {
      ok: true,
      key,
      text: t('messages.settingChanged', newLang, {
        setting: t(`settings.${key}`, newLang),
        value: describeValue(key, getSettings()[key], newLang),
      }),
    };
  }

  /**
   * @typedef {object} Context
   * @property {string} playerId Who sent the command.
   * @property {string|null} replyTo Who gets the reply (null for the GMs).
   * @property {boolean} fromMod True when another Mod sent the command.
   * @property {string} lang Locale.
   * @property {string[]} words Words after the sub-command.
   * @property {object} flags --flags.
   * @property {object[]} selected Selected (or --ids) graphics.
   * @property {object[]} tokens The tokens among them.
   * @property {string} pageId The page the command is for.
   * @property {(text: string, title?: string) => void} say Sends a reply.
   * @property {(text: string) => void} fail Sends an error.
   * @property {() => boolean} needTokens Says so and returns false when no token is selected.
   * @property {(result: object, card: Function, title: string) => void} report Shows a result.
   */

  /**
   * Shows the menu again after a switch, unless another Mod sent the command.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function menuAfterSwitch(ctx) {
    if (!ctx.fromMod) {
      showMenu(ctx.playerId);
    }
  }

  /**
   * `!blood on` and `!blood off`.
   *
   * @param {Context} ctx Context.
   * @param {boolean} on True for on.
   * @returns {void}
   */
  function switchBlood(ctx, on) {
    getSettings().enabled = on;
    menuAfterSwitch(ctx);
  }

  /**
   * `!blood page on | off`.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function switchPage(ctx) {
    const on = parseBoolean(ctx.words[0]);
    if (on === null) {
      ctx.fail(t('errors.onOrOff', ctx.lang));
      return;
    }
    if (on) {
      setPageOn(ctx.pageId);
    } else {
      setPageOff(ctx.pageId);
    }
    menuAfterSwitch(ctx);
  }

  /**
   * `!blood clear [page | selected | all] [--sweep]`.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function clearCommand(ctx) {
    const scope = toText(ctx.words[0]).toLowerCase() || 'page';
    const sweep = ctx.flags.sweep === true;
    let n;
    if (scope === 'none') {
      return;
    } else if (scope === 'page') {
      n = clearBlood({ pageId: ctx.pageId, sweep });
    } else if (scope === 'all') {
      n = clearBlood({ all: true, sweep });
    } else if (scope === 'selected') {
      if (!ctx.needTokens()) {
        return;
      }
      n = ctx.tokens.reduce((sum, tok) => sum + clearBlood({ tokenId: tok.id, sweep }), 0);
    } else {
      ctx.fail(t('errors.badScope', ctx.lang));
      return;
    }
    ctx.say(t('messages.cleared', ctx.lang, { count: n }));
  }

  /**
   * `!blood spatter [light | moderate | heavy]`.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function spatterCommand(ctx) {
    if (!ctx.needTokens()) {
      return;
    }
    const name = toText(ctx.words[0]).toLowerCase() || 'moderate';
    if (!AMOUNT_NAMES.includes(name)) {
      ctx.fail(t('errors.badAmountName', ctx.lang, { name: ctx.words[0] }));
      return;
    }
    const size = getState().amounts[name].size;
    ctx.tokens.forEach((tok) => spatterAt(tok, { size }));
  }

  /**
   * Runs a blood maker on each selected token.
   *
   * @param {Context} ctx Context.
   * @param {(token: object) => *} make poolAt or trailAlong.
   * @returns {void}
   */
  function eachToken(ctx, make) {
    if (ctx.needTokens()) {
      ctx.tokens.forEach((tok) => make(tok));
    }
  }

  /**
   * `!blood set bleed on | off` for the selected tokens.
   *
   * @param {Context} ctx Context.
   * @param {string} names Their names.
   * @returns {void}
   */
  function setBleedRule(ctx, names) {
    const on = parseBoolean(ctx.words[1]);
    if (on === null) {
      ctx.fail(t('errors.onOrOff', ctx.lang));
      return;
    }
    ctx.tokens.forEach((tok) => setRule(ruleKey(tok), { bleed: on }));
    ctx.say(t(on ? 'messages.bleedOn' : 'messages.bleedOff', ctx.lang, { names }));
  }

  /**
   * `!blood set colour <colour | default>` for the selected tokens.
   *
   * @param {Context} ctx Context.
   * @param {string} names Their names.
   * @returns {void}
   */
  function setColourRule(ctx, names) {
    const { lang } = ctx;
    const raw = toText(ctx.words[1]).toLowerCase();
    const colour = raw === 'default' ? null : parseColour(raw);
    if (raw !== 'default' && !colour) {
      ctx.fail(t('errors.badColour', lang, { colour: toText(ctx.words[1]) }));
      return;
    }
    ctx.tokens.forEach((tok) => setRule(ruleKey(tok), { colour }));
    ctx.say(
      colour
        ? t('messages.colourSet', lang, { names, colour: colourLabel(colour, lang) })
        : t('messages.colourDefault', lang, { names })
    );
  }

  /**
   * `!blood set colour | bleed | clear` for the selected tokens.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function setCommand(ctx) {
    const what = toText(ctx.words[0]).toLowerCase();
    if (!['colour', 'color', 'bleed', 'clear'].includes(what)) {
      ctx.fail(t('errors.badSet', ctx.lang));
      return;
    }
    if (!ctx.needTokens()) {
      return;
    }
    const names = ruleNames(ctx.tokens, ctx.lang);
    if (what === 'clear') {
      ctx.tokens.forEach((tok) => setRule(ruleKey(tok), { bleed: null, colour: null }));
      ctx.say(t('messages.ruleCleared', ctx.lang, { names }));
    } else if (what === 'bleed') {
      setBleedRule(ctx, names);
    } else {
      setColourRule(ctx, names);
    }
  }

  /**
   * `!blood level …`, `!blood amount …`: the card with no words, else a change.
   *
   * @param {Context} ctx Context.
   * @param {Function} card Card to show.
   * @param {Function} change changeLevels or changeAmounts.
   * @param {string} title Title key of the reply.
   * @returns {void}
   */
  function cardCommand(ctx, card, change, title) {
    if (!ctx.words.length) {
      card(ctx.playerId);
      return;
    }
    ctx.report(change(ctx.words, ctx.lang), card, title);
  }

  /**
   * `!blood image …`.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function imageCommand(ctx) {
    const result = changeImages(ctx.words, ctx.selected, ctx.lang);
    if (!result) {
      showImages(ctx.playerId);
      return;
    }
    ctx.report(result, showImages, 'titles.images');
  }

  // What else to do when one of these settings changes.
  const AFTER_SETTING = {
    language: () => installHandouts(),
    pageCap: () => Object.keys(getState().decals).forEach((id) => enforceCap(id)),
    lifetime: () => sweepLifetime(),
  };

  /**
   * `!blood config [setting value | reset]`.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function configCommand(ctx) {
    const { words, lang } = ctx;
    const key = toText(words[0]).toLowerCase();
    if (!key) {
      showSettings(ctx.playerId);
      return;
    }
    if (key === 'none') {
      return;
    }
    if (key === 'reset') {
      getState().settings = { ...DEFAULT_SETTINGS, language: getSettings().language };
      ctx.report(
        { ok: true, text: t('messages.resetDone', lang) },
        showSettings,
        'titles.settings'
      );
      return;
    }
    const result = changeSetting(words[0], words.slice(1).join(' '));
    if (result.ok) {
      AFTER_SETTING[result.key]?.();
    }
    ctx.report(result, showSettings, 'titles.settings');
  }

  /**
   * `!blood journal rebuild`.
   *
   * @param {Context} ctx Context.
   * @returns {void}
   */
  function journalCommand(ctx) {
    installHandouts();
    ctx.say(
      t('messages.journalRebuilt', ctx.lang, { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME })
    );
  }

  // The GM's sub-commands.
  const HANDLERS = {
    menu: (ctx) => showMenu(ctx.playerId),
    help: (ctx) => showHelp(ctx.replyTo),
    status: (ctx) => showStatus(ctx.replyTo),
    on: (ctx) => switchBlood(ctx, true),
    off: (ctx) => switchBlood(ctx, false),
    page: switchPage,
    clear: clearCommand,
    undo: (ctx) => {
      const n = undoLast();
      ctx.say(t(n ? 'messages.undone' : 'messages.nothingToUndo', ctx.lang, { count: n }));
    },
    front: (ctx) => {
      const n = resurface(ctx.pageId, true);
      ctx.say(t('messages.front', ctx.lang, { count: n }));
    },
    spatter: spatterCommand,
    pool: (ctx) => eachToken(ctx, (tok) => poolAt(tok)),
    trail: (ctx) => eachToken(ctx, (tok) => trailAlong(tok)),
    set: setCommand,
    level: (ctx) => cardCommand(ctx, showLevels, changeLevels, 'titles.levels'),
    amount: (ctx) => cardCommand(ctx, showAmounts, changeAmounts, 'titles.amounts'),
    image: imageCommand,
    config: configCommand,
    journal: journalCommand,
  };
  HANDLERS.levels = HANDLERS.level;
  HANDLERS.amounts = HANDLERS.amount;
  HANDLERS.images = HANDLERS.image;
  HANDLERS.settings = HANDLERS.config;
  HANDLERS.handouts = HANDLERS.journal;

  /**
   * Handles a player's command: players may only clear the page they are on,
   * and only when the GM allows it.
   *
   * @param {string} sub Sub-command.
   * @param {string[]} words Words after it.
   * @param {string} playerId Player ID.
   * @param {string} lang Locale.
   * @returns {void}
   */
  function handlePlayer(sub, words, playerId, lang) {
    const scope = toText(words[0]).toLowerCase();
    if (sub === 'clear' && getSettings().playersClear && (scope === '' || scope === 'page')) {
      const n = clearBlood({ pageId: pageOf(playerId) });
      whisper(
        playerId,
        t('titles.menu', getLang()),
        escapeForChat(t('messages.cleared', lang, { count: n }))
      );
      return;
    }
    whisperError(playerId, t('errors.gmOnly', lang));
  }

  /**
   * Builds the context a GM's command runs in.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} words Words after the sub-command.
   * @param {object} flags --flags.
   * @returns {Context} Context.
   */
  function buildContext(msg, words, flags) {
    const playerId = msg.playerid;
    const lang = getLang();
    const fromMod = playerId === API_PLAYER_ID;
    // Replies to another Mod go to the GM.
    const replyTo = fromMod ? null : playerId;
    const selected = targets(msg, flags);
    const tokens = selected.filter(isToken);
    // The title is looked up when the reply is sent, so a change of language
    // shows in the reply to it.
    const say = (text, title = 'titles.menu') =>
      whisper(replyTo, t(title, getLang()), escapeForChat(text));
    const fail = (text) => whisperError(replyTo, text, t('errors.hint', lang));
    const needTokens = () => {
      if (!tokens.length) {
        fail(t('errors.noTokens', lang));
        return false;
      }
      return true;
    };
    // Shows a result: the card again when the button came from one, else a line.
    const report = (result, card, title) => {
      if (!result.ok) {
        fail(result.text);
      } else if (flags.menu && replyTo) {
        card(playerId);
      } else {
        say(result.text, title);
      }
    };
    return {
      playerId,
      replyTo,
      fromMod,
      lang,
      words,
      flags,
      selected,
      tokens,
      pageId: fromMod ? toText(Campaign().get('playerpageid')) : pageOf(playerId),
      say,
      fail,
      needTokens,
      report,
    };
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
    const { command, words, flags } = parseCommand(msg.content);
    if (command !== COMMAND) {
      return;
    }
    const sub = (words.shift() || 'menu').toLowerCase();
    const playerId = msg.playerid;
    if (playerId !== API_PLAYER_ID && !playerIsGM(playerId)) {
      handlePlayer(sub, words, playerId, getLang());
      return;
    }
    const ctx = buildContext(msg, words, flags);
    const handler = Object.hasOwn(HANDLERS, sub) ? HANDLERS[sub] : null;
    if (handler) {
      handler(ctx);
    } else {
      ctx.fail(t('errors.unknownCommand', ctx.lang, { command: sub }));
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Ready message at load"). House pattern shared by
  // MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
  // Hide-at-load buttons.

  /**
   * Returns a button that opens the Help handout, or runs `help` when the
   * handout is missing.
   *
   * @param {string} lang Locale.
   * @returns {object} Button from button().
   */
  function helpButton(lang) {
    return button(t('buttons.help', lang), helpHandoutLink() || `${COMMAND} help`);
  }

  /**
   * Builds the "<Mod> <version> is ready." line.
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
      buildButtonGrid(
        [
          button(t('buttons.menu', lang), COMMAND, { primary: true }),
          helpButton(lang),
          button(t('buttons.settings', lang), `${COMMAND} config`),
          button(t('buttons.hideReady', lang), `${COMMAND} config showReadyMessage off`),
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
    const lang = getLang();
    return [
      readyLine(lang),
      `<div>${t('messages.readyHint', lang, { command: COMMAND })}</div>`,
      buildButtonGrid(
        [
          button(t('buttons.menu', lang), COMMAND, { primary: true }),
          button(t('buttons.status', lang), `${COMMAND} status`, { primary: true }),
          helpButton(lang),
          button(t('buttons.settings', lang), `${COMMAND} config`),
        ],
        2
      ),
      buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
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
    if (getSettings().showReadyMessage) {
      whisper(null, SCRIPT_NAME, buildReadyBody());
      return 'ready';
    }
    return '';
  }

  // Catches hit point damage that Roll20 never reports. Roll20 raises no
  // change:graphic event when another Mod (AlterBars, for example) sets a token
  // bar, so the hit points of tokens on the pages someone is on are remembered
  // and looked at again shortly after each Mod command, and when a linked
  // attribute changes.

  // Checks already waiting, by the time they fall due, so a burst of commands
  // does not queue a check each.
  const pending = new Set();

  /**
   * Lists the pages someone is on: the players' page, each page a player has
   * been moved to on their own, and the page each GM who is online is looking at.
   *
   * @returns {string[]} Page IDs.
   */
  function watchedPages() {
    const campaign = Campaign();
    const pages = new Set([toText(campaign.get('playerpageid'))]);
    const own = campaign.get('playerspecificpages');
    if (isRecord(own)) {
      Object.values(own).forEach((id) => pages.add(toText(id)));
    }
    for (const player of findObjs({ _type: 'player', _online: true })) {
      if (playerIsGM(player.id)) {
        pages.add(toText(player.get('_lastpage')));
      }
    }
    pages.delete('');
    return [...pages].filter((id) => !isPageOff(id));
  }

  /**
   * Lists the tokens being watched.
   *
   * @returns {object[]} Tokens on the token layer of the pages someone is on.
   */
  function watchedTokens() {
    return watchedPages().flatMap((pageId) =>
      findObjs({ _type: 'graphic', _pageid: pageId, _subtype: 'token', layer: 'objects' })
    );
  }

  /**
   * Looks for hit points that changed without an event and judges each change.
   *
   * @returns {void}
   */
  function checkBars() {
    const settings = getSettings();
    if (!settings.enabled || !settings.watch) {
      return;
    }
    for (const token of watchedTokens()) {
      const before = seenHp(token.id);
      if (before === undefined) {
        noteHp(token);
      } else if (readHp(token).value !== before) {
        judgeHp(token, before);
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
    const settings = getSettings();
    if (msg?.type !== 'api' || !settings.enabled || !settings.watch) {
      return;
    }
    // Remember tokens not seen yet, before the other Mod changes them.
    for (const token of watchedTokens()) {
      if (seenHp(token.id) === undefined) {
        noteHp(token);
      }
    }
    for (const delay of BAR_CHECK_DELAYS_MS) {
      if (!pending.has(delay)) {
        pending.add(delay);
        setTimeout(() => {
          pending.delete(delay);
          try {
            checkBars();
          } catch (e) {
            log(`BloodAndHonor: bar check failed: ${e?.stack || e}`);
          }
        }, delay);
      }
    }
  }

  /**
   * A linked hit point attribute changed (by a Mod, a sheet or a person):
   * judges the tokens that show it. The bar may not show the new value yet, so
   * the attribute's value is used.
   *
   * @param {object} attr Roll20 attribute.
   * @param {object} prev Previous attribute values.
   * @returns {void}
   */
  function handleAttributeChange(attr, prev) {
    const settings = getSettings();
    if (!settings.enabled || !settings.watch) {
      return;
    }
    const characterId = toText(attr.get('_characterid'));
    const before = toNumber(prev?.current);
    const after = toNumber(attr.get('current'));
    if (!characterId || before === null || after === null || before === after) {
      return;
    }
    const link = `bar${hpBar()}_link`;
    const name = toText(attr.get('name'));
    for (const token of findObjs({ _type: 'graphic', represents: characterId })) {
      const linked = toText(token.get(link));
      if (isToken(token) && linked && (linked === attr.id || linked === name)) {
        judgeHp(token, before, { now: after });
      }
    }
  }

  // Blood and Honor: start-up, event wiring and the public BloodAndHonor object.

  let started = false;
  // Problems with calls from other Mods are logged once each.
  const logged = new Set();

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
        return fn(...args);
      } catch (e) {
        log(`BloodAndHonor: ${label} failed: ${e?.stack || e}`);
        return undefined;
      }
    };
  }

  /**
   * Handles a token change, from Roll20 or from a Mod that reports its own
   * changes: judges the hit points when the bar changed, and the move when the
   * token moved.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} prev Previous attributes.
   * @returns {void}
   */
  function handleTokenChange(token, prev) {
    if (!isToken(token) || !isRecord(prev)) {
      return;
    }
    const bar = hpBar();
    const key = `bar${bar}_value`;
    if (key in prev && token.get(key) !== prev[key]) {
      judgeHp(token, previousHp(prev, bar));
    }
    const moved =
      ('left' in prev && token.get('left') !== prev.left) ||
      ('top' in prev && token.get('top') !== prev.top);
    if (moved) {
      judgeMove(token, prev);
    }
  }

  /**
   * Logs a problem with a call from another Mod, once.
   *
   * @param {string} what What was wrong.
   * @returns {void}
   */
  function logOnce(what) {
    if (!logged.has(what)) {
      logged.add(what);
      log(`BloodAndHonor: ${what}`);
    }
  }

  /**
   * Finds the token a public function was given.
   *
   * @param {object|string} token Roll20 graphic or its ID.
   * @param {string} fn Name of the function, for the log.
   * @returns {object|null} The token.
   */
  function tokenArg(token, fn) {
    const obj = typeof token === 'string' ? getObj('graphic', token) : token;
    if (!isToken(obj)) {
      logOnce(`${fn}() needs a token or a token ID.`);
      return null;
    }
    return obj;
  }

  /**
   * Reads the colour option a public function was given.
   *
   * @param {*} options Options object.
   * @returns {string|undefined} Colour, or undefined for the token's own.
   */
  function colourArg(options) {
    return (isRecord(options) && parseColour(options.colour ?? options.color)) || undefined;
  }

  /**
   * The public BloodAndHonor object. No function throws: a bad argument gives
   * null, an empty list or 0, and one line in the log.
   */
  const api = {
    version: SCRIPT_VERSION,
    /**
     * Lays a spatter at a token now.
     *
     * @param {object|string} token Roll20 graphic or its ID.
     * @param {{size?: number, colour?: string}} [options] Size as a percentage of the token's width, and colour.
     * @returns {object|null} The graphic made.
     */
    spatter: guarded('spatter()', (token, options) => {
      const obj = tokenArg(token, 'spatter');
      if (!obj) {
        return null;
      }
      const size = toNumber(isRecord(options) ? options.size : null);
      const made = spatterAt(obj, {
        size: size !== null && size > 0 ? Math.min(size, 300) : 100,
        colour: colourArg(options),
      });
      return made[0] || null;
    }),
    /**
     * Lays a pool under a token now.
     *
     * @param {object|string} token Roll20 graphic or its ID.
     * @param {{colour?: string}} [options] Colour.
     * @returns {object|null} The graphic made.
     */
    pool: guarded('pool()', (token, options) => {
      const obj = tokenArg(token, 'pool');
      return obj ? poolAt(obj, { colour: colourArg(options) }) : null;
    }),
    /**
     * Lays a trail along points (the token's last move when left out).
     *
     * @param {object|string} token Roll20 graphic or its ID.
     * @param {{x: number, y: number}[]} [points] The path, in pixels.
     * @returns {object[]} The graphics made.
     */
    trail: guarded('trail()', (token, points) => {
      const obj = tokenArg(token, 'trail');
      return obj ? trailAlong(obj, points) : [];
    }),
    /**
     * Judges a token after another Mod changed its hit points.
     *
     * @param {object|string} token Roll20 graphic or its ID.
     * @param {number} [previousHp] Hit points before; the value last seen when left out.
     * @returns {object[]} The graphics made.
     */
    check: guarded('check()', (token, before) => {
      const obj = tokenArg(token, 'check');
      if (!obj) {
        return [];
      }
      const prev = toNumber(before);
      return judgeHp(obj, prev === null ? undefined : prev);
    }),
    /**
     * Removes blood.
     *
     * @param {{pageId?: string, all?: boolean, tokenId?: string, sweep?: boolean}} [options] What to clear.
     * @returns {number} How many graphics are being removed.
     */
    clear: guarded('clear()', (options) => {
      if (!isRecord(options) || !(options.all === true || options.pageId || options.tokenId)) {
        logOnce('clear() needs {pageId}, {tokenId} or {all: true}.');
        return 0;
      }
      return clearBlood({
        pageId: toText(options.pageId) || undefined,
        tokenId: toText(options.tokenId) || undefined,
        all: options.all === true,
        sweep: options.sweep === true,
      });
    }),
    /**
     * Counts the blood recorded on a page.
     *
     * @param {string} pageId Page ID.
     * @returns {number} Count.
     */
    count: guarded('count()', (pageId) => countBlood(toText(pageId))),
    /**
     * Says whether blood is on, for the game or for one page.
     *
     * @param {string} [pageId] Page ID.
     * @returns {boolean} True when blood is laid.
     */
    isEnabled: guarded('isEnabled()', (pageId) => isEnabled(toText(pageId) || undefined)),
  };

  // A failed call gives the function's "nothing" value, not undefined.
  const EMPTY = {
    spatter: null,
    pool: null,
    trail: [],
    check: [],
    clear: 0,
    count: 0,
    isEnabled: false,
  };
  for (const [name, empty] of Object.entries(EMPTY)) {
    const fn = api[name];
    api[name] = (...args) => fn(...args) ?? empty;
  }

  /**
   * Starts Blood and Honor once Roll20 is ready.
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
    on('chat:message', guarded('watch', handleApiCommand));
    on('change:graphic', guarded('change:graphic', handleTokenChange));
    on(
      'destroy:graphic',
      guarded('destroy:graphic', (graphic) => {
        forgetDecal(graphic);
        forgetToken(graphic.id);
        // A rule kept against a token with no character goes with the token.
        delete getState().rules[graphic.id];
      })
    );
    on('change:attribute', guarded('change:attribute', handleAttributeChange));
    on(
      'change:page',
      guarded('change:page', (page, prev) => {
        if (isRecord(prev) && page.get('_zorder') !== prev._zorder) {
          scheduleResurface(page.id);
        }
      })
    );
    on(
      'destroy:page',
      guarded('destroy:page', (page) => forgetPage(page.id))
    );
    observeOtherMods(guarded('token change observer', handleTokenChange));
    listenToDeathTracker(guarded('DeathTracker status', onDeathTrackerStatus));
    startLifetimeTimer();
    installHandouts();

    let sandbox = '';
    try {
      sandbox = toText(Campaign().sandboxVersion);
    } catch {
      sandbox = '';
    }
    const sandboxNote = sandbox ? 'Mod Script Sandbox v' + sandbox : '';
    log(
      `-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=- ${sandboxNote}`
    );
    sendStartMessage();
  }

  on('ready', start);

  globalThis.BloodAndHonor = api;
})();
