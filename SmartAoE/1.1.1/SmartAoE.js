/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: SmartAoE
 * Script: SmartAoE.js
 * Version: 1.1.1
 * Built: 2026-12-21T03:46:24.606Z
 */
/* global on log state sendChat sendPing getObj findObjs createObj Campaign playerIsGM spawnFx spawnFxBetweenPoints toBack toFront getAttrByName getSheetItem setSheetItem setDefaultTokenForCharacter randomInteger _ libInline */
const SmartAoEMod = (() => {
  'use strict';

  // ————— CONSTANTS & STATE —————
  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.

  const scriptName = 'SmartAoE';
  /** The character SmartAoE makes for its control token, and the default --controlTokName. */
  const defaultControlTokName = 'AoEControlToken';
  const version = '1.1.1';
  const schemaVersion = '0.1';

  const tokenMarkerURLs = {};

  //Default look of the results card: the house palette (dark slate, light text, SmartAoE's orange accent), so it reads
  //the same in Roll20's light and dark themes. Every value can still be changed per AoE with --titleCardBackground etc.
  const defaultParameters = {
    leftmargin: '-42px',
    tableborder: '1px solid #4f6276;',
    tablebgcolor: '#19212b',
    tableborderradius: '4px;',
    tableshadow: '1px 1px 3px rgba(0,0,0,0.4);',
    title: 'SmartAoE',
    titlecardbackground: 'linear-gradient(135deg, #33414f, #1e2733)',
    titlecardbottomborder: '2px solid #f4a261;',
    titlefontface: 'Arial',
    titlefontsize: '1.2em',
    titlefontlineheight: '1.2em',
    descriptiontext: '',
    lineheight: 'normal',
    titlefontcolor: '#eef3f8',
    subtitlefontsize: '13px',
    subtitlefontface: 'Tahoma',
    subtitlefontcolor: '#a7b5c3',
    subtitleseperator: ' &' + '#x2666; ',
    bodyfontsize: '14px;',
    bodyfontface: 'Helvetica',
    oddrowbackground: '#19212b',
    evenrowbackground: '#222c38',
    oddrowfontcolor: '#e7edf3',
    evenrowfontcolor: '#e7edf3',
    leftsub: '',
    rightsub: '',
    debug: 0,
    hidecard: '0',
    hidetitlecard: '0',
    showresultheader: '0',
    imagewidth: 32,
    imageheight: 32,
    resizeinline: '1',
    dontcheckbuttonsforapi: '0',
    roundup: '0',
    buttonbackground: '#a8401f',
    buttontextcolor: '#FFFFFF',
    buttonbordercolor: '#5d7186',
    dicefontcolor: '#f4a261',
    dicefontsize: '3.0em',
    usehollowdice: '0',
    allowplaintextinrolls: '0',
    whisper: '',
    showfromfornonwhispers: '0',
    allowinlinerollsinoutput: '0',
    nominmaxhighlight: '0',
    disablestringexpansion: '0',
    disablerollvariableexpansion: '0',
    disableparameterexpansion: '0',
    disablerollprocessing: '0',
    disableattributereplacement: '0',
    disableinlineformatting: '0',
    styleTableTag: ' border-collapse:separate; border: solid black 2px; border-radius: 6px; -moz-border-radius: 6px; ',
    styleNormal:
      ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #FFFEA2; border-color: #87850A; color: #000000;',
    styleFumble:
      ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #FFAAAA; border-color: #660000; color: #660000;',
    styleCrit:
      ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #88CC88; border-color: #004400; color: #004400;',
    styleBoth:
      ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #8FA4D4; border-color: #061539; color: #061539;',
  };

  //Counters for one results card: odd/even row colours and names for unnamed targets
  const cardCounters = { rows: 0, targets: 0 };

  /** Starts the row and target counters again for a new results card. */
  const resetCardCounters = function () {
    cardCounters.rows = 0;
    cardCounters.targets = 0;
  };

  // ————— HOUSE UI: COMMAND, SETTINGS, COLOURS —————

  /** The chat command for the menu, settings, spell templates and creating AoEs. */
  const COMMAND = '!smartaoe';

  /** Name of the GM-only help handout SmartAoE creates and keeps up to date. */
  const HANDOUT_HELP_NAME = 'SmartAoE — Help & Reference';
  // Journal icon (the handout's avatar and the chat card icon): the plain SmartAoE icon in Roll20's file store.
  const HANDOUT_ICON_PATH = '/images/506991622/UiyREC5ekQllPFSj4ul1EQ/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    original: { name: 'David M. (djmoorehead)', profile: 'https://app.roll20.net/users/3987469' },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  /** Which edition's spell sizes and grid rule the spell templates use. */
  const SPELL_RULES_OPTIONS = ['2024', '2014'];

  /** Default settings for new installs (stored at state.SmartAoE.config). */
  const DEFAULT_CONFIG = {
    language: 'en-US',
    spellRules: '2024',
    showReadyMessage: false,
  };

  /** Settings the GM can change on the Mod's page in the API Scripts screen (One-Click useroptions). */
  const USEROPTION_KEYS = ['language', 'spellRules', 'showReadyMessage'];

  /** Settings shown in the settings menu and the Help handout, in order, with their kinds. */
  const SETTINGS = [
    ['language', 'locale'],
    ['spellRules', SPELL_RULES_OPTIONS],
    ['showReadyMessage', 'boolean'],
  ];

  // Colour palette for chat cards and handouts. The house layout shared by MidNiteShadow7's Mods: dark slate card
  // and handout backgrounds with light text, so they read the same in Roll20's light and dark themes; SmartAoE keeps
  // its own fiery orange accent.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#f4a261';
  const COLOR_BUTTON_BG = '#a8401f';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  // Afrikaans text for SmartAoE (translated from en-US).
  const TRANSLATION$n = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-instellings',
      spells: 'Spreuksjablone',
      spell: '{name}',
      macro: 'Makro vir spreuksjablone',
    },
    welcome: {
      body: "**SmartAoE {version}** is gereed. Kies die towenaar se token en dan 'n spreuksjabloon, of maak die hulp-uitdeelstuk oop vir al die opsies.",
    },
    ready: {
      body: '**SmartAoE {version}** is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan as jy elke keer wanneer die API-sandput begin \'n kort kaart wil kry wat sê die Mod is gereed.',
    },
    buttons: {
      menu: 'Kieslys',
      help: 'Hulp',
      settings: 'Instellings',
      hideReady: 'Versteek by laai',
      spells: 'Spreuksjablone',
      generator: 'Vormkieslys',
      macro: 'Maak makro',
      clearCache: 'Vergeet AoE-skakels',
      allBooks: 'Alle boeke',
      rules2014: 'Lys 2014',
      rules2024: 'Lys 2024',
    },
    values: {
      on: 'Aan',
      off: 'Af',
    },
    menu: {
      body: 'Kies eers die towenaar se token, en kies dan wat om te teken.',
      tools: 'Gereedskap',
      clearConfirm: 'Tik YES om elke AoE-skakel te vergeet',
    },
    shapesMenu: {
      body: 'Kies eers die towenaar se token, en kies dan ’n vorm en grootte.',
      atRange: 'Op afstand',
      fromCaster: 'Vanaf die towenaar',
      square: 'Vierkant / kubus',
      circle: 'Sirkel / sfeer',
      pfCircle: 'PF-sirkel / sfeer',
      line: 'Lyn',
      cone: 'Keël (vra die hoek)',
      cone5e: '5e-keël',
      conePF: 'PF-keël',
      variable: 'Vry',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal vir kieslyste, boodskappe, kletskaarte en die hulp-uitdeelstuk.',
      },
      spellRules: {
        label: 'Towerspreukreëls',
        desc: "Watter Player’s Handbook die spreuksjablone volg: die towerspreuklys, groottes wat verander het, en die roosterreël (2024: 'n blokkie tel wanneer minstens die helfte daarvan bedek is; 2014: daardie reël net op sirkelvormige areas).",
        options: {
          2014: '2014-reëls',
          2024: '2024-reëls',
        },
      },
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: "Fluister die GM elke keer as die API-sandput begin 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies.",
      },
    },
    spells: {
      intro:
        "Kies die towenaar se token en klik dan op 'n towerspreuk. Towerspreuke gemerk ⟳ hou aan: aktiveer hulle vir 'n wese met Trigger-Target.",
      listFor: 'Wys: {list}.',
      lists: {
        2014: '2014 Player’s Handbook en Tasha’s',
        2024: '2024 Player’s Handbook en Tasha’s',
        all: 'elke boek',
      },
      extra: "Voeg 'n reddingsgooi, skade en merkers by deur --parameters ná die naam te sit, byvoorbeeld: {example}",
      unknown:
        'Daar is geen spreuksjabloon met die naam "{name}" nie. Maak die spreuksjablone-kieslys oop om die lys te sien.',
      macroMade:
        'Die {macro}-makro is gereed: dit maak die spreuksjablone-kieslys oop. Merk "In Bar" op die makro om dit te wys.',
      macroUpdated: 'Die {macro}-makro is bygewerk.',
      shapes: {
        sphere: '{size} ft radius',
        cube: '{size} ft kubus',
        cone: '{size} ft keël',
        line: '{size} ft lyn',
        wideLine: '{size} ft lyn, {width} ft breed',
        emanation: '{size} ft rondom die towenaar',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Maak die hulp-uitdeelstuk van SmartAoE oop',
      helpMissing: 'Kon nie die hulp-uitdeelstuk skep nie; sien die API-konsole.',
      cacheCleared:
        "Die SmartAoE-kas is uitgevee en alle AoE's is ontkoppel. AoE's wat nog op die kaart is, moet met die hand uitgevee word.",
      characterMade:
        "SmartAoE het die karakter {name} ('n verstek-token en vermoëns) gemaak om as die beheertoken te gebruik.",
      macroMade:
        'SmartAoE het die versamelmakro {name} gemaak. Jy wil dalk sy opsies inkort om by jou speelstelsel te pas.',
      macroFailed: 'SmartAoE kon nie die versamelmakro {name} maak nie.',
      damageApplied: '{amount} skade aan {name} toegedien',
      healed: '{name} met {amount} trefpunte genees',
      healedMax: '{name} met {amount} trefpunte genees (maksimum bereik)',
      resourceSpentUp: '{alias}: {cost} gebruik. Nou {value} van {limit} gebruik.',
      resourceSpentDown: '{alias} met {cost} verminder. Huidige waarde = {value}',
      coneWidth: "Kon nie die keël se breedte uitwerk nie, dus word 'n 90°-keël gebruik.",
      playerColour: 'Kon nie die speler se kleur vir {key} gebruik nie, dus word die verstekkleur gebruik.',
      gridlessUnits:
        'Eenhede "u" op \'n kaart sonder rooster: die radius word in pieksels uitgewerk en sal waarskynlik baie kleiner as verwag wees.',
      moveFirst: 'Skuif die AoE se beheertoken om die area te teken voordat jy dit aktiveer.',
    },
    errors: {
      gmOnly: 'Net die GM kan dit doen.',
      badSetting: '"{value}" is nie \'n waarde vir die instelling {key} nie.',
      badSettingHint: "Maak Instellings oop en kies 'n waarde uit die lys.",
      selectToken: "Kies 'n token of gee 'n token-id om voort te gaan.",
      selectCaster: 'Kies die towenaar se token, of gee sy id met --selectedID.',
      selectTokenToPing: "Kies 'n token, of gee sy token-id, om dit te ping.",
      selectTokenToRotate: "Kies 'n token om voort te gaan.",
      selectControlToken: "Kies 'n AoE-beheertoken (of sy towenaar) om te aktiveer, of gee sy token-id.",
      notAnAoE: "Daardie token is nie deel van 'n SmartAoE nie. Kies 'n AoE-beheertoken (of sy towenaar).",
      noToken: 'Daar is geen token met die id {id} nie.',
      noTokenMaybeDeleted: 'Daar is geen token met die id {id} nie. Dit is dalk uitgevee, of die id is verkeerd.',
      apiNeedsIds: "Wanneer SmartAoE deur 'n ander Mod geroep word, moet dit beide --selectedID en --playerID deurgee.",
      noOrigin:
        "Kon nie die towenaar vanaf --selectedID vind nie. As 'n karakter-id deurgegee is, kyk op watter bladsy die spelerlint is.",
      resourceMissing: 'Hulpbron "{name}" is nie gevind nie.',
      resourceNotNumber: "Die huidige waarde van {name} is nie 'n getal nie ({value}).",
      resourceLimit: 'Die limiet vir {alias} ("{limit}") is nie gevind nie of is nie \'n getal nie{shown}.',
      resourceWrite:
        'Kon nie {alias} ("{name}") op die blad bywerk nie, dus is die AoE nie gemaak nie. Die blad laat Mods dalk nie toe om dit te verander nie.',
      notEnoughUp: 'Nie genoeg {alias} nie! {alias} gebruik = {current} van {limit}, koste = {cost}',
      notEnoughDown: 'Nie genoeg {alias} nie! Huidige {alias} = {current}, koste = {cost}',
      createFailed: 'Roll20 kon nie die AoE-tekening maak nie, dus is die AoE nie gemaak nie.',
      offMap: 'Die gegewe --offset sou die beheertoken van die kaart af sit.',
      selfShape:
        "Net 'n swewende sirkel of vierkant met 'n vaste radius kan --controlTokName|self gebruik (byvoorbeeld --aoeType|circle, float met --radius|15ft).",
      noControlCharacter: 'Die karakter "{name}" moet in die joernaal wees met \'n verstek-token.',
      noDefaultToken: 'Die karakter "{name}" het nie \'n verstek-token nie, dus kon die AoE nie gemaak word nie.',
      remakeCharacter:
        "Die vinnigste oplossing is om daardie karakter uit te vee of te hernoem en dan die API-sandput te herbegin: SmartAoE maak 'n nuwe een met sy token en vermoëns.",
      setDefaultToken:
        "Om self vir die karakter 'n verstek-token te gee, sit die token op die kaart en kies dit, wysig dan die karakter en stel die gekose token as sy verstek-token.",
      gmToldNoToken:
        'Die AoE kon nie gemaak word nie: die karakter "{name}" het nie \'n verstek-token nie. Die GM is ingelig hoe om dit reg te maak.',
      noControlSide: 'Die beheertoken het geen kant {side} nie (dit het {count}).',
      noImage:
        'Kon nie die prent van die verstek-token van {name} vind nie. Die prent moet na jou Roll20-biblioteek opgelaai wees.',
      unexpected: 'Iets het verkeerd geloop: {message}',
      rollsFailed: 'Iets het verkeerd geloop met die verwerking van die gooie. Roll20 het gesê: {message}',
      jukebox: 'Daar is geen jukeboks-snit met die naam {name} in hierdie speletjie nie.',
      offsetNotNumber: "Die --offset is nie 'n getal nie. Skryf dit as --offset|x,y in blokkies.",
      offsetRange: 'Die --offset is te ver. Skryf dit as --offset|x,y in blokkies (hoogstens 50).',
      resourceCost: "Die koste van --resource is nie 'n getal nie ({value}).",
      turnValue: "Die waarde van --turnorder is nie 'n getal nie, dus word 0 gebruik.",
      turnFormula: "Die formule van --turnorder is nie 'n getal nie, dus word dit uitgelaat.",
      blockedBy: 'Onbekende --blockedBy-waarde. Gebruik walls, "walls, spread" of none.',
      layer: 'Onbekende --aoeLayer-waarde. Gebruik objects, token, gm of map.',
      ignore: 'Skryf --ignore as --ignore|attributeName,value.',
      unknownParameter: 'Onbekende parameter: --{name}.',
      inlineRoll:
        "Inlyn-gooi {index} het geen resultaat nie. 'n Ander Mod het hierdie opdrag waarskynlik sonder sy gooie aangestuur, soos SelectManager se !forselected doen. Skryf die gooi as <<formula>> in plaas van [[formula]], byvoorbeeld --damageFormula1|<<8d6>>, sodat SmartAoE dit self gooi.",
    },
    card: {
      target: 'Teiken',
      roll: 'Gooi',
      passFail: 'S/D?',
      damage: 'Skade',
      dmg: 'Skade:',
      pass: 'S',
      fail: 'D',
      unnamed: 'Teiken_{n}',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Hulp en naslaan',
      overview: {
        heading: 'Oorsig',
        body: "SmartAoE teken effekgebiede op kaarte met 'n rooster en besluit konsekwent watter blokkies en wesens binne is. Dit kan reddingsgooie gooi, skade toedien (met weerstande, kwesbaarhede en immuniteite), toestandmerkers byvoeg en 'n resultatekaart plaas. Hierdie uitdeelstuk is net vir die GM en word elke keer herbou as die Mod laai.",
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          "Kies die towenaar se token en voer `!smartaoe menu` uit, kies dan 'n spreuksjabloon (of voer jou eie `!smartaoe`-makro uit; die `AoEGenerator`-makro fluister 'n kieslys van gewone vorms).",
          'Skuif die beheertoken (die visier) om te mik; keëls en lyne loop van die towenaar daarheen.',
          "Kies die beheertoken en voer `!smarttrigger` uit (token-aksie Trigger-ALL). Reddingsgooie word gegooi en 'n resultatekaart word geplaas.",
          'Met `--autoApply|true` word skade en merkers dadelik toegedien; gebruik andersins die knoppies op die kaart.',
          'Vee die beheertoken uit (of gebruik `--instant|true`) om die AoE te verwyder.',
        ],
      },
      spells: {
        heading: 'Spreuksjablone',
        intro:
          'Klaargemaakte vorms vir algemene area-towerspreuke en aanvalle uit die 2014- en 2024-Player’s Handbooks en Tasha’s Cauldron of Everything. Net die naam, vorm en grootte word gegee: voeg die reddingsgooi, skade en merkers wat jou speletjie nodig het as ekstra parameters by. Die Towerspreukreëls-instelling kies die lys en die roosterreël.',
        usage: [
          "Kieslys: `!smartaoe spells` (voeg `2014`, `2024`, `tce` of `all` by vir 'n ander lys), of die AoESpells-makro wat deur `!smartaoe spells macro` gemaak word.",
          'Een towerspreuk: `!smartaoe spell fireball`, met jou eie parameters daarna, byvoorbeeld `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          "Towerspreuke gemerk ⟳ maak 'n area wat aanhou: aktiveer dit vir 'n wese wat dit binnegaan of sy beurt daarin begin met Trigger-Target (`!smartquery`). Die ander word verwyder sodra hulle geaktiveer is.",
          'Kubusse en sfere sweef: skuif die beheertoken om hulle te plaas. Uitstralings beweeg saam met die towenaar.',
        ],
        colSpell: 'Towerspreuk',
        colShape: 'Vorm',
        colBooks: 'Boeke',
        colCommand: 'Opdrag',
      },
      commands: {
        heading: 'Opdragte',
        colCommand: 'Opdrag',
        colDesc: 'Beskrywing',
        create: "Skep 'n AoE vir die gekose token (of --selectedID). Sien Parameters hieronder.",
        menu: 'Fluister die kieslys: spreuksjablone, vorms, instellings en hulp.',
        spells:
          "Fluister die spreuksjablone-kieslys; voeg 2014, 2024, tce of all by vir 'n ander lys, of macro om die AoESpells-makro te maak.",
        spell: 'Skep die AoE van een spreuksjabloon vir die gekose token; ekstra parameters word daarna bygevoeg.',
        set: 'Wys die instellings, of verander een (net die GM).',
        help: "Herbou hierdie hulp-uitdeelstuk en fluister 'n skakel daarna.",
        trigger:
          'Aktiveer die gekose beheertoken se AoE (of die een waarvan die id gegee is) op alles daarbinne. Om een van die AoE-blokkies te kies, werk ook.',
        query:
          "Aktiveer net die AoE's wat 'n token se blokkie oorvleuel, bv. `!smartquery @{target|Choose a Target|token_id}` vir effekte aan die begin of einde van 'n beurt.",
        rotate: "Skuif 'n keël se oorsprong na die volgende hoek of kant van die towenaar.",
        remove: "Verwyder alle AoE's en beheertokens wat aan die gekose token gekoppel is.",
        clearCache:
          'Vergeet elke gestoorde AoE-skakel in die speletjie (tokens en tekeninge bly). Gebruik net as skakels korrup is.',
        apply: 'Word deur die kletskaart se toedien-knoppies gebruik. Word gewoonlik nie met die hand getik nie.',
      },
      params: {
        heading: '!smartaoe-parameters',
        intro: 'Parameters is nie hoofletter-sensitief nie. Ja/nee-opsies aanvaar true/yes/1 en false/no/0.',
        colParameter: 'Parameter',
        colValues: 'Waardes',
        colDefault: 'Verstek',
        groups: {
          shape: 'Vorm en plasing',
          control: 'Beheertoken en voorkoms',
          saves: 'Reddingsgooie, skade en merkers',
          card: 'Kletskaart',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, hoek], PFcone, 5econe; voeg ", float" by vierkante en sirkels om hulle los te maak',
            def: 'line',
          },
          radius: { values: 'getal met eenhede (30ft, 6u), kaal getal = pieksels, of variable', def: 'variable' },
          width: { values: 'muurdikte (net wall)', def: '1 blokkie' },
          origin: { values: 'center, nearest, of "nearest, face"', def: 'center' },
          offset: { values: 'x, y-verskuiwing van die oorsprong vanaf die towenaar, in roosterblokkies', def: '0, 0' },
          forceIntersection: { values: 'heg die beheertoken aan roosterkruisings', def: 'auto' },
          minArea: { values: "breukdeel (0–1) van 'n blokkie / token wat bedek moet wees", def: '0.01' },
          instant: { values: 'vee die beheertoken uit sodra dit geaktiveer is', def: 'false' },
          affectsCaster: { values: 'die towenaar kan geraak word', def: 'false' },
          blockedBy: {
            values: 'walls (stop by mure en toe deure), "walls, spread" (vloei ook om hoeke) of none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm of map (map vermy die Jumpgate-laagprobleem)', def: 'objects' },
          ids: {
            values: 'towenaar se token-id / beherende speler se id (vir roepe vanaf ander Mods)',
            def: 'keuse',
          },
          controlTokName: { values: 'karakter wie se verstek-token gebruik word, of self', def: 'AoEControlToken' },
          controlTokSize: { values: "grootte in blokkies / kant van 'n veelkantige token", def: '1 / verstek' },
          isDrawing: { values: 'tekenvlag van die beheertoken / wenkteks', def: 'false / geen' },
          aoeColor: { values: '#RRGGBBAA vulling / #RRGGBB buitelyn, of player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'roosterlynkleur (alfa 00 versteek) / buitelyn sonder vulling', def: '#000000 / false' },
          fx: { values: 'Roll20-effek <tipe>-<kleur> op elke geraakte blokkie', def: 'geen' },
          sounds: { values: 'jukeboks-snitname', def: 'geen' },
          turnorder: { values: 'naam, waarde, formule, linked', def: 'linked' },
          dc: {
            values: "reddingsgooi-DC / 5eSTR…5eCHA of 'n formule (<<…>> en a{…} gooi per teiken)",
            def: '0 / geen',
          },
          noSave: {
            values:
              'geen reddingsgooi nie (aanvaar as daar geen --saveFormula is nie) / attrName, value om karakters uit te laat',
            def: 'false / geen',
          },
          damageFormula: {
            values: 'getal of gooi elk; negatief genees; formule 2 kan alleen gebruik word',
            def: 'geen',
          },
          damageType: { values: 'skadetipe van elke formule', def: 'geen' },
          damageSaveRule: { values: "bewerking by 'n geslaagde reddingsgooi", def: '*0.5' },
          bar: { values: 'balk(e) om te verander, bv. 3,1 / dien toe sonder die kletsknoppies', def: '1 / false' },
          defences: {
            values:
              "eienskappe wat die teiken se verdediging lys; AoE's tel as magies, dus word tipes wat net teen niemagiese aanvalle weerstaan word, geïgnoreer",
            def: 'npc_resistances …',
          },
          rules: { values: 'bewerking vir weerstand / kwesbaarheid (immuniteit is *0)', def: '*0.5 / *2' },
          resource: {
            values:
              "attrName, cost, alias, limit: 'n hulpbron (bv. 'n towerspreukgleuf) wat die towenaar bestee. Dit tel af na 0, of met 'n limiet ('n getal, max of 'n eienskap) tel dit op tot daar. Towerspreukgleuwe op die 2024-blad (lvlN_slots_expended) tel op tot lvlN_slots_total sonder 'n limiet",
            def: 'koste 1',
          },
          conditions: {
            values: "merker(s) by 'n gedruipte / geslaagde reddingsgooi (@# voeg 'n getal by)",
            def: 'geen',
          },
          zeroHP: { values: 'merker wanneer die laaste balk 0 bereik / verwyder die token by 0', def: 'geen / false' },
          casterCondition: { values: 'merker op die towenaar, of "merker, onFail"', def: 'geen' },
          cardText: { values: 'kaarttitel, subtitels en beskrywing (%br% = reëlbreuk)', def: 'SmartAoE' },
          hideNames: { values: 'wys teikens as Teiken_1, Teiken_2…', def: 'false' },
          whisper: { values: 'fluister die hele kaart / net die resultate', def: 'false' },
          chatAvatars: { values: 'false as kletsavatars afgeskakel is', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'sien README',
          },
        },
      },
      examples: {
        heading: 'Voorbeelde',
        cube: '20 ft kubus wat vrylik sweef',
        cone: '5e-keël wat om die towenaar draai',
        fireball: 'Fireball: DEX-reddingsgooi, halwe skade, 0 HP-merker',
        healing: 'Genesing sonder reddingsgooi',
      },
      grid: {
        heading: 'Roosterreëls per speelstelsel',
        intro:
          "Twee instellings besluit watter blokkies en wesens 'n AoE tref: `--minGridArea` (hoeveel van 'n blokkie bedek moet wees om te tel) en `--minTokArea` (hoeveel van 'n token in die getelde blokkies moet wees). Albei is by verstek `0.01`, dus tel byna enige oorvleueling. Stel hulle volgens jou speletjie se reëls:",
        colRules: 'Reëls',
        colSettings: 'Instellings',
        rows: [
          [
            "D&D 5e 2024: 'n area wat minstens die helfte van 'n blokkie bedek, raak die hele blokkie",
            '`--minGridArea|0.5`; keëls met `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: die halfblokkie-reël word vir sirkelvormige areas (sfere, silinders) gegee',
            '`--minGridArea|0.5` op sirkels; die verstekwaardes op ander vorms',
          ],
          [
            "D&D 5e 2014, Xanathar’s se sjabloonmetode: 'n blokkie tel as enige deel daarvan onder die sjabloon is",
            'Die verstekwaardes (`0.01` / `0.01`); keëls met `5econe`',
          ],
          [
            "Pathfinder 1e, D&D 3.5, Starfinder 1e: uitbarstings en keëls begin by 'n roosterkruising, elke tweede diagonaal tel dubbel, en 'n blokkie is in die area as sy verste rand is",
            '`--aoeType|PFcircle, float` of `PFcone` met `--forceIntersection|1` (toets elke blokkie se verste hoek)',
          ],
          [
            "Pathfinder 2e, Starfinder 2e: uitbarstings begin by 'n roosterhoek en word soos beweging gemeet; 'n wese word getref as enige blokkie van sy ruimte in die area is",
            "`PFcircle` met `--forceIntersection|1` vir uitbarstings, `PFcone` vir keëls, `line` vir lyne; hou `--minTokArea` op `0.01`. Uitstralings (vanaf die kante van 'n wese se ruimte) word nie presies gemodelleer nie: 'n `PFcircle` vanaf die middel van 'n mediumgrootte (Medium) wese is die naaste",
          ],
          ['Sjablone waar enige wese wat die sjabloon raak, geraak word', 'Die verstekwaardes (`0.01` / `0.01`)'],
          [
            "'n Blokkie tel net as sy middel in die area is",
            'Geen presiese instelling nie; `--minGridArea|0.5` is die naaste vir sirkels',
          ],
        ],
        ruling:
          '**Die getekende blokkies beslis.** SmartAoE werk uit hoeveel van elke blokkie die vorm bedek en teken net die blokkies wat tel, dus is daar geen sjabloonrand om met die oog te beoordeel nie, watter reël jy ook al gebruik.',
        size: "**Wese se grootte.** Treffers word deur blokkies bepaal, nie deur hoeveel van 'n wese die area bedek nie. 'n Token word getref wanneer minstens `--minTokArea` daarvan in getelde blokkies lê. Met die verstekwaarde `0.01` word 'n piepklein (Tiny) wese in 'n getelde blokkie getref, hoe klein sy token ook al is, en 'n token wat oor blokkies strek, word getref as enige deel daarvan in 'n getelde blokkie is. Verhoog `--minTokArea` (bv. `0.5`) net as julle groep wil hê dat die meeste van 'n wese se ruimte binne moet wees.",
        note: "SmartAoE het 'n bladsy met 'n rooster nodig. Dit is riglyne: kyk in jou reëlboek, want groepe het dikwels huisreëls vir effekgebiede.",
      },
      integration: {
        heading: 'Ander Mods',
        body: 'Mods kan op SmartAoE se tokenveranderinge reageer met `SmartAoE.ObserveTokenChange(fn)`, en die 0 HP-merkers wat dit gebruik het, lees met `SmartAoE.ZeroHPMarkers()`. HealthColors gebruik albei.',
      },
      tips: {
        heading: 'Wenke en bekende beperkings',
        rows: [
          [
            'Lae in Jumpgate',
            "In Jumpgate kan die AoE-blokkies tokens bedek ('n Roll20-probleem). Voeg `--aoeLayer|map` by, of herlaai die blaaier. As jy op die beheertoken klik, kan dit eerder 'n blokkie kies; aktivering werk steeds.",
          ],
          [
            'Vasgehegte vierkante en sirkels',
            "Vierkante en sirkels met 'n vaste radius sonder `float` pas net by towenaars van een blokkie.",
          ],
          [
            'Lynlengtes',
            "Lyne gebruik werklike afstand, dus is diagonale korter as met 5e-roostertelling. Laat `--radius` uit en plaas die token met die hand vir 'n presiese telling.",
          ],
          [
            'Geroep vanaf ander Mods',
            'Gee `--selectedID` en `--playerID` deur, of installeer SelectManager en voer `!smconfig +playerid` een keer uit.',
          ],
          [
            '!forselected en inlyn-gooie',
            'SelectManager se `!forselected` laat inlyn-gooie val, dus skryf gooie as `<<…>>` in plaas van `[[…]]`, bv. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-blaaie (Beacon)',
            "Gebruik die Mod Script Sandbox v1.5. Reddingsgooie, skadetipe-eienskappe, `--ignore` en `--resource` lees die 2024-blad; towerspreukgleuwe (`lvlN_slots_expended`) tel op tot `lvlN_slots_total`. Magic Resistance kom van 'n vermoë met daardie naam.",
          ],
          [
            'Geen verstek-token nie',
            "Die karakter `AoEControlToken` het 'n verstek-token nodig. As 'n boodskap sê dat dit nie een het nie, vee die karakter uit of hernoem dit en herbegin die API-sandput: SmartAoE maak 'n nuwe een.",
          ],
          [
            'Verouderde skakels',
            "As AoE's nie meer by die kaart pas nie (bv. ná die kopieer van bladsye), voer `!smartclearcache` uit.",
          ],
        ],
      },
      settings: {
        heading: 'Instellings',
        intro: 'Verander hierdie met `!smartaoe set`, of op die Mod se bladsy in die API Scripts-skerm.',
        colKey: 'Instelling',
        colName: 'Naam',
        colDesc: 'Beskrywing',
      },
      languages: {
        heading: 'Tale',
        body: 'SmartAoE se kieslyste, boodskappe, kletskaarte en hierdie uitdeelstuk kan in hierdie tale gewys word. Towerspreukname en --parameters bly in Engels.',
        switch: "Klik op 'n kode om na daardie taal oor te skakel.",
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Eie naam',
      },
      credits: {
        heading: 'Erkennings',
        original: 'Oorspronklike outeur:',
        maintainer: 'Onderhou deur',
      },
      footer: 'Volledige dokumentasie: wiki.roll20.net/SmartAoE',
    },
  };

  // Catalan text for SmartAoE (translated from en-US).
  const TRANSLATION$m = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Configuració de SmartAoE',
      spells: 'Plantilles d’encanteri',
      spell: '{name}',
      macro: 'Macro de plantilles d’encanteri',
    },
    welcome: {
      body: '**SmartAoE {version}** està a punt. Selecciona la fitxa del llançador i tria una plantilla d’encanteri, o obre el document d’Ajuda per veure totes les opcions.',
    },
    ready: {
      body: '**SmartAoE {version}** està a punt.',
      hint: 'Per veure una targeta breu d’inici cada vegada que s’iniciï el sandbox de l’API, activa "{setting}" a la Configuració.',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ajuda',
      settings: 'Configuració',
      hideReady: 'Amaga en carregar',
      spells: 'Plantilles d’encanteri',
      generator: 'Menú de formes',
      macro: 'Crea la macro',
      clearCache: 'Oblida els vincles d’AoE',
      allBooks: 'Tots els llibres',
      rules2014: 'Llista 2014',
      rules2024: 'Llista 2024',
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
    },
    menu: {
      body: 'Primer selecciona la fitxa del llançador i després tria què vols dibuixar.',
      tools: 'Eines',
      clearConfirm: 'Escriu YES per oblidar tots els vincles d’AoE',
    },
    shapesMenu: {
      body: 'Primer selecciona la fitxa del llançador i després tria una forma i una mida.',
      atRange: 'A distància',
      fromCaster: 'Des del llançador',
      square: 'Quadrat / cub',
      circle: 'Cercle / esfera',
      pfCircle: 'Cercle / esfera PF',
      line: 'Línia',
      cone: 'Con (demana l’angle)',
      cone5e: 'Con 5e',
      conePF: 'Con PF',
      variable: 'Variable',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dels menús, missatges, targetes de xat i del document d’Ajuda.',
      },
      spellRules: {
        label: 'Regles d’encanteris',
        desc: 'Quin Player’s Handbook segueixen les plantilles d’encanteri: la llista d’encanteris, les mides que han canviat i la regla de la quadrícula (2024: una casella compta quan almenys la meitat està coberta; 2014: aquesta regla només en àrees circulars).',
        options: {
          2014: 'Regles de 2014',
          2024: 'Regles de 2024',
        },
      },
      showReadyMessage: {
        label: 'Mostra el missatge d’inici en carregar',
        desc: 'Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s’iniciï el sandbox de l’API.',
      },
    },
    spells: {
      intro:
        'Selecciona la fitxa del llançador i fes clic en un encanteri. Els encanteris marcats amb ⟳ perduren: activa’ls per a una criatura amb Trigger-Target.',
      listFor: 'Es mostra: {list}.',
      lists: {
        2014: 'Player’s Handbook de 2014 i Tasha’s',
        2024: 'Player’s Handbook de 2024 i Tasha’s',
        all: 'tots els llibres',
      },
      extra:
        'Afegeix una tirada de salvació, dany i marcadors posant --parameters després del nom, per exemple: {example}',
      unknown:
        'No hi ha cap plantilla d’encanteri anomenada "{name}". Obre el menú de plantilles d’encanteri per veure la llista.',
      macroMade:
        'La macro {macro} està a punt: obre el menú de plantilles d’encanteri. Marca "In Bar" a la macro per mostrar-la.',
      macroUpdated: 'S’ha actualitzat la macro {macro}.',
      shapes: {
        sphere: 'radi de {size} ft',
        cube: 'cub de {size} ft',
        cone: 'con de {size} ft',
        line: 'línia de {size} ft',
        wideLine: 'línia de {size} ft, {width} ft d’amplada',
        emanation: '{size} ft al voltant del llançador',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Obre el document d’ajuda de SmartAoE',
      helpMissing: 'No s’ha pogut crear el document d’ajuda; mira la consola de l’API.',
      cacheCleared:
        'S’ha buidat la memòria cau de SmartAoE i s’han desvinculat totes les AoE. Les AoE que encara siguin al mapa s’han d’esborrar a mà.',
      characterMade:
        'SmartAoE ha creat el personatge {name} (amb una fitxa per defecte i habilitats) per fer-lo servir com a fitxa de control.',
      macroMade:
        'SmartAoE ha creat la macro de col·lecció {name}. Potser en voldràs retallar les opcions perquè s’adeqüin al teu sistema de joc.',
      macroFailed: 'SmartAoE no ha pogut crear la macro de col·lecció {name}.',
      damageApplied: 'S’han aplicat {amount} punts de dany a {name}',
      healed: 'S’han curat {amount} punts a {name}',
      healedMax: 'S’han curat {amount} punts a {name} (al màxim)',
      resourceSpentUp: '{alias}: {cost} gastat(s). Ara {value} de {limit} gastats.',
      resourceSpentDown: '{alias} reduït en {cost}. Valor actual = {value}',
      coneWidth: 'No s’ha pogut calcular l’amplada del con, així que es fa servir un con de 90°.',
      playerColour:
        'No s’ha pogut fer servir el color del jugador per a {key}, així que es fa servir el color per defecte.',
      gridlessUnits:
        'Unitats "u" en un mapa sense quadrícula: el radi es calcula en píxels i probablement serà molt més petit del que esperes.',
      moveFirst: 'Mou la fitxa de control de l’AoE per dibuixar l’àrea abans d’activar-la.',
    },
    errors: {
      gmOnly: 'Només el DJ pot fer això.',
      badSetting: '"{value}" no és un valor vàlid per a l’opció {key}.',
      badSettingHint: 'Obre la Configuració i tria un valor de la llista.',
      selectToken: 'Selecciona una fitxa o indica l’id d’una fitxa per continuar.',
      selectCaster: 'Selecciona la fitxa del llançador, o indica’n l’id amb --selectedID.',
      selectTokenToPing: 'Selecciona una fitxa, o indica’n l’id, per assenyalar-la.',
      selectTokenToRotate: 'Selecciona una fitxa per continuar.',
      selectControlToken:
        'Selecciona una fitxa de control d’AoE (o el seu llançador) per activar-la, o indica l’id de la fitxa.',
      notAnAoE:
        'Aquesta fitxa no forma part de cap SmartAoE. Selecciona una fitxa de control d’AoE (o el seu llançador).',
      noToken: 'No hi ha cap fitxa amb l’id {id}.',
      noTokenMaybeDeleted: 'No hi ha cap fitxa amb l’id {id}. Potser s’ha esborrat, o l’id és incorrecte.',
      apiNeedsIds: 'Quan un altre Mod crida SmartAoE, ha de passar tant --selectedID com --playerID.',
      noOrigin:
        'No s’ha pogut trobar el llançador a partir de --selectedID. Si s’ha passat l’id d’un personatge, comprova a quina pàgina és la cinta dels jugadors.',
      resourceMissing: 'No s’ha trobat el recurs "{name}".',
      resourceNotNumber: 'El valor actual de {name} no és un nombre ({value}).',
      resourceLimit: 'No s’ha trobat el límit de {alias} ("{limit}") o no és un nombre{shown}.',
      resourceWrite:
        'No s’ha pogut actualitzar {alias} ("{name}") al full de personatge, així que no s’ha creat l’AoE. Pot ser que el full de personatge no deixi que els Mods el canviïn.',
      notEnoughUp: 'No hi ha prou {alias}! {alias} gastat = {current} de {limit}, cost = {cost}',
      notEnoughDown: 'No hi ha prou {alias}! {alias} actual = {current}, cost = {cost}',
      createFailed: 'Roll20 no ha pogut crear el dibuix de l’AoE, així que no s’ha creat l’AoE.',
      offMap: 'El --offset indicat deixaria la fitxa de control fora del mapa.',
      selfShape:
        'Només un cercle o quadrat flotant amb un radi fix pot fer servir --controlTokName|self (per exemple --aoeType|circle, float amb --radius|15ft).',
      noControlCharacter: 'El personatge "{name}" ha de ser al diari amb una fitxa per defecte.',
      noDefaultToken: 'El personatge "{name}" no té cap fitxa per defecte, així que no s’ha pogut crear l’AoE.',
      remakeCharacter:
        'La solució més ràpida és suprimir aquest personatge o canviar-li el nom i després reiniciar el sandbox de l’API: SmartAoE en crea un de nou amb la seva fitxa i les seves habilitats.',
      setDefaultToken:
        'Per posar tu mateix una fitxa per defecte al personatge, col·loca la fitxa al mapa i selecciona-la; després edita el personatge i defineix la fitxa seleccionada com a fitxa per defecte.',
      gmToldNoToken:
        'No s’ha pogut crear l’AoE: el personatge "{name}" no té cap fitxa per defecte. El DJ ha rebut instruccions per solucionar-ho.',
      noControlSide: 'La fitxa de control no té la cara {side} (en té {count}).',
      noImage:
        'No s’ha pogut trobar la imatge de la fitxa per defecte de {name}. La imatge ha d’estar pujada a la teva biblioteca de Roll20.',
      unexpected: 'Alguna cosa ha anat malament: {message}',
      rollsFailed: 'Alguna cosa ha anat malament en processar les tirades. Roll20 ha dit: {message}',
      jukebox: 'No hi ha cap pista de la jukebox anomenada {name} en aquesta partida.',
      offsetNotNumber: 'El --offset no és un nombre. Escriu-lo com --offset|x,y en caselles.',
      offsetRange: 'El --offset és massa gran. Escriu-lo com --offset|x,y en caselles (50 com a màxim).',
      resourceCost: 'El cost de --resource no és un nombre ({value}).',
      turnValue: 'El valor de --turnorder no és un nombre, així que es fa servir 0.',
      turnFormula: 'La fórmula de --turnorder no és un nombre, així que es deixa de banda.',
      blockedBy: 'Valor de --blockedBy desconegut. Fes servir walls, "walls, spread" o none.',
      layer: 'Valor de --aoeLayer desconegut. Fes servir objects, token, gm o map.',
      ignore: 'Escriu --ignore com --ignore|nomAtribut,valor.',
      unknownParameter: 'Paràmetre desconegut: --{name}.',
      inlineRoll:
        'La tirada en línia {index} no té resultat. Probablement un altre Mod ha reenviat aquesta ordre sense les tirades, com fa el !forselected de SelectManager. Escriu la tirada com <<fórmula>> en lloc de [[fórmula]], per exemple --damageFormula1|<<8d6>>, perquè SmartAoE la tiri ell mateix.',
    },
    card: {
      target: 'Objectiu',
      roll: 'Tir.',
      passFail: 'E/F?',
      damage: 'Dany',
      dmg: 'Dany:',
      pass: 'E',
      fail: 'F',
      unnamed: 'Objectiu_{n}',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Ajuda i referència',
      overview: {
        heading: 'Visió general',
        body: 'SmartAoE dibuixa àrees d’efecte en mapes amb quadrícula i decideix de manera coherent quines caselles i criatures hi queden dins. Pot fer les tirades de salvació, aplicar dany (amb resistències, vulnerabilitats i immunitats), afegir marcadors d’estat i publicar una targeta de resultats. Aquest document és només per al DJ i es refà cada vegada que el Mod es carrega.',
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Selecciona la fitxa del llançador i executa `!smartaoe menu`, després tria una plantilla d’encanteri (o executa una macro `!smartaoe` teva; la macro `AoEGenerator` xiuxiueja un menú de formes simples).',
          'Mou la fitxa de control (el punt de mira) per apuntar; els cons i les línies van del llançador cap a ella.',
          'Selecciona la fitxa de control i executa `!smarttrigger` (acció de fitxa Trigger-ALL). Es fan les tirades de salvació i es publica una targeta de resultats.',
          'Amb `--autoApply|true` el dany i els marcadors s’apliquen de seguida; si no, fes servir els botons de la targeta.',
          'Esborra la fitxa de control (o fes servir `--instant|true`) per treure l’AoE.',
        ],
      },
      spells: {
        heading: 'Plantilles d’encanteri',
        intro:
          'Formes ja fetes per a encanteris d’àrea i atacs habituals dels Player’s Handbook de 2014 i 2024 i del Tasha’s Cauldron of Everything. Només se’n donen el nom, la forma i la mida: afegeix la salvació, el dany i els marcadors que necessiti la teva partida com a paràmetres extra. L’opció Regles d’encanteris tria la llista i la regla de la quadrícula.',
        usage: [
          'Menú: `!smartaoe spells` (afegeix `2014`, `2024`, `tce` o `all` per a una altra llista), o la macro AoESpells creada amb `!smartaoe spells macro`.',
          'Un encanteri: `!smartaoe spell fireball`, amb els teus paràmetres al darrere, per exemple `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Els encanteris marcats amb ⟳ creen una àrea que perdura: activa-la per a una criatura que hi entri o hi comenci el torn amb Trigger-Target (`!smartquery`). Els altres es treuen un cop activats.',
          'Els cubs i les esferes floten: mou la fitxa de control per col·locar-los. Les emanacions es mouen amb el llançador.',
        ],
        colSpell: 'Encanteri',
        colShape: 'Forma',
        colBooks: 'Llibres',
        colCommand: 'Ordre',
      },
      commands: {
        heading: 'Ordres',
        colCommand: 'Ordre',
        colDesc: 'Descripció',
        create: 'Crea una AoE per a la fitxa seleccionada (o --selectedID). Mira Paràmetres més avall.',
        menu: 'Xiuxiueja el menú: plantilles d’encanteri, formes, configuració i ajuda.',
        spells:
          'Xiuxiueja el menú de plantilles d’encanteri; afegeix 2014, 2024, tce o all per a una altra llista, o macro per crear la macro AoESpells.',
        spell:
          'Crea l’AoE d’una plantilla d’encanteri per a la fitxa seleccionada; els paràmetres extra van al darrere.',
        set: 'Mostra la configuració, o en canvia una opció (només el DJ).',
        help: 'Refà aquest document d’ajuda i xiuxiueja’n un enllaç.',
        trigger:
          'Activa l’AoE de la fitxa de control seleccionada (o la de la fitxa amb l’id indicat) sobre tot el que hi hagi a dins. També funciona seleccionar una de les caselles de l’AoE.',
        query:
          'Activa només les AoE que se superposen a la casella d’una fitxa, p. ex. `!smartquery @{target|Choose a Target|token_id}` per a efectes d’inici/final de torn.',
        rotate: 'Mou l’origen d’un con a la cantonada o cara següent del llançador.',
        remove: 'Treu totes les AoE i les fitxes de control vinculades a la fitxa seleccionada.',
        clearCache:
          'Oblida tots els vincles d’AoE desats a la partida (les fitxes i els dibuixos es queden). Fes-ho servir només si els vincles estan malmesos.',
        apply: 'La fan servir els botons Aplica de la targeta de xat. Normalment no s’escriu a mà.',
      },
      params: {
        heading: 'Paràmetres de !smartaoe',
        intro:
          'Els paràmetres no distingeixen majúscules de minúscules. Les opcions de sí/no accepten true/yes/1 i false/no/0.',
        colParameter: 'Paràmetre',
        colValues: 'Valors',
        colDefault: 'Per defecte',
        groups: {
          shape: 'Forma i col·locació',
          control: 'Fitxa de control i aspecte',
          saves: 'Salvacions, dany i marcadors',
          card: 'Targeta de xat',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe; afegeix ", float" als quadrats i cercles per deslligar-los',
            def: 'line',
          },
          radius: { values: 'nombre amb unitats (30ft, 6u), nombre sol = píxels, o variable', def: 'variable' },
          width: { values: 'gruix del mur (només wall)', def: '1 casella' },
          origin: { values: 'center, nearest, o "nearest, face"', def: 'center' },
          offset: {
            values: 'desplaçament x, y de l’origen respecte al llançador, en caselles de la quadrícula',
            def: '0, 0',
          },
          forceIntersection: { values: 'ajusta la fitxa de control a les interseccions de la quadrícula', def: 'auto' },
          minArea: { values: 'fracció (0–1) d’una casella / fitxa que ha d’estar coberta', def: '0.01' },
          instant: { values: 'esborra la fitxa de control un cop activada', def: 'false' },
          affectsCaster: { values: 'el llançador pot quedar afectat', def: 'false' },
          blockedBy: {
            values: 'walls (s’atura als murs i portes tancades), "walls, spread" (també gira les cantonades) o none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm o map (map evita el problema de capes de Jumpgate)', def: 'objects' },
          ids: {
            values: 'id de la fitxa del llançador / id del jugador que el controla (per a crides d’altres Mods)',
            def: 'selecció',
          },
          controlTokName: {
            values: 'personatge del qual es fa servir la fitxa per defecte, o self',
            def: 'AoEControlToken',
          },
          controlTokSize: { values: 'mida en caselles / cara d’una fitxa de diverses cares', def: '1 / per defecte' },
          isDrawing: { values: 'indicador de dibuix de la fitxa de control / text de l’indicació', def: 'false / cap' },
          aoeColor: { values: '#RRGGBBAA farciment / #RRGGBB contorn, o player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'color de les línies de la quadrícula (alfa 00 les amaga) / contorn sense farciment',
            def: '#000000 / false',
          },
          fx: { values: 'efecte de Roll20 <tipus>-<color> a cada casella afectada', def: 'cap' },
          sounds: { values: 'noms de pistes de la jukebox', def: 'cap' },
          turnorder: { values: 'nom, valor, fórmula, linked', def: 'linked' },
          dc: {
            values: 'CD de la salvació / 5eSTR…5eCHA o una fórmula (<<…>> i a{…} es tiren per objectiu)',
            def: '0 / cap',
          },
          noSave: {
            values:
              'sense salvació (se suposa si no hi ha --saveFormula) / nomAtribut, valor per deixar fora personatges',
            def: 'false / cap',
          },
          damageFormula: {
            values: 'nombre o tirada de cadascuna; negatiu cura; la fórmula 2 es pot fer servir sola',
            def: 'cap',
          },
          damageType: { values: 'tipus de dany de cada fórmula', def: 'cap' },
          damageSaveRule: { values: 'operació en una salvació superada', def: '*0.5' },
          bar: {
            values: 'barra o barres que cal canviar, p. ex. 3,1 / aplica sense els botons del xat',
            def: '1 / false',
          },
          defences: {
            values:
              'atributs que llisten les defenses de l’objectiu; les AoE compten com a màgiques, així que s’ignoren els tipus resistits només contra atacs no màgics',
            def: 'npc_resistances …',
          },
          rules: { values: 'operació per a resistència / vulnerabilitat (la immunitat és *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'nomAtribut, cost, àlies, límit: un recurs (p. ex. un espai d’encanteri) que gasta el llançador. Baixa fins a 0 o, amb un límit (un nombre, max o un atribut), puja fins a aquest límit. Els espais d’encanteri del full de personatge 2024 (lvlN_slots_expended) pugen fins a lvlN_slots_total sense límit',
            def: 'cost 1',
          },
          conditions: { values: 'marcador(s) en una salvació fallada / superada (@# afegeix un nombre)', def: 'cap' },
          zeroHP: { values: 'marcador quan l’última barra arriba a 0 / treu la fitxa a 0', def: 'cap / false' },
          casterCondition: { values: 'marcador al llançador, o "marcador, onFail"', def: 'cap' },
          cardText: { values: 'títol, subtítols i descripció de la targeta (%br% = salt de línia)', def: 'SmartAoE' },
          hideNames: { values: 'mostra els objectius com a Target_1, Target_2…', def: 'false' },
          whisper: { values: 'xiuxiueja tota la targeta / només els resultats', def: 'false' },
          chatAvatars: { values: 'false si els avatars del xat estan desactivats', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'mira el README',
          },
        },
      },
      examples: {
        heading: 'Exemples',
        cube: 'Cub de 20 ft que flota lliurement',
        cone: 'Con 5e que gira al voltant del llançador',
        fireball: 'Fireball: salvació de DES, meitat de dany, marcador de 0 PV',
        healing: 'Curació sense salvació',
      },
      grid: {
        heading: 'Regles de quadrícula per sistema de joc',
        intro:
          'Dues opcions decideixen quines caselles i criatures afecta una AoE: `--minGridArea` (quina part d’una casella ha d’estar coberta perquè compti) i `--minTokArea` (quina part d’una fitxa ha de ser a les caselles comptades). Totes dues valen `0.01` per defecte, així que gairebé qualsevol superposició compta. Ajusta-les a les regles de la teva partida:',
        colRules: 'Regles',
        colSettings: 'Opcions',
        rows: [
          [
            'D&D 5e 2024: una àrea que cobreix almenys mitja casella afecta tota la casella',
            '`--minGridArea|0.5`; cons amb `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Dungeon Master’s Guide: la regla de mitja casella s’aplica a les àrees circulars (esferes, cilindres)',
            '`--minGridArea|0.5` en cercles; els valors per defecte en les altres formes',
          ],
          [
            'D&D 5e 2014, mètode de plantilla de Xanathar’s Guide to Everything: una casella compta si qualsevol part queda sota la plantilla',
            'Els valors per defecte (`0.01` / `0.01`); cons amb `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: les explosions i els cons comencen en una intersecció de la quadrícula, una de cada dues diagonals compta doble, i una casella és dins l’àrea si ho és la seva vora més llunyana',
            '`--aoeType|PFcircle, float` o `PFcone` amb `--forceIntersection|1` (comprova la cantonada més llunyana de cada casella)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: les explosions comencen en una cantonada de la quadrícula i es mesuren com el moviment; una criatura queda afectada si qualsevol casella del seu espai és dins l’àrea',
            '`PFcircle` amb `--forceIntersection|1` per a explosions, `PFcone` per a cons, `line` per a línies; deixa `--minTokArea` a `0.01`. Les emanacions (des dels costats de l’espai d’una criatura) no es modelen exactament: un `PFcircle` des del centre d’una criatura Mitjana és el més proper',
          ],
          [
            'Plantilles en què qualsevol criatura que toqui la plantilla queda afectada',
            'Els valors per defecte (`0.01` / `0.01`)',
          ],
          [
            'Una casella només compta si el seu centre és dins l’àrea',
            'No hi ha cap opció exacta; `--minGridArea|0.5` és el més proper per a cercles',
          ],
        ],
        ruling:
          '**Les caselles dibuixades són les que manen.** SmartAoE calcula quina part de cada casella cobreix la forma i només dibuixa les caselles que compten, així que no cal jutjar a ull la vora de cap plantilla, sigui quina sigui la regla que facis servir.',
        size: '**Mida de la criatura.** Són les caselles les que decideixen qui queda afectat, no la part de la criatura que cobreix l’àrea. Una fitxa queda afectada quan almenys una fracció `--minTokArea` de la seva superfície és en caselles comptades. Amb el valor per defecte `0.01`, una criatura Diminuta en una casella comptada queda afectada per petita que sigui la fitxa, i una fitxa que ocupa més d’una casella queda afectada si qualsevol part seva és en una casella comptada. Puja `--minTokArea` (p. ex. `0.5`) només si la teva taula vol que la major part de l’espai de la criatura sigui a dins.',
        note: 'SmartAoE necessita una pàgina amb quadrícula. Només són orientacions: consulta el teu llibre de regles, ja que les taules sovint tenen regles de la casa per a les àrees d’efecte.',
      },
      integration: {
        heading: 'Altres Mods',
        body: 'Els Mods poden reaccionar als canvis de fitxes de SmartAoE amb `SmartAoE.ObserveTokenChange(fn)`, i llegir les etiquetes de marcador de 0 PV que ha fet servir amb `SmartAoE.ZeroHPMarkers()`. HealthColors fa servir totes dues coses.',
      },
      tips: {
        heading: 'Consells i limitacions conegudes',
        rows: [
          [
            'Capes a Jumpgate',
            'A Jumpgate les caselles de l’AoE poden tapar les fitxes (un problema de Roll20). Afegeix `--aoeLayer|map`, o actualitza el navegador. En fer clic a la fitxa de control pot ser que se seleccioni una casella; l’activació continua funcionant.',
          ],
          [
            'Quadrats i cercles units',
            'Els quadrats i cercles de radi fix sense `float` només encaixen amb llançadors d’una casella.',
          ],
          [
            'Llargada de les línies',
            'Les línies fan servir la distància real, així que les diagonals són més curtes que si comptes caselles com a 5e. Deixa de banda `--radius` i col·loca la fitxa a mà per a un recompte exacte.',
          ],
          [
            'Crides des d’altres Mods',
            'Passa `--selectedID` i `--playerID`, o instal·la SelectManager i executa `!smconfig +playerid` una vegada.',
          ],
          [
            '!forselected i tirades en línia',
            'El `!forselected` de SelectManager descarta les tirades en línia, així que escriu les tirades com `<<…>>` en lloc de `[[…]]`, p. ex. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Fulls de personatge 2024 (Beacon)',
            'Fes servir el Mod Script Sandbox v1.5. Les salvacions, els atributs de tipus de dany, `--ignore` i `--resource` llegeixen el full de personatge 2024; els espais d’encanteri (`lvlN_slots_expended`) pugen fins a `lvlN_slots_total`. La Resistència a la màgia surt d’una aptitud amb aquest nom.',
          ],
          [
            'Sense fitxa per defecte',
            'El personatge `AoEControlToken` necessita una fitxa per defecte. Si un missatge diu que no en té, suprimeix el personatge o canvia-li el nom i reinicia el sandbox de l’API: SmartAoE en crea un de nou.',
          ],
          [
            'Vincles obsolets',
            'Si les AoE deixen de coincidir amb el mapa (p. ex. després de copiar pàgines), executa `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Configuració',
        intro: 'Canvia-les amb `!smartaoe set`, o a la pàgina del Mod a la pantalla API Scripts.',
        colKey: 'Opció',
        colName: 'Nom',
        colDesc: 'Descripció',
      },
      languages: {
        heading: 'Idiomes',
        body: 'Els menús, missatges, targetes de xat i aquest document de SmartAoE es poden mostrar en aquests idiomes. Els noms dels encanteris i els --parameters es queden en anglès.',
        switch: 'Fes clic en un codi per canviar a aquell idioma.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
      },
      credits: {
        heading: 'Crèdits',
        original: 'Autor original:',
        maintainer: 'Mantingut per',
      },
      footer: 'Documentació completa: wiki.roll20.net/SmartAoE',
    },
  };

  // Traditional Chinese (Taiwan) text for SmartAoE (translated from en-US).
  const TRANSLATION$l = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE 設定',
      spells: '法術模板',
      spell: '{name}',
      macro: '法術模板巨集',
    },
    welcome: {
      body: '**SmartAoE {version}** 已就緒。選取施法者的指示物並挑選法術模板，或開啟說明講義查看所有選項。',
    },
    ready: {
      body: '**SmartAoE {version}** 已就緒。',
      hint: '若想在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    buttons: {
      menu: '選單',
      help: '說明',
      settings: '設定',
      hideReady: '載入時隱藏',
      spells: '法術模板',
      generator: '形狀選單',
      macro: '建立巨集',
      clearCache: '清除 AoE 連結',
      allBooks: '所有書籍',
      rules2014: '2014 清單',
      rules2024: '2024 清單',
    },
    values: {
      on: '開',
      off: '關',
    },
    menu: {
      body: '請先選取施法者的指示物，再選擇要繪製的內容。',
      tools: '工具',
      clearConfirm: '輸入 YES 以清除所有 AoE 連結',
    },
    shapesMenu: {
      body: '請先選取施法者的指示物，再選擇形狀與大小。',
      atRange: '在射程內施放',
      fromCaster: '從施法者發出',
      square: '正方形 / 立方體',
      circle: '圓形 / 球體',
      pfCircle: 'PF 圓形 / 球體',
      line: '直線',
      cone: '錐形（輸入角度）',
      cone5e: '5e 錐形',
      conePF: 'PF 錐形',
      variable: '可變',
      size: '{size} 呎',
    },
    settings: {
      language: {
        label: '語言',
        desc: '選單、訊息、聊天卡片與說明講義使用的語言。',
      },
      spellRules: {
        label: '法術規則',
        desc: '法術模板依循哪一版《玩家手冊》：法術清單、有變動的尺寸，以及格子規則（2024：一格至少有一半被覆蓋就算入；2014：此規則只用於圓形區域）。',
        options: {
          2014: '2014 規則',
          2024: '2024 規則',
        },
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，以密語傳給 GM 一張附有選單、說明與設定按鈕的簡短卡片。',
      },
    },
    spells: {
      intro: '選取施法者的指示物，然後點選法術。標有 ⟳ 的法術會持續：請用 Trigger-Target 對生物觸發。',
      listFor: '顯示：{list}。',
      lists: {
        2014: '2014 年版《玩家手冊》與 Tasha’s',
        2024: '2024 年版《玩家手冊》與 Tasha’s',
        all: '所有書籍',
      },
      extra: '在名稱後加上 --parameters 即可加入豁免、傷害與標記，例如：{example}',
      unknown: '沒有名為「{name}」的法術模板。請開啟法術模板選單查看清單。',
      macroMade: '{macro} 巨集已就緒：它會開啟法術模板選單。勾選巨集的「In Bar」即可顯示。',
      macroUpdated: '{macro} 巨集已更新。',
      shapes: {
        sphere: '半徑 {size} 呎',
        cube: '{size} 呎立方體',
        cone: '{size} 呎錐形',
        line: '{size} 呎直線',
        wideLine: '{size} 呎直線，寬 {width} 呎',
        emanation: '施法者周圍 {size} 呎',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: '開啟 SmartAoE 說明講義',
      helpMissing: '無法建立說明講義，請查看 API 主控台。',
      cacheCleared: 'SmartAoE 快取已清除，所有 AoE 的連結都已解除。仍在地圖上的 AoE 必須手動刪除。',
      characterMade: 'SmartAoE 已建立角色 {name}（含預設指示物與能力），作為控制指示物使用。',
      macroMade: 'SmartAoE 已建立集合巨集 {name}。你可以視遊戲系統刪減其中的選項。',
      macroFailed: 'SmartAoE 無法建立集合巨集 {name}。',
      damageApplied: '對 {name} 造成 {amount} 點傷害',
      healed: '為 {name} 治療 {amount} 點',
      healedMax: '為 {name} 治療 {amount} 點（已達最大值）',
      resourceSpentUp: '{alias}：使用 {cost}。目前已使用 {value}／{limit}。',
      resourceSpentDown: '{alias} 減少 {cost}。目前數值 = {value}',
      coneWidth: '無法算出錐形的寬度，因此使用 90° 錐形。',
      playerColour: '無法為 {key} 使用玩家顏色，因此使用預設顏色。',
      gridlessUnits: '在無格子的地圖上使用單位「u」：半徑會以像素計算，可能比預期小得多。',
      moveFirst: '觸發前，請先移動 AoE 的控制指示物來繪製區域。',
    },
    errors: {
      gmOnly: '只有 GM 能這麼做。',
      badSetting: '「{value}」不是設定 {key} 的有效值。',
      badSettingHint: '請開啟設定，從清單中選擇一個值。',
      selectToken: '請選取一個指示物或提供指示物 ID 以繼續。',
      selectCaster: '請選取施法者的指示物，或用 --selectedID 提供其 ID。',
      selectTokenToPing: '請選取一個指示物或提供其指示物 ID，以對它發出提示（ping）。',
      selectTokenToRotate: '請選取一個指示物以繼續。',
      selectControlToken: '請選取要觸發的 AoE 控制指示物（或其施法者），或提供其指示物 ID。',
      notAnAoE: '該指示物不屬於任何 SmartAoE。請選取 AoE 控制指示物（或其施法者）。',
      noToken: '沒有 ID 為 {id} 的指示物。',
      noTokenMaybeDeleted: '沒有 ID 為 {id} 的指示物。它可能已被刪除，或 ID 有誤。',
      apiNeedsIds: '其他 Mod 呼叫 SmartAoE 時，必須同時傳入 --selectedID 與 --playerID。',
      noOrigin: '無法從 --selectedID 找到施法者。如果傳入的是角色 ID，請檢查玩家緞帶位於哪一頁。',
      resourceMissing: '找不到資源「{name}」。',
      resourceNotNumber: '{name} 的目前數值不是數字（{value}）。',
      resourceLimit: '找不到 {alias} 的上限（「{limit}」），或它不是數字{shown}。',
      resourceWrite: '無法更新角色卡上的 {alias}（「{name}」），因此未建立 AoE。該角色卡可能不允許 Mod 修改它。',
      notEnoughUp: '{alias} 不足！已使用 {alias} = {current}／{limit}，消耗 = {cost}',
      notEnoughDown: '{alias} 不足！目前 {alias} = {current}，消耗 = {cost}',
      createFailed: 'Roll20 無法建立 AoE 圖形，因此未建立 AoE。',
      offMap: '所給的 --offset 會讓控制指示物跑到地圖外。',
      selfShape:
        '只有半徑固定的浮動圓形或正方形能使用 --controlTokName|self（例如 --aoeType|circle, float 搭配 --radius|15ft）。',
      noControlCharacter: '角色「{name}」必須在日誌中，且具有預設指示物。',
      noDefaultToken: '角色「{name}」沒有預設指示物，因此無法建立 AoE。',
      remakeCharacter:
        '最快的解決方法是刪除或重新命名該角色，然後重新啟動 API 沙盒：SmartAoE 會建立一個含指示物與能力的新角色。',
      setDefaultToken:
        '若要自行設定預設指示物，請將指示物放到地圖上並選取它，然後編輯該角色，將選取的指示物設為預設指示物。',
      gmToldNoToken: '無法建立 AoE：角色「{name}」沒有預設指示物。已告知 GM 如何修正。',
      noControlSide: '控制指示物沒有第 {side} 面（它有 {count} 面）。',
      noImage: '找不到 {name} 的預設指示物圖片。圖片必須上傳到你的 Roll20 圖庫。',
      unexpected: '發生錯誤：{message}',
      rollsFailed: '處理擲骰時發生錯誤。Roll20 回報：{message}',
      jukebox: '此遊戲中沒有名為 {name} 的點唱機曲目。',
      offsetNotNumber: '--offset 不是數字。請以格數寫成 --offset|x,y。',
      offsetRange: '--offset 太遠了。請以格數寫成 --offset|x,y（最多 50）。',
      resourceCost: '--resource 的消耗不是數字（{value}）。',
      turnValue: '--turnorder 的數值不是數字，因此使用 0。',
      turnFormula: '--turnorder 的公式不是數字，因此省略。',
      blockedBy: '未知的 --blockedBy 值。請使用 walls、"walls, spread" 或 none。',
      layer: '未知的 --aoeLayer 值。請使用 objects、token、gm 或 map。',
      ignore: '請將 --ignore 寫成 --ignore|attributeName,value。',
      unknownParameter: '未知的參數：--{name}。',
      inlineRoll:
        '內嵌擲骰 {index} 沒有結果。可能是其他 Mod 轉送此指令時沒有附上擲骰，就像 SelectManager 的 !forselected 一樣。請把擲骰寫成 <<formula>> 而不是 [[formula]]，例如 --damageFormula1|<<8d6>>，讓 SmartAoE 自己擲骰。',
    },
    card: {
      target: '目標',
      roll: '擲骰',
      passFail: '成/敗',
      damage: '傷害',
      dmg: '傷害：',
      pass: '成',
      fail: '敗',
      unnamed: '目標_{n}',
    },
    handout: {
      versionLabel: '版本',
      subtitle: '說明與參考',
      overview: {
        heading: '概覽',
        body: 'SmartAoE 會在有格子的地圖上繪製效果範圍，並以一致的方式判定哪些格子和生物在範圍內。它能擲豁免檢定、套用傷害（含抗性、易傷與免疫）、加上狀態標記，並張貼結果卡片。此講義僅限 GM，每次 Mod 載入時都會重建。',
      },
      quickStart: {
        heading: '快速入門',
        steps: [
          '選取施法者的指示物並執行 `!smartaoe menu`，然後挑選法術模板（或執行你自己的 `!smartaoe` 巨集；`AoEGenerator` 巨集會以密語傳出基本形狀的選單）。',
          '移動控制指示物（準星）來瞄準；錐形和直線會從施法者朝它延伸。',
          '選取控制指示物並執行 `!smarttrigger`（指示物動作 Trigger-ALL）。系統會擲豁免檢定並張貼結果卡片。',
          '使用 `--autoApply|true` 時，傷害與標記會立即套用；否則請使用卡片上的按鈕。',
          '刪除控制指示物（或使用 `--instant|true`）即可移除 AoE。',
        ],
      },
      spells: {
        heading: '法術模板',
        intro:
          '收錄 2014 與 2024 年版《玩家手冊》及 Tasha’s Cauldron of Everything 中常見範圍法術與攻擊的現成形狀。只提供名稱、形狀與大小：請以額外參數加入你的遊戲需要的豁免、傷害與標記。法術規則設定決定清單與格子規則。',
        usage: [
          '選單：`!smartaoe spells`（加上 `2014`、`2024`、`tce` 或 `all` 可切換清單），或由 `!smartaoe spells macro` 建立的 AoESpells 巨集。',
          '單一法術：`!smartaoe spell fireball`，後面接你自己的參數，例如 `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`。',
          '標有 ⟳ 的法術會產生持續的區域：當生物進入或在其中開始回合時，用 Trigger-Target（`!smartquery`）對它觸發。其他法術觸發後即移除。',
          '立方體與球體為浮動：移動控制指示物來放置。散發會隨施法者移動。',
        ],
        colSpell: '法術',
        colShape: '形狀',
        colBooks: '書籍',
        colCommand: '指令',
      },
      commands: {
        heading: '指令',
        colCommand: '指令',
        colDesc: '說明',
        create: '為選取的指示物（或 --selectedID）建立 AoE。請見下方的參數。',
        menu: '以密語傳出選單：法術模板、形狀、設定與說明。',
        spells: '以密語傳出法術模板選單；加上 2014、2024、tce 或 all 可切換清單，加上 macro 可建立 AoESpells 巨集。',
        spell: '為選取的指示物建立單一法術模板的 AoE；額外參數加在其後。',
        set: '顯示設定，或變更其中一項（僅限 GM）。',
        help: '重建此說明講義，並以密語傳出它的連結。',
        trigger: '對選取的控制指示物的 AoE（或指定 ID 的 AoE）範圍內的所有對象觸發。選取 AoE 的某一格也可以。',
        query:
          '只觸發與某個指示物所在格重疊的 AoE，例如回合開始／結束時的效果可用 `!smartquery @{target|Choose a Target|token_id}`。',
        rotate: '將錐形的起點移到施法者的下一個角或邊。',
        remove: '移除連結到選取指示物的所有 AoE 與控制指示物。',
        clearCache: '忘記遊戲中儲存的所有 AoE 連結（指示物與圖形會保留）。僅在連結損壞時使用。',
        apply: '供聊天卡片的套用按鈕使用。通常不需手動輸入。',
      },
      params: {
        heading: '!smartaoe 參數',
        intro: '參數不分大小寫。是／否選項接受 true/yes/1 與 false/no/0。',
        colParameter: '參數',
        colValues: '值',
        colDefault: '預設',
        groups: {
          shape: '形狀與位置',
          control: '控制指示物與外觀',
          saves: '豁免、傷害與標記',
          card: '聊天卡片',
        },
        rows: {
          aoeType: {
            values:
              'line、square、circle、PFcircle、wall、cone[, angle]、PFcone、5econe；在正方形和圓形加上 ", float" 可使其脫離施法者',
            def: 'line',
          },
          radius: { values: '帶單位的數字（30ft、6u）、無單位數字 = 像素，或 variable', def: 'variable' },
          width: { values: '牆的厚度（僅 wall）', def: '1 格' },
          origin: { values: 'center、nearest，或 "nearest, face"', def: 'center' },
          offset: { values: '起點相對施法者的 x, y 偏移（以格為單位）', def: '0, 0' },
          forceIntersection: { values: '將控制指示物吸附到格線交點', def: 'auto' },
          minArea: { values: '一格／指示物必須被覆蓋的比例（0–1）', def: '0.01' },
          instant: { values: '觸發後刪除控制指示物', def: 'false' },
          affectsCaster: { values: '施法者也可能受影響', def: 'false' },
          blockedBy: {
            values: 'walls（在牆與關閉的門前停止）、"walls, spread"（也會繞過轉角）或 none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token、gm 或 map（map 可避開 Jumpgate 的圖層問題）', def: 'objects' },
          ids: {
            values: '施法者指示物 ID／操控玩家 ID（供其他 Mod 呼叫時使用）',
            def: '目前選取',
          },
          controlTokName: { values: '使用其預設指示物的角色，或 self', def: 'AoEControlToken' },
          controlTokSize: { values: '以格為單位的大小／多面指示物的面', def: '1／預設' },
          isDrawing: { values: '控制指示物的繪圖旗標／提示文字', def: 'false／none' },
          aoeColor: { values: '#RRGGBBAA 填色／#RRGGBB 外框，或 player', def: '#ff000050 / #ff0000' },
          gridColor: { values: '格線顏色（alpha 00 為隱藏）／無填色的外框', def: '#000000 / false' },
          fx: { values: '在每個受影響的格子上播放 Roll20 特效 <type>-<colour>', def: 'none' },
          sounds: { values: '點唱機曲目名稱', def: 'none' },
          turnorder: { values: '名稱、數值、公式、linked', def: 'linked' },
          dc: { values: '豁免 DC／5eSTR…5eCHA 或公式（<<…>> 與 a{…} 會對每個目標各擲一次）', def: '0／none' },
          noSave: {
            values: '無豁免（沒有 --saveFormula 時即視為如此）／用於排除角色的 attrName, value',
            def: 'false／none',
          },
          damageFormula: { values: '每項為數字或擲骰；負數為治療；公式 2 可單獨使用', def: 'none' },
          damageType: { values: '每個公式的傷害類型', def: 'none' },
          damageSaveRule: { values: '豁免成功時的運算', def: '*0.5' },
          bar: { values: '要變更的條（例如 3,1）／不經聊天按鈕直接套用', def: '1 / false' },
          defences: {
            values: '列出目標防禦的屬性；AoE 視為魔法，因此只抵抗非魔法攻擊的類型會被忽略',
            def: 'npc_resistances …',
          },
          rules: { values: '抗性／易傷的運算（免疫為 *0）', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit：施法者消耗的資源（例如法術位）。它會遞減到 0，或在有上限（數字、max 或屬性）時遞增到上限。2024 角色卡的法術位（lvlN_slots_expended）不需上限即會遞增到 lvlN_slots_total',
            def: '消耗 1',
          },
          conditions: { values: '豁免失敗／成功時的標記（@# 會加上數字）', def: 'none' },
          zeroHP: { values: '最後一條歸 0 時的標記／歸 0 時移除指示物', def: 'none / false' },
          casterCondition: { values: '施法者身上的標記，或 "marker, onFail"', def: 'none' },
          cardText: { values: '卡片標題、副標題與描述（%br% = 換行）', def: 'SmartAoE' },
          hideNames: { values: '將目標顯示為「目標_1」、「目標_2」…', def: 'false' },
          whisper: { values: '以密語傳送整張卡片／僅結果', def: 'false' },
          chatAvatars: { values: '若關閉了聊天頭像則設為 false', def: 'true' },
          styling: {
            values:
              '--titleCardBackground、--titleFontFace/Color/Size、--bodyFontFace/Size、--tableBGColor、--evenRowBackground、…',
            def: '見 README',
          },
        },
      },
      examples: {
        heading: '範例',
        cube: '可自由浮動的 20 呎立方體',
        cone: '繞施法者轉動的 5e 錐形',
        fireball: 'Fireball：敏捷豁免、傷害減半、0 HP 標記',
        healing: '無豁免的治療',
      },
      grid: {
        heading: '各遊戲系統的格子規則',
        intro:
          '有兩個設定決定 AoE 命中哪些格子和生物：`--minGridArea`（一格要被覆蓋多少才算入）與 `--minTokArea`（指示物要有多少位於算入的格子中）。兩者預設皆為 `0.01`，因此幾乎任何重疊都算。請依你的遊戲規則設定：',
        colRules: '規則',
        colSettings: '設定',
        rows: [
          ['D&D 5e 2024：覆蓋一格至少一半的區域會影響整格', '`--minGridArea|0.5`；錐形用 `--aoeType|5econe`'],
          [
            'D&D 5e 2014，《地下城主指南》：半格規則是針對圓形區域（球體、圓柱）提出的',
            '圓形用 `--minGridArea|0.5`；其他形狀用預設值',
          ],
          [
            'D&D 5e 2014，Xanathar’s 的模板做法：只要一格有任何部分在模板下就算入',
            '預設值（`0.01` / `0.01`）；錐形用 `5econe`',
          ],
          [
            'Pathfinder 1e、D&D 3.5、Starfinder 1e：爆發與錐形從格線交點開始，每第二次斜向移動算兩倍，且一格的遠端邊緣在區域內時該格就在區域內',
            '`--aoeType|PFcircle, float` 或 `PFcone` 搭配 `--forceIntersection|1`（檢查每格最遠的角）',
          ],
          [
            'Pathfinder 2e、Starfinder 2e：爆發從格子的角開始，並以移動的方式丈量；生物佔據空間中只要有任一格在區域內就會被命中',
            '爆發用 `PFcircle` 搭配 `--forceIntersection|1`，錐形用 `PFcone`，直線用 `line`；`--minTokArea` 維持 `0.01`。散發（從生物佔據空間的邊緣發出）無法精確模擬：從中型生物中心發出的 `PFcircle` 最接近',
          ],
          ['模板碰到的任何生物都會受影響的模板', '預設值（`0.01` / `0.01`）'],
          ['只有中心在區域內的格子才算入', '沒有精確的設定；圓形用 `--minGridArea|0.5` 最接近'],
        ],
        ruling:
          '**繪出的格子就是裁定結果。** SmartAoE 會計算形狀覆蓋每一格的比例，只繪出算入的格子，所以無論使用哪種規則，都不必用肉眼判斷模板邊緣。',
        size: '**生物體型。** 命中由格子決定，而不是由區域覆蓋生物多少來決定。指示物至少有 `--minTokArea` 位於算入的格子中時就會被命中。在預設的 `0.01` 下，位於算入格子中的微型生物無論指示物多小都會被命中，而跨越多格的指示物只要有任何部分在算入的格子中就會被命中。只有在你的團希望生物大部分空間都在範圍內時，才調高 `--minTokArea`（例如 `0.5`）。',
        note: 'SmartAoE 需要有格子的頁面。以上僅供參考：請查閱你的規則書，因為各團常會自訂效果範圍的規則。',
      },
      integration: {
        heading: '其他 Mod',
        body: 'Mod 可用 `SmartAoE.ObserveTokenChange(fn)` 回應 SmartAoE 造成的指示物變更，並用 `SmartAoE.ZeroHPMarkers()` 讀取它使用過的 0 HP 標記代碼。HealthColors 兩者都有使用。',
      },
      tips: {
        heading: '提示與已知限制',
        rows: [
          [
            'Jumpgate 圖層',
            '在 Jumpgate 中，AoE 格子可能蓋住指示物（Roll20 的問題）。請加上 `--aoeLayer|map`，或重新整理瀏覽器。點擊控制指示物時可能會改選到格子；Trigger 仍然有效。',
          ],
          ['固定在施法者身上的正方形與圓形', '沒有 `float` 的固定半徑正方形與圓形只適用於佔一格的施法者。'],
          [
            '直線長度',
            '直線使用實際距離，因此斜向會比 5e 的格子計算短。若要精確計算，請省略 `--radius` 並手動放置指示物。',
          ],
          [
            '由其他 Mod 呼叫',
            '傳入 `--selectedID` 與 `--playerID`，或安裝 SelectManager 並執行一次 `!smconfig +playerid`。',
          ],
          [
            '!forselected 與內嵌擲骰',
            'SelectManager 的 `!forselected` 會丟掉內嵌擲骰，所以請把擲骰寫成 `<<…>>` 而不是 `[[…]]`，例如 `--damageFormula1|<<8d6>>`。',
          ],
          [
            '2024（Beacon）角色卡',
            '請使用 Mod Script Sandbox v1.5。豁免、傷害類型屬性、`--ignore` 與 `--resource` 會讀取 2024 角色卡；法術位（`lvlN_slots_expended`）會遞增到 `lvlN_slots_total`。魔法抗性取自同名的特性。',
          ],
          [
            '沒有預設指示物',
            '`AoEControlToken` 角色需要預設指示物。若有訊息指出它沒有預設指示物，請刪除或重新命名該角色，並重新啟動 API 沙盒：SmartAoE 會建立新的角色。',
          ],
          ['過時的連結', '如果 AoE 不再與地圖相符（例如複製頁面後），請執行 `!smartclearcache`。'],
        ],
      },
      settings: {
        heading: '設定',
        intro: '可用 `!smartaoe set` 變更，或在 API Scripts 畫面的 Mod 頁面中變更。',
        colKey: '設定',
        colName: '名稱',
        colDesc: '說明',
      },
      languages: {
        heading: '語言',
        body: 'SmartAoE 的選單、訊息、聊天卡片與此講義可以用下列語言顯示。法術名稱與 --parameters 維持英文。',
        switch: '點擊代碼即可切換到該語言。',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
      },
      credits: {
        heading: '致謝',
        original: '原作者：',
        maintainer: '維護者：',
      },
      footer: '完整文件：wiki.roll20.net/SmartAoE',
    },
  };

  // Czech text for SmartAoE (translated from en-US).
  const TRANSLATION$k = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Nastavení SmartAoE',
      spells: 'Šablony kouzel',
      spell: '{name}',
      macro: 'Makro šablon kouzel',
    },
    welcome: {
      body: '**SmartAoE {version}** je připraven. Vyber žeton sesilatele a zvol šablonu kouzla, nebo otevři podklad s nápovědou, kde najdeš všechny možnosti.',
    },
    ready: {
      body: '**SmartAoE {version}** je připraven.',
      hint: 'Chceš-li při každém spuštění API sandboxu vidět krátkou kartu připravenosti, zapni v Nastavení „{setting}“.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Nápověda',
      settings: 'Nastavení',
      hideReady: 'Skrýt při načtení',
      spells: 'Šablony kouzel',
      generator: 'Menu tvarů',
      macro: 'Vytvořit makro',
      clearCache: 'Smazat vazby AoE',
      allBooks: 'Všechny knihy',
      rules2014: 'Seznam 2014',
      rules2024: 'Seznam 2024',
    },
    values: {
      on: 'Zap.',
      off: 'Vyp.',
    },
    menu: {
      body: 'Nejdřív vyber žeton sesilatele a pak zvol, co nakreslit.',
      tools: 'Nástroje',
      clearConfirm: 'Napiš YES, chceš-li zapomenout všechny vazby AoE',
    },
    shapesMenu: {
      body: 'Nejdřív vyber žeton sesilatele a pak zvol tvar a velikost.',
      atRange: 'Na dálku',
      fromCaster: 'Od sesilatele',
      square: 'Čtverec / krychle',
      circle: 'Kruh / koule',
      pfCircle: 'PF kruh / koule',
      line: 'Čára',
      cone: 'Kužel (zeptá se na úhel)',
      cone5e: 'Kužel 5e',
      conePF: 'Kužel PF',
      variable: 'Vlastní',
      size: '{size} stop',
    },
    settings: {
      language: {
        label: 'Jazyk',
        desc: 'Jazyk nabídek, zpráv, karet v chatu a podkladu s nápovědou.',
      },
      spellRules: {
        label: 'Pravidla kouzel',
        desc: 'Kterou Příručku hráče šablony kouzel následují: seznam kouzel, změněné velikosti a pravidlo mřížky (2024: pole se počítá, když je pokryto aspoň z poloviny; 2014: toto pravidlo jen u kruhových oblastí).',
        options: {
          2014: 'Pravidla 2014',
          2024: 'Pravidla 2024',
        },
      },
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při načtení',
        desc: 'Pošeptá PJ krátkou kartu s tlačítky Menu, Nápověda a Nastavení při každém spuštění API sandboxu.',
      },
    },
    spells: {
      intro:
        'Vyber žeton sesilatele a klikni na kouzlo. Kouzla označená ⟳ trvají: spouštěj je pro tvora pomocí Trigger-Target.',
      listFor: 'Zobrazeno: {list}.',
      lists: {
        2014: 'Příručka hráče 2014 a Tasha’s',
        2024: 'Příručka hráče 2024 a Tasha’s',
        all: 'všechny knihy',
      },
      extra: 'Záchranný hod, zranění a značky přidáš, když za název napíšeš --parameters, například: {example}',
      unknown: 'Šablona kouzla „{name}“ neexistuje. Otevři menu šablon kouzel a podívej se na seznam.',
      macroMade:
        'Makro {macro} je připraveno: otevírá menu šablon kouzel. Zaškrtni u makra „In Bar“, aby se zobrazilo.',
      macroUpdated: 'Makro {macro} bylo aktualizováno.',
      shapes: {
        sphere: 'poloměr {size} stop',
        cube: 'krychle {size} stop',
        cone: 'kužel {size} stop',
        line: 'čára {size} stop',
        wideLine: 'čára {size} stop, šířka {width} stop',
        emanation: '{size} stop kolem sesilatele',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Otevřít podklad s nápovědou SmartAoE',
      helpMissing: 'Podklad s nápovědou se nepodařilo vytvořit; viz konzole API.',
      cacheCleared:
        'Mezipaměť SmartAoE byla vymazána a všechny AoE byly odpojeny. AoE, které zůstaly na mapě, je třeba smazat ručně.',
      characterMade: 'SmartAoE vytvořil postavu {name} (výchozí žeton a schopnosti), která slouží jako ovládací žeton.',
      macroMade: 'SmartAoE vytvořil sběrné makro {name}. Možná budeš chtít jeho volby zúžit pro svůj herní systém.',
      macroFailed: 'SmartAoE nemohl vytvořit sběrné makro {name}.',
      damageApplied: '{name}: uděleno zranění {amount}',
      healed: '{name}: vyléčeno {amount}',
      healedMax: '{name}: vyléčeno {amount} (na maximum)',
      resourceSpentUp: '{alias}: použito {cost}. Nyní použito {value} z {limit}.',
      resourceSpentDown: '{alias} sníženo o {cost}. Současná hodnota = {value}',
      coneWidth: 'Šířku kuželu nebylo možné zjistit, proto je použit kužel 90°.',
      playerColour: 'Barvu hráče pro {key} nebylo možné použít, proto je použita výchozí barva.',
      gridlessUnits:
        'Jednotky „u“ na mapě bez mřížky: poloměr se počítá v pixelech a nejspíš bude mnohem menší, než čekáš.',
      moveFirst: 'Než AoE spustíš, posuň jeho ovládací žeton, aby se oblast nakreslila.',
    },
    errors: {
      gmOnly: 'To může udělat jen PJ.',
      badSetting: '„{value}“ není hodnota pro nastavení {key}.',
      badSettingHint: 'Otevři Nastavení a vyber hodnotu ze seznamu.',
      selectToken: 'Pro pokračování vyber žeton nebo zadej id žetonu.',
      selectCaster: 'Vyber žeton sesilatele, nebo zadej jeho id pomocí --selectedID.',
      selectTokenToPing: 'Vyber žeton nebo zadej jeho id, abys ho označil na mapě.',
      selectTokenToRotate: 'Pro pokračování vyber žeton.',
      selectControlToken: 'Vyber ovládací žeton AoE (nebo jeho sesilatele), který chceš spustit, nebo zadej id žetonu.',
      notAnAoE: 'Tento žeton nepatří k žádnému SmartAoE. Vyber ovládací žeton AoE (nebo jeho sesilatele).',
      noToken: 'Žeton s id {id} neexistuje.',
      noTokenMaybeDeleted: 'Žeton s id {id} neexistuje. Možná byl smazán, nebo je id špatně.',
      apiNeedsIds: 'Když SmartAoE volá jiný Mod, musí předat --selectedID i --playerID.',
      noOrigin:
        'Sesilatele z --selectedID se nepodařilo najít. Pokud bylo předáno id postavy, zkontroluj, na které stránce je pruh hráčů.',
      resourceMissing: 'Zdroj „{name}“ nebyl nalezen.',
      resourceNotNumber: 'Současná hodnota {name} není číslo ({value}).',
      resourceLimit: 'Limit pro {alias} („{limit}“) nebyl nalezen nebo není číslo{shown}.',
      resourceWrite:
        '{alias} („{name}“) se na deníku postavy nepodařilo aktualizovat, proto AoE nebylo vytvořeno. Deník možná Modům změnu nedovolí.',
      notEnoughUp: 'Nedostatek {alias}! Použito {alias} = {current} z {limit}, cena = {cost}',
      notEnoughDown: 'Nedostatek {alias}! Současně {alias} = {current}, cena = {cost}',
      createFailed: 'Roll20 nemohl vytvořit kresbu AoE, proto AoE nebylo vytvořeno.',
      offMap: 'Zadaný --offset by umístil ovládací žeton mimo mapu.',
      selfShape:
        'Jen plovoucí kruh nebo čtverec s pevným poloměrem může použít --controlTokName|self (například --aoeType|circle, float s --radius|15ft).',
      noControlCharacter: 'Postava „{name}“ musí být v Journalu a mít výchozí žeton.',
      noDefaultToken: 'Postava „{name}“ nemá výchozí žeton, proto AoE nebylo možné vytvořit.',
      remakeCharacter:
        'Nejrychlejší oprava je tuto postavu smazat nebo přejmenovat a pak restartovat API sandbox: SmartAoE vytvoří novou i s žetonem a schopnostmi.',
      setDefaultToken:
        'Chceš-li postavě nastavit výchozí žeton ručně, umísti žeton na mapu a vyber ho, pak uprav postavu a nastav vybraný žeton jako její výchozí.',
      gmToldNoToken:
        'AoE nebylo možné vytvořit: postava „{name}“ nemá výchozí žeton. PJ dostal pokyny, jak to opravit.',
      noControlSide: 'Ovládací žeton nemá stranu {side} (má jich {count}).',
      noImage:
        'Obrázek výchozího žetonu postavy {name} nebyl nalezen. Obrázek musí být nahraný do tvé knihovny Roll20.',
      unexpected: 'Něco se pokazilo: {message}',
      rollsFailed: 'Při zpracování hodů se něco pokazilo. Roll20 hlásí: {message}',
      jukebox: 'V této hře není žádná skladba jukeboxu s názvem {name}.',
      offsetNotNumber: '--offset není číslo. Zapiš ho jako --offset|x,y v polích.',
      offsetRange: '--offset je příliš daleko. Zapiš ho jako --offset|x,y v polích (nejvýše 50).',
      resourceCost: 'Cena --resource není číslo ({value}).',
      turnValue: 'Hodnota --turnorder není číslo, proto je použita 0.',
      turnFormula: 'Vzorec --turnorder není číslo, proto je vynechán.',
      blockedBy: 'Neznámá hodnota --blockedBy. Použij walls, „walls, spread“ nebo none.',
      layer: 'Neznámá hodnota --aoeLayer. Použij objects, token, gm nebo map.',
      ignore: 'Zapiš --ignore jako --ignore|attributeName,value.',
      unknownParameter: 'Neznámý parametr: --{name}.',
      inlineRoll:
        'Vložený hod {index} nemá výsledek. Jiný Mod nejspíš poslal tento příkaz dál bez jeho hodů, jako to dělá !forselected ze SelectManager. Zapiš hod jako <<formula>> místo [[formula]], například --damageFormula1|<<8d6>>, aby si ho SmartAoE hodil sám.',
    },
    card: {
      target: 'Cíl',
      roll: 'Hod',
      passFail: 'Ú/N?',
      damage: 'Zran.',
      dmg: 'Zr.:',
      pass: 'Ú',
      fail: 'N',
      unnamed: 'Cíl_{n}',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Nápověda a přehled',
      overview: {
        heading: 'Přehled',
        body: 'SmartAoE kreslí oblasti účinku na mapách s mřížkou a jednotně určuje, která pole a kteří tvorové jsou uvnitř. Umí házet záchranné hody, udělovat zranění (s odolnostmi, zranitelnostmi a imunitami), přidávat značky stavů a zveřejnit kartu s výsledky. Tento podklad vidí jen PJ a při každém načtení Modu se vytvoří znovu.',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Vyber žeton sesilatele a spusť `!smartaoe menu`, pak zvol šablonu kouzla (nebo spusť vlastní makro `!smartaoe`; makro `AoEGenerator` pošeptá menu jednoduchých tvarů).',
          'Míř posouváním ovládacího žetonu (zaměřovače); kužely a čáry vedou od sesilatele k němu.',
          'Vyber ovládací žeton a spusť `!smarttrigger` (akce žetonu Trigger-ALL). Provedou se záchranné hody a zveřejní se karta s výsledky.',
          'S `--autoApply|true` se zranění a značky použijí hned; jinak použij tlačítka na kartě.',
          'AoE odstraníš smazáním ovládacího žetonu (nebo použij `--instant|true`).',
        ],
      },
      spells: {
        heading: 'Šablony kouzel',
        intro:
          'Hotové tvary pro běžná plošná kouzla a útoky z Příručky hráče 2014 a 2024 a z Tasha’s Cauldron of Everything. Uvedeny jsou jen název, tvar a velikost: záchranný hod, zranění a značky, které tvá hra potřebuje, přidej jako další parametry. Nastavení Pravidla kouzel volí seznam a pravidlo mřížky.',
        usage: [
          'Menu: `!smartaoe spells` (pro jiný seznam přidej `2014`, `2024`, `tce` nebo `all`), nebo makro AoESpells vytvořené příkazem `!smartaoe spells macro`.',
          'Jedno kouzlo: `!smartaoe spell fireball`, s vlastními parametry za ním, například `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Kouzla označená ⟳ vytvářejí trvající oblast: spouštěj ji pro tvora, který do ní vstoupí nebo v ní začne tah, pomocí Trigger-Target (`!smartquery`). Ostatní po spuštění zmizí.',
          'Krychle a koule plovou: umísti je posunutím ovládacího žetonu. Emanace se pohybují se sesilatelem.',
        ],
        colSpell: 'Kouzlo',
        colShape: 'Tvar',
        colBooks: 'Knihy',
        colCommand: 'Příkaz',
      },
      commands: {
        heading: 'Příkazy',
        colCommand: 'Příkaz',
        colDesc: 'Popis',
        create: 'Vytvoří AoE pro vybraný žeton (nebo --selectedID). Viz Parametry níže.',
        menu: 'Pošeptá menu: šablony kouzel, tvary, nastavení a nápověda.',
        spells:
          'Pošeptá menu šablon kouzel; pro jiný seznam přidej 2014, 2024, tce nebo all, nebo macro pro vytvoření makra AoESpells.',
        spell: 'Vytvoří AoE jedné šablony kouzla pro vybraný žeton; další parametry se přidávají za ni.',
        set: 'Zobrazí nastavení nebo jedno změní (jen PJ).',
        help: 'Znovu vytvoří tento podklad s nápovědou a pošeptá na něj odkaz.',
        trigger:
          'Spustí AoE vybraného ovládacího žetonu (nebo toho se zadaným id) na všechno uvnitř. Funguje i výběr jednoho z polí AoE.',
        query:
          'Spustí jen ta AoE, která překrývají pole žetonu, např. `!smartquery @{target|Choose a Target|token_id}` pro efekty na začátku/konci tahu.',
        rotate: 'Přesune počátek kuželu na další roh nebo stranu sesilatele.',
        remove: 'Odstraní všechna AoE a ovládací žetony propojené s vybraným žetonem.',
        clearCache:
          'Zapomene všechny uložené vazby AoE ve hře (žetony a kresby zůstanou). Použij jen při poškozených vazbách.',
        apply: 'Používají ho tlačítka pro použití na kartě v chatu. Ručně se obvykle nezadává.',
      },
      params: {
        heading: 'Parametry !smartaoe',
        intro: 'U parametrů nezáleží na velikosti písmen. Volby ano/ne přijímají true/yes/1 a false/no/0.',
        colParameter: 'Parametr',
        colValues: 'Hodnoty',
        colDefault: 'Výchozí',
        groups: {
          shape: 'Tvar a umístění',
          control: 'Ovládací žeton a vzhled',
          saves: 'Záchranné hody, zranění a značky',
          card: 'Karta v chatu',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, úhel], PFcone, 5econe; přidej „, float“ ke čtvercům a kruhům, aby se odpojily',
            def: 'line',
          },
          radius: { values: 'číslo s jednotkami (30ft, 6u), samotné číslo = pixely, nebo variable', def: 'variable' },
          width: { values: 'tloušťka zdi (jen wall)', def: '1 pole' },
          origin: { values: 'center, nearest nebo „nearest, face“', def: 'center' },
          offset: { values: 'posun x, y počátku od sesilatele v polích mřížky', def: '0, 0' },
          forceIntersection: { values: 'přichytit ovládací žeton k průsečíkům mřížky', def: 'auto' },
          minArea: { values: 'podíl (0–1) pole / žetonu, který musí být pokryt', def: '0.01' },
          instant: { values: 'po spuštění smazat ovládací žeton', def: 'false' },
          affectsCaster: { values: 'účinek může zasáhnout i sesilatele', def: 'false' },
          blockedBy: {
            values: 'walls (zastaví se o zdi a zavřené dveře), „walls, spread“ (navíc obtéká rohy) nebo none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm nebo map (map obchází problém vrstev v Jumpgate)', def: 'objects' },
          ids: {
            values: 'id žetonu sesilatele / id ovládajícího hráče (pro volání z jiných Modů)',
            def: 'výběr',
          },
          controlTokName: { values: 'postava, jejíž výchozí žeton se použije, nebo self', def: 'AoEControlToken' },
          controlTokSize: { values: 'velikost v polích / strana vícestranného žetonu', def: '1 / výchozí' },
          isDrawing: { values: 'příznak kresby ovládacího žetonu / text nápovědy', def: 'false / žádný' },
          aoeColor: { values: '#RRGGBBAA výplň / #RRGGBB obrys, nebo player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'barva čar mřížky (alfa 00 skryje) / obrys bez výplně', def: '#000000 / false' },
          fx: { values: 'efekt Roll20 <typ>-<barva> na každém zasaženém poli', def: 'žádný' },
          sounds: { values: 'názvy skladeb jukeboxu', def: 'žádné' },
          turnorder: { values: 'name, value, formula, linked', def: 'linked' },
          dc: {
            values: 'SO záchranného hodu / 5eSTR…5eCHA nebo vzorec (<<…>> a a{…} se hází pro každý cíl)',
            def: '0 / žádný',
          },
          noSave: {
            values:
              'bez záchranného hodu (předpokládá se, když chybí --saveFormula) / attrName, value pro vynechání postav',
            def: 'false / žádný',
          },
          damageFormula: {
            values: 'číslo nebo hod pro každý; záporná hodnota léčí; vzorec 2 lze použít samostatně',
            def: 'žádný',
          },
          damageType: { values: 'typ zranění každého vzorce', def: 'žádný' },
          damageSaveRule: { values: 'operace při úspěšném záchranném hodu', def: '*0.5' },
          bar: { values: 'ukazatel(e) ke změně, např. 3,1 / použít bez tlačítek v chatu', def: '1 / false' },
          defences: {
            values:
              'atributy se seznamem obran cíle; AoE se počítají jako magická, takže typy, vůči nimž je odolnost jen proti nemagickým útokům, se ignorují',
            def: 'npc_resistances …',
          },
          rules: { values: 'operace pro odolnost / zranitelnost (imunita je *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: zdroj (např. pozice kouzla), který sesilatel utrácí. Odpočítává se k 0, nebo s limitem (číslo, max nebo atribut) přičítá až k němu. Pozice kouzel deníku 2024 (lvlN_slots_expended) přičítají až k lvlN_slots_total bez limitu',
            def: 'cena 1',
          },
          conditions: {
            values: 'značka/značky při neúspěšném / úspěšném záchranném hodu (@# přidá číslo)',
            def: 'žádné',
          },
          zeroHP: { values: 'značka, když poslední ukazatel dosáhne 0 / odstranit žeton při 0', def: 'žádná / false' },
          casterCondition: { values: 'značka na sesilateli, nebo „marker, onFail“', def: 'žádná' },
          cardText: { values: 'nadpis, podnadpisy a popis karty (%br% = nový řádek)', def: 'SmartAoE' },
          hideNames: { values: 'zobrazit cíle jako Target_1, Target_2…', def: 'false' },
          whisper: { values: 'pošeptat celou kartu / jen výsledky', def: 'false' },
          chatAvatars: { values: 'false, pokud jsou avatary v chatu vypnuté', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'viz README',
          },
        },
      },
      examples: {
        heading: 'Příklady',
        cube: 'Volně plovoucí krychle 20 stop',
        cone: 'Kužel 5e, který se otáčí kolem sesilatele',
        fireball: 'Fireball: záchranný hod na OBR, poloviční zranění, značka 0 životů',
        healing: 'Léčení bez záchranného hodu',
      },
      grid: {
        heading: 'Pravidla mřížky podle herního systému',
        intro:
          'O tom, která pole a které tvory AoE zasáhne, rozhodují dvě nastavení: `--minGridArea` (kolik pole musí být pokryto, aby se počítalo) a `--minTokArea` (kolik žetonu musí ležet v počítaných polích). Obě mají výchozí hodnotu `0.01`, takže se počítá skoro jakýkoli přesah. Nastav je podle pravidel své hry:',
        colRules: 'Pravidla',
        colSettings: 'Nastavení',
        rows: [
          [
            'D&D 5e 2024: oblast, která pokrývá aspoň polovinu pole, působí na celé pole',
            '`--minGridArea|0.5`; kužely s `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: pravidlo poloviny pole je uvedeno pro kruhové oblasti (koule, válce)',
            '`--minGridArea|0.5` u kruhů; výchozí hodnoty u ostatních tvarů',
          ],
          [
            'D&D 5e 2014, metoda šablon z Xanathar’s: pole se počítá, pokud je pod šablonou jakákoli jeho část',
            'Výchozí hodnoty (`0.01` / `0.01`); kužely s `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: výbuchy a kužely začínají na průsečíku mřížky, každá druhá úhlopříčka se počítá dvojnásobně a pole je v oblasti, pokud je v ní jeho vzdálenější okraj',
            '`--aoeType|PFcircle, float` nebo `PFcone` s `--forceIntersection|1` (testuje nejvzdálenější roh každého pole)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: výbuchy začínají v rohu mřížky a měří se jako pohyb; tvor je zasažen, pokud je v oblasti jakékoli pole jeho prostoru',
            '`PFcircle` s `--forceIntersection|1` pro výbuchy, `PFcone` pro kužely, `line` pro čáry; ponech `--minTokArea` na `0.01`. Emanace (ze stran prostoru tvora) nejsou modelovány přesně: nejblíž je `PFcircle` ze středu Středního tvora',
          ],
          ['Šablony, kdy je zasažen každý tvor, kterého se šablona dotkne', 'Výchozí hodnoty (`0.01` / `0.01`)'],
          [
            'Pole se počítá jen tehdy, je-li jeho střed v oblasti',
            'Přesné nastavení neexistuje; u kruhů je nejblíž `--minGridArea|0.5`',
          ],
        ],
        ruling:
          '**Rozhodují nakreslená pole.** SmartAoE spočítá, kolik z každého pole tvar pokrývá, a nakreslí jen pole, která se počítají, takže nemusíš od oka posuzovat okraj šablony, ať používáš jakékoli pravidlo.',
        size: '**Velikost tvora.** O zásahu rozhodují pole, ne to, kolik z tvora oblast pokrývá. Žeton je zasažen, když aspoň `--minTokArea` z něj leží v počítaných polích. S výchozí hodnotou `0.01` je Drobný tvor v počítaném poli zasažen bez ohledu na to, jak malý je jeho žeton, a žeton, který leží přes více polí, je zasažen, pokud je jakákoli jeho část v počítaném poli. `--minTokArea` zvyš (např. na `0.5`) jen tehdy, když u tvého stolu má být uvnitř většina prostoru tvora.',
        note: 'SmartAoE potřebuje stránku s mřížkou. Jde jen o vodítka: ověř si to v pravidlech, protože stoly mají pro oblasti účinku často domácí pravidla.',
      },
      integration: {
        heading: 'Jiné Mody',
        body: 'Mody mohou reagovat na změny žetonů provedené SmartAoE pomocí `SmartAoE.ObserveTokenChange(fn)` a číst jím použité tagy značky 0 životů pomocí `SmartAoE.ZeroHPMarkers()`. HealthColors používá obojí.',
      },
      tips: {
        heading: 'Tipy a známá omezení',
        rows: [
          [
            'Vrstvy v Jumpgate',
            'V Jumpgate mohou pole AoE zakrývat žetony (chyba Roll20). Přidej `--aoeLayer|map`, nebo obnov prohlížeč. Kliknutí na ovládací žeton může místo něj vybrat pole; spuštění přesto funguje.',
          ],
          [
            'Připojené čtverce a kruhy',
            'Čtverce a kruhy s pevným poloměrem bez `float` se hodí jen pro sesilatele velké jedno pole.',
          ],
          [
            'Délka čar',
            'Čáry používají skutečnou vzdálenost, takže úhlopříčky jsou kratší než při počítání polí v 5e. Pro přesný počet vynech `--radius` a umísti žeton ručně.',
          ],
          [
            'Volání z jiných Modů',
            'Předej `--selectedID` a `--playerID`, nebo nainstaluj SelectManager a jednou spusť `!smconfig +playerid`.',
          ],
          [
            '!forselected a vložené hody',
            '`!forselected` ze SelectManager zahazuje vložené hody, takže hody zapisuj jako `<<…>>` místo `[[…]]`, např. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Deníky 2024 (Beacon)',
            'Použij Mod Script Sandbox v1.5. Záchranné hody, atributy typů zranění, `--ignore` a `--resource` čtou deník 2024; pozice kouzel (`lvlN_slots_expended`) přičítají až k `lvlN_slots_total`. Odolnost vůči magii pochází ze schopnosti toho názvu.',
          ],
          [
            'Chybí výchozí žeton',
            'Postava `AoEControlToken` potřebuje výchozí žeton. Pokud zpráva hlásí, že žádný nemá, postavu smaž nebo přejmenuj a restartuj API sandbox: SmartAoE vytvoří novou.',
          ],
          [
            'Zastaralé vazby',
            'Pokud AoE přestanou odpovídat mapě (např. po kopírování stránek), spusť `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Nastavení',
        intro: 'Měň je pomocí `!smartaoe set`, nebo na stránce Modu na obrazovce API Scripts.',
        colKey: 'Nastavení',
        colName: 'Název',
        colDesc: 'Popis',
      },
      languages: {
        heading: 'Jazyky',
        body: 'Nabídky, zprávy, karty v chatu SmartAoE a tento podklad lze zobrazit v těchto jazycích. Názvy kouzel a --parameters zůstávají anglicky.',
        switch: 'Kliknutím na kód přepneš na daný jazyk.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Původní název',
      },
      credits: {
        heading: 'Autoři',
        original: 'Původní autor:',
        maintainer: 'Spravuje',
      },
      footer: 'Úplná dokumentace: wiki.roll20.net/SmartAoE',
    },
  };

  // Danish text for SmartAoE (translated from en-US).
  const TRANSLATION$j = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-indstillinger',
      spells: 'Besværgelsesskabeloner',
      spell: '{name}',
      macro: 'Makro til besværgelsesskabeloner',
    },
    welcome: {
      body: '**SmartAoE {version}** er klar. Markér besværgerens token, og vælg en besværgelsesskabelon, eller åbn hjælpe-handoutet for alle muligheder.',
    },
    ready: {
      body: '**SmartAoE {version}** er klar.',
      hint: 'Slå "{setting}" til i Indstillinger for at få et lille klar-kort, hver gang API-sandkassen starter.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Hjælp',
      settings: 'Indstillinger',
      hideReady: 'Skjul ved start',
      spells: 'Besværgelser',
      generator: 'Formmenu',
      macro: 'Lav makro',
      clearCache: 'Glem AoE-links',
      allBooks: 'Alle bøger',
      rules2014: 'Liste 2014',
      rules2024: 'Liste 2024',
    },
    values: {
      on: 'Til',
      off: 'Fra',
    },
    menu: {
      body: 'Markér først besværgerens token, og vælg så, hvad der skal tegnes.',
      tools: 'Værktøjer',
      clearConfirm: 'Skriv YES for at glemme alle AoE-links',
    },
    shapesMenu: {
      body: 'Markér først besværgerens token, og vælg derefter en form og størrelse.',
      atRange: 'På afstand',
      fromCaster: 'Fra besværgeren',
      square: 'Kvadrat / terning',
      circle: 'Cirkel / kugle',
      pfCircle: 'PF-cirkel / kugle',
      line: 'Linje',
      cone: 'Kegle (spørger om vinklen)',
      cone5e: '5e-kegle',
      conePF: 'PF-kegle',
      variable: 'Valgfri',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Sprog',
        desc: 'Sprog for menuer, beskeder, chatkort og hjælpe-handoutet.',
      },
      spellRules: {
        label: 'Besværgelsesregler',
        desc: 'Hvilken Player’s Handbook besværgelsesskabelonerne følger: besværgelseslisten, størrelser der er ændret, og gitterreglen (2024: et felt tæller, når mindst halvdelen af det er dækket; 2014: den regel kun for cirkulære områder).',
        options: {
          2014: '2014-regler',
          2024: '2024-regler',
        },
      },
      showReadyMessage: {
        label: 'Vis klar-beskeden ved start',
        desc: 'Hvisk et lille kort med knapperne Menu, Hjælp og Indstillinger til GM, hver gang API-sandkassen starter.',
      },
    },
    spells: {
      intro:
        'Markér besværgerens token, og klik så på en besværgelse. Besværgelser mærket ⟳ varer ved: udløs dem med Trigger-Target for et væsen.',
      listFor: 'Viser: {list}.',
      lists: {
        2014: 'Player’s Handbook fra 2014 og Tasha’s',
        2024: 'Player’s Handbook fra 2024 og Tasha’s',
        all: 'alle bøger',
      },
      extra: 'Tilføj redningskast, skade og markører ved at skrive --parameters efter navnet, for eksempel: {example}',
      unknown:
        'Der findes ingen besværgelsesskabelon, der hedder "{name}". Åbn menuen med besværgelsesskabeloner for at se listen.',
      macroMade:
        'Makroen {macro} er klar: den åbner menuen med besværgelsesskabeloner. Sæt flueben i "In Bar" på makroen for at vise den.',
      macroUpdated: 'Makroen {macro} er opdateret.',
      shapes: {
        sphere: '{size} ft radius',
        cube: '{size} ft terning',
        cone: '{size} ft kegle',
        line: '{size} ft linje',
        wideLine: '{size} ft linje, {width} ft bred',
        emanation: '{size} ft omkring besværgeren',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Åbn hjælpe-handoutet til SmartAoE',
      helpMissing: 'Kunne ikke oprette hjælpe-handoutet; se API-konsollen.',
      cacheCleared:
        'SmartAoE-cachen er ryddet, og alle AoE er koblet fra. AoE, der stadig ligger på kortet, skal slettes i hånden.',
      characterMade: 'SmartAoE lavede figuren {name} (en standardtoken og evner) til brug som kontroltoken.',
      macroMade:
        'SmartAoE lavede samlemakroen {name}. Du vil måske skære ned på dens muligheder, så de passer til dit spilsystem.',
      macroFailed: 'SmartAoE kunne ikke lave samlemakroen {name}.',
      damageApplied: '{name} tog {amount} skade',
      healed: 'Helede {name} med {amount}',
      healedMax: 'Helede {name} med {amount} (på maksimum)',
      resourceSpentUp: '{alias}: {cost} brugt. Nu {value} af {limit} brugt.',
      resourceSpentDown: '{alias} reduceret med {cost}. Nuværende værdi = {value}',
      coneWidth: 'Kunne ikke regne keglens bredde ud, så der bruges en kegle på 90°.',
      playerColour: 'Kunne ikke bruge spillerens farve til {key}, så standardfarven bruges.',
      gridlessUnits:
        'Enheden "u" på et kort uden gitter: radius regnes ud i pixels og bliver sandsynligvis meget mindre end ventet.',
      moveFirst: 'Flyt AoE’ens kontroltoken for at tegne området, før du udløser det.',
    },
    errors: {
      gmOnly: 'Kun GM kan gøre det.',
      badSetting: '"{value}" er ikke en værdi for indstillingen {key}.',
      badSettingHint: 'Åbn Indstillinger og vælg en værdi fra listen.',
      selectToken: 'Markér en token, eller angiv et token-id for at fortsætte.',
      selectCaster: 'Markér besværgerens token, eller angiv dens id med --selectedID.',
      selectTokenToPing: 'Markér en token, eller angiv dens token-id, for at pinge den.',
      selectTokenToRotate: 'Markér en token for at fortsætte.',
      selectControlToken: 'Markér en AoE-kontroltoken (eller dens besværger) at udløse, eller angiv dens token-id.',
      notAnAoE: 'Den token er ikke en del af en SmartAoE. Markér en AoE-kontroltoken (eller dens besværger).',
      noToken: 'Der findes ingen token med id {id}.',
      noTokenMaybeDeleted: 'Der findes ingen token med id {id}. Den kan være slettet, eller id’et er forkert.',
      apiNeedsIds: 'Når SmartAoE kaldes af en anden Mod, skal den sende både --selectedID og --playerID.',
      noOrigin:
        'Kunne ikke finde besværgeren ud fra --selectedID. Hvis der blev sendt et figur-id, så tjek, hvilken side spillerbåndet er på.',
      resourceMissing: 'Ressourcen "{name}" blev ikke fundet.',
      resourceNotNumber: 'Den nuværende værdi af {name} er ikke et tal ({value}).',
      resourceLimit: 'Grænsen for {alias} ("{limit}") blev ikke fundet eller er ikke et tal{shown}.',
      resourceWrite:
        'Kunne ikke opdatere {alias} ("{name}") på arket, så AoE’en blev ikke lavet. Arket tillader måske ikke, at Mods ændrer det.',
      notEnoughUp: 'Ikke nok {alias}! {alias} brugt = {current} af {limit}, pris = {cost}',
      notEnoughDown: 'Ikke nok {alias}! Nuværende {alias} = {current}, pris = {cost}',
      createFailed: 'Roll20 kunne ikke lave AoE-tegningen, så AoE’en blev ikke lavet.',
      offMap: 'Den angivne --offset ville placere kontroltokenen uden for kortet.',
      selfShape:
        'Kun en svævende cirkel eller firkant med fast radius kan bruge --controlTokName|self (for eksempel --aoeType|circle, float med --radius|15ft).',
      noControlCharacter: 'Figuren "{name}" skal være i journalen med en standardtoken.',
      noDefaultToken: 'Figuren "{name}" har ingen standardtoken, så AoE’en kunne ikke laves.',
      remakeCharacter:
        'Den hurtigste løsning er at slette eller omdøbe figuren og derefter genstarte API-sandkassen: SmartAoE laver en ny med token og evner.',
      setDefaultToken:
        'Hvis du selv vil give figuren en standardtoken, skal du sætte tokenen på kortet og vælge den, derefter redigere figuren og angive den valgte token som standardtoken.',
      gmToldNoToken:
        'AoE’en kunne ikke laves: figuren "{name}" har ingen standardtoken. GM har fået besked om, hvordan det løses.',
      noControlSide: 'Kontroltokenen har ingen side {side} (den har {count}).',
      noImage:
        'Kunne ikke finde billedet til standardtokenen for {name}. Billedet skal være uploadet til dit Roll20-bibliotek.',
      unexpected: 'Noget gik galt: {message}',
      rollsFailed: 'Noget gik galt under behandlingen af slagene. Roll20 sagde: {message}',
      jukebox: 'Der findes intet jukeboks-nummer, der hedder {name}, i dette spil.',
      offsetNotNumber: '--offset er ikke et tal. Skriv det som --offset|x,y i felter.',
      offsetRange: '--offset er for langt væk. Skriv det som --offset|x,y i felter (højst 50).',
      resourceCost: 'Prisen for --resource er ikke et tal ({value}).',
      turnValue: 'Værdien for --turnorder er ikke et tal, så 0 bruges.',
      turnFormula: 'Formlen for --turnorder er ikke et tal, så den udelades.',
      blockedBy: 'Ukendt værdi for --blockedBy. Brug walls, "walls, spread" eller none.',
      layer: 'Ukendt værdi for --aoeLayer. Brug objects, token, gm eller map.',
      ignore: 'Skriv --ignore som --ignore|attributnavn,værdi.',
      unknownParameter: 'Ukendt parameter: --{name}.',
      inlineRoll:
        'Inline-slag {index} har intet resultat. En anden Mod har sandsynligvis sendt kommandoen videre uden dens slag, som SelectManagers !forselected gør. Skriv slaget som <<formel>> i stedet for [[formel]], for eksempel --damageFormula1|<<8d6>>, så SmartAoE selv slår det.',
    },
    card: {
      target: 'Mål',
      roll: 'Slag',
      passFail: 'B/D?',
      damage: 'Skade',
      dmg: 'Skade:',
      pass: 'B',
      fail: 'D',
      unnamed: 'Mål_{n}',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hjælp og reference',
      overview: {
        heading: 'Oversigt',
        body: 'SmartAoE tegner virkningsområder på kort med gitter og afgør konsekvent, hvilke felter og væsner der er inden for. Den kan slå redningskast, give skade (med modstand, sårbarheder og immuniteter), tilføje tilstandsmarkører og sende et resultatkort i chatten. Dette handout er kun for GM og bygges igen, hver gang Mod’en indlæses.',
      },
      quickStart: {
        heading: 'Kom hurtigt i gang',
        steps: [
          'Markér besværgerens token, kør `!smartaoe menu`, og vælg en besværgelsesskabelon (eller kør din egen `!smartaoe`-makro; makroen `AoEGenerator` hvisker en menu med simple former).',
          'Flyt kontroltokenen (sigtet) for at sigte; kegler og linjer går fra besværgeren hen mod den.',
          'Markér kontroltokenen og kør `!smarttrigger` (tokenhandlingen Trigger-ALL). Redningskast slås, og et resultatkort vises i chatten.',
          'Med `--autoApply|true` gives skade og markører med det samme; ellers bruges knapperne på kortet.',
          'Slet kontroltokenen (eller brug `--instant|true`) for at fjerne AoE’en.',
        ],
      },
      spells: {
        heading: 'Besværgelsesskabeloner',
        intro:
          'Færdige former til almindelige områdebesværgelser og angreb fra Player’s Handbook fra 2014 og 2024 og Tasha’s Cauldron of Everything. Kun navn, form og størrelse er givet: tilføj de redningskast, den skade og de markører, dit spil har brug for, som ekstra parametre. Indstillingen Besværgelsesregler vælger listen og gitterreglen.',
        usage: [
          'Menu: `!smartaoe spells` (tilføj `2014`, `2024`, `tce` eller `all` for en anden liste), eller makroen AoESpells, som laves af `!smartaoe spells macro`.',
          'Én besværgelse: `!smartaoe spell fireball`, med dine egne parametre efter, for eksempel `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Besværgelser mærket ⟳ laver et område, der varer ved: udløs det for et væsen, der går ind i det eller starter sin tur i det, med Trigger-Target (`!smartquery`). De andre fjernes, når de er udløst.',
          'Terninger og kugler svæver: flyt kontroltokenen for at placere dem. Udstrålinger flytter sig med besværgeren.',
        ],
        colSpell: 'Besværgelse',
        colShape: 'Form',
        colBooks: 'Bøger',
        colCommand: 'Kommando',
      },
      commands: {
        heading: 'Kommandoer',
        colCommand: 'Kommando',
        colDesc: 'Beskrivelse',
        create: 'Lav en AoE for den markerede token (eller --selectedID). Se Parametre nedenfor.',
        menu: 'Hvisk menuen: besværgelsesskabeloner, former, indstillinger og hjælp.',
        spells:
          'Hvisk menuen med besværgelsesskabeloner; tilføj 2014, 2024, tce eller all for en anden liste, eller macro for at lave makroen AoESpells.',
        spell: 'Lav AoE’en for én besværgelsesskabelon for den markerede token; ekstra parametre tilføjes efter.',
        set: 'Vis indstillingerne, eller ændr en (kun GM).',
        help: 'Byg dette hjælpe-handout igen, og hvisk et link til det.',
        trigger:
          'Udløs den markerede kontroltokens AoE (eller den, hvis id er angivet) på alt inden for den. Det virker også at markere et af AoE’ens felter.',
        query:
          'Udløs kun de AoE, der overlapper en tokens felt, f.eks. `!smartquery @{target|Choose a Target|token_id}` til effekter i starten eller slutningen af en tur.',
        rotate: 'Flyt en kegles udgangspunkt til næste hjørne eller side af besværgeren.',
        remove: 'Fjern alle AoE og kontroltokens, der er knyttet til den markerede token.',
        clearCache:
          'Glem alle gemte AoE-links i spillet (tokens og tegninger bliver). Brug kun, hvis links er ødelagte.',
        apply: 'Bruges af chatkortets anvend-knapper. Skrives normalt ikke i hånden.',
      },
      params: {
        heading: 'Parametre til !smartaoe',
        intro:
          'Parametre skelner ikke mellem store og små bogstaver. Ja/nej-muligheder accepterer true/yes/1 og false/no/0.',
        colParameter: 'Parameter',
        colValues: 'Værdier',
        colDefault: 'Standard',
        groups: {
          shape: 'Form og placering',
          control: 'Kontroltoken og udseende',
          saves: 'Redningskast, skade og markører',
          card: 'Chatkort',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, vinkel], PFcone, 5econe; tilføj ", float" til firkanter og cirkler for at løsne dem',
            def: 'line',
          },
          radius: { values: 'tal med enhed (30ft, 6u), tal uden enhed = pixels, eller variable', def: 'variable' },
          width: { values: 'væggens tykkelse (kun wall)', def: '1 felt' },
          origin: { values: 'center, nearest, eller "nearest, face"', def: 'center' },
          offset: { values: 'x, y-forskydning af udgangspunktet fra besværgeren, i felter', def: '0, 0' },
          forceIntersection: { values: 'fastgør kontroltokenen til gitterets skæringspunkter', def: 'auto' },
          minArea: { values: 'andel (0–1) af et felt / en token, der skal være dækket', def: '0.01' },
          instant: { values: 'slet kontroltokenen, når den er udløst', def: 'false' },
          affectsCaster: { values: 'besværgeren kan blive påvirket', def: 'false' },
          blockedBy: {
            values:
              'walls (stopper ved vægge og lukkede døre), "walls, spread" (flyder også rundt om hjørner) eller none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm eller map (map undgår lagproblemet i Jumpgate)', def: 'objects' },
          ids: {
            values: 'besværgerens token-id / den styrende spillers id (til kald fra andre Mods)',
            def: 'markeringen',
          },
          controlTokName: { values: 'figur, hvis standardtoken bruges, eller self', def: 'AoEControlToken' },
          controlTokSize: { values: 'størrelse i felter / side af en token med flere sider', def: '1 / standard' },
          isDrawing: { values: 'tegneflag for kontroltokenen / værktøjstip-tekst', def: 'false / ingen' },
          aoeColor: { values: '#RRGGBBAA udfyldning / #RRGGBB omrids, eller player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'farve på gitterlinjer (alfa 00 skjuler) / omrids uden udfyldning',
            def: '#000000 / false',
          },
          fx: { values: 'Roll20-effekt <type>-<farve> på hvert påvirket felt', def: 'ingen' },
          sounds: { values: 'navne på jukeboks-numre', def: 'ingen' },
          turnorder: { values: 'navn, værdi, formel, linked', def: 'linked' },
          dc: {
            values: 'redningskastets DC / 5eSTR…5eCHA eller en formel (<<…>> og a{…} slås pr. mål)',
            def: '0 / ingen',
          },
          noSave: {
            values:
              'intet redningskast (antages, når der ikke er nogen --saveFormula) / attributnavn, værdi for at udelade figurer',
            def: 'false / ingen',
          },
          damageFormula: { values: 'tal eller slag for hver; negativ heler; formel 2 kan bruges alene', def: 'ingen' },
          damageType: { values: 'skadetype for hver formel', def: 'ingen' },
          damageSaveRule: { values: 'operation ved et vellykket redningskast', def: '*0.5' },
          bar: { values: 'bjælke(r) der skal ændres, f.eks. 3,1 / anvend uden chatknapperne', def: '1 / false' },
          defences: {
            values:
              'attributter, der viser målets forsvar; AoE tæller som magiske, så typer, der kun modstås fra ikke-magiske angreb, ignoreres',
            def: 'npc_resistances …',
          },
          rules: { values: 'operation for modstand / sårbarhed (immunitet er *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attributnavn, pris, alias, grænse: en ressource (f.eks. en besværgelsesplads), som besværgeren bruger. Den tæller ned til 0, eller med en grænse (et tal, max eller en attribut) tæller den op til den. Besværgelsespladser på 2024-arket (lvlN_slots_expended) tæller op til lvlN_slots_total uden en grænse',
            def: 'pris 1',
          },
          conditions: {
            values: 'markør(er) ved mislykket / vellykket redningskast (@# tilføjer et tal)',
            def: 'ingen',
          },
          zeroHP: { values: 'markør, når den sidste bjælke når 0 / fjern tokenen ved 0', def: 'ingen / false' },
          casterCondition: { values: 'markør på besværgeren, eller "markør, onFail"', def: 'ingen' },
          cardText: { values: 'kortets titel, undertitler og beskrivelse (%br% = linjeskift)', def: 'SmartAoE' },
          hideNames: { values: 'vis mål som Mål_1, Mål_2…', def: 'false' },
          whisper: { values: 'hvisk hele kortet / kun resultaterne', def: 'false' },
          chatAvatars: { values: 'false, hvis chat-avatarer er slået fra', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'se README',
          },
        },
      },
      examples: {
        heading: 'Eksempler',
        cube: 'Terning på 20 ft, der svæver frit',
        cone: '5e-kegle, der drejer rundt om besværgeren',
        fireball: 'Fireball: DEX-redningskast, halv skade, markør ved 0 HP',
        healing: 'Heling uden redningskast',
      },
      grid: {
        heading: 'Gitterregler efter spilsystem',
        intro:
          'To indstillinger afgør, hvilke felter og væsner en AoE rammer: `--minGridArea` (hvor meget af et felt der skal være dækket, for at det tæller) og `--minTokArea` (hvor meget af en token der skal ligge i de talte felter). Begge er som standard `0.01`, så næsten ethvert overlap tæller. Indstil dem efter dit spils regler:',
        colRules: 'Regler',
        colSettings: 'Indstillinger',
        rows: [
          [
            'D&D 5e 2024: et område, der dækker mindst halvdelen af et felt, påvirker hele feltet',
            '`--minGridArea|0.5`; kegler med `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: halvfelt-reglen gives for cirkulære områder (kugler, cylindre)',
            '`--minGridArea|0.5` på cirkler; standardværdierne på andre former',
          ],
          [
            'D&D 5e 2014, Xanathar’s skabelonmetode: et felt tæller, hvis nogen del af det er under skabelonen',
            'Standardværdierne (`0.01` / `0.01`); kegler med `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: udbrud og kegler starter i et skæringspunkt i gitteret, hver anden diagonal tæller dobbelt, og et felt er i området, hvis dets fjerneste kant er',
            '`--aoeType|PFcircle, float` eller `PFcone` med `--forceIntersection|1` (tester hvert felts fjerneste hjørne)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: udbrud starter i et hjørne i gitteret og måles som bevægelse; et væsen rammes, hvis et hvilket som helst felt af dets plads er i området',
            '`PFcircle` med `--forceIntersection|1` til udbrud, `PFcone` til kegler, `line` til linjer; behold `--minTokArea` på `0.01`. Udstrålinger (fra siderne af et væsens plads) modelleres ikke præcist: en `PFcircle` fra midten af et mellemstort (Medium) væsen er tættest på',
          ],
          ['Skabeloner, hvor ethvert væsen, skabelonen rører, påvirkes', 'Standardværdierne (`0.01` / `0.01`)'],
          [
            'Et felt tæller kun, hvis dets midte er i området',
            'Ingen præcis indstilling; `--minGridArea|0.5` er tættest på for cirkler',
          ],
        ],
        ruling:
          '**De tegnede felter afgør sagen.** SmartAoE regner ud, hvor meget af hvert felt formen dækker, og tegner kun de felter, der tæller, så der er ingen skabelonkant at bedømme med øjet, uanset hvilken regel du bruger.',
        size: '**Væsnets størrelse.** Om noget rammes, afgøres af felterne, ikke af hvor meget af et væsen området dækker. En token rammes, når mindst `--minTokArea` af den ligger i talte felter. Med standardværdien `0.01` rammes et lillebitte (Tiny) væsen i et talt felt, uanset hvor lille dets token er, og en token, der ligger hen over flere felter, rammes, hvis nogen del af den er i et talt felt. Hæv kun `--minTokArea` (f.eks. `0.5`), hvis jeres bord vil have, at det meste af et væsens plads skal være inden for.',
        note: 'SmartAoE kræver en side med gitter. Dette er vejledninger: tjek din regelbog, da spillegrupper ofte har husregler for virkningsområder.',
      },
      integration: {
        heading: 'Andre Mods',
        body: 'Mods kan reagere på SmartAoEs tokenændringer med `SmartAoE.ObserveTokenChange(fn)`, og læse de 0 HP-markører, den har brugt, med `SmartAoE.ZeroHPMarkers()`. HealthColors bruger begge.',
      },
      tips: {
        heading: 'Tips og kendte begrænsninger',
        rows: [
          [
            'Lag i Jumpgate',
            'I Jumpgate kan AoE-felterne dække tokens (et problem i Roll20). Tilføj `--aoeLayer|map`, eller genindlæs browseren. Et klik på kontroltokenen kan markere et felt i stedet; Trigger virker stadig.',
          ],
          [
            'Fastgjorte firkanter og cirkler',
            'Firkanter og cirkler med fast radius uden `float` passer kun til besværgere, der fylder ét felt.',
          ],
          [
            'Linjelængder',
            'Linjer bruger reel afstand, så diagonaler bliver kortere end med 5e’s gittertælling. Udelad `--radius`, og placer tokenen i hånden for en præcis optælling.',
          ],
          [
            'Kaldt fra andre Mods',
            'Send `--selectedID` og `--playerID`, eller installer SelectManager og kør `!smconfig +playerid` én gang.',
          ],
          [
            '!forselected og inline-slag',
            'SelectManagers `!forselected` smider inline-slag væk, så skriv slag som `<<…>>` i stedet for `[[…]]`, f.eks. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-ark (Beacon)',
            'Brug Mod Script Sandbox v1.5. Redningskast, skadetype-attributter, `--ignore` og `--resource` læser 2024-arket; besværgelsespladser (`lvlN_slots_expended`) tæller op til `lvlN_slots_total`. Magic Resistance kommer fra en egenskab med det navn.',
          ],
          [
            'Ingen standardtoken',
            'Figuren `AoEControlToken` skal have en standardtoken. Hvis en besked siger, at den ikke har nogen, så slet eller omdøb figuren og genstart API-sandkassen: SmartAoE laver en ny.',
          ],
          [
            'Forældede links',
            'Hvis AoE holder op med at passe til kortet (f.eks. efter kopiering af sider), så kør `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Indstillinger',
        intro: 'Ændr dem med `!smartaoe set`, eller på Mod’ens side på skærmen API Scripts.',
        colKey: 'Indstilling',
        colName: 'Navn',
        colDesc: 'Beskrivelse',
      },
      languages: {
        heading: 'Sprog',
        body: 'SmartAoEs menuer, beskeder, chatkort og dette handout kan vises på disse sprog. Besværgelsesnavne og --parameters forbliver på engelsk.',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Eget navn',
      },
      credits: {
        heading: 'Tak til',
        original: 'Oprindelig forfatter:',
        maintainer: 'Vedligeholdt af',
      },
      footer: 'Fuld dokumentation: wiki.roll20.net/SmartAoE',
    },
  };

  // Dutch text for SmartAoE (translated from en-US).
  const TRANSLATION$i = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-instellingen',
      spells: 'Spreuksjablonen',
      spell: '{name}',
      macro: 'Macro voor spreuksjablonen',
    },
    welcome: {
      body: '**SmartAoE {version}** is klaar. Selecteer het token van de spreukwerper en kies een spreuksjabloon, of open de Help-handout voor alle opties.',
    },
    ready: {
      body: '**SmartAoE {version}** is klaar.',
      hint: 'Zet "{setting}" aan in Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      settings: 'Instellingen',
      hideReady: 'Verbergen bij laden',
      spells: 'Spreuken',
      generator: 'Vormenmenu',
      macro: 'Macro maken',
      clearCache: 'AoE-links vergeten',
      allBooks: 'Alle boeken',
      rules2014: 'Lijst 2014',
      rules2024: 'Lijst 2024',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
    },
    menu: {
      body: 'Selecteer eerst het token van de spreukwerper en kies dan wat je wilt tekenen.',
      tools: 'Hulpmiddelen',
      clearConfirm: 'Typ YES om alle AoE-koppelingen te vergeten',
    },
    shapesMenu: {
      body: 'Selecteer eerst het token van de spreukwerper en kies dan een vorm en grootte.',
      atRange: 'Op afstand',
      fromCaster: 'Vanaf de spreukwerper',
      square: 'Vierkant / kubus',
      circle: 'Cirkel / bol',
      pfCircle: 'PF-cirkel / bol',
      line: 'Lijn',
      cone: 'Kegel (vraagt de hoek)',
      cone5e: '5e-kegel',
      conePF: 'PF-kegel',
      variable: 'Vrij',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal voor menu’s, berichten, chatkaarten en de Help-handout.',
      },
      spellRules: {
        label: 'Spreukregels',
        desc: 'Welk Player’s Handbook de spreuksjablonen volgen: de spreukenlijst, de gewijzigde formaten en de rasterregel (2024: een vak telt als minstens de helft ervan bedekt is; 2014: die regel alleen bij cirkelvormige gebieden).',
        options: {
          2014: 'Regels van 2014',
          2024: 'Regels van 2024',
        },
      },
      showReadyMessage: {
        label: 'Klaar-kaart tonen bij laden',
        desc: 'Fluister de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
    },
    spells: {
      intro:
        'Selecteer het token van de spreukwerper en klik op een spreuk. Spreuken met ⟳ blijven bestaan: activeer ze met Trigger-Target voor een wezen.',
      listFor: 'Getoond: {list}.',
      lists: {
        2014: 'Player’s Handbook 2014 en Tasha’s',
        2024: 'Player’s Handbook 2024 en Tasha’s',
        all: 'alle boeken',
      },
      extra:
        'Voeg een reddingsworp, schade en markeringen toe door --parameters achter de naam te zetten, bijvoorbeeld: {example}',
      unknown: 'Er is geen spreuksjabloon met de naam "{name}". Open het menu met spreuksjablonen om de lijst te zien.',
      macroMade:
        'De macro {macro} is klaar: die opent het menu met spreuksjablonen. Vink "In Bar" aan bij de macro om hem te tonen.',
      macroUpdated: 'De macro {macro} is bijgewerkt.',
      shapes: {
        sphere: 'straal van {size} ft',
        cube: 'kubus van {size} ft',
        cone: 'kegel van {size} ft',
        line: 'lijn van {size} ft',
        wideLine: 'lijn van {size} ft, {width} ft breed',
        emanation: '{size} ft rond de spreukwerper',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Open de Help-handout van SmartAoE',
      helpMissing: 'Kon de Help-handout niet maken; zie de API-console.',
      cacheCleared:
        'De SmartAoE-cache is gewist en alle AoE’s zijn ontkoppeld. AoE’s die nog op de kaart staan, moet je met de hand verwijderen.',
      characterMade:
        'SmartAoE heeft het personage {name} gemaakt (met een standaardtoken en vaardigheden) om als besturingstoken te gebruiken.',
      macroMade:
        'SmartAoE heeft de verzamelmacro {name} gemaakt. Misschien wil je de opties inkorten zodat ze bij je spelsysteem passen.',
      macroFailed: 'SmartAoE kon de verzamelmacro {name} niet maken.',
      damageApplied: '{name} krijgt {amount} schade',
      healed: '{name} met {amount} genezen',
      healedMax: '{name} met {amount} genezen (op maximum)',
      resourceSpentUp: '{alias}: {cost} gebruikt. Nu {value} van {limit} gebruikt.',
      resourceSpentDown: '{alias} verlaagd met {cost}. Huidige waarde = {value}',
      coneWidth: 'Kon de breedte van de kegel niet bepalen, dus wordt een kegel van 90° gebruikt.',
      playerColour: 'Kon de spelerskleur niet gebruiken voor {key}, dus wordt de standaardkleur gebruikt.',
      gridlessUnits:
        'Eenheden "u" op een kaart zonder raster: de straal wordt in pixels berekend en is waarschijnlijk veel kleiner dan verwacht.',
      moveFirst: 'Verplaats het besturingstoken van de AoE om het gebied te tekenen voordat je het activeert.',
    },
    errors: {
      gmOnly: 'Alleen de GM kan dat doen.',
      badSetting: '"{value}" is geen geldige waarde voor de instelling {key}.',
      badSettingHint: 'Open Instellingen en kies een waarde uit de lijst.',
      selectToken: 'Selecteer een token of geef een token-id op om verder te gaan.',
      selectCaster: 'Selecteer het token van de spreukwerper, of geef het id op met --selectedID.',
      selectTokenToPing: 'Selecteer een token, of geef het token-id op, om het te pingen.',
      selectTokenToRotate: 'Selecteer een token om verder te gaan.',
      selectControlToken:
        'Selecteer een AoE-besturingstoken (of de spreukwerper ervan) om te activeren, of geef het token-id op.',
      notAnAoE: 'Dat token hoort niet bij een SmartAoE. Selecteer een AoE-besturingstoken (of de spreukwerper ervan).',
      noToken: 'Er is geen token met het id {id}.',
      noTokenMaybeDeleted: 'Er is geen token met het id {id}. Misschien is het verwijderd, of het id klopt niet.',
      apiNeedsIds: 'Als een andere Mod SmartAoE aanroept, moet die zowel --selectedID als --playerID meegeven.',
      noOrigin:
        'Kon de spreukwerper niet vinden via --selectedID. Als er een personage-id is meegegeven, controleer dan op welke pagina het spelerslint staat.',
      resourceMissing: 'Hulpbron "{name}" is niet gevonden.',
      resourceNotNumber: 'De huidige waarde van {name} is geen getal ({value}).',
      resourceLimit: 'De limiet voor {alias} ("{limit}") is niet gevonden of is geen getal{shown}.',
      resourceWrite:
        'Kon {alias} ("{name}") op het blad niet bijwerken, dus is de AoE niet gemaakt. Misschien laat het blad Mods dit niet wijzigen.',
      notEnoughUp: 'Niet genoeg {alias}! {alias} gebruikt = {current} van {limit}, kosten = {cost}',
      notEnoughDown: 'Niet genoeg {alias}! Huidige {alias} = {current}, kosten = {cost}',
      createFailed: 'Roll20 kon de AoE-tekening niet maken, dus is de AoE niet gemaakt.',
      offMap: 'Met de opgegeven --offset zou het besturingstoken buiten de kaart komen.',
      selfShape:
        'Alleen een zwevende cirkel of vierkant met een vaste straal kan --controlTokName|self gebruiken (bijvoorbeeld --aoeType|circle, float met --radius|15ft).',
      noControlCharacter: 'Het personage "{name}" moet met een standaardtoken in het journaal staan.',
      noDefaultToken: 'Het personage "{name}" heeft geen standaardtoken, dus kon de AoE niet worden gemaakt.',
      remakeCharacter:
        'De snelste oplossing is dat personage te verwijderen of te hernoemen en daarna de API-sandbox opnieuw te starten: SmartAoE maakt dan een nieuw personage met token en vaardigheden.',
      setDefaultToken:
        'Wil je zelf een standaardtoken instellen, zet het token dan op de kaart en selecteer het. Bewerk daarna het personage en stel het geselecteerde token in als standaardtoken.',
      gmToldNoToken:
        'De AoE kon niet worden gemaakt: het personage "{name}" heeft geen standaardtoken. De GM heeft bericht gekregen hoe dit op te lossen is.',
      noControlSide: 'Het besturingstoken heeft geen kant {side} (het heeft er {count}).',
      noImage:
        'Kon de afbeelding van het standaardtoken van {name} niet vinden. De afbeelding moet naar je Roll20-bibliotheek zijn geüpload.',
      unexpected: 'Er ging iets mis: {message}',
      rollsFailed: 'Er ging iets mis bij het verwerken van de worpen. Roll20 zei: {message}',
      jukebox: 'Er is geen jukeboxnummer met de naam {name} in dit spel.',
      offsetNotNumber: 'De --offset is geen getal. Schrijf hem als --offset|x,y in vakken.',
      offsetRange: 'De --offset is te ver. Schrijf hem als --offset|x,y in vakken (hoogstens 50).',
      resourceCost: 'De kosten bij --resource zijn geen getal ({value}).',
      turnValue: 'De waarde van --turnorder is geen getal, dus wordt 0 gebruikt.',
      turnFormula: 'De formule van --turnorder is geen getal, dus wordt die weggelaten.',
      blockedBy: 'Onbekende waarde voor --blockedBy. Gebruik walls, "walls, spread" of none.',
      layer: 'Onbekende waarde voor --aoeLayer. Gebruik objects, token, gm of map.',
      ignore: 'Schrijf --ignore als --ignore|attribuutnaam,waarde.',
      unknownParameter: 'Onbekende parameter: --{name}.',
      inlineRoll:
        'Inline worp {index} heeft geen uitkomst. Waarschijnlijk heeft een andere Mod deze opdracht zonder de worpen doorgestuurd, zoals !forselected van SelectManager doet. Schrijf de worp als <<formule>> in plaats van [[formule]], bijvoorbeeld --damageFormula1|<<8d6>>, zodat SmartAoE hem zelf gooit.',
    },
    card: {
      target: 'Doelwit',
      roll: 'Worp',
      passFail: 'G/M?',
      damage: 'Sch.',
      dmg: 'Sch.:',
      pass: 'G',
      fail: 'M',
      unnamed: 'Doelwit_{n}',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Help & naslag',
      overview: {
        heading: 'Overzicht',
        body: 'SmartAoE tekent effectgebieden op kaarten met een raster en bepaalt consequent welke vakken en wezens erbinnen vallen. Het kan reddingsworpen gooien, schade toepassen (met weerstanden, kwetsbaarheden en immuniteiten), conditiemarkeringen toevoegen en een resultatenkaart in de chat zetten. Deze handout is alleen voor de GM en wordt elke keer opnieuw opgebouwd als de Mod laadt.',
      },
      quickStart: {
        heading: 'Snel aan de slag',
        steps: [
          'Selecteer het token van de spreukwerper, voer `!smartaoe menu` uit en kies een spreuksjabloon (of voer een eigen `!smartaoe`-macro uit; de macro `AoEGenerator` fluistert een menu met eenvoudige vormen).',
          'Verplaats het besturingstoken (het vizier) om te richten; kegels en lijnen lopen van de spreukwerper ernaartoe.',
          'Selecteer het besturingstoken en voer `!smarttrigger` uit (tokenactie Trigger-ALL). De reddingsworpen worden gegooid en er verschijnt een resultatenkaart in de chat.',
          'Met `--autoApply|true` worden schade en markeringen meteen toegepast; gebruik anders de knoppen op de kaart.',
          'Verwijder het besturingstoken (of gebruik `--instant|true`) om de AoE weg te halen.',
        ],
      },
      spells: {
        heading: 'Spreuksjablonen',
        intro:
          'Kant-en-klare vormen voor veelgebruikte gebiedsspreuken en aanvallen uit de Player’s Handbooks van 2014 en 2024 en Tasha’s Cauldron of Everything. Alleen de naam, vorm en grootte zijn opgegeven: voeg de reddingsworp, schade en markeringen die je spel nodig heeft toe als extra parameters. De instelling Spreukregels kiest de lijst en de rasterregel.',
        usage: [
          'Menu: `!smartaoe spells` (voeg `2014`, `2024`, `tce` of `all` toe voor een andere lijst), of de macro AoESpells die `!smartaoe spells macro` maakt.',
          'Eén spreuk: `!smartaoe spell fireball`, met je eigen parameters erachter, bijvoorbeeld `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Spreuken met ⟳ maken een gebied dat blijft bestaan: activeer het voor een wezen dat het betreedt of er zijn beurt in begint met Trigger-Target (`!smartquery`). De andere worden verwijderd zodra ze geactiveerd zijn.',
          'Kubussen en bollen zweven: verplaats het besturingstoken om ze te plaatsen. Emanaties bewegen mee met de spreukwerper.',
        ],
        colSpell: 'Spreuk',
        colShape: 'Vorm',
        colBooks: 'Boeken',
        colCommand: 'Opdracht',
      },
      commands: {
        heading: 'Opdrachten',
        colCommand: 'Opdracht',
        colDesc: 'Beschrijving',
        create: 'Maak een AoE voor het geselecteerde token (of --selectedID). Zie Parameters hieronder.',
        menu: 'Fluister het menu: spreuksjablonen, vormen, instellingen en help.',
        spells:
          'Fluister het menu met spreuksjablonen; voeg 2014, 2024, tce of all toe voor een andere lijst, of macro om de macro AoESpells te maken.',
        spell: 'Maak de AoE van één spreuksjabloon voor het geselecteerde token; extra parameters komen erachter.',
        set: 'Toon de instellingen, of wijzig er een (alleen GM).',
        help: 'Bouw deze Help-handout opnieuw op en fluister een link ernaar.',
        trigger:
          'Activeer de AoE van het geselecteerde besturingstoken (of van het token waarvan het id is opgegeven) op alles wat erbinnen valt. Een van de AoE-vakken selecteren werkt ook.',
        query:
          'Activeer alleen de AoE’s die het vak van een token overlappen, bijv. `!smartquery @{target|Choose a Target|token_id}` voor effecten aan het begin/einde van een beurt.',
        rotate: 'Verplaats de oorsprong van een kegel naar de volgende hoek of zijde van de spreukwerper.',
        remove: 'Verwijder alle AoE’s en besturingstokens die aan het geselecteerde token gekoppeld zijn.',
        clearCache:
          'Vergeet alle opgeslagen AoE-koppelingen in het spel (tokens en tekeningen blijven staan). Gebruik dit alleen als koppelingen beschadigd zijn.',
        apply: 'Wordt gebruikt door de toepasknoppen op de chatkaart. Normaal typ je dit niet zelf.',
      },
      params: {
        heading: 'Parameters van !smartaoe',
        intro: 'Parameters zijn niet hoofdlettergevoelig. Ja/nee-opties accepteren true/yes/1 en false/no/0.',
        colParameter: 'Parameter',
        colValues: 'Waarden',
        colDefault: 'Standaard',
        groups: {
          shape: 'Vorm en plaatsing',
          control: 'Besturingstoken en uiterlijk',
          saves: 'Reddingsworpen, schade en markeringen',
          card: 'Chatkaart',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, hoek], PFcone, 5econe; voeg ", float" toe aan vierkanten en cirkels om ze los te maken',
            def: 'line',
          },
          radius: { values: 'getal met eenheid (30ft, 6u), kaal getal = pixels, of variable', def: 'variable' },
          width: { values: 'dikte van de muur (alleen wall)', def: '1 vak' },
          origin: { values: 'center, nearest, of "nearest, face"', def: 'center' },
          offset: {
            values: 'x, y-verschuiving van de oorsprong ten opzichte van de spreukwerper, in rastervakken',
            def: '0, 0',
          },
          forceIntersection: { values: 'het besturingstoken op rasterkruisingen laten vastklikken', def: 'auto' },
          minArea: { values: 'deel (0–1) van een vak / token dat bedekt moet zijn', def: '0.01' },
          instant: { values: 'het besturingstoken verwijderen na activeren', def: 'false' },
          affectsCaster: { values: 'de spreukwerper kan getroffen worden', def: 'false' },
          blockedBy: {
            values: 'walls (stopt bij muren en gesloten deuren), "walls, spread" (stroomt ook om hoeken) of none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm of map (map omzeilt het laagprobleem van Jumpgate)', def: 'objects' },
          ids: {
            values: 'token-id van de spreukwerper / id van de bedienende speler (voor aanroepen vanuit andere Mods)',
            def: 'selectie',
          },
          controlTokName: {
            values: 'personage van wie het standaardtoken wordt gebruikt, of self',
            def: 'AoEControlToken',
          },
          controlTokSize: {
            values: 'grootte in vakken / kant van een token met meerdere kanten',
            def: '1 / standaard',
          },
          isDrawing: { values: 'tekeningvlag van het besturingstoken / tooltiptekst', def: 'false / geen' },
          aoeColor: { values: '#RRGGBBAA vulling / #RRGGBB omtrek, of player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'kleur van de rasterlijnen (alfa 00 verbergt) / omtrek zonder vulling',
            def: '#000000 / false',
          },
          fx: { values: 'Roll20-effect <type>-<kleur> op elk getroffen vak', def: 'geen' },
          sounds: { values: 'namen van jukeboxnummers', def: 'geen' },
          turnorder: { values: 'naam, waarde, formule, linked', def: 'linked' },
          dc: {
            values: 'DC van de reddingsworp / 5eSTR…5eCHA of een formule (<<…>> en a{…} gooien per doelwit)',
            def: '0 / geen',
          },
          noSave: {
            values:
              'geen reddingsworp (aangenomen als er geen --saveFormula is) / attribuutnaam, waarde om personages uit te sluiten',
            def: 'false / geen',
          },
          damageFormula: {
            values: 'getal of worp voor elk; negatief geneest; formule 2 kan los gebruikt worden',
            def: 'geen',
          },
          damageType: { values: 'schadetype van elke formule', def: 'geen' },
          damageSaveRule: { values: 'bewerking bij een geslaagde reddingsworp', def: '*0.5' },
          bar: { values: 'balk(en) om te wijzigen, bijv. 3,1 / toepassen zonder de chatknoppen', def: '1 / false' },
          defences: {
            values:
              'attributen met de verdedigingen van het doelwit; AoE’s tellen als magisch, dus typen die alleen tegen niet-magische aanvallen worden weerstaan, worden genegeerd',
            def: 'npc_resistances …',
          },
          rules: { values: 'bewerking voor weerstand / kwetsbaarheid (immuniteit is *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attribuutnaam, kosten, alias, limiet: een hulpbron (bijv. een spellslot) die de spreukwerper gebruikt. Telt af naar 0 of, met een limiet (een getal, max of een attribuut), op tot die limiet. Spellslots op het 2024-blad (lvlN_slots_expended) tellen zonder limiet op tot lvlN_slots_total',
            def: 'kosten 1',
          },
          conditions: {
            values: 'markering(en) bij een mislukte / geslaagde reddingsworp (@# voegt een getal toe)',
            def: 'geen',
          },
          zeroHP: {
            values: 'markering als de laatste balk 0 bereikt / het token bij 0 verwijderen',
            def: 'geen / false',
          },
          casterCondition: { values: 'markering op de spreukwerper, of "markering, onFail"', def: 'geen' },
          cardText: { values: 'titel, ondertitels en beschrijving van de kaart (%br% = regeleinde)', def: 'SmartAoE' },
          hideNames: { values: 'doelwitten tonen als Doelwit_1, Doelwit_2…', def: 'false' },
          whisper: { values: 'de hele kaart fluisteren / alleen de resultaten', def: 'false' },
          chatAvatars: { values: 'false als chatavatars uitgeschakeld zijn', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'zie README',
          },
        },
      },
      examples: {
        heading: 'Voorbeelden',
        cube: 'Kubus van 20 ft die vrij zweeft',
        cone: '5e-kegel die rond de spreukwerper draait',
        fireball: 'Fireball: DEX-reddingsworp, halve schade, markering bij 0 HP',
        healing: 'Genezing zonder reddingsworp',
      },
      grid: {
        heading: 'Rasterregels per spelsysteem',
        intro:
          'Twee instellingen bepalen welke vakken en wezens een AoE raakt: `--minGridArea` (hoeveel van een vak bedekt moet zijn om mee te tellen) en `--minTokArea` (hoeveel van een token in de getelde vakken moet liggen). Beide staan standaard op `0.01`, dus bijna elke overlap telt. Stem ze af op de regels van je spel:',
        colRules: 'Regels',
        colSettings: 'Instellingen',
        rows: [
          [
            'D&D 5e 2024: een gebied dat minstens de helft van een vak bedekt, treft het hele vak',
            '`--minGridArea|0.5`; kegels met `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: de halve-vakregel geldt voor cirkelvormige gebieden (bollen, cilinders)',
            '`--minGridArea|0.5` bij cirkels; de standaardwaarden bij andere vormen',
          ],
          [
            'D&D 5e 2014, sjabloonmethode uit Xanathar’s: een vak telt als enig deel ervan onder het sjabloon ligt',
            'De standaardwaarden (`0.01` / `0.01`); kegels met `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: uitbarstingen en kegels beginnen op een rasterkruising, elke tweede diagonaal telt dubbel, en een vak hoort bij het gebied als de verste rand erin ligt',
            '`--aoeType|PFcircle, float` of `PFcone` met `--forceIntersection|1` (test de verste hoek van elk vak)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: uitbarstingen beginnen op een rasterhoek en worden gemeten zoals beweging; een wezen wordt geraakt als enig vak van zijn ruimte in het gebied ligt',
            '`PFcircle` met `--forceIntersection|1` voor uitbarstingen, `PFcone` voor kegels, `line` voor lijnen; laat `--minTokArea` op `0.01`. Emanaties (vanaf de zijkanten van de ruimte van een wezen) worden niet exact nagebootst: een `PFcircle` vanuit het midden van een middelgroot (Medium) wezen komt het dichtst in de buurt',
          ],
          [
            'Sjablonen waarbij elk wezen dat het sjabloon raakt, getroffen wordt',
            'De standaardwaarden (`0.01` / `0.01`)',
          ],
          [
            'Een vak telt alleen als het midden ervan in het gebied ligt',
            'Geen exacte instelling; `--minGridArea|0.5` komt bij cirkels het dichtst in de buurt',
          ],
        ],
        ruling:
          '**De getekende vakken zijn bepalend.** SmartAoE berekent hoeveel van elk vak de vorm bedekt en tekent alleen de vakken die meetellen, dus er is geen sjabloonrand om op het oog te beoordelen, welke regel je ook gebruikt.',
        size: '**Grootte van het wezen.** Of iets geraakt wordt, hangt af van de vakken, niet van hoeveel van een wezen het gebied bedekt. Een token wordt geraakt als minstens `--minTokArea` ervan in getelde vakken ligt. Met de standaardwaarde `0.01` wordt een piepklein (Tiny) wezen in een geteld vak geraakt, hoe klein het token ook is, en een token dat over meerdere vakken ligt, wordt geraakt als enig deel ervan in een geteld vak ligt. Verhoog `--minTokArea` (bijv. `0.5`) alleen als je tafel wil dat het grootste deel van de ruimte van een wezen erbinnen ligt.',
        note: 'SmartAoE heeft een pagina met raster nodig. Dit zijn richtlijnen: kijk in je regelboek, want tafels hebben vaak huisregels voor effectgebieden.',
      },
      integration: {
        heading: 'Andere Mods',
        body: 'Mods kunnen reageren op tokenwijzigingen van SmartAoE met `SmartAoE.ObserveTokenChange(fn)` en de tags van de 0 HP-markeringen die het heeft gebruikt lezen met `SmartAoE.ZeroHPMarkers()`. HealthColors gebruikt ze allebei.',
      },
      tips: {
        heading: 'Tips en bekende beperkingen',
        rows: [
          [
            'Lagen in Jumpgate',
            'In Jumpgate kunnen de AoE-vakken tokens bedekken (een Roll20-probleem). Voeg `--aoeLayer|map` toe, of vernieuw de browser. Klikken op het besturingstoken kan in plaats daarvan een vak selecteren; Trigger werkt nog steeds.',
          ],
          [
            'Vastgemaakte vierkanten en cirkels',
            'Vierkanten en cirkels met een vaste straal zonder `float` passen alleen bij spreukwerpers van één vak.',
          ],
          [
            'Lengte van lijnen',
            'Lijnen gebruiken de echte afstand, dus diagonalen zijn korter dan bij het tellen van vakken in 5e. Laat `--radius` weg en plaats het token met de hand voor een exacte telling.',
          ],
          [
            'Aangeroepen door andere Mods',
            'Geef `--selectedID` en `--playerID` mee, of installeer SelectManager en voer eenmaal `!smconfig +playerid` uit.',
          ],
          [
            '!forselected en inline worpen',
            '`!forselected` van SelectManager laat inline worpen vallen, dus schrijf worpen als `<<…>>` in plaats van `[[…]]`, bijv. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-bladen (Beacon)',
            'Gebruik de Mod Script Sandbox v1.5. Reddingsworpen, schadetype-attributen, `--ignore` en `--resource` lezen het 2024-blad; spellslots (`lvlN_slots_expended`) tellen op tot `lvlN_slots_total`. Magic Resistance komt van een eigenschap met die naam.',
          ],
          [
            'Geen standaardtoken',
            'Het personage `AoEControlToken` heeft een standaardtoken nodig. Meldt een bericht dat het er geen heeft, verwijder of hernoem het personage dan en start de API-sandbox opnieuw: SmartAoE maakt een nieuw personage.',
          ],
          [
            'Verouderde koppelingen',
            'Als AoE’s niet meer met de kaart overeenkomen (bijv. na het kopiëren van pagina’s), voer dan `!smartclearcache` uit.',
          ],
        ],
      },
      settings: {
        heading: 'Instellingen',
        intro: 'Wijzig deze met `!smartaoe set`, of op de pagina van de Mod in het scherm API Scripts.',
        colKey: 'Instelling',
        colName: 'Naam',
        colDesc: 'Beschrijving',
      },
      languages: {
        heading: 'Talen',
        body: 'De menu’s, berichten, chatkaarten en deze handout van SmartAoE kunnen in deze talen worden getoond. Spreuknamen en --parameters blijven in het Engels.',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Eigen naam',
      },
      credits: {
        heading: 'Credits',
        original: 'Oorspronkelijke auteur:',
        maintainer: 'Onderhouden door',
      },
      footer: 'Volledige documentatie: wiki.roll20.net/SmartAoE',
    },
  };

  // English (US) text for SmartAoE: the source for every other language. Text in `backticks` is shown as code in
  // the Help handout; **bold** is bold in chat. Keep {placeholders}, `code`, --parameters and commands unchanged.
  const TRANSLATION$h = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE Settings',
      spells: 'Spell Templates',
      spell: '{name}',
      macro: 'Spell Templates Macro',
    },
    welcome: {
      body: '**SmartAoE {version}** is ready. Select a caster’s token and pick a spell template, or open the Help handout for every option.',
    },
    ready: {
      body: '**SmartAoE {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      settings: 'Settings',
      hideReady: 'Hide at load',
      spells: 'Spell templates',
      generator: 'Shapes menu',
      macro: 'Make macro',
      clearCache: 'Clear AoE links',
      allBooks: 'All books',
      rules2014: '2014 list',
      rules2024: '2024 list',
    },
    values: {
      on: 'On',
      off: 'Off',
    },
    menu: {
      body: 'Select the caster’s token first, then choose what to draw.',
      tools: 'Tools',
      clearConfirm: 'Type YES to forget every AoE link',
    },
    shapesMenu: {
      body: 'Select the caster’s token first, then pick a shape and size.',
      atRange: 'Cast at range',
      fromCaster: 'From the caster',
      square: 'Square / cube',
      circle: 'Circle / sphere',
      pfCircle: 'PF circle / sphere',
      line: 'Line',
      cone: 'Cone (asks the angle)',
      cone5e: '5e cone',
      conePF: 'PF cone',
      variable: 'Variable',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'Language for menus, messages, chat cards and the Help handout.',
      },
      spellRules: {
        label: 'Spell rules',
        desc: 'Which Player’s Handbook the spell templates follow: the spell list, sizes that changed, and the grid rule (2024: a square counts when at least half of it is covered; 2014: that rule on circular areas only).',
        options: {
          2014: '2014 rules',
          2024: '2024 rules',
        },
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      },
    },
    spells: {
      intro:
        'Select the caster’s token, then click a spell. Spells marked ⟳ last: trigger them for a creature with Trigger-Target.',
      listFor: 'Showing: {list}.',
      lists: {
        2014: '2014 Player’s Handbook and Tasha’s',
        2024: '2024 Player’s Handbook and Tasha’s',
        all: 'every book',
      },
      extra: 'Add a save, damage and markers by putting --parameters after the name, for example: {example}',
      unknown: 'There is no spell template called "{name}". Open the spell templates menu to see the list.',
      macroMade:
        'The {macro} macro is ready: it opens the spell templates menu. Tick "In Bar" on the macro to show it.',
      macroUpdated: 'The {macro} macro was updated.',
      shapes: {
        sphere: '{size}-ft radius',
        cube: '{size}-ft cube',
        cone: '{size}-ft cone',
        line: '{size}-ft line',
        wideLine: '{size}-ft line, {width} ft wide',
        emanation: '{size} ft around the caster',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Open the SmartAoE help handout',
      helpMissing: 'Could not create the help handout; see the API console.',
      cacheCleared:
        'The SmartAoE cache has been cleared and all AoEs have been unlinked. Any AoEs still on the map have to be deleted by hand.',
      characterMade: 'SmartAoE made the character {name} (a default token and abilities) to use as the control token.',
      macroMade:
        'SmartAoE made the collection macro {name}. You may want to trim its options to suit your game system.',
      macroFailed: 'SmartAoE could not make the collection macro {name}.',
      damageApplied: 'Applied {amount} damage to {name}',
      healed: 'Healed {name} by {amount}',
      healedMax: 'Healed {name} by {amount} (at maximum)',
      resourceSpentUp: '{alias}: {cost} used. Now {value} of {limit} used.',
      resourceSpentDown: '{alias} reduced by {cost}. Current value = {value}',
      coneWidth: 'Unable to work out the cone width, so a 90° cone is used.',
      playerColour: 'Could not use the player colour for {key}, so the default colour is used.',
      gridlessUnits:
        'Units "u" on a gridless map: the radius is worked out in pixels and will probably be much smaller than expected.',
      moveFirst: "Move the AoE's control token to draw the area before triggering it.",
    },
    errors: {
      gmOnly: 'Only the GM can do that.',
      badSetting: '"{value}" is not a value for the setting {key}.',
      badSettingHint: 'Open Settings and pick a value from the list.',
      selectToken: 'Select a token or give a token id to go on.',
      selectCaster: 'Select the caster’s token, or give its id with --selectedID.',
      selectTokenToPing: 'Select a token, or give its token id, to ping it.',
      selectTokenToRotate: 'Select a token to go on.',
      selectControlToken: 'Select an AoE control token (or its caster) to trigger, or give its token id.',
      notAnAoE: 'That token is not part of a SmartAoE. Select an AoE control token (or its caster).',
      noToken: 'There is no token with the id {id}.',
      noTokenMaybeDeleted: 'There is no token with the id {id}. It may have been deleted, or the id is wrong.',
      apiNeedsIds: 'When SmartAoE is called by another Mod, it must pass both --selectedID and --playerID.',
      noOrigin:
        'Could not find the caster from --selectedID. If a character id was passed, check which page the player ribbon is on.',
      resourceMissing: 'Resource "{name}" was not found.',
      resourceNotNumber: 'The current value of {name} is not a number ({value}).',
      resourceLimit: 'The limit for {alias} ("{limit}") was not found or is not a number{shown}.',
      resourceWrite:
        'Could not update {alias} ("{name}") on the sheet, so the AoE was not made. The sheet may not let Mods change it.',
      notEnoughUp: 'Not enough {alias}! {alias} used = {current} of {limit}, cost = {cost}',
      notEnoughDown: 'Not enough {alias}! Current {alias} = {current}, cost = {cost}',
      createFailed: 'Roll20 could not make the AoE drawing, so the AoE was not made.',
      offMap: 'The --offset given would put the control token off the map.',
      selfShape:
        'Only a floating circle or square with a set radius can use --controlTokName|self (for example --aoeType|circle, float with --radius|15ft).',
      noControlCharacter: 'The character "{name}" must be in the journal with a default token.',
      noDefaultToken: 'The character "{name}" has no default token, so the AoE could not be made.',
      remakeCharacter:
        'The quickest fix is to delete or rename that character, then restart the API sandbox: SmartAoE makes a new one with its token and abilities.',
      setDefaultToken:
        'To give the character a default token yourself, put the token on the map and select it, then edit the character and set the selected token as its default token.',
      gmToldNoToken:
        'The AoE could not be made: the character "{name}" has no default token. The GM has been told how to fix it.',
      noControlSide: 'The control token has no side {side} (it has {count}).',
      noImage:
        'Could not find the image of the default token of {name}. The image must be uploaded to your Roll20 library.',
      unexpected: 'Something went wrong: {message}',
      rollsFailed: 'Something went wrong while processing the rolls. Roll20 said: {message}',
      jukebox: 'There is no jukebox track called {name} in this game.',
      offsetNotNumber: 'The --offset is not a number. Write it as --offset|x,y in squares.',
      offsetRange: 'The --offset is too far. Write it as --offset|x,y in squares (50 at most).',
      resourceCost: 'The --resource cost is not a number ({value}).',
      turnValue: 'The --turnorder value is not a number, so 0 is used.',
      turnFormula: 'The --turnorder formula is not a number, so it is left out.',
      blockedBy: 'Unknown --blockedBy value. Use walls, "walls, spread" or none.',
      layer: 'Unknown --aoeLayer value. Use objects, token, gm or map.',
      ignore: 'Write --ignore as --ignore|attributeName,value.',
      unknownParameter: 'Unknown parameter: --{name}.',
      inlineRoll:
        'Inline roll {index} has no result. Another Mod probably sent this command on without its rolls, as SelectManager’s !forselected does. Write the roll as <<formula>> instead of [[formula]], for example --damageFormula1|<<8d6>>, so SmartAoE rolls it itself.',
    },
    card: {
      target: 'Target',
      roll: 'Roll',
      passFail: 'P/F?',
      damage: 'Dam.',
      dmg: 'Dmg:',
      pass: 'P',
      fail: 'F',
      unnamed: 'Target_{n}',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Help & Reference',
      overview: {
        heading: 'Overview',
        body: 'SmartAoE draws areas of effect on gridded maps and decides consistently which squares and creatures are inside. It can roll saving throws, apply damage (with resistances, vulnerabilities and immunities), add condition markers and post a results card. This handout is GM-only and is rebuilt every time the Mod loads.',
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          'Select the caster’s token and run `!smartaoe menu`, then pick a spell template (or run a `!smartaoe` macro of your own; the `AoEGenerator` macro whispers a menu of plain shapes).',
          'Move the control token (the reticle) to aim; cones and lines run from the caster towards it.',
          'Select the control token and run `!smarttrigger` (token action Trigger-ALL). Saves are rolled and a results card is posted.',
          'With `--autoApply|true` damage and markers are applied at once; otherwise use the buttons on the card.',
          'Delete the control token (or use `--instant|true`) to remove the AoE.',
        ],
      },
      spells: {
        heading: 'Spell templates',
        intro:
          'Ready-made shapes for common area spells and attacks from the 2014 and 2024 Player’s Handbooks and Tasha’s Cauldron of Everything. Only the name, shape and size are given: add the save, damage and markers your game needs as extra parameters. The Spell rules setting picks the list and the grid rule.',
        usage: [
          'Menu: `!smartaoe spells` (add `2014`, `2024`, `tce` or `all` for another list), or the AoESpells macro made by `!smartaoe spells macro`.',
          'One spell: `!smartaoe spell fireball`, with your own parameters after it, for example `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Spells marked ⟳ make an area that lasts: trigger it for a creature that enters it or starts its turn in it with Trigger-Target (`!smartquery`). The others are removed once triggered.',
          'Cubes and spheres float: move the control token to place them. Emanations move with the caster.',
        ],
        colSpell: 'Spell',
        colShape: 'Shape',
        colBooks: 'Books',
        colCommand: 'Command',
      },
      commands: {
        heading: 'Commands',
        colCommand: 'Command',
        colDesc: 'Description',
        create: 'Create an AoE for the selected token (or --selectedID). See Parameters below.',
        menu: 'Whisper the menu: spell templates, shapes, settings and help.',
        spells:
          'Whisper the spell templates menu; add 2014, 2024, tce or all for another list, or macro to make the AoESpells macro.',
        spell: 'Create the AoE of one spell template for the selected token; extra parameters are added after it.',
        set: 'Show the settings, or change one (GM only).',
        help: 'Rebuild this help handout and whisper a link to it.',
        trigger:
          'Trigger the selected control token’s AoE (or the one whose id is given) on everything inside it. Selecting one of the AoE squares also works.',
        query:
          'Trigger only the AoEs that overlap a token’s square, e.g. `!smartquery @{target|Choose a Target|token_id}` for start/end-of-turn effects.',
        rotate: 'Move a cone’s origin to the next corner or face of the caster.',
        remove: 'Remove all AoEs and control tokens linked to the selected token.',
        clearCache:
          'Forget every stored AoE link in the game (tokens and drawings stay). Use only if links are corrupted.',
        apply: 'Used by the chat card’s apply buttons. Not normally typed by hand.',
      },
      params: {
        heading: '!smartaoe parameters',
        intro: 'Parameters are case-insensitive. Yes/no options accept true/yes/1 and false/no/0.',
        colParameter: 'Parameter',
        colValues: 'Values',
        colDefault: 'Default',
        groups: {
          shape: 'Shape and placement',
          control: 'Control token and appearance',
          saves: 'Saves, damage and markers',
          card: 'Chat card',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe; add ", float" to squares and circles to detach them',
            def: 'line',
          },
          radius: { values: 'number with units (30ft, 6u), bare number = pixels, or variable', def: 'variable' },
          width: { values: 'wall thickness (wall only)', def: '1 square' },
          origin: { values: 'center, nearest, or "nearest, face"', def: 'center' },
          offset: { values: 'x, y offset of the origin from the caster, in grid squares', def: '0, 0' },
          forceIntersection: { values: 'snap the control token to grid intersections', def: 'auto' },
          minArea: { values: 'fraction (0–1) of a square / token that must be covered', def: '0.01' },
          instant: { values: 'delete the control token once triggered', def: 'false' },
          affectsCaster: { values: 'the caster can be affected', def: 'false' },
          blockedBy: {
            values: 'walls (stop at walls and closed doors), "walls, spread" (also flow round corners) or none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm or map (map avoids the Jumpgate layering issue)', def: 'objects' },
          ids: {
            values: 'caster token id / controlling player id (for calls from other Mods)',
            def: 'selection',
          },
          controlTokName: { values: 'character whose default token is used, or self', def: 'AoEControlToken' },
          controlTokSize: { values: 'size in squares / side of a multi-sided token', def: '1 / default' },
          isDrawing: { values: 'control token drawing flag / tooltip text', def: 'false / none' },
          aoeColor: { values: '#RRGGBBAA fill / #RRGGBB outline, or player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'grid-line colour (alpha 00 hides) / outline without fill', def: '#000000 / false' },
          fx: { values: 'Roll20 effect <type>-<colour> on each affected square', def: 'none' },
          sounds: { values: 'jukebox track names', def: 'none' },
          turnorder: { values: 'name, value, formula, linked', def: 'linked' },
          dc: { values: 'save DC / 5eSTR…5eCHA or a formula (<<…>> and a{…} roll per target)', def: '0 / none' },
          noSave: {
            values: 'no save (assumed when there is no --saveFormula) / attrName, value to leave characters out',
            def: 'false / none',
          },
          damageFormula: { values: 'number or roll each; negative heals; formula 2 can be used alone', def: 'none' },
          damageType: { values: 'damage type of each formula', def: 'none' },
          damageSaveRule: { values: 'operation on a successful save', def: '*0.5' },
          bar: { values: 'bar(s) to change, e.g. 3,1 / apply without the chat buttons', def: '1 / false' },
          defences: {
            values:
              'attributes listing the target’s defences; AoEs count as magical, so types resisted only from nonmagical attacks are ignored',
            def: 'npc_resistances …',
          },
          rules: { values: 'operation for resistance / vulnerability (immunity is *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: a resource (e.g. a spell slot) the caster spends. It counts down to 0, or with a limit (a number, max or an attribute) counts up to it. 2024-sheet spell slots (lvlN_slots_expended) count up to lvlN_slots_total without a limit',
            def: 'cost 1',
          },
          conditions: { values: 'marker(s) on a failed / passed save (@# adds a number)', def: 'none' },
          zeroHP: { values: 'marker when the last bar reaches 0 / remove the token at 0', def: 'none / false' },
          casterCondition: { values: 'marker on the caster, or "marker, onFail"', def: 'none' },
          cardText: { values: 'card title, subtitles and description (%br% = line break)', def: 'SmartAoE' },
          hideNames: { values: 'show targets as Target_1, Target_2…', def: 'false' },
          whisper: { values: 'whisper the whole card / only the results', def: 'false' },
          chatAvatars: { values: 'false if chat avatars are turned off', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'see README',
          },
        },
      },
      examples: {
        heading: 'Examples',
        cube: '20 ft cube that floats freely',
        cone: '5e cone that turns round the caster',
        fireball: 'Fireball: DEX save, half damage, 0 HP marker',
        healing: 'Healing with no save',
      },
      grid: {
        heading: 'Grid rules by game system',
        intro:
          'Two settings decide which squares and creatures an AoE hits: `--minGridArea` (how much of a square must be covered for it to count) and `--minTokArea` (how much of a token must be in the counted squares). Both default to `0.01`, so almost any overlap counts. Set them to match your game’s rules:',
        colRules: 'Rules',
        colSettings: 'Settings',
        rows: [
          [
            'D&D 5e 2024: an area covering at least half a square affects the whole square',
            '`--minGridArea|0.5`; cones with `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: the half-square rule is given for circular areas (spheres, cylinders)',
            '`--minGridArea|0.5` on circles; the defaults on other shapes',
          ],
          [
            'D&D 5e 2014, Xanathar’s template method: a square counts if any part of it is under the template',
            'The defaults (`0.01` / `0.01`); cones with `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: bursts and cones start at a grid intersection, every second diagonal counts double, and a square is in the area if its far edge is',
            '`--aoeType|PFcircle, float` or `PFcone` with `--forceIntersection|1` (tests each square’s farthest corner)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: bursts start at a grid corner and are measured like movement; a creature is hit if any square of its space is in the area',
            '`PFcircle` with `--forceIntersection|1` for bursts, `PFcone` for cones, `line` for lines; keep `--minTokArea` at `0.01`. Emanations (from the sides of a creature’s space) aren’t modelled exactly: a `PFcircle` from a Medium creature’s centre is closest',
          ],
          ['Templates where any creature the template touches is affected', 'The defaults (`0.01` / `0.01`)'],
          [
            'A square counts only if its centre is in the area',
            'No exact setting; `--minGridArea|0.5` is closest for circles',
          ],
        ],
        ruling:
          '**The drawn squares are the ruling.** SmartAoE works out how much of each square the shape covers and draws only the squares that count, so there is no template edge to judge by eye, whichever rule you use.',
        size: '**Creature size.** Hits are decided by squares, not by how much of a creature the area covers. A token is hit when at least `--minTokArea` of it lies in counted squares. With the default `0.01`, a Tiny creature in a counted square is hit however small its token, and a token that straddles squares is hit if any part of it is in a counted square. Raise `--minTokArea` (e.g. `0.5`) only if your table wants most of a creature’s space to be inside.',
        note: 'SmartAoE needs a gridded page. These are guides: check your rulebook, as tables often house-rule areas of effect.',
      },
      integration: {
        heading: 'Other Mods',
        body: 'Mods can react to SmartAoE’s token changes with `SmartAoE.ObserveTokenChange(fn)`, and read the 0 HP marker tags it has used with `SmartAoE.ZeroHPMarkers()`. HealthColors uses both.',
      },
      tips: {
        heading: 'Tips and known limitations',
        rows: [
          [
            'Jumpgate layering',
            'In Jumpgate the AoE squares can cover tokens (a Roll20 issue). Add `--aoeLayer|map`, or refresh the browser. Clicking the control token may select a square instead; Trigger still works.',
          ],
          [
            'Attached squares and circles',
            'Fixed-radius squares and circles without `float` only fit one-square casters.',
          ],
          [
            'Line lengths',
            'Lines use true distance, so diagonals are shorter than 5e grid counting. Leave out `--radius` and place the token by hand for an exact count.',
          ],
          [
            'Called from other Mods',
            'Pass `--selectedID` and `--playerID`, or install SelectManager and run `!smconfig +playerid` once.',
          ],
          [
            '!forselected and inline rolls',
            'SelectManager’s `!forselected` drops inline rolls, so write rolls as `<<…>>` instead of `[[…]]`, e.g. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024 (Beacon) sheets',
            'Use the Mod Script Sandbox v1.5. Saves, damage-type attributes, `--ignore` and `--resource` read the 2024 sheet; spell slots (`lvlN_slots_expended`) count up to `lvlN_slots_total`. Magic Resistance comes from a feature of that name.',
          ],
          [
            'No default token',
            'The `AoEControlToken` character needs a default token. If a message says it has none, delete or rename the character and restart the API sandbox: SmartAoE makes a new one.',
          ],
          ['Stale links', 'If AoEs stop matching the map (e.g. after copying pages), run `!smartclearcache`.'],
        ],
      },
      settings: {
        heading: 'Settings',
        intro: 'Change these with `!smartaoe set`, or on the Mod’s page in the API Scripts screen.',
        colKey: 'Setting',
        colName: 'Name',
        colDesc: 'Description',
      },
      languages: {
        heading: 'Languages',
        body: 'SmartAoE’s menus, messages, chat cards and this handout can be shown in these languages. Spell names and --parameters stay in English.',
        switch: 'Click a code to switch to that language.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
      },
      credits: {
        heading: 'Credits',
        original: 'Original author:',
        maintainer: 'Maintained by',
      },
      footer: 'Full documentation: wiki.roll20.net/SmartAoE',
    },
  };

  // Finnish text for SmartAoE (translated from en-US).
  const TRANSLATION$g = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-asetukset',
      spells: 'Loitsupohjat',
      spell: '{name}',
      macro: 'Loitsupohjien makro',
    },
    welcome: {
      body: '**SmartAoE {version}** on valmis. Valitse loitsijan token ja sitten loitsupohja, tai avaa ohjemoniste, jossa ovat kaikki vaihtoehdot.',
    },
    ready: {
      body: '**SmartAoE {version}** on valmis.',
      hint: 'Jos haluat lyhyen valmiusilmoituksen aina, kun API-hiekkalaatikko käynnistyy, ota asetus "{setting}" käyttöön Asetuksista.',
    },
    buttons: {
      menu: 'Valikko',
      help: 'Ohje',
      settings: 'Asetukset',
      hideReady: 'Piilota latauksessa',
      spells: 'Loitsupohjat',
      generator: 'Muotovalikko',
      macro: 'Tee makro',
      clearCache: 'Unohda AoE-linkit',
      allBooks: 'Kaikki kirjat',
      rules2014: 'Lista 2014',
      rules2024: 'Lista 2024',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
    },
    menu: {
      body: 'Valitse ensin loitsijan token ja valitse sitten, mitä piirretään.',
      tools: 'Työkalut',
      clearConfirm: 'Kirjoita YES unohtaaksesi kaikki AoE-linkit',
    },
    shapesMenu: {
      body: 'Valitse ensin loitsijan token ja sitten muoto ja koko.',
      atRange: 'Etäältä',
      fromCaster: 'Loitsijasta',
      square: 'Neliö / kuutio',
      circle: 'Ympyrä / pallo',
      pfCircle: 'PF-ympyrä / pallo',
      line: 'Viiva',
      cone: 'Kartio (kysyy kulman)',
      cone5e: '5e-kartio',
      conePF: 'PF-kartio',
      variable: 'Vapaa',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Kieli',
        desc: 'Valikoiden, viestien, chat-korttien ja ohjemonisteen kieli.',
      },
      spellRules: {
        label: 'Loitsusäännöt',
        desc: 'Minkä vuoden Player’s Handbookia loitsupohjat noudattavat: loitsulista, muuttuneet koot ja ruudukkosääntö (2024: ruutu lasketaan, kun vähintään puolet siitä on peitetty; 2014: sama sääntö vain pyöreille alueille).',
        options: {
          2014: '2014-säännöt',
          2024: '2024-säännöt',
        },
      },
      showReadyMessage: {
        label: 'Näytä valmiusilmoitus latauksessa',
        desc: 'Kuiskaa pelinjohtajalle lyhyt kortti, jossa on Valikko-, Ohje- ja Asetukset-painikkeet, aina kun API-hiekkalaatikko käynnistyy.',
      },
    },
    spells: {
      intro:
        'Valitse loitsijan token ja napsauta sitten loitsua. ⟳-merkityt loitsut kestävät: laukaise ne olennolle Trigger-Target-toiminnolla.',
      listFor: 'Näytetään: {list}.',
      lists: {
        2014: 'Vuoden 2014 Player’s Handbook ja Tasha’s',
        2024: 'Vuoden 2024 Player’s Handbook ja Tasha’s',
        all: 'kaikki kirjat',
      },
      extra: 'Lisää pelastusheitto, vahinko ja merkit kirjoittamalla --parameters nimen perään, esimerkiksi: {example}',
      unknown: 'Loitsupohjaa nimeltä "{name}" ei ole. Avaa loitsupohjien valikko nähdäksesi listan.',
      macroMade: 'Makro {macro} on valmis: se avaa loitsupohjien valikon. Rastita makrosta "In Bar", niin se näkyy.',
      macroUpdated: 'Makro {macro} päivitettiin.',
      shapes: {
        sphere: 'säde {size} ft',
        cube: 'kuutio {size} ft',
        cone: 'kartio {size} ft',
        line: 'viiva {size} ft',
        wideLine: 'viiva {size} ft, leveys {width} ft',
        emanation: '{size} ft loitsijan ympärillä',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Avaa SmartAoE:n ohjemoniste',
      helpMissing: 'Ohjemonisteen luonti epäonnistui; katso API-konsoli.',
      cacheCleared:
        'SmartAoE:n välimuisti on tyhjennetty ja kaikkien AoE:iden linkit on purettu. Kartalle jääneet AoE:t on poistettava käsin.',
      characterMade: 'SmartAoE loi hahmon {name} (oletustoken ja kyvyt) käytettäväksi ohjaustokenina.',
      macroMade: 'SmartAoE loi koontimakron {name}. Voit karsia sen vaihtoehtoja pelijärjestelmääsi sopiviksi.',
      macroFailed: 'SmartAoE ei voinut luoda koontimakroa {name}.',
      damageApplied: 'Kohteelle {name} tehtiin {amount} vahinkoa',
      healed: 'Kohdetta {name} parannettiin {amount} osumapisteen verran',
      healedMax: 'Kohdetta {name} parannettiin {amount} osumapisteen verran (maksimi saavutettu)',
      resourceSpentUp: '{alias}: {cost} käytetty. Nyt {value}/{limit} käytetty.',
      resourceSpentDown: '{alias} väheni {cost} verran. Nykyinen arvo = {value}',
      coneWidth: 'Kartion leveyttä ei voitu laskea, joten käytetään 90° kartiota.',
      playerColour: 'Pelaajan väriä ei voitu käyttää kohteelle {key}, joten käytetään oletusväriä.',
      gridlessUnits:
        'Yksikkö "u" kartalla ilman ruudukkoa: säde lasketaan pikseleinä ja on luultavasti paljon odotettua pienempi.',
      moveFirst: 'Siirrä AoE:n ohjaustokenia piirtääksesi alueen ennen kuin laukaiset sen.',
    },
    errors: {
      gmOnly: 'Vain pelinjohtaja voi tehdä tuon.',
      badSetting: '"{value}" ei ole kelvollinen arvo asetukselle {key}.',
      badSettingHint: 'Avaa Asetukset ja valitse arvo listasta.',
      selectToken: 'Valitse token tai anna token-id jatkaaksesi.',
      selectCaster: 'Valitse loitsijan token tai anna sen id parametrilla --selectedID.',
      selectTokenToPing: 'Valitse token tai anna sen token-id, jotta se voidaan pingata.',
      selectTokenToRotate: 'Valitse token jatkaaksesi.',
      selectControlToken: 'Valitse laukaistava AoE:n ohjaustoken (tai sen loitsija) tai anna sen token-id.',
      notAnAoE: 'Tuo token ei kuulu SmartAoE:hen. Valitse AoE:n ohjaustoken (tai sen loitsija).',
      noToken: 'Tokenia, jonka id on {id}, ei ole.',
      noTokenMaybeDeleted: 'Tokenia, jonka id on {id}, ei ole. Se on ehkä poistettu, tai id on väärä.',
      apiNeedsIds: 'Kun toinen Mod kutsuu SmartAoE:ta, sen on välitettävä sekä --selectedID että --playerID.',
      noOrigin:
        'Loitsijaa ei löytynyt parametrista --selectedID. Jos välitettiin hahmon id, tarkista, millä sivulla pelaajanauha on.',
      resourceMissing: 'Resurssia "{name}" ei löytynyt.',
      resourceNotNumber: 'Kohteen {name} nykyinen arvo ei ole luku ({value}).',
      resourceLimit: 'Resurssin {alias} rajaa ("{limit}") ei löytynyt tai se ei ole luku{shown}.',
      resourceWrite:
        'Resurssia {alias} ("{name}") ei voitu päivittää hahmolomakkeelle, joten AoE:ta ei luotu. Lomake ei ehkä salli Modien muuttaa sitä.',
      notEnoughUp: 'Ei tarpeeksi: {alias}! {alias} käytetty = {current}/{limit}, hinta = {cost}',
      notEnoughDown: 'Ei tarpeeksi: {alias}! Nykyinen {alias} = {current}, hinta = {cost}',
      createFailed: 'Roll20 ei voinut luoda AoE-piirrosta, joten AoE:ta ei luotu.',
      offMap: 'Annettu --offset siirtäisi ohjaustokenin kartan ulkopuolelle.',
      selfShape:
        'Vain kelluva ympyrä tai neliö, jolla on kiinteä säde, voi käyttää parametria --controlTokName|self (esimerkiksi --aoeType|circle, float ja --radius|15ft).',
      noControlCharacter: 'Hahmon "{name}" on oltava journalissa oletustokenin kanssa.',
      noDefaultToken: 'Hahmolla "{name}" ei ole oletustokenia, joten AoE:ta ei voitu luoda.',
      remakeCharacter:
        'Nopein korjaus on poistaa hahmo tai nimetä se uudelleen ja käynnistää sitten API-hiekkalaatikko uudelleen: SmartAoE luo uuden hahmon tokeneineen ja kykyineen.',
      setDefaultToken:
        'Jos haluat asettaa hahmon oletustokenin itse, aseta token kartalle ja valitse se, muokkaa sitten hahmoa ja aseta valittu token sen oletustokeniksi.',
      gmToldNoToken:
        'AoE:ta ei voitu luoda: hahmolla "{name}" ei ole oletustokenia. Pelinjohtajalle on kerrottu, miten asian voi korjata.',
      noControlSide: 'Ohjaustokenilla ei ole puolta {side} (sillä on {count}).',
      noImage: 'Hahmon {name} oletustokenin kuvaa ei löytynyt. Kuva on oltava ladattuna Roll20-kirjastoosi.',
      unexpected: 'Jokin meni vikaan: {message}',
      rollsFailed: 'Jokin meni vikaan heittoja käsiteltäessä. Roll20 sanoi: {message}',
      jukebox: 'Tässä pelissä ei ole jukebox-kappaletta nimeltä {name}.',
      offsetNotNumber: '--offset ei ole luku. Kirjoita se muodossa --offset|x,y ruutuina.',
      offsetRange: '--offset on liian kaukana. Kirjoita se muodossa --offset|x,y ruutuina (enintään 50).',
      resourceCost: 'Parametrin --resource hinta ei ole luku ({value}).',
      turnValue: 'Parametrin --turnorder arvo ei ole luku, joten käytetään arvoa 0.',
      turnFormula: 'Parametrin --turnorder kaava ei ole luku, joten se jätetään pois.',
      blockedBy: 'Tuntematon --blockedBy-arvo. Käytä walls, "walls, spread" tai none.',
      layer: 'Tuntematon --aoeLayer-arvo. Käytä objects, token, gm tai map.',
      ignore: 'Kirjoita --ignore muodossa --ignore|attributeName,value.',
      unknownParameter: 'Tuntematon parametri: --{name}.',
      inlineRoll:
        'Rivinsisäisellä heitolla {index} ei ole tulosta. Toinen Mod luultavasti välitti tämän komennon ilman sen heittoja, kuten SelectManagerin !forselected tekee. Kirjoita heitto muodossa <<formula>> eikä [[formula]], esimerkiksi --damageFormula1|<<8d6>>, niin SmartAoE heittää sen itse.',
    },
    card: {
      target: 'Kohde',
      roll: 'Heit.',
      passFail: 'O/E?',
      damage: 'Vah.',
      dmg: 'Vah.:',
      pass: 'O',
      fail: 'E',
      unnamed: 'Kohde_{n}',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Ohje ja viiteopas',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'SmartAoE piirtää vaikutusalueita ruudukollisille kartoille ja päättää johdonmukaisesti, mitkä ruudut ja olennot ovat alueen sisällä. Se voi heittää pelastusheitot, tehdä vahinkoa (vastustuskyvyt, haavoittuvuudet ja immuniteetit huomioiden), lisätä tilamerkkejä ja julkaista tuloskortin. Tämä moniste on vain pelinjohtajalle, ja se rakennetaan uudelleen aina, kun Mod latautuu.',
      },
      quickStart: {
        heading: 'Pikaopas',
        steps: [
          'Valitse loitsijan token ja suorita `!smartaoe menu`, valitse sitten loitsupohja (tai suorita oma `!smartaoe`-makrosi; `AoEGenerator`-makro kuiskaa valikon pelkistä muodoista).',
          'Siirrä ohjaustokenia (tähtäintä) tähdätäksesi; kartiot ja viivat kulkevat loitsijasta sitä kohti.',
          'Valitse ohjaustoken ja suorita `!smarttrigger` (token-toiminto Trigger-ALL). Pelastusheitot heitetään ja tuloskortti julkaistaan.',
          'Kun `--autoApply|true` on käytössä, vahinko ja merkit lisätään heti; muuten käytä kortin painikkeita.',
          'Poista ohjaustoken (tai käytä `--instant|true`) poistaaksesi AoE:n.',
        ],
      },
      spells: {
        heading: 'Loitsupohjat',
        intro:
          'Valmiit muodot yleisille aluevaikutteisille loitsuille ja hyökkäyksille vuosien 2014 ja 2024 Player’s Handbookeista ja Tasha’s Cauldron of Everythingistä. Vain nimi, muoto ja koko on annettu: lisää pelisi tarvitsemat pelastusheitot, vahinko ja merkit lisäparametreina. Loitsusäännöt-asetus valitsee listan ja ruudukkosäännön.',
        usage: [
          'Valikko: `!smartaoe spells` (lisää `2014`, `2024`, `tce` tai `all` toista listaa varten), tai AoESpells-makro, jonka `!smartaoe spells macro` luo.',
          'Yksi loitsu: `!smartaoe spell fireball`, omat parametrit perään, esimerkiksi `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          '⟳-merkityt loitsut luovat kestävän alueen: laukaise se olennolle, joka tulee alueelle tai aloittaa vuoronsa siellä, Trigger-Target-toiminnolla (`!smartquery`). Muut poistetaan, kun ne on laukaistu.',
          'Kuutiot ja pallot kelluvat: siirrä ohjaustokenia sijoittaaksesi ne. Säteilyt liikkuvat loitsijan mukana.',
        ],
        colSpell: 'Loitsu',
        colShape: 'Muoto',
        colBooks: 'Kirjat',
        colCommand: 'Komento',
      },
      commands: {
        heading: 'Komennot',
        colCommand: 'Komento',
        colDesc: 'Kuvaus',
        create: 'Luo AoE valitulle tokenille (tai --selectedID). Katso Parametrit alta.',
        menu: 'Kuiskaa valikko: loitsupohjat, muodot, asetukset ja ohje.',
        spells:
          'Kuiskaa loitsupohjien valikko; lisää 2014, 2024, tce tai all toista listaa varten, tai macro luodaksesi AoESpells-makron.',
        spell: 'Luo yhden loitsupohjan AoE valitulle tokenille; lisäparametrit lisätään perään.',
        set: 'Näytä asetukset tai muuta yhtä (vain pelinjohtaja).',
        help: 'Rakenna tämä ohjemoniste uudelleen ja kuiskaa linkki siihen.',
        trigger:
          'Laukaise valitun ohjaustokenin AoE (tai sen, jonka id annetaan) kaikkeen sen sisällä olevaan. Myös AoE:n ruudun valitseminen toimii.',
        query:
          'Laukaise vain ne AoE:t, jotka ovat tokenin ruudun päällä, esim. `!smartquery @{target|Choose a Target|token_id}` vuoron alun tai lopun vaikutuksille.',
        rotate: 'Siirrä kartion lähtöpiste loitsijan seuraavaan kulmaan tai sivuun.',
        remove: 'Poista kaikki valittuun tokeniin linkitetyt AoE:t ja ohjaustokenit.',
        clearCache:
          'Unohda kaikki pelin tallennetut AoE-linkit (tokenit ja piirrokset jäävät). Käytä vain, jos linkit ovat rikki.',
        apply: 'Chat-kortin painikkeiden käyttämä komento. Sitä ei yleensä kirjoiteta käsin.',
      },
      params: {
        heading: '!smartaoe-parametrit',
        intro: 'Parametreissa kirjainkoolla ei ole väliä. Kyllä/ei-valinnat hyväksyvät true/yes/1 ja false/no/0.',
        colParameter: 'Parametri',
        colValues: 'Arvot',
        colDefault: 'Oletus',
        groups: {
          shape: 'Muoto ja sijoitus',
          control: 'Ohjaustoken ja ulkoasu',
          saves: 'Pelastusheitot, vahinko ja merkit',
          card: 'Chat-kortti',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, kulma], PFcone, 5econe; lisää ", float" neliöihin ja ympyröihin irrottaaksesi ne',
            def: 'line',
          },
          radius: { values: 'luku yksikön kanssa (30ft, 6u), pelkkä luku = pikseleitä, tai variable', def: 'variable' },
          width: { values: 'seinän paksuus (vain wall)', def: '1 ruutu' },
          origin: { values: 'center, nearest tai "nearest, face"', def: 'center' },
          offset: { values: 'lähtöpisteen x, y -siirtymä loitsijasta ruutuina', def: '0, 0' },
          forceIntersection: { values: 'kiinnitä ohjaustoken ruudukon risteyskohtiin', def: 'auto' },
          minArea: { values: 'osuus (0–1) ruudusta / tokenista, jonka on oltava peitettynä', def: '0.01' },
          instant: { values: 'poista ohjaustoken, kun se on laukaistu', def: 'false' },
          affectsCaster: { values: 'loitsija voi joutua vaikutuksen kohteeksi', def: 'false' },
          blockedBy: {
            values:
              'walls (pysähtyy seiniin ja suljettuihin oviin), "walls, spread" (virtaa myös kulmien ympäri) tai none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm tai map (map välttää Jumpgaten tasojärjestysongelman)',
            def: 'objects',
          },
          ids: {
            values: 'loitsijan token-id / ohjaavan pelaajan id (kutsuihin muista Modeista)',
            def: 'valinta',
          },
          controlTokName: { values: 'hahmo, jonka oletustokenia käytetään, tai self', def: 'AoEControlToken' },
          controlTokSize: { values: 'koko ruutuina / monipuolisen tokenin puoli', def: '1 / oletus' },
          isDrawing: { values: 'ohjaustokenin piirroslippu / työkaluvihjeen teksti', def: 'false / ei mitään' },
          aoeColor: { values: '#RRGGBBAA täyttö / #RRGGBB ääriviiva, tai player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'ruudukkoviivan väri (alfa 00 piilottaa) / ääriviiva ilman täyttöä',
            def: '#000000 / false',
          },
          fx: { values: 'Roll20-efekti <tyyppi>-<väri> jokaiseen vaikutettuun ruutuun', def: 'ei mitään' },
          sounds: { values: 'jukebox-kappaleiden nimet', def: 'ei mitään' },
          turnorder: { values: 'nimi, arvo, kaava, linked', def: 'linked' },
          dc: {
            values: 'pelastusheiton DC / 5eSTR…5eCHA tai kaava (<<…>> ja a{…} heitetään kohdekohtaisesti)',
            def: '0 / ei mitään',
          },
          noSave: {
            values:
              'ei pelastusheittoa (oletetaan, kun --saveFormula puuttuu) / attrName, value hahmojen poisjättämiseen',
            def: 'false / ei mitään',
          },
          damageFormula: {
            values: 'luku tai heitto kullekin; negatiivinen parantaa; kaavaa 2 voi käyttää yksinään',
            def: 'ei mitään',
          },
          damageType: { values: 'kunkin kaavan vahinkotyyppi', def: 'ei mitään' },
          damageSaveRule: { values: 'laskutoimitus onnistuneella pelastusheitolla', def: '*0.5' },
          bar: { values: 'muutettava(t) palkki(t), esim. 3,1 / tee ilman chat-painikkeita', def: '1 / false' },
          defences: {
            values:
              'attribuutit, joissa luetellaan kohteen puolustukset; AoE:t lasketaan maagisiksi, joten tyypit, joita vastustetaan vain ei-maagisilta hyökkäyksiltä, ohitetaan',
            def: 'npc_resistances …',
          },
          rules: {
            values: 'laskutoimitus vastustuskyvylle / haavoittuvuudelle (immuniteetti on *0)',
            def: '*0.5 / *2',
          },
          resource: {
            values:
              'attrName, cost, alias, limit: resurssi (esim. loitsupaikka), jonka loitsija käyttää. Se laskee alas nollaan, tai rajan kanssa (luku, max tai attribuutti) laskee ylös siihen asti. 2024-lomakkeen loitsupaikat (lvlN_slots_expended) laskevat ylös arvoon lvlN_slots_total ilman rajaa',
            def: 'hinta 1',
          },
          conditions: {
            values: 'merkki tai merkit epäonnistuneella / onnistuneella pelastusheitolla (@# lisää numeron)',
            def: 'ei mitään',
          },
          zeroHP: {
            values: 'merkki, kun viimeinen palkki saavuttaa 0 / poista token, kun 0',
            def: 'ei mitään / false',
          },
          casterCondition: { values: 'merkki loitsijaan, tai "merkki, onFail"', def: 'ei mitään' },
          cardText: { values: 'kortin otsikko, alaotsikot ja kuvaus (%br% = rivinvaihto)', def: 'SmartAoE' },
          hideNames: { values: 'näytä kohteet muodossa Kohde_1, Kohde_2…', def: 'false' },
          whisper: { values: 'kuiskaa koko kortti / vain tulokset', def: 'false' },
          chatAvatars: { values: 'false, jos chat-avatarit on poistettu käytöstä', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'katso README',
          },
        },
      },
      examples: {
        heading: 'Esimerkit',
        cube: '20 ft kuutio, joka kelluu vapaasti',
        cone: '5e-kartio, joka kääntyy loitsijan ympäri',
        fireball: 'Fireball: DEX-pelastusheitto, puolet vahingosta, 0 HP -merkki',
        healing: 'Parantaminen ilman pelastusheittoa',
      },
      grid: {
        heading: 'Ruudukkosäännöt pelijärjestelmittäin',
        intro:
          'Kaksi asetusta päättää, mihin ruutuihin ja olentoihin AoE osuu: `--minGridArea` (kuinka suuren osan ruudusta on oltava peitettynä, jotta se lasketaan) ja `--minTokArea` (kuinka suuren osan tokenista on oltava laskettujen ruutujen sisällä). Molempien oletus on `0.01`, joten lähes mikä tahansa päällekkäisyys lasketaan. Aseta ne pelisi sääntöjen mukaan:',
        colRules: 'Säännöt',
        colSettings: 'Asetukset',
        rows: [
          [
            'D&D 5e 2024: alue, joka peittää vähintään puolet ruudusta, vaikuttaa koko ruutuun',
            '`--minGridArea|0.5`; kartiot `--aoeType|5econe`-arvolla',
          ],
          [
            'D&D 5e 2014, DMG: puolen ruudun sääntö annetaan pyöreille alueille (pallot, sylinterit)',
            '`--minGridArea|0.5` ympyröille; oletukset muille muodoille',
          ],
          [
            'D&D 5e 2014, Xanathar’s-sapluunamenetelmä: ruutu lasketaan, jos mikä tahansa osa siitä on sapluunan alla',
            'Oletukset (`0.01` / `0.01`); kartiot `5econe`-arvolla',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: purkaukset ja kartiot alkavat ruudukon risteyskohdasta, joka toinen lävistäjä lasketaan kaksinkertaisena, ja ruutu on alueella, jos sen kaukaisin reuna on',
            '`--aoeType|PFcircle, float` tai `PFcone` yhdessä `--forceIntersection|1` kanssa (testaa jokaisen ruudun kaukaisimman kulman)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: purkaukset alkavat ruudukon kulmasta ja mitataan kuten liikkuminen; olentoon osutaan, jos mikä tahansa sen tilan ruutu on alueella',
            '`PFcircle` ja `--forceIntersection|1` purkauksille, `PFcone` kartioille, `line` viivoille; pidä `--minTokArea` arvossa `0.01`. Säteilyjä (olennon tilan sivuilta) ei mallinneta tarkasti: `PFcircle` keskikokoisen (Medium) olennon keskeltä on lähimpänä',
          ],
          [
            'Sapluunat, joissa jokainen olento, johon sapluuna koskee, joutuu vaikutuksen kohteeksi',
            'Oletukset (`0.01` / `0.01`)',
          ],
          [
            'Ruutu lasketaan vain, jos sen keskipiste on alueella',
            'Ei tarkkaa asetusta; `--minGridArea|0.5` on lähimpänä ympyröille',
          ],
        ],
        ruling:
          '**Piirretyt ruudut ratkaisevat.** SmartAoE laskee, kuinka suuren osan kustakin ruudusta muoto peittää, ja piirtää vain lasketut ruudut, joten sapluunan reunaa ei tarvitse arvioida silmämääräisesti, käytitpä mitä sääntöä tahansa.',
        size: '**Olennon koko.** Osumat ratkaistaan ruuduittain, ei sen mukaan, kuinka suuren osan olennosta alue peittää. Tokeniin osutaan, kun vähintään `--minTokArea` siitä on laskettujen ruutujen sisällä. Oletusarvolla `0.01` lasketussa ruudussa olevaan pikkuruiseen (Tiny) olentoon osutaan, vaikka sen token olisi kuinka pieni, ja usean ruudun päällä olevaan tokeniin osutaan, jos mikä tahansa osa siitä on lasketussa ruudussa. Nosta `--minTokArea` (esim. `0.5`) vain, jos peliporukkanne haluaa suurimman osan olennon tilasta olevan alueen sisällä.',
        note: 'SmartAoE tarvitsee ruudukollisen sivun. Nämä ovat suuntaviivoja: tarkista sääntökirjasi, sillä peliporukat sopivat vaikutusalueista usein omia sääntöjään.',
      },
      integration: {
        heading: 'Muut Modit',
        body: 'Modit voivat reagoida SmartAoE:n token-muutoksiin funktiolla `SmartAoE.ObserveTokenChange(fn)` ja lukea sen käyttämät 0 HP -merkkitunnisteet funktiolla `SmartAoE.ZeroHPMarkers()`. HealthColors käyttää molempia.',
      },
      tips: {
        heading: 'Vinkit ja tunnetut rajoitukset',
        rows: [
          [
            'Tasojärjestys Jumpgatessa',
            'Jumpgatessa AoE-ruudut voivat peittää tokeneita (Roll20:n ongelma). Lisää `--aoeLayer|map` tai päivitä selain. Ohjaustokenin napsauttaminen voi valita ruudun sen sijaan; laukaisu toimii silti.',
          ],
          [
            'Kiinnitetyt neliöt ja ympyrät',
            'Kiinteäsäteiset neliöt ja ympyrät ilman `float`-arvoa sopivat vain yhden ruudun loitsijoille.',
          ],
          [
            'Viivojen pituudet',
            'Viivat käyttävät todellista etäisyyttä, joten lävistäjät ovat lyhyempiä kuin 5e:n ruudukkolaskennassa. Jätä `--radius` pois ja sijoita token käsin tarkkaa laskentaa varten.',
          ],
          [
            'Kutsut muista Modeista',
            'Välitä `--selectedID` ja `--playerID`, tai asenna SelectManager ja suorita `!smconfig +playerid` kerran.',
          ],
          [
            '!forselected ja rivinsisäiset heitot',
            'SelectManagerin `!forselected` pudottaa rivinsisäiset heitot, joten kirjoita heitot muodossa `<<…>>` eikä `[[…]]`, esim. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-lomakkeet (Beacon)',
            'Käytä Mod Script Sandbox v1.5:tä. Pelastusheitot, vahinkotyyppien attribuutit, `--ignore` ja `--resource` lukevat 2024-lomaketta; loitsupaikat (`lvlN_slots_expended`) laskevat ylös arvoon `lvlN_slots_total`. Magic Resistance tulee samannimisestä piirteestä.',
          ],
          [
            'Ei oletustokenia',
            'Hahmo `AoEControlToken` tarvitsee oletustokenin. Jos viesti kertoo, ettei sillä ole sellaista, poista hahmo tai nimeä se uudelleen ja käynnistä API-hiekkalaatikko uudelleen: SmartAoE luo uuden.',
          ],
          [
            'Vanhentuneet linkit',
            'Jos AoE:t lakkaavat vastaamasta karttaa (esim. sivujen kopioinnin jälkeen), suorita `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Asetukset',
        intro: 'Muuta näitä komennolla `!smartaoe set` tai Modin sivulla API Scripts -näkymässä.',
        colKey: 'Asetus',
        colName: 'Nimi',
        colDesc: 'Kuvaus',
      },
      languages: {
        heading: 'Kielet',
        body: 'SmartAoE:n valikot, viestit, chat-kortit ja tämä moniste voidaan näyttää näillä kielillä. Loitsujen nimet ja --parameters pysyvät englanniksi.',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellä',
      },
      credits: {
        heading: 'Tekijät',
        original: 'Alkuperäinen tekijä:',
        maintainer: 'Ylläpitäjä',
      },
      footer: 'Täydet ohjeet: wiki.roll20.net/SmartAoE',
    },
  };

  // French text for SmartAoE (translated from en-US).
  const TRANSLATION$f = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Paramètres SmartAoE',
      spells: 'Modèles de sorts',
      spell: '{name}',
      macro: 'Macro des modèles de sorts',
    },
    welcome: {
      body: '**SmartAoE {version}** est prêt. Sélectionnez le jeton d’un lanceur de sorts et choisissez un modèle de sort, ou ouvrez le document d’aide pour voir toutes les options.',
    },
    ready: {
      body: '**SmartAoE {version}** est prêt.',
      hint: 'Pour voir une courte carte de démarrage à chaque lancement du bac à sable API, activez « {setting} » dans les paramètres.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aide',
      settings: 'Paramètres',
      hideReady: 'Masquer au chargement',
      spells: 'Modèles de sorts',
      generator: 'Menu des formes',
      macro: 'Créer la macro',
      clearCache: 'Oublier les liens de zone',
      allBooks: 'Tous les livres',
      rules2014: 'Liste 2014',
      rules2024: 'Liste 2024',
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
    },
    menu: {
      body: 'Sélectionnez d’abord le jeton du lanceur de sorts, puis choisissez quoi dessiner.',
      tools: 'Outils',
      clearConfirm: 'Tapez YES pour oublier tous les liens de zone d’effet',
    },
    shapesMenu: {
      body: 'Sélectionnez d’abord le jeton du lanceur de sorts, puis choisissez une forme et une taille.',
      atRange: 'À distance',
      fromCaster: 'Depuis le lanceur',
      square: 'Carré / cube',
      circle: 'Cercle / sphère',
      pfCircle: 'Cercle / sphère PF',
      line: 'Ligne',
      cone: 'Cône (demande l’angle)',
      cone5e: 'Cône 5e',
      conePF: 'Cône PF',
      variable: 'Variable',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Langue',
        desc: 'Langue des menus, des messages, des cartes de chat et du document d’aide.',
      },
      spellRules: {
        label: 'Règles des sorts',
        desc: 'Le Manuel des joueurs suivi par les modèles de sorts : la liste des sorts, les tailles qui ont changé et la règle de la grille (2024 : une case compte si au moins la moitié est couverte ; 2014 : cette règle pour les zones circulaires seulement).',
        options: {
          2014: 'Règles 2014',
          2024: 'Règles 2024',
        },
      },
      showReadyMessage: {
        label: 'Afficher le message de démarrage au chargement',
        desc: 'Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque lancement du bac à sable API.',
      },
    },
    spells: {
      intro:
        'Sélectionnez le jeton du lanceur de sorts, puis cliquez sur un sort. Les sorts marqués ⟳ durent : déclenchez-les pour une créature avec Trigger-Target.',
      listFor: 'Affichage : {list}.',
      lists: {
        2014: 'Manuel des joueurs 2014 et Tasha',
        2024: 'Manuel des joueurs 2024 et Tasha',
        all: 'tous les livres',
      },
      extra:
        'Ajoutez un jet de sauvegarde, des dégâts et des marqueurs en mettant des --parameters après le nom, par exemple : {example}',
      unknown:
        'Il n’existe aucun modèle de sort appelé « {name} ». Ouvrez le menu des modèles de sorts pour voir la liste.',
      macroMade:
        'La macro {macro} est prête : elle ouvre le menu des modèles de sorts. Cochez "In Bar" sur la macro pour l’afficher.',
      macroUpdated: 'La macro {macro} a été mise à jour.',
      shapes: {
        sphere: 'rayon de {size} ft',
        cube: 'cube de {size} ft',
        cone: 'cône de {size} ft',
        line: 'ligne de {size} ft',
        wideLine: 'ligne de {size} ft, {width} ft de large',
        emanation: '{size} ft autour du lanceur',
      },
      books: {
        2014: 'MdJ 2014',
        2024: 'MdJ 2024',
        tce: 'Tasha',
      },
    },
    messages: {
      helpLink: 'Ouvrir le document d’aide de SmartAoE',
      helpMissing: 'Impossible de créer le document d’aide ; voir la console API.',
      cacheCleared:
        'Le cache de SmartAoE a été vidé et toutes les zones d’effet ont été déliées. Les zones encore sur la carte doivent être supprimées à la main.',
      characterMade:
        'SmartAoE a créé le personnage {name} (un jeton par défaut et des capacités) pour servir de jeton de contrôle.',
      macroMade:
        'SmartAoE a créé la macro de collection {name}. Vous pouvez réduire ses options pour les adapter à votre système de jeu.',
      macroFailed: 'SmartAoE n’a pas pu créer la macro de collection {name}.',
      damageApplied: '{amount} dégâts appliqués à {name}',
      healed: '{name} soigné de {amount}',
      healedMax: '{name} soigné de {amount} (au maximum)',
      resourceSpentUp: '{alias} : {cost} utilisé(s). Désormais {value} sur {limit} utilisé(s).',
      resourceSpentDown: '{alias} réduit de {cost}. Valeur actuelle = {value}',
      coneWidth: 'Impossible de déterminer la largeur du cône : un cône de 90° est utilisé.',
      playerColour: 'Impossible d’utiliser la couleur du joueur pour {key} : la couleur par défaut est utilisée.',
      gridlessUnits:
        'Unités « u » sur une carte sans grille : le rayon est calculé en pixels et sera sans doute bien plus petit que prévu.',
      moveFirst: 'Déplacez le jeton de contrôle pour tracer la zone avant de la déclencher.',
    },
    errors: {
      gmOnly: 'Seul le MJ peut faire cela.',
      badSetting: '« {value} » n’est pas une valeur du paramètre {key}.',
      badSettingHint: 'Ouvrez les paramètres et choisissez une valeur dans la liste.',
      selectToken: 'Sélectionnez un jeton ou donnez un id de jeton pour continuer.',
      selectCaster: 'Sélectionnez le jeton du lanceur de sorts, ou donnez son id avec --selectedID.',
      selectTokenToPing: 'Sélectionnez un jeton, ou donnez son id, pour le signaler.',
      selectTokenToRotate: 'Sélectionnez un jeton pour continuer.',
      selectControlToken: 'Sélectionnez un jeton de contrôle de zone (ou son lanceur) à déclencher, ou donnez son id.',
      notAnAoE:
        'Ce jeton ne fait partie d’aucune zone SmartAoE. Sélectionnez un jeton de contrôle de zone (ou son lanceur).',
      noToken: 'Il n’y a aucun jeton avec l’id {id}.',
      noTokenMaybeDeleted: 'Il n’y a aucun jeton avec l’id {id}. Il a peut-être été supprimé, ou l’id est erroné.',
      apiNeedsIds: 'Quand SmartAoE est appelé par un autre Mod, celui-ci doit passer --selectedID et --playerID.',
      noOrigin:
        'Impossible de trouver le lanceur à partir de --selectedID. Si un id de personnage a été passé, vérifiez sur quelle page se trouve le ruban des joueurs.',
      resourceMissing: 'La ressource « {name} » est introuvable.',
      resourceNotNumber: 'La valeur actuelle de {name} n’est pas un nombre ({value}).',
      resourceLimit: 'La limite de {alias} (« {limit} ») est introuvable ou n’est pas un nombre{shown}.',
      resourceWrite:
        'Impossible de mettre à jour {alias} (« {name} ») sur la fiche : la zone n’a pas été créée. La fiche ne laisse peut-être pas les Mods la modifier.',
      notEnoughUp: 'Pas assez de {alias} ! {alias} utilisé = {current} sur {limit}, coût = {cost}',
      notEnoughDown: 'Pas assez de {alias} ! {alias} actuel = {current}, coût = {cost}',
      createFailed: 'Roll20 n’a pas pu créer le dessin de la zone : la zone n’a pas été créée.',
      offMap: 'Le --offset donné placerait le jeton de contrôle hors de la carte.',
      selfShape:
        'Seuls un cercle ou un carré flottant avec un rayon fixe peuvent utiliser --controlTokName|self (par exemple --aoeType|circle, float avec --radius|15ft).',
      noControlCharacter: 'Le personnage « {name} » doit être dans le journal avec un jeton par défaut.',
      noDefaultToken: 'Le personnage « {name} » n’a pas de jeton par défaut : la zone n’a pas pu être créée.',
      remakeCharacter:
        'Le plus rapide est de supprimer ou de renommer ce personnage, puis de relancer le bac à sable API : SmartAoE en crée un nouveau avec son jeton et ses capacités.',
      setDefaultToken:
        'Pour définir vous-même le jeton par défaut, placez le jeton sur la carte et sélectionnez-le, puis modifiez le personnage et choisissez le jeton sélectionné comme jeton par défaut.',
      gmToldNoToken:
        'La zone n’a pas pu être créée : le personnage « {name} » n’a pas de jeton par défaut. Le MJ a été informé de la marche à suivre.',
      noControlSide: 'Le jeton de contrôle n’a pas de face {side} (il en a {count}).',
      noImage:
        'Impossible de trouver l’image du jeton par défaut de {name}. L’image doit être importée dans votre bibliothèque Roll20.',
      unexpected: 'Un problème est survenu : {message}',
      rollsFailed: 'Un problème est survenu pendant le traitement des jets. Roll20 a répondu : {message}',
      jukebox: 'Il n’y a aucune piste de juke-box appelée {name} dans cette partie.',
      offsetNotNumber: 'Le --offset n’est pas un nombre. Écrivez-le --offset|x,y en cases.',
      offsetRange: 'Le --offset est trop grand. Écrivez-le --offset|x,y en cases (50 au maximum).',
      resourceCost: 'Le coût de --resource n’est pas un nombre ({value}).',
      turnValue: 'La valeur de --turnorder n’est pas un nombre : 0 est utilisé.',
      turnFormula: 'La formule de --turnorder n’est pas un nombre : elle est ignorée.',
      blockedBy: 'Valeur de --blockedBy inconnue. Utilisez walls, "walls, spread" ou none.',
      layer: 'Valeur de --aoeLayer inconnue. Utilisez objects, token, gm ou map.',
      ignore: 'Écrivez --ignore sous la forme --ignore|nomAttribut,valeur.',
      unknownParameter: 'Paramètre inconnu : --{name}.',
      inlineRoll:
        'Le jet en ligne {index} n’a pas de résultat. Un autre Mod a sans doute transmis cette commande sans ses jets, comme le fait !forselected de SelectManager. Écrivez le jet <<formule>> au lieu de [[formule]], par exemple --damageFormula1|<<8d6>>, pour que SmartAoE le lance lui-même.',
    },
    card: {
      target: 'Cible',
      roll: 'Jet',
      passFail: 'R/É ?',
      damage: 'Dég.',
      dmg: 'Dég. :',
      pass: 'R',
      fail: 'É',
      unnamed: 'Cible_{n}',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Aide et référence',
      overview: {
        heading: 'Présentation',
        body: 'SmartAoE dessine des zones d’effet sur les cartes quadrillées et décide de façon cohérente quelles cases et quelles créatures sont dedans. Il peut lancer les jets de sauvegarde, appliquer les dégâts (avec résistances, vulnérabilités et immunités), ajouter des marqueurs d’état et publier une carte de résultats. Ce document est réservé au MJ et il est reconstruit à chaque chargement du Mod.',
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Sélectionnez le jeton du lanceur de sorts et lancez `!smartaoe menu`, puis choisissez un modèle de sort (ou lancez une macro `!smartaoe` de votre cru ; la macro `AoEGenerator` chuchote un menu de formes simples).',
          'Déplacez le jeton de contrôle (le réticule) pour viser ; les cônes et les lignes partent du lanceur vers lui.',
          'Sélectionnez le jeton de contrôle et lancez `!smarttrigger` (action de jeton Trigger-ALL). Les jets de sauvegarde sont lancés et une carte de résultats est publiée.',
          'Avec `--autoApply|true`, les dégâts et les marqueurs sont appliqués tout de suite ; sinon, utilisez les boutons de la carte.',
          'Supprimez le jeton de contrôle (ou utilisez `--instant|true`) pour retirer la zone d’effet.',
        ],
      },
      spells: {
        heading: 'Modèles de sorts',
        intro:
          'Des formes toutes prêtes pour les sorts et attaques de zone courants du Manuel des joueurs 2014 et 2024 et du Chaudron des merveilles de Tasha. Seuls le nom, la forme et la taille sont donnés : ajoutez le jet de sauvegarde, les dégâts et les marqueurs dont votre partie a besoin en paramètres supplémentaires. Le paramètre Règles des sorts choisit la liste et la règle de la grille.',
        usage: [
          'Menu : `!smartaoe spells` (ajoutez `2014`, `2024`, `tce` ou `all` pour une autre liste), ou la macro AoESpells créée par `!smartaoe spells macro`.',
          'Un sort : `!smartaoe spell fireball`, suivi de vos propres paramètres, par exemple `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Les sorts marqués ⟳ créent une zone qui dure : déclenchez-la pour une créature qui y entre ou y commence son tour avec Trigger-Target (`!smartquery`). Les autres sont retirés une fois déclenchés.',
          'Les cubes et les sphères flottent : déplacez le jeton de contrôle pour les placer. Les émanations se déplacent avec le lanceur.',
        ],
        colSpell: 'Sort',
        colShape: 'Forme',
        colBooks: 'Livres',
        colCommand: 'Commande',
      },
      commands: {
        heading: 'Commandes',
        colCommand: 'Commande',
        colDesc: 'Description',
        create: 'Crée une zone d’effet pour le jeton sélectionné (ou --selectedID). Voir les paramètres plus bas.',
        menu: 'Chuchote le menu : modèles de sorts, formes, paramètres et aide.',
        spells:
          'Chuchote le menu des modèles de sorts ; ajoutez 2014, 2024, tce ou all pour une autre liste, ou macro pour créer la macro AoESpells.',
        spell:
          'Crée la zone d’un modèle de sort pour le jeton sélectionné ; les paramètres supplémentaires viennent après.',
        set: 'Affiche les paramètres, ou en modifie un (MJ seulement).',
        help: 'Reconstruit ce document d’aide et chuchote un lien vers lui.',
        trigger:
          'Déclenche la zone du jeton de contrôle sélectionné (ou celle dont l’id est donné) sur tout ce qu’elle contient. Sélectionner une des cases de la zone fonctionne aussi.',
        query:
          'Déclenche seulement les zones qui recouvrent la case d’un jeton, par ex. `!smartquery @{target|Choose a Target|token_id}` pour les effets de début ou de fin de tour.',
        rotate: 'Déplace l’origine d’un cône vers le coin ou la face suivante du lanceur.',
        remove: 'Retire toutes les zones et tous les jetons de contrôle liés au jeton sélectionné.',
        clearCache:
          'Oublie tous les liens de zone enregistrés dans la partie (les jetons et les dessins restent). À n’utiliser que si les liens sont corrompus.',
        apply: 'Utilisée par les boutons Appliquer de la carte de chat. On ne la tape normalement pas à la main.',
      },
      params: {
        heading: 'Paramètres de !smartaoe',
        intro:
          'Les paramètres ne tiennent pas compte de la casse. Les options oui/non acceptent true/yes/1 et false/no/0.',
        colParameter: 'Paramètre',
        colValues: 'Valeurs',
        colDefault: 'Par défaut',
        groups: {
          shape: 'Forme et placement',
          control: 'Jeton de contrôle et apparence',
          saves: 'Jets de sauvegarde, dégâts et marqueurs',
          card: 'Carte de chat',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe ; ajoutez ", float" aux carrés et aux cercles pour les détacher',
            def: 'line',
          },
          radius: { values: 'nombre avec unités (30ft, 6u), nombre seul = pixels, ou variable', def: 'variable' },
          width: { values: 'épaisseur du mur (wall seulement)', def: '1 case' },
          origin: { values: 'center, nearest, ou "nearest, face"', def: 'center' },
          offset: { values: 'décalage x, y de l’origine par rapport au lanceur, en cases', def: '0, 0' },
          forceIntersection: { values: 'aligne le jeton de contrôle sur les intersections de la grille', def: 'auto' },
          minArea: { values: 'fraction (0–1) d’une case / d’un jeton qui doit être couverte', def: '0.01' },
          instant: { values: 'supprime le jeton de contrôle une fois déclenché', def: 'false' },
          affectsCaster: { values: 'le lanceur peut être affecté', def: 'false' },
          blockedBy: {
            values:
              'walls (s’arrête aux murs et aux portes fermées), "walls, spread" (contourne aussi les angles) ou none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm ou map (map évite le problème de calques de Jumpgate)',
            def: 'objects',
          },
          ids: {
            values: 'id du jeton du lanceur / id du joueur qui contrôle (pour les appels depuis d’autres Mods)',
            def: 'sélection',
          },
          controlTokName: {
            values: 'personnage dont le jeton par défaut est utilisé, ou self',
            def: 'AoEControlToken',
          },
          controlTokSize: { values: 'taille en cases / face d’un jeton à plusieurs faces', def: '1 / par défaut' },
          isDrawing: { values: 'indicateur de dessin du jeton de contrôle / texte d’infobulle', def: 'false / aucun' },
          aoeColor: { values: 'remplissage #RRGGBBAA / contour #RRGGBB, ou player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'couleur des lignes de grille (alpha 00 les masque) / contour sans remplissage',
            def: '#000000 / false',
          },
          fx: { values: 'effet Roll20 <type>-<couleur> sur chaque case affectée', def: 'aucun' },
          sounds: { values: 'noms de pistes du juke-box', def: 'aucun' },
          turnorder: { values: 'nom, valeur, formule, linked', def: 'linked' },
          dc: {
            values: 'DD de sauvegarde / 5eSTR…5eCHA ou une formule (<<…>> et a{…} lancent par cible)',
            def: '0 / aucun',
          },
          noSave: {
            values: 'pas de sauvegarde (supposé sans --saveFormula) / nomAttribut, valeur pour exclure des personnages',
            def: 'false / aucun',
          },
          damageFormula: {
            values: 'nombre ou jet pour chacune ; négatif soigne ; la formule 2 peut être utilisée seule',
            def: 'aucun',
          },
          damageType: { values: 'type de dégâts de chaque formule', def: 'aucun' },
          damageSaveRule: { values: 'opération en cas de sauvegarde réussie', def: '*0.5' },
          bar: { values: 'barre(s) à modifier, par ex. 3,1 / appliquer sans les boutons du chat', def: '1 / false' },
          defences: {
            values:
              'attributs listant les défenses de la cible ; les zones d’effet comptent comme magiques, donc les types résistés seulement contre les attaques non magiques sont ignorés',
            def: 'npc_resistances …',
          },
          rules: { values: 'opération pour la résistance / la vulnérabilité (l’immunité est *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'nomAttribut, coût, alias, limite : une ressource (par ex. un emplacement de sort) que le lanceur dépense. Elle descend jusqu’à 0 ou, avec une limite (un nombre, max ou un attribut), monte jusqu’à cette limite. Les emplacements de sorts de la fiche 2024 (lvlN_slots_expended) montent jusqu’à lvlN_slots_total sans limite',
            def: 'coût 1',
          },
          conditions: { values: 'marqueur(s) sur une sauvegarde ratée / réussie (@# ajoute un nombre)', def: 'aucun' },
          zeroHP: { values: 'marqueur quand la dernière barre atteint 0 / retirer le jeton à 0', def: 'aucun / false' },
          casterCondition: { values: 'marqueur sur le lanceur, ou "marqueur, onFail"', def: 'aucun' },
          cardText: { values: 'titre, sous-titres et description de la carte (%br% = saut de ligne)', def: 'SmartAoE' },
          hideNames: { values: 'affiche les cibles comme Target_1, Target_2…', def: 'false' },
          whisper: { values: 'chuchote toute la carte / seulement les résultats', def: 'false' },
          chatAvatars: { values: 'false si les avatars du chat sont désactivés', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'voir le README',
          },
        },
      },
      examples: {
        heading: 'Exemples',
        cube: 'Cube de 20 ft qui flotte librement',
        cone: 'Cône 5e qui tourne autour du lanceur',
        fireball: 'Fireball : sauvegarde de DEX, moitié des dégâts, marqueur à 0 PV',
        healing: 'Soins sans sauvegarde',
      },
      grid: {
        heading: 'Règles de grille par système de jeu',
        intro:
          'Deux paramètres décident quelles cases et quelles créatures une zone touche : `--minGridArea` (quelle part d’une case doit être couverte pour qu’elle compte) et `--minTokArea` (quelle part d’un jeton doit être dans les cases comptées). Les deux valent `0.01` par défaut, donc presque tout chevauchement compte. Réglez-les selon les règles de votre jeu :',
        colRules: 'Règles',
        colSettings: 'Paramètres',
        rows: [
          [
            'D&D 5e 2024 : une zone qui couvre au moins la moitié d’une case affecte toute la case',
            '`--minGridArea|0.5` ; les cônes avec `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Guide du Maître : la règle de la demi-case est donnée pour les zones circulaires (sphères, cylindres)',
            '`--minGridArea|0.5` sur les cercles ; les valeurs par défaut sur les autres formes',
          ],
          [
            'D&D 5e 2014, méthode des gabarits du Guide complet de Xanathar : une case compte si une partie quelconque est sous le gabarit',
            'Les valeurs par défaut (`0.01` / `0.01`) ; les cônes avec `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e : les explosions et les cônes partent d’une intersection de la grille, une diagonale sur deux compte double, et une case est dans la zone si son bord le plus éloigné l’est',
            '`--aoeType|PFcircle, float` ou `PFcone` avec `--forceIntersection|1` (teste le coin le plus éloigné de chaque case)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e : les explosions partent d’un coin de la grille et se mesurent comme le déplacement ; une créature est touchée si une case de son espace est dans la zone',
            '`PFcircle` avec `--forceIntersection|1` pour les explosions, `PFcone` pour les cônes, `line` pour les lignes ; laissez `--minTokArea` à `0.01`. Les émanations (depuis les côtés de l’espace d’une créature) ne sont pas modélisées exactement : un `PFcircle` depuis le centre d’une créature de taille Moyenne est ce qui s’en rapproche le plus',
          ],
          [
            'Gabarits où toute créature touchée par le gabarit est affectée',
            'Les valeurs par défaut (`0.01` / `0.01`)',
          ],
          [
            'Une case ne compte que si son centre est dans la zone',
            'Pas de paramètre exact ; `--minGridArea|0.5` est le plus proche pour les cercles',
          ],
        ],
        ruling:
          '**Les cases dessinées font foi.** SmartAoE calcule quelle part de chaque case la forme couvre et ne dessine que les cases qui comptent : il n’y a donc pas de bord de gabarit à juger à l’œil, quelle que soit la règle utilisée.',
        size: '**Taille des créatures.** Ce sont les cases qui décident qui est touché, pas la part de la créature que couvre la zone. Un jeton est touché quand une part d’au moins `--minTokArea` de sa surface se trouve dans des cases comptées. Avec la valeur par défaut `0.01`, une créature de taille Très petite dans une case comptée est touchée quelle que soit la taille de son jeton, et un jeton à cheval sur plusieurs cases est touché dès qu’une partie se trouve dans une case comptée. N’augmentez `--minTokArea` (par ex. `0.5`) que si votre table veut que la plus grande partie de l’espace d’une créature soit dedans.',
        note: 'SmartAoE a besoin d’une page quadrillée. Ce sont des repères : vérifiez votre livre de règles, car les tables adaptent souvent les zones d’effet à leur façon.',
      },
      integration: {
        heading: 'Autres Mods',
        body: 'Les Mods peuvent réagir aux changements de jetons faits par SmartAoE avec `SmartAoE.ObserveTokenChange(fn)`, et lire les marqueurs de 0 PV qu’il a utilisés avec `SmartAoE.ZeroHPMarkers()`. HealthColors utilise les deux.',
      },
      tips: {
        heading: 'Conseils et limites connues',
        rows: [
          [
            'Calques dans Jumpgate',
            'Dans Jumpgate, les cases de la zone peuvent couvrir les jetons (un problème de Roll20). Ajoutez `--aoeLayer|map`, ou actualisez le navigateur. Cliquer sur le jeton de contrôle peut sélectionner une case à la place ; le déclenchement fonctionne quand même.',
          ],
          [
            'Carrés et cercles attachés',
            'Les carrés et les cercles à rayon fixe sans `float` ne conviennent qu’aux lanceurs d’une seule case.',
          ],
          [
            'Longueur des lignes',
            'Les lignes utilisent la distance réelle, donc les diagonales sont plus courtes que le décompte de la grille en 5e. Omettez `--radius` et placez le jeton à la main pour un décompte exact.',
          ],
          [
            'Appel depuis d’autres Mods',
            'Passez `--selectedID` et `--playerID`, ou installez SelectManager et lancez `!smconfig +playerid` une fois.',
          ],
          [
            '!forselected et jets en ligne',
            'Le `!forselected` de SelectManager supprime les jets en ligne : écrivez donc les jets `<<…>>` au lieu de `[[…]]`, par ex. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Fiches 2024 (Beacon)',
            'Utilisez le Mod Script Sandbox v1.5. Les sauvegardes, les attributs de types de dégâts, `--ignore` et `--resource` lisent la fiche 2024 ; les emplacements de sorts (`lvlN_slots_expended`) montent jusqu’à `lvlN_slots_total`. La Résistance à la magie vient d’une aptitude de ce nom.',
          ],
          [
            'Pas de jeton par défaut',
            'Le personnage `AoEControlToken` a besoin d’un jeton par défaut. Si un message indique qu’il n’en a pas, supprimez ou renommez le personnage et relancez le bac à sable API : SmartAoE en crée un nouveau.',
          ],
          [
            'Liens périmés',
            'Si les zones ne correspondent plus à la carte (par ex. après avoir copié des pages), lancez `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Paramètres',
        intro: 'Modifiez-les avec `!smartaoe set`, ou sur la page du Mod dans l’écran API Scripts.',
        colKey: 'Paramètre',
        colName: 'Nom',
        colDesc: 'Description',
      },
      languages: {
        heading: 'Langues',
        body: 'Les menus, les messages, les cartes de chat de SmartAoE et ce document peuvent être affichés dans ces langues. Les noms des sorts et les --parameters restent en anglais.',
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom natif',
      },
      credits: {
        heading: 'Crédits',
        original: 'Auteur d’origine :',
        maintainer: 'Maintenu par',
      },
      footer: 'Documentation complète : wiki.roll20.net/SmartAoE',
    },
  };

  // German text for SmartAoE (translated from en-US).
  const TRANSLATION$e = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-Einstellungen',
      spells: 'Zaubervorlagen',
      spell: '{name}',
      macro: 'Makro für Zaubervorlagen',
    },
    welcome: {
      body: '**SmartAoE {version}** ist bereit. Wähle das Token eines Zauberwirkers und eine Zaubervorlage oder öffne das Hilfe-Handout für alle Optionen.',
    },
    ready: {
      body: '**SmartAoE {version}** ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    buttons: {
      menu: 'Menü',
      help: 'Hilfe',
      settings: 'Einstellungen',
      hideReady: 'Beim Laden ausblenden',
      spells: 'Zaubervorlagen',
      generator: 'Formenmenü',
      macro: 'Makro erstellen',
      clearCache: 'AoE-Links vergessen',
      allBooks: 'Alle Bücher',
      rules2014: 'Liste 2014',
      rules2024: 'Liste 2024',
    },
    values: {
      on: 'An',
      off: 'Aus',
    },
    menu: {
      body: 'Wähle zuerst das Token des Zauberwirkers und dann, was gezeichnet werden soll.',
      tools: 'Werkzeuge',
      clearConfirm: 'Tippe YES, um alle AoE-Verknüpfungen zu vergessen',
    },
    shapesMenu: {
      body: 'Wähle zuerst das Token des Zauberwirkers, dann eine Form und Größe.',
      atRange: 'Auf Entfernung',
      fromCaster: 'Vom Zauberwirker aus',
      square: 'Quadrat / Würfel',
      circle: 'Kreis / Kugel',
      pfCircle: 'PF-Kreis / Kugel',
      line: 'Linie',
      cone: 'Kegel (fragt nach dem Winkel)',
      cone5e: '5e-Kegel',
      conePF: 'PF-Kegel',
      variable: 'Frei',
      size: '{size} Fuß',
    },
    settings: {
      language: {
        label: 'Sprache',
        desc: 'Sprache für Menüs, Meldungen, Chat-Karten und das Hilfe-Handout.',
      },
      spellRules: {
        label: 'Zauberregeln',
        desc: 'Welchem Spielerhandbuch die Zaubervorlagen folgen: die Zauberliste, geänderte Größen und die Rasterregel (2024: ein Feld zählt, wenn mindestens die Hälfte davon bedeckt ist; 2014: diese Regel nur bei kreisförmigen Bereichen).',
        options: {
          2014: 'Regeln 2014',
          2024: 'Regeln 2024',
        },
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert dem SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      },
    },
    spells: {
      intro:
        'Wähle das Token des Zauberwirkers und klicke dann auf einen Zauber. Mit ⟳ markierte Zauber bleiben bestehen: Löse sie mit Trigger-Target für eine Kreatur aus.',
      listFor: 'Angezeigt: {list}.',
      lists: {
        2014: 'Spielerhandbuch 2014 und Tasha’s',
        2024: 'Spielerhandbuch 2024 und Tasha’s',
        all: 'alle Bücher',
      },
      extra:
        'Füge Rettungswurf, Schaden und Marker hinzu, indem du --parameters hinter den Namen setzt, zum Beispiel: {example}',
      unknown: 'Es gibt keine Zaubervorlage namens „{name}“. Öffne das Menü der Zaubervorlagen, um die Liste zu sehen.',
      macroMade:
        'Das Makro {macro} ist bereit: Es öffnet das Menü der Zaubervorlagen. Setze beim Makro das Häkchen bei „In Bar“, um es anzuzeigen.',
      macroUpdated: 'Das Makro {macro} wurde aktualisiert.',
      shapes: {
        sphere: '{size} Fuß Radius',
        cube: '{size}-Fuß-Würfel',
        cone: '{size}-Fuß-Kegel',
        line: '{size}-Fuß-Linie',
        wideLine: '{size}-Fuß-Linie, {width} Fuß breit',
        emanation: '{size} Fuß um den Zauberwirker',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'SmartAoE-Hilfe-Handout öffnen',
      helpMissing: 'Das Hilfe-Handout konnte nicht erstellt werden; siehe API-Konsole.',
      cacheCleared:
        'Der SmartAoE-Cache wurde geleert und alle AoEs wurden entkoppelt. AoEs, die noch auf der Karte sind, müssen von Hand gelöscht werden.',
      characterMade:
        'SmartAoE hat den Charakter {name} (mit Standard-Token und Fähigkeiten) als Steuer-Token erstellt.',
      macroMade:
        'SmartAoE hat das Sammelmakro {name} erstellt. Vielleicht möchtest du seine Optionen an dein Spielsystem anpassen.',
      macroFailed: 'SmartAoE konnte das Sammelmakro {name} nicht erstellen.',
      damageApplied: '{name} erleidet {amount} Schaden',
      healed: '{name} um {amount} geheilt',
      healedMax: '{name} um {amount} geheilt (Maximum erreicht)',
      resourceSpentUp: '{alias}: {cost} verbraucht. Jetzt {value} von {limit} verbraucht.',
      resourceSpentDown: '{alias} um {cost} verringert. Aktueller Wert = {value}',
      coneWidth: 'Die Kegelbreite ließ sich nicht ermitteln, daher wird ein 90°-Kegel verwendet.',
      playerColour: 'Die Spielerfarbe für {key} konnte nicht verwendet werden, daher wird die Standardfarbe verwendet.',
      gridlessUnits:
        'Einheiten „u“ auf einer Karte ohne Raster: Der Radius wird in Pixeln berechnet und ist vermutlich viel kleiner als erwartet.',
      moveFirst: 'Bewege das Steuer-Token des AoE, um den Bereich zu zeichnen, bevor du ihn auslöst.',
    },
    errors: {
      gmOnly: 'Nur der SL kann das tun.',
      badSetting: '„{value}“ ist kein Wert für die Einstellung {key}.',
      badSettingHint: 'Öffne die Einstellungen und wähle einen Wert aus der Liste.',
      selectToken: 'Wähle ein Token oder gib eine Token-ID an, um fortzufahren.',
      selectCaster: 'Wähle das Token des Zauberwirkers oder gib seine ID mit --selectedID an.',
      selectTokenToPing: 'Wähle ein Token oder gib seine Token-ID an, um es anzupingen.',
      selectTokenToRotate: 'Wähle ein Token, um fortzufahren.',
      selectControlToken:
        'Wähle ein AoE-Steuer-Token (oder seinen Zauberwirker) zum Auslösen oder gib seine Token-ID an.',
      notAnAoE: 'Dieses Token gehört zu keinem SmartAoE. Wähle ein AoE-Steuer-Token (oder seinen Zauberwirker).',
      noToken: 'Es gibt kein Token mit der ID {id}.',
      noTokenMaybeDeleted: 'Es gibt kein Token mit der ID {id}. Vielleicht wurde es gelöscht oder die ID ist falsch.',
      apiNeedsIds: 'Wenn ein anderer Mod SmartAoE aufruft, muss er sowohl --selectedID als auch --playerID übergeben.',
      noOrigin:
        'Der Zauberwirker konnte über --selectedID nicht gefunden werden. Wenn eine Charakter-ID übergeben wurde, prüfe, auf welcher Seite das Spielerband liegt.',
      resourceMissing: 'Die Ressource „{name}“ wurde nicht gefunden.',
      resourceNotNumber: 'Der aktuelle Wert von {name} ist keine Zahl ({value}).',
      resourceLimit: 'Das Limit für {alias} („{limit}“) wurde nicht gefunden oder ist keine Zahl{shown}.',
      resourceWrite:
        '{alias} („{name}“) konnte auf dem Bogen nicht aktualisiert werden, daher wurde der AoE nicht erstellt. Vielleicht lässt der Bogen keine Änderungen durch Mods zu.',
      notEnoughUp: 'Nicht genug {alias}! {alias} verbraucht = {current} von {limit}, Kosten = {cost}',
      notEnoughDown: 'Nicht genug {alias}! Aktuell {alias} = {current}, Kosten = {cost}',
      createFailed: 'Roll20 konnte die AoE-Zeichnung nicht erstellen, daher wurde der AoE nicht erstellt.',
      offMap: 'Mit dem angegebenen --offset läge das Steuer-Token außerhalb der Karte.',
      selfShape:
        'Nur ein schwebender Kreis oder ein schwebendes Quadrat mit festem Radius kann --controlTokName|self verwenden (zum Beispiel --aoeType|circle, float mit --radius|15ft).',
      noControlCharacter: 'Der Charakter „{name}“ muss mit einem Standard-Token im Journal stehen.',
      noDefaultToken: 'Der Charakter „{name}“ hat kein Standard-Token, daher konnte der AoE nicht erstellt werden.',
      remakeCharacter:
        'Am schnellsten geht es so: Lösche diesen Charakter oder benenne ihn um und starte dann die API-Sandbox neu. SmartAoE erstellt einen neuen mit Token und Fähigkeiten.',
      setDefaultToken:
        'Um dem Charakter selbst ein Standard-Token zu geben, lege das Token auf die Karte und wähle es aus. Bearbeite dann den Charakter und lege das ausgewählte Token als Standard-Token fest.',
      gmToldNoToken:
        'Der AoE konnte nicht erstellt werden: Der Charakter „{name}“ hat kein Standard-Token. Dem SL wurde mitgeteilt, wie sich das beheben lässt.',
      noControlSide: 'Das Steuer-Token hat keine Seite {side} (es hat {count}).',
      noImage:
        'Das Bild des Standard-Tokens von {name} wurde nicht gefunden. Das Bild muss in deine Roll20-Bibliothek hochgeladen sein.',
      unexpected: 'Etwas ist schiefgelaufen: {message}',
      rollsFailed: 'Beim Verarbeiten der Würfe ist etwas schiefgelaufen. Roll20 meldet: {message}',
      jukebox: 'In diesem Spiel gibt es keinen Jukebox-Titel namens {name}.',
      offsetNotNumber: 'Der --offset ist keine Zahl. Schreibe ihn als --offset|x,y in Feldern.',
      offsetRange: 'Der --offset ist zu weit. Schreibe ihn als --offset|x,y in Feldern (höchstens 50).',
      resourceCost: 'Die Kosten bei --resource sind keine Zahl ({value}).',
      turnValue: 'Der Wert für --turnorder ist keine Zahl, daher wird 0 verwendet.',
      turnFormula: 'Die Formel für --turnorder ist keine Zahl, daher wird sie weggelassen.',
      blockedBy: 'Unbekannter Wert für --blockedBy. Verwende walls, "walls, spread" oder none.',
      layer: 'Unbekannter Wert für --aoeLayer. Verwende objects, token, gm oder map.',
      ignore: 'Schreibe --ignore als --ignore|Attributname,Wert.',
      unknownParameter: 'Unbekannter Parameter: --{name}.',
      inlineRoll:
        'Der Inline-Wurf {index} hat kein Ergebnis. Vermutlich hat ein anderer Mod diesen Befehl ohne seine Würfe weitergegeben, wie es !forselected von SelectManager tut. Schreibe den Wurf als <<Formel>> statt [[Formel]], zum Beispiel --damageFormula1|<<8d6>>, damit SmartAoE selbst würfelt.',
    },
    card: {
      target: 'Ziel',
      roll: 'Wurf',
      passFail: 'E/M?',
      damage: 'Schd.',
      dmg: 'Schd.:',
      pass: 'E',
      fail: 'M',
      unnamed: 'Ziel_{n}',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hilfe & Referenz',
      overview: {
        heading: 'Überblick',
        body: 'SmartAoE zeichnet Wirkungsbereiche auf Karten mit Raster und entscheidet einheitlich, welche Felder und Kreaturen darin liegen. Es kann Rettungswürfe würfeln, Schaden anwenden (mit Resistenzen, Anfälligkeiten und Immunitäten), Zustandsmarker setzen und eine Ergebniskarte in den Chat stellen. Dieses Handout ist nur für den SL und wird bei jedem Laden des Mods neu erstellt.',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Wähle das Token des Zauberwirkers, führe `!smartaoe menu` aus und wähle eine Zaubervorlage (oder führe ein eigenes `!smartaoe`-Makro aus; das Makro `AoEGenerator` flüstert ein Menü mit einfachen Formen).',
          'Bewege das Steuer-Token (das Fadenkreuz) zum Zielen; Kegel und Linien verlaufen vom Zauberwirker aus darauf zu.',
          'Wähle das Steuer-Token und führe `!smarttrigger` aus (Token-Aktion Trigger-ALL). Die Rettungswürfe werden gewürfelt und eine Ergebniskarte erscheint im Chat.',
          'Mit `--autoApply|true` werden Schaden und Marker sofort angewendet; sonst nutze die Schaltflächen auf der Karte.',
          'Lösche das Steuer-Token (oder nutze `--instant|true`), um den AoE zu entfernen.',
        ],
      },
      spells: {
        heading: 'Zaubervorlagen',
        intro:
          'Fertige Formen für gängige Flächenzauber und -angriffe aus den Spielerhandbüchern von 2014 und 2024 und aus Tasha’s Cauldron of Everything. Nur Name, Form und Größe sind vorgegeben: Füge Rettungswurf, Schaden und Marker, die dein Spiel braucht, als zusätzliche Parameter hinzu. Die Einstellung Zauberregeln wählt die Liste und die Rasterregel.',
        usage: [
          'Menü: `!smartaoe spells` (füge `2014`, `2024`, `tce` oder `all` für eine andere Liste hinzu) oder das Makro AoESpells, das `!smartaoe spells macro` erstellt.',
          'Ein Zauber: `!smartaoe spell fireball`, gefolgt von deinen eigenen Parametern, zum Beispiel `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Mit ⟳ markierte Zauber erzeugen einen anhaltenden Bereich: Löse ihn mit Trigger-Target (`!smartquery`) für eine Kreatur aus, die ihn betritt oder ihren Zug darin beginnt. Die anderen werden nach dem Auslösen entfernt.',
          'Würfel und Kugeln schweben: Bewege das Steuer-Token, um sie zu platzieren. Ausstrahlungen bewegen sich mit dem Zauberwirker.',
        ],
        colSpell: 'Zauber',
        colShape: 'Form',
        colBooks: 'Bücher',
        colCommand: 'Befehl',
      },
      commands: {
        heading: 'Befehle',
        colCommand: 'Befehl',
        colDesc: 'Beschreibung',
        create: 'Erstellt einen AoE für das gewählte Token (oder --selectedID). Siehe Parameter unten.',
        menu: 'Flüstert das Menü: Zaubervorlagen, Formen, Einstellungen und Hilfe.',
        spells:
          'Flüstert das Menü der Zaubervorlagen; füge 2014, 2024, tce oder all für eine andere Liste hinzu, oder macro, um das Makro AoESpells zu erstellen.',
        spell: 'Erstellt den AoE einer Zaubervorlage für das gewählte Token; zusätzliche Parameter folgen danach.',
        set: 'Zeigt die Einstellungen oder ändert eine davon (nur SL).',
        help: 'Erstellt dieses Hilfe-Handout neu und flüstert einen Link dazu.',
        trigger:
          'Löst den AoE des gewählten Steuer-Tokens (oder den mit der angegebenen ID) auf alles darin aus. Man kann auch eines der AoE-Felder wählen.',
        query:
          'Löst nur die AoEs aus, die das Feld eines Tokens überlappen, z. B. `!smartquery @{target|Choose a Target|token_id}` für Effekte zu Beginn oder Ende eines Zuges.',
        rotate: 'Verschiebt den Ursprung eines Kegels zur nächsten Ecke oder Seite des Zauberwirkers.',
        remove: 'Entfernt alle AoEs und Steuer-Token, die mit dem gewählten Token verknüpft sind.',
        clearCache:
          'Vergisst jede gespeicherte AoE-Verknüpfung im Spiel (Token und Zeichnungen bleiben). Nur verwenden, wenn die Verknüpfungen beschädigt sind.',
        apply: 'Wird von den Anwenden-Schaltflächen der Chat-Karte verwendet. Normalerweise nicht von Hand getippt.',
      },
      params: {
        heading: '!smartaoe-Parameter',
        intro:
          'Bei Parametern spielt Groß- und Kleinschreibung keine Rolle. Ja/Nein-Optionen akzeptieren true/yes/1 und false/no/0.',
        colParameter: 'Parameter',
        colValues: 'Werte',
        colDefault: 'Standard',
        groups: {
          shape: 'Form und Platzierung',
          control: 'Steuer-Token und Aussehen',
          saves: 'Rettungswürfe, Schaden und Marker',
          card: 'Chat-Karte',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, Winkel], PFcone, 5econe; füge ", float" bei Quadraten und Kreisen hinzu, um sie zu lösen',
            def: 'line',
          },
          radius: { values: 'Zahl mit Einheit (30ft, 6u), reine Zahl = Pixel, oder variable', def: 'variable' },
          width: { values: 'Wanddicke (nur wall)', def: '1 Feld' },
          origin: { values: 'center, nearest oder "nearest, face"', def: 'center' },
          offset: { values: 'x-, y-Versatz des Ursprungs vom Zauberwirker, in Rasterfeldern', def: '0, 0' },
          forceIntersection: { values: 'Steuer-Token an Rasterschnittpunkten einrasten', def: 'auto' },
          minArea: { values: 'Anteil (0–1) eines Feldes / Tokens, der bedeckt sein muss', def: '0.01' },
          instant: { values: 'Steuer-Token nach dem Auslösen löschen', def: 'false' },
          affectsCaster: { values: 'der Zauberwirker kann betroffen sein', def: 'false' },
          blockedBy: {
            values:
              'walls (stoppt an Wänden und geschlossenen Türen), "walls, spread" (fließt auch um Ecken) oder none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm oder map (map umgeht das Ebenenproblem in Jumpgate)', def: 'objects' },
          ids: {
            values: 'Token-ID des Zauberwirkers / ID des steuernden Spielers (für Aufrufe aus anderen Mods)',
            def: 'Auswahl',
          },
          controlTokName: {
            values: 'Charakter, dessen Standard-Token verwendet wird, oder self',
            def: 'AoEControlToken',
          },
          controlTokSize: { values: 'Größe in Feldern / Seite eines mehrseitigen Tokens', def: '1 / Standard' },
          isDrawing: { values: 'Zeichnungs-Flag des Steuer-Tokens / Tooltip-Text', def: 'false / keiner' },
          aoeColor: { values: '#RRGGBBAA Füllung / #RRGGBB Umriss, oder player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'Farbe der Rasterlinien (Alpha 00 blendet sie aus) / Umriss ohne Füllung',
            def: '#000000 / false',
          },
          fx: { values: 'Roll20-Effekt <Typ>-<Farbe> auf jedem betroffenen Feld', def: 'keiner' },
          sounds: { values: 'Namen von Jukebox-Titeln', def: 'keine' },
          turnorder: { values: 'Name, Wert, Formel, linked', def: 'linked' },
          dc: {
            values: 'Rettungswurf-SG / 5eSTR…5eCHA oder eine Formel (<<…>> und a{…} würfeln pro Ziel)',
            def: '0 / keine',
          },
          noSave: {
            values:
              'kein Rettungswurf (angenommen, wenn --saveFormula fehlt) / Attributname, Wert, um Charaktere auszulassen',
            def: 'false / keiner',
          },
          damageFormula: {
            values: 'Zahl oder Wurf je Formel; negativ heilt; Formel 2 kann allein verwendet werden',
            def: 'keine',
          },
          damageType: { values: 'Schadensart jeder Formel', def: 'keine' },
          damageSaveRule: { values: 'Rechenoperation bei gelungenem Rettungswurf', def: '*0.5' },
          bar: { values: 'zu ändernde Leiste(n), z. B. 3,1 / ohne die Chat-Schaltflächen anwenden', def: '1 / false' },
          defences: {
            values:
              'Attribute mit den Abwehrwerten des Ziels; AoEs gelten als magisch, daher werden Arten ignoriert, die nur gegen nichtmagische Angriffe widerstanden werden',
            def: 'npc_resistances …',
          },
          rules: { values: 'Rechenoperation für Resistenz / Anfälligkeit (Immunität ist *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'Attributname, Kosten, Alias, Limit: eine Ressource (z. B. ein Zauberplatz), die der Zauberwirker verbraucht. Sie zählt bis 0 herunter oder mit einem Limit (eine Zahl, max oder ein Attribut) bis dorthin hoch. Zauberplätze des 2024-Bogens (lvlN_slots_expended) zählen ohne Limit bis lvlN_slots_total hoch',
            def: 'Kosten 1',
          },
          conditions: {
            values: 'Marker bei misslungenem / gelungenem Rettungswurf (@# fügt eine Zahl hinzu)',
            def: 'keine',
          },
          zeroHP: {
            values: 'Marker, wenn die letzte Leiste 0 erreicht / Token bei 0 entfernen',
            def: 'keiner / false',
          },
          casterCondition: { values: 'Marker auf dem Zauberwirker, oder "Marker, onFail"', def: 'keiner' },
          cardText: { values: 'Kartentitel, Untertitel und Beschreibung (%br% = Zeilenumbruch)', def: 'SmartAoE' },
          hideNames: { values: 'Ziele als Ziel_1, Ziel_2… anzeigen', def: 'false' },
          whisper: { values: 'ganze Karte flüstern / nur die Ergebnisse', def: 'false' },
          chatAvatars: { values: 'false, wenn Chat-Avatare ausgeschaltet sind', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'siehe README',
          },
        },
      },
      examples: {
        heading: 'Beispiele',
        cube: '20-Fuß-Würfel, der frei schwebt',
        cone: '5e-Kegel, der sich um den Zauberwirker dreht',
        fireball: 'Fireball: GES-Rettungswurf, halber Schaden, Marker bei 0 TP',
        healing: 'Heilung ohne Rettungswurf',
      },
      grid: {
        heading: 'Rasterregeln nach Spielsystem',
        intro:
          'Zwei Einstellungen entscheiden, welche Felder und Kreaturen ein AoE trifft: `--minGridArea` (wie viel eines Feldes bedeckt sein muss, damit es zählt) und `--minTokArea` (wie viel eines Tokens in den gezählten Feldern liegen muss). Beide stehen standardmäßig auf `0.01`, also zählt fast jede Überlappung. Stelle sie passend zu den Regeln deines Spiels ein:',
        colRules: 'Regeln',
        colSettings: 'Einstellungen',
        rows: [
          [
            'D&D 5e 2024: Ein Bereich, der mindestens ein halbes Feld bedeckt, betrifft das ganze Feld',
            '`--minGridArea|0.5`; Kegel mit `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Spielleiterhandbuch: Die Halbes-Feld-Regel gilt für kreisförmige Bereiche (Kugeln, Zylinder)',
            '`--minGridArea|0.5` bei Kreisen; die Standardwerte bei anderen Formen',
          ],
          [
            'D&D 5e 2014, Schablonenmethode aus Xanathars Ratgeber für alles: Ein Feld zählt, wenn irgendein Teil davon unter der Schablone liegt',
            'Die Standardwerte (`0.01` / `0.01`); Kegel mit `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: Explosionen und Kegel beginnen an einem Rasterschnittpunkt, jede zweite Diagonale zählt doppelt, und ein Feld liegt im Bereich, wenn seine ferne Kante darin liegt',
            '`--aoeType|PFcircle, float` oder `PFcone` mit `--forceIntersection|1` (prüft die fernste Ecke jedes Feldes)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: Explosionen beginnen an einer Rasterecke und werden wie Bewegung gemessen; eine Kreatur wird getroffen, wenn irgendein Feld ihres Raums im Bereich liegt',
            '`PFcircle` mit `--forceIntersection|1` für Explosionen, `PFcone` für Kegel, `line` für Linien; lass `--minTokArea` auf `0.01`. Ausstrahlungen (von den Seiten des Raums einer Kreatur) werden nicht exakt nachgebildet: Ein `PFcircle` vom Mittelpunkt einer mittelgroßen Kreatur kommt dem am nächsten',
          ],
          [
            'Schablonen, bei denen jede Kreatur betroffen ist, die die Schablone berührt',
            'Die Standardwerte (`0.01` / `0.01`)',
          ],
          [
            'Ein Feld zählt nur, wenn sein Mittelpunkt im Bereich liegt',
            'Keine exakte Einstellung; `--minGridArea|0.5` kommt dem bei Kreisen am nächsten',
          ],
        ],
        ruling:
          '**Die gezeichneten Felder entscheiden.** SmartAoE berechnet, wie viel jedes Feldes die Form bedeckt, und zeichnet nur die Felder, die zählen. So gibt es keinen Schablonenrand, den man nach Augenmaß beurteilen müsste, egal welche Regel du verwendest.',
        size: '**Kreaturengröße.** Treffer werden nach Feldern entschieden, nicht danach, wie viel einer Kreatur der Bereich bedeckt. Ein Token wird getroffen, wenn mindestens `--minTokArea` davon in gezählten Feldern liegt. Mit dem Standardwert `0.01` wird eine winzige Kreatur in einem gezählten Feld getroffen, egal wie klein ihr Token ist, und ein Token, das über mehrere Felder reicht, wird getroffen, wenn irgendein Teil davon in einem gezählten Feld liegt. Erhöhe `--minTokArea` (z. B. `0.5`) nur, wenn deine Runde möchte, dass der Großteil des Raums einer Kreatur innerhalb liegt.',
        note: 'SmartAoE braucht eine Seite mit Raster. Dies sind Richtwerte: Prüfe dein Regelbuch, denn viele Runden handhaben Wirkungsbereiche mit Hausregeln.',
      },
      integration: {
        heading: 'Andere Mods',
        body: 'Mods können mit `SmartAoE.ObserveTokenChange(fn)` auf Token-Änderungen durch SmartAoE reagieren und mit `SmartAoE.ZeroHPMarkers()` die verwendeten 0-TP-Marker auslesen. HealthColors nutzt beides.',
      },
      tips: {
        heading: 'Tipps und bekannte Einschränkungen',
        rows: [
          [
            'Ebenen in Jumpgate',
            'In Jumpgate können die AoE-Felder Token verdecken (ein Roll20-Problem). Füge `--aoeLayer|map` hinzu oder lade den Browser neu. Ein Klick auf das Steuer-Token wählt eventuell stattdessen ein Feld aus; Trigger funktioniert trotzdem.',
          ],
          [
            'Mitgeführte Quadrate und Kreise',
            'Quadrate und Kreise mit festem Radius ohne `float` passen nur zu Zauberwirkern, die ein Feld groß sind.',
          ],
          [
            'Linienlängen',
            'Linien nutzen die echte Entfernung, daher sind Diagonalen kürzer als beim Abzählen auf dem 5e-Raster. Lass `--radius` weg und platziere das Token von Hand, um genau abzuzählen.',
          ],
          [
            'Aufruf aus anderen Mods',
            'Übergib `--selectedID` und `--playerID`, oder installiere SelectManager und führe einmal `!smconfig +playerid` aus.',
          ],
          [
            '!forselected und Inline-Würfe',
            'SelectManagers `!forselected` verwirft Inline-Würfe, also schreibe Würfe als `<<…>>` statt `[[…]]`, z. B. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-Bögen (Beacon)',
            'Verwende die Mod Script Sandbox v1.5. Rettungswürfe, Schadensart-Attribute, `--ignore` und `--resource` lesen den 2024-Bogen; Zauberplätze (`lvlN_slots_expended`) zählen bis `lvlN_slots_total` hoch. Magieresistenz kommt von einem gleichnamigen Merkmal.',
          ],
          [
            'Kein Standard-Token',
            'Der Charakter `AoEControlToken` braucht ein Standard-Token. Wenn eine Meldung sagt, dass er keines hat, lösche ihn oder benenne ihn um und starte die API-Sandbox neu: SmartAoE erstellt einen neuen.',
          ],
          [
            'Veraltete Verknüpfungen',
            'Wenn AoEs nicht mehr zur Karte passen (z. B. nach dem Kopieren von Seiten), führe `!smartclearcache` aus.',
          ],
        ],
      },
      settings: {
        heading: 'Einstellungen',
        intro: 'Ändere sie mit `!smartaoe set` oder auf der Seite des Mods im Bildschirm API Scripts.',
        colKey: 'Einstellung',
        colName: 'Name',
        colDesc: 'Beschreibung',
      },
      languages: {
        heading: 'Sprachen',
        body: 'Die Menüs, Meldungen und Chat-Karten von SmartAoE sowie dieses Handout können in diesen Sprachen angezeigt werden. Zaubernamen und --parameters bleiben auf Englisch.',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenbezeichnung',
      },
      credits: {
        heading: 'Mitwirkende',
        original: 'Ursprünglicher Autor:',
        maintainer: 'Gepflegt von',
      },
      footer: 'Vollständige Dokumentation: wiki.roll20.net/SmartAoE',
    },
  };

  // Greek text for SmartAoE (translated from en-US).
  const TRANSLATION$d = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Ρυθμίσεις SmartAoE',
      spells: 'Πρότυπα ξορκιών',
      spell: '{name}',
      macro: 'Μακροεντολή προτύπων ξορκιών',
    },
    welcome: {
      body: 'Το **SmartAoE {version}** είναι έτοιμο. Επιλέξτε το πιόνι του μάγου και διαλέξτε ένα πρότυπο ξορκιού, ή ανοίξτε το φυλλάδιο Βοήθειας για όλες τις επιλογές.',
    },
    ready: {
      body: 'Το **SmartAoE {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το API sandbox, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    buttons: {
      menu: 'Μενού',
      help: 'Βοήθεια',
      settings: 'Ρυθμίσεις',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      spells: 'Πρότυπα ξορκιών',
      generator: 'Μενού σχημάτων',
      macro: 'Δημιουργία μακροεντολής',
      clearCache: 'Διαγραφή συνδέσεων AoE',
      allBooks: 'Όλα τα βιβλία',
      rules2014: 'Λίστα 2014',
      rules2024: 'Λίστα 2024',
    },
    values: {
      on: 'Ενεργό',
      off: 'Ανενεργό',
    },
    menu: {
      body: 'Επιλέξτε πρώτα το πιόνι του μάγου και μετά διαλέξτε τι θα σχεδιαστεί.',
      tools: 'Εργαλεία',
      clearConfirm: 'Γράψτε YES για να ξεχαστούν όλες οι συνδέσεις AoE',
    },
    shapesMenu: {
      body: 'Επιλέξτε πρώτα το πιόνι του μάγου και μετά ένα σχήμα και μέγεθος.',
      atRange: 'Από απόσταση',
      fromCaster: 'Από τον μάγο',
      square: 'Τετράγωνο / κύβος',
      circle: 'Κύκλος / σφαίρα',
      pfCircle: 'Κύκλος / σφαίρα PF',
      line: 'Γραμμή',
      cone: 'Κώνος (ζητά τη γωνία)',
      cone5e: 'Κώνος 5e',
      conePF: 'Κώνος PF',
      variable: 'Άλλο',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Γλώσσα',
        desc: 'Γλώσσα για μενού, μηνύματα, κάρτες συνομιλίας και το φυλλάδιο Βοήθειας.',
      },
      spellRules: {
        label: 'Κανόνες ξορκιών',
        desc: 'Ποιο Player’s Handbook ακολουθούν τα πρότυπα ξορκιών: η λίστα ξορκιών, τα μεγέθη που άλλαξαν και ο κανόνας πλέγματος (2024: ένα τετράγωνο μετράει όταν καλύπτεται τουλάχιστον κατά το μισό· 2014: ο ίδιος κανόνας μόνο για κυκλικές περιοχές).',
        options: {
          2014: 'Κανόνες 2014',
          2024: 'Κανόνες 2024',
        },
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας στη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με κουμπιά Μενού, Βοήθειας και Ρυθμίσεων κάθε φορά που ξεκινά το API sandbox.',
      },
    },
    spells: {
      intro:
        'Επιλέξτε το πιόνι του μάγου και μετά κάντε κλικ σε ένα ξόρκι. Τα ξόρκια με ⟳ διαρκούν: ενεργοποιήστε τα για ένα πλάσμα με το Trigger-Target.',
      listFor: 'Εμφανίζονται: {list}.',
      lists: {
        2014: 'Player’s Handbook 2014 και Tasha’s',
        2024: 'Player’s Handbook 2024 και Tasha’s',
        all: 'όλα τα βιβλία',
      },
      extra:
        'Προσθέστε ρίψη σωτηρίας, ζημιά και σημάδια βάζοντας --parameters μετά το όνομα, για παράδειγμα: {example}',
      unknown:
        'Δεν υπάρχει πρότυπο ξορκιού με όνομα «{name}». Ανοίξτε το μενού προτύπων ξορκιών για να δείτε τη λίστα.',
      macroMade:
        'Η μακροεντολή {macro} είναι έτοιμη: ανοίγει το μενού προτύπων ξορκιών. Τσεκάρετε το «In Bar» στη μακροεντολή για να εμφανίζεται.',
      macroUpdated: 'Η μακροεντολή {macro} ενημερώθηκε.',
      shapes: {
        sphere: 'ακτίνα {size} ft',
        cube: 'κύβος {size} ft',
        cone: 'κώνος {size} ft',
        line: 'γραμμή {size} ft',
        wideLine: 'γραμμή {size} ft, πλάτος {width} ft',
        emanation: '{size} ft γύρω από τον μάγο',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Άνοιγμα του φυλλαδίου βοήθειας του SmartAoE',
      helpMissing: 'Δεν ήταν δυνατή η δημιουργία του φυλλαδίου βοήθειας· δείτε την κονσόλα του API.',
      cacheCleared:
        'Η cache του SmartAoE καθαρίστηκε και όλα τα AoE αποσυνδέθηκαν. Όσα AoE βρίσκονται ακόμη στον χάρτη πρέπει να διαγραφούν με το χέρι.',
      characterMade:
        'Το SmartAoE δημιούργησε τον χαρακτήρα {name} (με προεπιλεγμένο πιόνι και ικανότητες) για χρήση ως πιόνι ελέγχου.',
      macroMade:
        'Το SmartAoE δημιούργησε τη μακροεντολή συλλογής {name}. Ίσως θέλετε να περιορίσετε τις επιλογές της ώστε να ταιριάζουν στο σύστημα του παιχνιδιού σας.',
      macroFailed: 'Το SmartAoE δεν μπόρεσε να δημιουργήσει τη μακροεντολή συλλογής {name}.',
      damageApplied: 'Ο/Η {name} δέχτηκε {amount} ζημιά',
      healed: 'Ο/Η {name} θεραπεύτηκε κατά {amount}',
      healedMax: 'Ο/Η {name} θεραπεύτηκε κατά {amount} (στο μέγιστο)',
      resourceSpentUp: '{alias}: χρησιμοποιήθηκαν {cost}. Τώρα έχουν χρησιμοποιηθεί {value} από {limit}.',
      resourceSpentDown: '{alias}: μειώθηκε κατά {cost}. Τρέχουσα τιμή = {value}',
      coneWidth: 'Δεν ήταν δυνατός ο υπολογισμός του πλάτους του κώνου, οπότε χρησιμοποιείται κώνος 90°.',
      playerColour:
        'Δεν ήταν δυνατή η χρήση του χρώματος του παίκτη για το {key}, οπότε χρησιμοποιείται το προεπιλεγμένο χρώμα.',
      gridlessUnits:
        'Μονάδες «u» σε χάρτη χωρίς πλέγμα: η ακτίνα υπολογίζεται σε pixel και πιθανότατα θα είναι πολύ μικρότερη από το αναμενόμενο.',
      moveFirst: 'Μετακινήστε το πιόνι ελέγχου του AoE για να σχεδιαστεί η περιοχή πριν την ενεργοποιήσετε.',
    },
    errors: {
      gmOnly: 'Μόνο ο GM μπορεί να το κάνει αυτό.',
      badSetting: 'Το «{value}» δεν είναι έγκυρη τιμή για τη ρύθμιση {key}.',
      badSettingHint: 'Ανοίξτε τις Ρυθμίσεις και διαλέξτε μια τιμή από τη λίστα.',
      selectToken: 'Επιλέξτε ένα πιόνι ή δώστε ένα id πιονιού για να συνεχίσετε.',
      selectCaster: 'Επιλέξτε το πιόνι του μάγου ή δώστε το id του με --selectedID.',
      selectTokenToPing: 'Επιλέξτε ένα πιόνι ή δώστε το id του για να το επισημάνετε (ping).',
      selectTokenToRotate: 'Επιλέξτε ένα πιόνι για να συνεχίσετε.',
      selectControlToken: 'Επιλέξτε ένα πιόνι ελέγχου AoE (ή τον μάγο του) για ενεργοποίηση, ή δώστε το id του.',
      notAnAoE: 'Αυτό το πιόνι δεν ανήκει σε κάποιο SmartAoE. Επιλέξτε ένα πιόνι ελέγχου AoE (ή τον μάγο του).',
      noToken: 'Δεν υπάρχει πιόνι με id {id}.',
      noTokenMaybeDeleted: 'Δεν υπάρχει πιόνι με id {id}. Ίσως έχει διαγραφεί ή το id είναι λάθος.',
      apiNeedsIds: 'Όταν το SmartAoE καλείται από άλλο Mod, πρέπει να δίνονται και το --selectedID και το --playerID.',
      noOrigin:
        'Δεν βρέθηκε ο μάγος από το --selectedID. Αν δόθηκε id χαρακτήρα, ελέγξτε σε ποια σελίδα βρίσκεται η κορδέλα των παικτών.',
      resourceMissing: 'Ο πόρος «{name}» δεν βρέθηκε.',
      resourceNotNumber: 'Η τρέχουσα τιμή του {name} δεν είναι αριθμός ({value}).',
      resourceLimit: 'Το όριο για το {alias} («{limit}») δεν βρέθηκε ή δεν είναι αριθμός{shown}.',
      resourceWrite:
        'Δεν ήταν δυνατή η ενημέρωση του {alias} («{name}») στο φύλλο, οπότε το AoE δεν δημιουργήθηκε. Ίσως το φύλλο δεν επιτρέπει σε Mods να το αλλάξουν.',
      notEnoughUp: 'Δεν αρκεί το {alias}! {alias} σε χρήση = {current} από {limit}, κόστος = {cost}',
      notEnoughDown: 'Δεν αρκεί το {alias}! Τρέχον {alias} = {current}, κόστος = {cost}',
      createFailed: 'Το Roll20 δεν μπόρεσε να δημιουργήσει το σχέδιο του AoE, οπότε το AoE δεν δημιουργήθηκε.',
      offMap: 'Το --offset που δόθηκε θα έβγαζε το πιόνι ελέγχου έξω από τον χάρτη.',
      selfShape:
        'Μόνο ένας αιωρούμενος κύκλος ή τετράγωνο με ορισμένη ακτίνα μπορεί να χρησιμοποιήσει το --controlTokName|self (για παράδειγμα --aoeType|circle, float με --radius|15ft).',
      noControlCharacter: 'Ο χαρακτήρας «{name}» πρέπει να υπάρχει στο journal με προεπιλεγμένο πιόνι.',
      noDefaultToken: 'Ο χαρακτήρας «{name}» δεν έχει προεπιλεγμένο πιόνι, οπότε το AoE δεν μπόρεσε να δημιουργηθεί.',
      remakeCharacter:
        'Η πιο γρήγορη λύση είναι να διαγράψετε ή να μετονομάσετε αυτόν τον χαρακτήρα και μετά να επανεκκινήσετε το API sandbox: το SmartAoE θα δημιουργήσει έναν νέο, με το πιόνι και τις ικανότητές του.',
      setDefaultToken:
        'Για να ορίσετε εσείς προεπιλεγμένο πιόνι στον χαρακτήρα, βάλτε το πιόνι στον χάρτη και επιλέξτε το, μετά επεξεργαστείτε τον χαρακτήρα και ορίστε το επιλεγμένο πιόνι ως προεπιλεγμένο.',
      gmToldNoToken:
        'Το AoE δεν μπόρεσε να δημιουργηθεί: ο χαρακτήρας «{name}» δεν έχει προεπιλεγμένο πιόνι. Ο GM έχει ενημερωθεί για το πώς να το διορθώσει.',
      noControlSide: 'Το πιόνι ελέγχου δεν έχει πλευρά {side} (έχει {count}).',
      noImage:
        'Δεν βρέθηκε η εικόνα του προεπιλεγμένου πιονιού του {name}. Η εικόνα πρέπει να έχει ανέβει στη βιβλιοθήκη σας στο Roll20.',
      unexpected: 'Κάτι πήγε στραβά: {message}',
      rollsFailed: 'Κάτι πήγε στραβά κατά την επεξεργασία των ρίψεων. Το Roll20 απάντησε: {message}',
      jukebox: 'Δεν υπάρχει κομμάτι jukebox με όνομα {name} σε αυτό το παιχνίδι.',
      offsetNotNumber: 'Το --offset δεν είναι αριθμός. Γράψτε το ως --offset|x,y σε τετράγωνα.',
      offsetRange: 'Το --offset είναι πολύ μακριά. Γράψτε το ως --offset|x,y σε τετράγωνα (το πολύ 50).',
      resourceCost: 'Το κόστος του --resource δεν είναι αριθμός ({value}).',
      turnValue: 'Η τιμή του --turnorder δεν είναι αριθμός, οπότε χρησιμοποιείται το 0.',
      turnFormula: 'Ο τύπος του --turnorder δεν είναι αριθμός, οπότε παραλείπεται.',
      blockedBy: 'Άγνωστη τιμή για το --blockedBy. Χρησιμοποιήστε walls, "walls, spread" ή none.',
      layer: 'Άγνωστη τιμή για το --aoeLayer. Χρησιμοποιήστε objects, token, gm ή map.',
      ignore: 'Γράψτε το --ignore ως --ignore|attributeName,value.',
      unknownParameter: 'Άγνωστη παράμετρος: --{name}.',
      inlineRoll:
        'Η ενσωματωμένη ρίψη {index} δεν έχει αποτέλεσμα. Πιθανότατα άλλο Mod προώθησε αυτή την εντολή χωρίς τις ρίψεις της, όπως κάνει το !forselected του SelectManager. Γράψτε τη ρίψη ως <<formula>> αντί για [[formula]], για παράδειγμα --damageFormula1|<<8d6>>, ώστε το SmartAoE να τη ρίξει μόνο του.',
    },
    card: {
      target: 'Στόχος',
      roll: 'Ρίψη',
      passFail: 'Ε/Α;',
      damage: 'Ζημ.',
      dmg: 'Ζημ.:',
      pass: 'Ε',
      fail: 'Α',
      unnamed: 'Στόχος_{n}',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Βοήθεια και αναφορά',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το SmartAoE σχεδιάζει περιοχές επίδρασης σε χάρτες με πλέγμα και αποφασίζει με συνέπεια ποια τετράγωνα και πλάσματα βρίσκονται μέσα. Μπορεί να ρίξει ρίψεις σωτηρίας, να εφαρμόσει ζημιά (με αντιστάσεις, ευπάθειες και ανοσίες), να προσθέσει σημάδια καταστάσεων και να δημοσιεύσει κάρτα αποτελεσμάτων. Αυτό το φυλλάδιο είναι μόνο για τον GM και ξαναφτιάχνεται κάθε φορά που φορτώνει το Mod.',
      },
      quickStart: {
        heading: 'Γρήγορη εκκίνηση',
        steps: [
          'Επιλέξτε το πιόνι του μάγου και τρέξτε `!smartaoe menu`, μετά διαλέξτε ένα πρότυπο ξορκιού (ή τρέξτε μια δική σας μακροεντολή `!smartaoe`· η μακροεντολή `AoEGenerator` ψιθυρίζει ένα μενού με απλά σχήματα).',
          'Μετακινήστε το πιόνι ελέγχου (το στόχαστρο) για να σημαδέψετε· οι κώνοι και οι γραμμές ξεκινούν από τον μάγο και κατευθύνονται προς αυτό.',
          'Επιλέξτε το πιόνι ελέγχου και τρέξτε `!smarttrigger` (ενέργεια πιονιού Trigger-ALL). Γίνονται οι ρίψεις σωτηρίας και δημοσιεύεται κάρτα αποτελεσμάτων.',
          'Με `--autoApply|true` η ζημιά και τα σημάδια εφαρμόζονται αμέσως· αλλιώς χρησιμοποιήστε τα κουμπιά της κάρτας.',
          'Διαγράψτε το πιόνι ελέγχου (ή χρησιμοποιήστε `--instant|true`) για να αφαιρέσετε το AoE.',
        ],
      },
      spells: {
        heading: 'Πρότυπα ξορκιών',
        intro:
          'Έτοιμα σχήματα για συνηθισμένα ξόρκια και επιθέσεις περιοχής από τα Player’s Handbook του 2014 και του 2024 και το Tasha’s Cauldron of Everything. Δίνονται μόνο το όνομα, το σχήμα και το μέγεθος: προσθέστε τη ρίψη σωτηρίας, τη ζημιά και τα σημάδια που χρειάζεται το παιχνίδι σας ως επιπλέον παραμέτρους. Η ρύθμιση Κανόνες ξορκιών επιλέγει τη λίστα και τον κανόνα πλέγματος.',
        usage: [
          'Μενού: `!smartaoe spells` (προσθέστε `2014`, `2024`, `tce` ή `all` για άλλη λίστα), ή η μακροεντολή AoESpells που δημιουργεί το `!smartaoe spells macro`.',
          'Ένα ξόρκι: `!smartaoe spell fireball`, με τις δικές σας παραμέτρους μετά, για παράδειγμα `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Τα ξόρκια με ⟳ δημιουργούν περιοχή που διαρκεί: ενεργοποιήστε την για ένα πλάσμα που μπαίνει σε αυτήν ή ξεκινά τη σειρά του μέσα σε αυτήν με το Trigger-Target (`!smartquery`). Τα υπόλοιπα αφαιρούνται μόλις ενεργοποιηθούν.',
          'Οι κύβοι και οι σφαίρες αιωρούνται: μετακινήστε το πιόνι ελέγχου για να τους τοποθετήσετε. Οι εκπομπές (emanations) κινούνται μαζί με τον μάγο.',
        ],
        colSpell: 'Ξόρκι',
        colShape: 'Σχήμα',
        colBooks: 'Βιβλία',
        colCommand: 'Εντολή',
      },
      commands: {
        heading: 'Εντολές',
        colCommand: 'Εντολή',
        colDesc: 'Περιγραφή',
        create: 'Δημιουργεί ένα AoE για το επιλεγμένο πιόνι (ή το --selectedID). Δείτε τις Παραμέτρους παρακάτω.',
        menu: 'Ψιθυρίζει το μενού: πρότυπα ξορκιών, σχήματα, ρυθμίσεις και βοήθεια.',
        spells:
          'Ψιθυρίζει το μενού προτύπων ξορκιών· προσθέστε 2014, 2024, tce ή all για άλλη λίστα, ή macro για να δημιουργηθεί η μακροεντολή AoESpells.',
        spell: 'Δημιουργεί το AoE ενός προτύπου ξορκιού για το επιλεγμένο πιόνι· οι επιπλέον παράμετροι μπαίνουν μετά.',
        set: 'Εμφανίζει τις ρυθμίσεις ή αλλάζει μία (μόνο ο GM).',
        help: 'Ξαναφτιάχνει αυτό το φυλλάδιο βοήθειας και ψιθυρίζει έναν σύνδεσμο προς αυτό.',
        trigger:
          'Ενεργοποιεί το AoE του επιλεγμένου πιονιού ελέγχου (ή αυτού με το δοσμένο id) σε ό,τι βρίσκεται μέσα του. Λειτουργεί και η επιλογή ενός από τα τετράγωνα του AoE.',
        query:
          'Ενεργοποιεί μόνο τα AoE που επικαλύπτουν το τετράγωνο ενός πιονιού, π.χ. `!smartquery @{target|Choose a Target|token_id}` για επιδράσεις στην αρχή/στο τέλος της σειράς.',
        rotate: 'Μετακινεί την αφετηρία ενός κώνου στην επόμενη γωνία ή πλευρά του μάγου.',
        remove: 'Αφαιρεί όλα τα AoE και τα πιόνια ελέγχου που συνδέονται με το επιλεγμένο πιόνι.',
        clearCache:
          'Ξεχνά κάθε αποθηκευμένη σύνδεση AoE στο παιχνίδι (τα πιόνια και τα σχέδια μένουν). Χρησιμοποιήστε το μόνο αν οι συνδέσεις έχουν αλλοιωθεί.',
        apply:
          'Χρησιμοποιείται από τα κουμπιά εφαρμογής της κάρτας συνομιλίας. Συνήθως δεν πληκτρολογείται με το χέρι.',
      },
      params: {
        heading: 'Παράμετροι του !smartaoe',
        intro:
          'Οι παράμετροι δεν κάνουν διάκριση πεζών-κεφαλαίων. Οι επιλογές ναι/όχι δέχονται true/yes/1 και false/no/0.',
        colParameter: 'Παράμετρος',
        colValues: 'Τιμές',
        colDefault: 'Προεπιλογή',
        groups: {
          shape: 'Σχήμα και τοποθέτηση',
          control: 'Πιόνι ελέγχου και εμφάνιση',
          saves: 'Ρίψεις σωτηρίας, ζημιά και σημάδια',
          card: 'Κάρτα συνομιλίας',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, γωνία], PFcone, 5econe· προσθέστε ", float" σε τετράγωνα και κύκλους για να αποσπαστούν',
            def: 'line',
          },
          radius: { values: 'αριθμός με μονάδες (30ft, 6u), σκέτος αριθμός = pixel, ή variable', def: 'variable' },
          width: { values: 'πάχος τοίχου (μόνο για wall)', def: '1 τετράγωνο' },
          origin: { values: 'center, nearest, ή "nearest, face"', def: 'center' },
          offset: { values: 'μετατόπιση x, y της αφετηρίας από τον μάγο, σε τετράγωνα πλέγματος', def: '0, 0' },
          forceIntersection: { values: 'κούμπωμα του πιονιού ελέγχου στις διασταυρώσεις του πλέγματος', def: 'auto' },
          minArea: { values: 'κλάσμα (0–1) ενός τετραγώνου / πιονιού που πρέπει να καλύπτεται', def: '0.01' },
          instant: { values: 'διαγραφή του πιονιού ελέγχου μόλις ενεργοποιηθεί', def: 'false' },
          affectsCaster: { values: 'ο μάγος μπορεί να επηρεαστεί', def: 'false' },
          blockedBy: {
            values:
              'walls (σταματά σε τοίχους και κλειστές πόρτες), "walls, spread" (επίσης στρίβει γύρω από γωνίες) ή none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm ή map (το map αποφεύγει το πρόβλημα στρώσεων του Jumpgate)',
            def: 'objects',
          },
          ids: {
            values: 'id του πιονιού του μάγου / id του παίκτη που ελέγχει (για κλήσεις από άλλα Mods)',
            def: 'επιλογή',
          },
          controlTokName: {
            values: 'χαρακτήρας του οποίου χρησιμοποιείται το προεπιλεγμένο πιόνι, ή self',
            def: 'AoEControlToken',
          },
          controlTokSize: { values: 'μέγεθος σε τετράγωνα / πλευρά πιονιού πολλών πλευρών', def: '1 / προεπιλογή' },
          isDrawing: { values: 'σημαία σχεδίου του πιονιού ελέγχου / κείμενο tooltip', def: 'false / κανένα' },
          aoeColor: { values: '#RRGGBBAA γέμισμα / #RRGGBB περίγραμμα, ή player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'χρώμα γραμμών πλέγματος (το alpha 00 τις κρύβει) / περίγραμμα χωρίς γέμισμα',
            def: '#000000 / false',
          },
          fx: { values: 'εφέ Roll20 <τύπος>-<χρώμα> σε κάθε επηρεαζόμενο τετράγωνο', def: 'κανένα' },
          sounds: { values: 'ονόματα κομματιών jukebox', def: 'κανένα' },
          turnorder: { values: 'όνομα, τιμή, τύπος, linked', def: 'linked' },
          dc: {
            values: 'DC ρίψης σωτηρίας / 5eSTR…5eCHA ή τύπος (τα <<…>> και a{…} ρίχνονται ανά στόχο)',
            def: '0 / κανένα',
          },
          noSave: {
            values:
              'χωρίς ρίψη σωτηρίας (εννοείται όταν δεν υπάρχει --saveFormula) / attrName, value για να εξαιρεθούν χαρακτήρες',
            def: 'false / κανένα',
          },
          damageFormula: {
            values: 'αριθμός ή ρίψη για το καθένα· το αρνητικό θεραπεύει· ο τύπος 2 μπορεί να χρησιμοποιηθεί μόνος',
            def: 'κανένα',
          },
          damageType: { values: 'τύπος ζημιάς κάθε τύπου', def: 'κανένα' },
          damageSaveRule: { values: 'πράξη σε επιτυχημένη ρίψη σωτηρίας', def: '*0.5' },
          bar: {
            values: 'μπάρα(-ες) που αλλάζει, π.χ. 3,1 / εφαρμογή χωρίς τα κουμπιά της συνομιλίας',
            def: '1 / false',
          },
          defences: {
            values:
              'χαρακτηριστικά που καταγράφουν τις άμυνες του στόχου· τα AoE μετράνε ως μαγικά, οπότε αγνοούνται οι αντιστάσεις που ισχύουν μόνο απέναντι σε μη μαγικές επιθέσεις',
            def: 'npc_resistances …',
          },
          rules: { values: 'πράξη για αντίσταση / ευπάθεια (η ανοσία είναι *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: ένας πόρος (π.χ. θέση ξορκιού) που ξοδεύει ο μάγος. Μετράει αντίστροφα ως το 0, ή με όριο (αριθμό, max ή χαρακτηριστικό) μετράει προς τα πάνω ως αυτό. Οι θέσεις ξορκιών του φύλλου 2024 (lvlN_slots_expended) μετράνε ως το lvlN_slots_total χωρίς όριο',
            def: 'κόστος 1',
          },
          conditions: {
            values: 'σημάδι(-α) σε αποτυχημένη / επιτυχημένη ρίψη σωτηρίας (το @# προσθέτει αριθμό)',
            def: 'κανένα',
          },
          zeroHP: {
            values: 'σημάδι όταν η τελευταία μπάρα φτάσει στο 0 / αφαίρεση του πιονιού στο 0',
            def: 'κανένα / false',
          },
          casterCondition: { values: 'σημάδι στον μάγο, ή "marker, onFail"', def: 'κανένα' },
          cardText: { values: 'τίτλος κάρτας, υπότιτλοι και περιγραφή (%br% = αλλαγή γραμμής)', def: 'SmartAoE' },
          hideNames: { values: 'εμφάνιση στόχων ως Target_1, Target_2…', def: 'false' },
          whisper: { values: 'ψίθυρος ολόκληρης της κάρτας / μόνο των αποτελεσμάτων', def: 'false' },
          chatAvatars: { values: 'false αν τα avatar της συνομιλίας είναι απενεργοποιημένα', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'δείτε το README',
          },
        },
      },
      examples: {
        heading: 'Παραδείγματα',
        cube: 'Κύβος 20 ft που αιωρείται ελεύθερα',
        cone: 'Κώνος 5e που περιστρέφεται γύρω από τον μάγο',
        fireball: 'Fireball: ρίψη σωτηρίας DEX, μισή ζημιά, σημάδι στα 0 HP',
        healing: 'Θεραπεία χωρίς ρίψη σωτηρίας',
      },
      grid: {
        heading: 'Κανόνες πλέγματος ανά σύστημα παιχνιδιού',
        intro:
          'Δύο ρυθμίσεις αποφασίζουν ποια τετράγωνα και πλάσματα πλήττει ένα AoE: το `--minGridArea` (πόσο από ένα τετράγωνο πρέπει να καλύπτεται για να μετρήσει) και το `--minTokArea` (πόσο από ένα πιόνι πρέπει να βρίσκεται στα τετράγωνα που μετράνε). Και τα δύο έχουν προεπιλογή `0.01`, οπότε σχεδόν οποιαδήποτε επικάλυψη μετράει. Ρυθμίστε τα σύμφωνα με τους κανόνες του παιχνιδιού σας:',
        colRules: 'Κανόνες',
        colSettings: 'Ρυθμίσεις',
        rows: [
          [
            'D&D 5e 2024: μια περιοχή που καλύπτει τουλάχιστον το μισό τετράγωνο επηρεάζει ολόκληρο το τετράγωνο',
            '`--minGridArea|0.5`· κώνοι με `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: ο κανόνας του μισού τετραγώνου δίνεται για κυκλικές περιοχές (σφαίρες, κύλινδροι)',
            '`--minGridArea|0.5` σε κύκλους· οι προεπιλογές στα άλλα σχήματα',
          ],
          [
            'D&D 5e 2014, μέθοδος προτύπου του Xanathar’s: ένα τετράγωνο μετράει αν οποιοδήποτε μέρος του βρίσκεται κάτω από το πρότυπο',
            'Οι προεπιλογές (`0.01` / `0.01`)· κώνοι με `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: οι εκρήξεις και οι κώνοι ξεκινούν από διασταύρωση του πλέγματος, κάθε δεύτερη διαγώνιος μετράει διπλή, και ένα τετράγωνο είναι στην περιοχή αν η μακρινή του άκρη είναι',
            '`--aoeType|PFcircle, float` ή `PFcone` με `--forceIntersection|1` (ελέγχει την πιο μακρινή γωνία κάθε τετραγώνου)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: οι εκρήξεις ξεκινούν από γωνία του πλέγματος και μετριούνται όπως η κίνηση· ένα πλάσμα πλήττεται αν οποιοδήποτε τετράγωνο του χώρου του είναι στην περιοχή',
            '`PFcircle` με `--forceIntersection|1` για εκρήξεις, `PFcone` για κώνους, `line` για γραμμές· κρατήστε το `--minTokArea` στο `0.01`. Οι εκπομπές (από τις πλευρές του χώρου ενός πλάσματος) δεν αναπαριστώνται ακριβώς: ένα `PFcircle` από το κέντρο ενός Μεσαίου πλάσματος είναι το πιο κοντινό',
          ],
          ['Πρότυπα όπου επηρεάζεται κάθε πλάσμα που αγγίζει το πρότυπο', 'Οι προεπιλογές (`0.01` / `0.01`)'],
          [
            'Ένα τετράγωνο μετράει μόνο αν το κέντρο του είναι στην περιοχή',
            'Δεν υπάρχει ακριβής ρύθμιση· το `--minGridArea|0.5` είναι το πιο κοντινό για κύκλους',
          ],
        ],
        ruling:
          '**Μετράνε τα σχεδιασμένα τετράγωνα.** Το SmartAoE υπολογίζει πόσο από κάθε τετράγωνο καλύπτει το σχήμα και σχεδιάζει μόνο τα τετράγωνα που μετράνε, οπότε δεν υπάρχει άκρη προτύπου να κρίνετε με το μάτι, όποιον κανόνα κι αν χρησιμοποιείτε.',
        size: '**Μέγεθος πλάσματος.** Τα χτυπήματα αποφασίζονται με βάση τα τετράγωνα, όχι το πόσο από ένα πλάσμα καλύπτει η περιοχή. Ένα πιόνι πλήττεται όταν τουλάχιστον `--minTokArea` από αυτό βρίσκεται σε τετράγωνα που μετράνε. Με την προεπιλογή `0.01`, ένα Μικροσκοπικό πλάσμα σε τετράγωνο που μετράει πλήττεται όσο μικρό κι αν είναι το πιόνι του, και ένα πιόνι που απλώνεται σε πολλά τετράγωνα πλήττεται αν οποιοδήποτε μέρος του είναι σε τετράγωνο που μετράει. Αυξήστε το `--minTokArea` (π.χ. `0.5`) μόνο αν το τραπέζι σας θέλει το μεγαλύτερο μέρος του χώρου ενός πλάσματος να είναι μέσα.',
        note: 'Το SmartAoE χρειάζεται σελίδα με πλέγμα. Αυτές είναι κατευθυντήριες γραμμές: ελέγξτε το εγχειρίδιο κανόνων σας, καθώς τα τραπέζια συχνά έχουν δικούς τους κανόνες για τις περιοχές επίδρασης.',
      },
      integration: {
        heading: 'Άλλα Mods',
        body: 'Τα Mods μπορούν να αντιδρούν στις αλλαγές πιονιών του SmartAoE με `SmartAoE.ObserveTokenChange(fn)` και να διαβάζουν τις ετικέτες σημαδιών 0 HP που έχει χρησιμοποιήσει με `SmartAoE.ZeroHPMarkers()`. Το HealthColors χρησιμοποιεί και τα δύο.',
      },
      tips: {
        heading: 'Συμβουλές και γνωστοί περιορισμοί',
        rows: [
          [
            'Στρώσεις στο Jumpgate',
            'Στο Jumpgate τα τετράγωνα του AoE μπορεί να καλύπτουν τα πιόνια (πρόβλημα του Roll20). Προσθέστε `--aoeLayer|map` ή ανανεώστε τον browser. Το κλικ στο πιόνι ελέγχου μπορεί να επιλέξει ένα τετράγωνο αντί γι’ αυτό· το Trigger εξακολουθεί να λειτουργεί.',
          ],
          [
            'Προσαρτημένα τετράγωνα και κύκλοι',
            'Τα τετράγωνα και οι κύκλοι σταθερής ακτίνας χωρίς `float` ταιριάζουν μόνο σε μάγους ενός τετραγώνου.',
          ],
          [
            'Μήκη γραμμών',
            'Οι γραμμές χρησιμοποιούν πραγματική απόσταση, οπότε οι διαγώνιοι είναι μικρότερες από τη μέτρηση πλέγματος του 5e. Παραλείψτε το `--radius` και τοποθετήστε το πιόνι με το χέρι για ακριβή μέτρηση.',
          ],
          [
            'Κλήση από άλλα Mods',
            'Δώστε `--selectedID` και `--playerID`, ή εγκαταστήστε το SelectManager και τρέξτε μία φορά `!smconfig +playerid`.',
          ],
          [
            '!forselected και ενσωματωμένες ρίψεις',
            'Το `!forselected` του SelectManager χάνει τις ενσωματωμένες ρίψεις, οπότε γράψτε τις ρίψεις ως `<<…>>` αντί για `[[…]]`, π.χ. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Φύλλα 2024 (Beacon)',
            'Χρησιμοποιήστε το Mod Script Sandbox v1.5. Οι ρίψεις σωτηρίας, τα χαρακτηριστικά τύπων ζημιάς, το `--ignore` και το `--resource` διαβάζουν το φύλλο 2024· οι θέσεις ξορκιών (`lvlN_slots_expended`) μετράνε ως το `lvlN_slots_total`. Η Magic Resistance (αντίσταση στη μαγεία) διαβάζεται από ικανότητα με αυτό το όνομα.',
          ],
          [
            'Χωρίς προεπιλεγμένο πιόνι',
            'Ο χαρακτήρας `AoEControlToken` χρειάζεται προεπιλεγμένο πιόνι. Αν ένα μήνυμα λέει ότι δεν έχει, διαγράψτε ή μετονομάστε τον χαρακτήρα και επανεκκινήστε το API sandbox: το SmartAoE θα δημιουργήσει έναν νέο.',
          ],
          [
            'Παλιές συνδέσεις',
            'Αν τα AoE δεν ταιριάζουν πια με τον χάρτη (π.χ. μετά από αντιγραφή σελίδων), τρέξτε `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro: 'Αλλάξτε τες με `!smartaoe set`, ή στη σελίδα του Mod στην οθόνη API Scripts.',
        colKey: 'Ρύθμιση',
        colName: 'Όνομα',
        colDesc: 'Περιγραφή',
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Τα μενού, τα μηνύματα, οι κάρτες συνομιλίας του SmartAoE και αυτό το φυλλάδιο μπορούν να εμφανιστούν σε αυτές τις γλώσσες. Τα ονόματα των ξορκιών και οι --parameters μένουν στα αγγλικά.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Όνομα στη γλώσσα',
      },
      credits: {
        heading: 'Συντελεστές',
        original: 'Αρχικός δημιουργός:',
        maintainer: 'Συντήρηση από',
      },
      footer: 'Πλήρης τεκμηρίωση: wiki.roll20.net/SmartAoE',
    },
  };

  // Hebrew text for SmartAoE (translated from en-US).
  const TRANSLATION$c = {
    titles: {
      menu: 'SmartAoE',
      settings: 'הגדרות SmartAoE',
      spells: 'תבניות לחשים',
      spell: '{name}',
      macro: 'מאקרו תבניות לחשים',
    },
    welcome: {
      body: '**SmartAoE {version}** מוכן. בחרו את האסימון של מטיל הלחש ובחרו תבנית לחש, או פתחו את דף המידע של העזרה לכל האפשרויות.',
    },
    ready: {
      body: '**SmartAoE {version}** מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל פעם שה-API sandbox מתחיל, הפעילו את "{setting}" בהגדרות.',
    },
    buttons: {
      menu: 'תפריט',
      help: 'עזרה',
      settings: 'הגדרות',
      hideReady: 'הסתר בטעינה',
      spells: 'תבניות לחשים',
      generator: 'תפריט צורות',
      macro: 'צור מאקרו',
      clearCache: 'נקה קישורי AoE',
      allBooks: 'כל הספרים',
      rules2014: 'רשימת 2014',
      rules2024: 'רשימת 2024',
    },
    values: {
      on: 'פועל',
      off: 'כבוי',
    },
    menu: {
      body: 'בחרו קודם את האסימון של מטיל הלחש, ואז בחרו מה לצייר.',
      tools: 'כלים',
      clearConfirm: 'הקלידו YES כדי לשכוח את כל קישורי ה-AoE',
    },
    shapesMenu: {
      body: 'בחרו קודם את האסימון של מטיל הלחש, ואז בחרו צורה וגודל.',
      atRange: 'הטלה מטווח',
      fromCaster: 'ממטיל הלחש',
      square: 'ריבוע / קובייה',
      circle: 'עיגול / כדור',
      pfCircle: 'עיגול / כדור PF',
      line: 'קו',
      cone: 'חרוט (בחירת זווית)',
      cone5e: 'חרוט 5e',
      conePF: 'חרוט PF',
      variable: 'משתנה',
      size: '{size} רגל',
    },
    settings: {
      language: {
        label: 'שפה',
        desc: 'השפה של התפריטים, ההודעות, כרטיסי הצ׳אט ודף המידע של העזרה.',
      },
      spellRules: {
        label: 'כללי לחשים',
        desc: 'לפי איזה Player’s Handbook פועלות תבניות הלחשים: רשימת הלחשים, הגדלים שהשתנו וכלל הרשת (2024: משבצת נחשבת כשלפחות מחציתה מכוסה; 2014: אותו כלל רק באזורים עגולים).',
        options: {
          2014: 'כללי 2014',
          2024: 'כללי 2024',
        },
      },
      showReadyMessage: {
        label: 'הצג את הודעת "מוכן" בטעינה',
        desc: 'שולח למנחה בלחישה כרטיס קצר עם כפתורי תפריט, עזרה והגדרות בכל פעם שה-API sandbox מתחיל.',
      },
    },
    spells: {
      intro:
        'בחרו את האסימון של מטיל הלחש, ואז לחצו על לחש. לחשים המסומנים ב-⟳ נמשכים: הפעילו אותם על יצור בעזרת Trigger-Target.',
      listFor: 'מוצג: {list}.',
      lists: {
        2014: 'Player’s Handbook 2014 ו-Tasha’s',
        2024: 'Player’s Handbook 2024 ו-Tasha’s',
        all: 'כל הספרים',
      },
      extra: 'הוסיפו גלגול הצלה, נזק וסמנים על ידי הוספת --parameters אחרי השם, למשל: {example}',
      unknown: 'אין תבנית לחש בשם "{name}". פתחו את תפריט תבניות הלחשים כדי לראות את הרשימה.',
      macroMade: 'המאקרו {macro} מוכן: הוא פותח את תפריט תבניות הלחשים. סמנו "In Bar" במאקרו כדי להציג אותו.',
      macroUpdated: 'המאקרו {macro} עודכן.',
      shapes: {
        sphere: 'רדיוס {size} רגל',
        cube: 'קובייה של {size} רגל',
        cone: 'חרוט של {size} רגל',
        line: 'קו באורך {size} רגל',
        wideLine: 'קו באורך {size} רגל וברוחב {width} רגל',
        emanation: '{size} רגל סביב מטיל הלחש',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'פתחו את דף המידע של SmartAoE',
      helpMissing: 'לא ניתן היה ליצור את דף המידע של העזרה; ראו את קונסולת ה-API.',
      cacheCleared: 'המטמון של SmartAoE נוקה וכל ה-AoE נותקו. AoE שעדיין נמצאים על המפה יש למחוק ידנית.',
      characterMade: 'SmartAoE יצר את הדמות {name} (עם אסימון ברירת מחדל ויכולות) לשימוש כאסימון השליטה.',
      macroMade: 'SmartAoE יצר את מאקרו האוסף {name}. ייתכן שתרצו לקצץ את האפשרויות שלו כך שיתאימו למערכת המשחק שלכם.',
      macroFailed: 'SmartAoE לא הצליח ליצור את מאקרו האוסף {name}.',
      damageApplied: '{name} ספג {amount} נזק',
      healed: '{name} נרפא ב-{amount}',
      healedMax: '{name} נרפא ב-{amount} (עד המקסימום)',
      resourceSpentUp: '{alias}: נוצלו {cost}. כעת נוצלו {value} מתוך {limit}.',
      resourceSpentDown: '{alias} הופחת ב-{cost}. ערך נוכחי = {value}',
      coneWidth: 'לא ניתן לחשב את רוחב החרוט, לכן נעשה שימוש בחרוט של 90°.',
      playerColour: 'לא ניתן להשתמש בצבע השחקן עבור {key}, לכן נעשה שימוש בצבע ברירת המחדל.',
      gridlessUnits: 'יחידות "u" במפה ללא רשת: הרדיוס מחושב בפיקסלים וכנראה יהיה קטן בהרבה מהצפוי.',
      moveFirst: 'הזיזו את אסימון השליטה של ה-AoE כדי לצייר את האזור לפני שמפעילים אותו.',
    },
    errors: {
      gmOnly: 'רק המנחה יכול לעשות זאת.',
      badSetting: '"{value}" אינו ערך תקין להגדרה {key}.',
      badSettingHint: 'פתחו את ההגדרות ובחרו ערך מהרשימה.',
      selectToken: 'בחרו אסימון או ציינו מזהה (id) של אסימון כדי להמשיך.',
      selectCaster: 'בחרו את האסימון של מטיל הלחש, או ציינו את המזהה שלו עם --selectedID.',
      selectTokenToPing: 'בחרו אסימון, או ציינו את המזהה שלו, כדי לסמן אותו (ping).',
      selectTokenToRotate: 'בחרו אסימון כדי להמשיך.',
      selectControlToken: 'בחרו אסימון שליטה של AoE (או את מטיל הלחש שלו) להפעלה, או ציינו את המזהה שלו.',
      notAnAoE: 'האסימון הזה אינו חלק מ-SmartAoE. בחרו אסימון שליטה של AoE (או את מטיל הלחש שלו).',
      noToken: 'אין אסימון עם המזהה {id}.',
      noTokenMaybeDeleted: 'אין אסימון עם המזהה {id}. ייתכן שהוא נמחק, או שהמזהה שגוי.',
      apiNeedsIds: 'כאשר Mod אחר קורא ל-SmartAoE, עליו להעביר גם --selectedID וגם --playerID.',
      noOrigin: 'לא נמצא מטיל הלחש לפי --selectedID. אם הועבר מזהה של דמות, בדקו באיזה עמוד נמצא סרט השחקנים.',
      resourceMissing: 'המשאב "{name}" לא נמצא.',
      resourceNotNumber: 'הערך הנוכחי של {name} אינו מספר ({value}).',
      resourceLimit: 'המגבלה עבור {alias} ("{limit}") לא נמצאה או שאינה מספר{shown}.',
      resourceWrite:
        'לא ניתן לעדכן את {alias} ("{name}") בגיליון, לכן ה-AoE לא נוצר. ייתכן שהגיליון אינו מאפשר ל-Mods לשנות אותו.',
      notEnoughUp: 'אין מספיק {alias}! {alias} שנוצלו = {current} מתוך {limit}, עלות = {cost}',
      notEnoughDown: 'אין מספיק {alias}! {alias} נוכחי = {current}, עלות = {cost}',
      createFailed: 'Roll20 לא הצליח ליצור את ציור ה-AoE, לכן ה-AoE לא נוצר.',
      offMap: 'הפרמטר --offset שצוין היה מוציא את אסימון השליטה מחוץ למפה.',
      selfShape:
        'רק עיגול או ריבוע צף עם רדיוס קבוע יכולים להשתמש בפרמטר --controlTokName|self (למשל --aoeType|circle, float עם --radius|15ft).',
      noControlCharacter: 'הדמות "{name}" חייבת להיות ביומן (journal) עם אסימון ברירת מחדל.',
      noDefaultToken: 'לדמות "{name}" אין אסימון ברירת מחדל, לכן לא ניתן היה ליצור את ה-AoE.',
      remakeCharacter:
        'הפתרון המהיר ביותר הוא למחוק את הדמות הזו או לשנות את שמה, ואז להפעיל מחדש את ה-API sandbox: SmartAoE ייצור דמות חדשה עם האסימון והיכולות שלה.',
      setDefaultToken:
        'כדי להגדיר לדמות אסימון ברירת מחדל בעצמכם, הניחו את האסימון על המפה ובחרו אותו, ואז ערכו את הדמות והגדירו את האסימון הנבחר כאסימון ברירת המחדל שלה.',
      gmToldNoToken: 'לא ניתן היה ליצור את ה-AoE: לדמות "{name}" אין אסימון ברירת מחדל. המנחה קיבל הסבר כיצד לתקן זאת.',
      noControlSide: 'לאסימון השליטה אין צד {side} (יש לו {count}).',
      noImage: 'לא נמצאה התמונה של אסימון ברירת המחדל של {name}. התמונה חייבת להיות מועלית לספרייה שלכם ב-Roll20.',
      unexpected: 'משהו השתבש: {message}',
      rollsFailed: 'משהו השתבש בעיבוד הגלגולים. Roll20 השיב: {message}',
      jukebox: 'אין במשחק הזה רצועת jukebox בשם {name}.',
      offsetNotNumber: 'הפרמטר --offset אינו מספר. כתבו אותו בצורה --offset|x,y במשבצות.',
      offsetRange: 'הפרמטר --offset רחוק מדי. כתבו אותו בצורה --offset|x,y במשבצות (50 לכל היותר).',
      resourceCost: 'העלות של --resource אינה מספר ({value}).',
      turnValue: 'הערך של --turnorder אינו מספר, לכן נעשה שימוש ב-0.',
      turnFormula: 'הנוסחה של --turnorder אינה מספר, לכן היא הושמטה.',
      blockedBy: 'ערך לא מוכר לפרמטר --blockedBy. השתמשו ב-walls, "walls, spread" או none.',
      layer: 'ערך לא מוכר לפרמטר --aoeLayer. השתמשו ב-objects, token, gm או map.',
      ignore: 'כתבו את --ignore בצורה --ignore|attributeName,value.',
      unknownParameter: 'פרמטר לא מוכר: --{name}.',
      inlineRoll:
        'לגלגול המוטבע {index} אין תוצאה. כנראה Mod אחר העביר את הפקודה הזו בלי הגלגולים שלה, כפי שעושה !forselected של SelectManager. כתבו את הגלגול כ-<<formula>> במקום [[formula]], למשל --damageFormula1|<<8d6>>, כך ש-SmartAoE יגלגל אותו בעצמו.',
    },
    card: {
      target: 'מטרה',
      roll: 'הטלה',
      passFail: 'ה/נ?',
      damage: 'נזק',
      dmg: 'נזק:',
      pass: 'ה',
      fail: 'נ',
      unnamed: 'מטרה_{n}',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'עזרה ומדריך',
      overview: {
        heading: 'סקירה',
        body: 'SmartAoE מצייר אזורי השפעה על מפות עם רשת וקובע באופן עקבי אילו משבצות ויצורים נמצאים בתוכם. הוא יכול לגלגל גלגולי הצלה, להחיל נזק (עם עמידויות, פגיעויות וחסינויות), להוסיף סמני מצב ולפרסם כרטיס תוצאות. דף המידע הזה מיועד למנחה בלבד ונבנה מחדש בכל פעם שה-Mod נטען.',
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'בחרו את האסימון של מטיל הלחש והריצו `!smartaoe menu`, ואז בחרו תבנית לחש (או הריצו מאקרו `!smartaoe` משלכם; המאקרו `AoEGenerator` שולח בלחישה תפריט של צורות פשוטות).',
          'הזיזו את אסימון השליטה (הכוונת) כדי לכוון; חרוטים וקווים יוצאים ממטיל הלחש לכיוונו.',
          'בחרו את אסימון השליטה והריצו `!smarttrigger` (פעולת האסימון Trigger-ALL). גלגולי ההצלה מגולגלים וכרטיס תוצאות מתפרסם.',
          'עם `--autoApply|true` הנזק והסמנים מוחלים מיד; אחרת השתמשו בכפתורים שעל הכרטיס.',
          'מחקו את אסימון השליטה (או השתמשו ב-`--instant|true`) כדי להסיר את ה-AoE.',
        ],
      },
      spells: {
        heading: 'תבניות לחשים',
        intro:
          'צורות מוכנות ללחשים ולהתקפות אזור נפוצים מתוך Player’s Handbook של 2014 ושל 2024 ומתוך Tasha’s Cauldron of Everything. רק השם, הצורה והגודל נתונים: הוסיפו את גלגול ההצלה, הנזק והסמנים שהמשחק שלכם צריך כפרמטרים נוספים. ההגדרה "כללי לחשים" בוחרת את הרשימה ואת כלל הרשת.',
        usage: [
          'תפריט: `!smartaoe spells` (הוסיפו `2014`, `2024`, `tce` או `all` לרשימה אחרת), או המאקרו AoESpells שנוצר על ידי `!smartaoe spells macro`.',
          'לחש אחד: `!smartaoe spell fireball`, עם הפרמטרים שלכם אחריו, למשל `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'לחשים המסומנים ב-⟳ יוצרים אזור שנמשך: הפעילו אותו על יצור שנכנס אליו או מתחיל בו את תורו בעזרת Trigger-Target (`!smartquery`). האחרים מוסרים לאחר ההפעלה.',
          'קוביות וכדורים צפים: הזיזו את אסימון השליטה כדי למקם אותם. הקרנות (emanations) זזות יחד עם מטיל הלחש.',
        ],
        colSpell: 'לחש',
        colShape: 'צורה',
        colBooks: 'ספרים',
        colCommand: 'פקודה',
      },
      commands: {
        heading: 'פקודות',
        colCommand: 'פקודה',
        colDesc: 'תיאור',
        create: 'יוצר AoE עבור האסימון הנבחר (או --selectedID). ראו פרמטרים בהמשך.',
        menu: 'שולח בלחישה את התפריט: תבניות לחשים, צורות, הגדרות ועזרה.',
        spells:
          'שולח בלחישה את תפריט תבניות הלחשים; הוסיפו 2014, 2024, tce או all לרשימה אחרת, או macro כדי ליצור את המאקרו AoESpells.',
        spell: 'יוצר את ה-AoE של תבנית לחש אחת עבור האסימון הנבחר; פרמטרים נוספים מתווספים אחריו.',
        set: 'מציג את ההגדרות, או משנה אחת מהן (מנחה בלבד).',
        help: 'בונה מחדש את דף המידע הזה ושולח בלחישה קישור אליו.',
        trigger:
          'מפעיל את ה-AoE של אסימון השליטה הנבחר (או זה שהמזהה שלו צוין) על כל מה שבתוכו. גם בחירה של אחת ממשבצות ה-AoE עובדת.',
        query:
          'מפעיל רק את ה-AoE שחופפים למשבצת של אסימון, למשל `!smartquery @{target|Choose a Target|token_id}` להשפעות בתחילת/סוף תור.',
        rotate: 'מעביר את נקודת המוצא של חרוט לפינה או לצלע הבאה של מטיל הלחש.',
        remove: 'מסיר את כל ה-AoE ואסימוני השליטה המקושרים לאסימון הנבחר.',
        clearCache: 'שוכח את כל קישורי ה-AoE השמורים במשחק (האסימונים והציורים נשארים). השתמשו רק אם הקישורים פגומים.',
        apply: 'בשימוש כפתורי ההחלה של כרטיס הצ׳אט. בדרך כלל לא מוקלד ידנית.',
      },
      params: {
        heading: 'פרמטרים של !smartaoe',
        intro: 'הפרמטרים אינם תלויי רישיות. אפשרויות כן/לא מקבלות true/yes/1 ו-false/no/0.',
        colParameter: 'פרמטר',
        colValues: 'ערכים',
        colDefault: 'ברירת מחדל',
        groups: {
          shape: 'צורה ומיקום',
          control: 'אסימון שליטה ומראה',
          saves: 'גלגולי הצלה, נזק וסמנים',
          card: 'כרטיס צ׳אט',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe; הוסיפו "\u2066, float\u2069" לריבועים ולעיגולים כדי לנתק אותם',
            def: 'line',
          },
          radius: { values: 'מספר עם יחידות (30ft, 6u), מספר בלבד = פיקסלים, או variable', def: 'variable' },
          width: { values: 'עובי הקיר (wall בלבד)', def: 'משבצת 1' },
          origin: { values: 'center, nearest, או "nearest, face"', def: 'center' },
          offset: { values: 'היסט x, y של נקודת המוצא ממטיל הלחש, במשבצות', def: '0, 0' },
          forceIntersection: { values: 'הצמדת אסימון השליטה לצמתי הרשת', def: 'auto' },
          minArea: { values: 'שבר (0–1) ממשבצת / אסימון שחייב להיות מכוסה', def: '0.01' },
          instant: { values: 'מחיקת אסימון השליטה לאחר ההפעלה', def: 'false' },
          affectsCaster: { values: 'מטיל הלחש יכול להיות מושפע', def: 'false' },
          blockedBy: {
            values: 'walls (נעצר בקירות ובדלתות סגורות), "walls, spread" (גם זורם מסביב לפינות) או none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm או map (map עוקף את בעיית השכבות של Jumpgate)', def: 'objects' },
          ids: {
            values: 'מזהה האסימון של מטיל הלחש / מזהה השחקן השולט (לקריאות מ-Mods אחרים)',
            def: 'הבחירה',
          },
          controlTokName: { values: 'דמות שאסימון ברירת המחדל שלה משמש, או self', def: 'AoEControlToken' },
          controlTokSize: { values: 'גודל במשבצות / צד של אסימון רב-צדדי', def: '1 / ברירת מחדל' },
          isDrawing: { values: 'דגל ציור של אסימון השליטה / טקסט tooltip', def: 'false / אין' },
          aoeColor: { values: '#RRGGBBAA מילוי / #RRGGBB קו מתאר, או player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'צבע קווי הרשת (alpha 00 מסתיר) / קו מתאר בלי מילוי', def: '#000000 / false' },
          fx: { values: 'אפקט Roll20 <סוג>-<צבע> על כל משבצת מושפעת', def: 'אין' },
          sounds: { values: 'שמות רצועות jukebox', def: 'אין' },
          turnorder: { values: 'שם, ערך, נוסחה, linked', def: 'linked' },
          dc: { values: 'DC של גלגול ההצלה / 5eSTR…5eCHA או נוסחה (<<…>> ו-a{…} מגולגלים לכל מטרה)', def: '0 / אין' },
          noSave: {
            values: 'ללא גלגול הצלה (מונח כשאין --saveFormula) / attrName, value כדי להשמיט דמויות',
            def: 'false / אין',
          },
          damageFormula: { values: 'מספר או גלגול לכל אחת; שלילי מרפא; אפשר להשתמש בנוסחה 2 לבד', def: 'אין' },
          damageType: { values: 'סוג הנזק של כל נוסחה', def: 'אין' },
          damageSaveRule: { values: 'הפעולה על הנזק בגלגול הצלה מוצלח', def: '*0.5' },
          bar: { values: 'הפס/ים לשינוי, למשל 3,1 / החלה בלי כפתורי הצ׳אט', def: '1 / false' },
          defences: {
            values:
              'תכונות שמפרטות את ההגנות של המטרה; AoE נחשבים קסומים, לכן סוגים שיש נגדם עמידות רק מהתקפות לא קסומות מתעלמים מהם',
            def: 'npc_resistances …',
          },
          rules: { values: 'הפעולה על הנזק בעמידות / בפגיעות (חסינות היא *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: משאב (למשל משבצת לחש) שמטיל הלחש מנצל. המונה יורד עד 0, או, כשיש מגבלה (מספר, max או תכונה), עולה עד אליה. משבצות לחש בגיליון 2024 (lvlN_slots_expended) עולות עד lvlN_slots_total גם בלי מגבלה',
            def: 'עלות 1',
          },
          conditions: { values: 'סמן/ים בגלגול הצלה כושל / מוצלח (\u2066@#\u2069 מוסיף מספר)', def: 'אין' },
          zeroHP: { values: 'סמן כשהפס האחרון מגיע ל-0 / הסרת האסימון ב-0', def: 'אין / false' },
          casterCondition: { values: 'סמן על מטיל הלחש, או "marker, onFail"', def: 'אין' },
          cardText: { values: 'כותרת הכרטיס, כותרות משנה ותיאור (%br% = שבירת שורה)', def: 'SmartAoE' },
          hideNames: { values: 'הצגת המטרות בשמות מטרה_1, מטרה_2…', def: 'false' },
          whisper: { values: 'לחישת הכרטיס כולו / רק התוצאות', def: 'false' },
          chatAvatars: { values: 'false אם האווטארים בצ׳אט כבויים', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'ראו README',
          },
        },
      },
      examples: {
        heading: 'דוגמאות',
        cube: 'קובייה של 20 רגל שצפה בחופשיות',
        cone: 'חרוט 5e שמסתובב סביב מטיל הלחש',
        fireball: 'Fireball: גלגול הצלה של זריזות (DEX), חצי נזק, סמן 0 HP',
        healing: 'ריפוי ללא גלגול הצלה',
      },
      grid: {
        heading: 'כללי רשת לפי מערכת משחק',
        intro:
          'שתי הגדרות קובעות באילו משבצות ויצורים AoE פוגע: `--minGridArea` (כמה ממשבצת חייב להיות מכוסה כדי שתיחשב) ו-`--minTokArea` (כמה מאסימון חייב להיות במשבצות שנחשבות). ברירת המחדל של שתיהן היא `0.01`, כך שכמעט כל חפיפה נחשבת. כוונו אותן לפי כללי המשחק שלכם:',
        colRules: 'כללים',
        colSettings: 'הגדרות',
        rows: [
          [
            'D&D 5e 2024: אזור שמכסה לפחות חצי משבצת משפיע על המשבצת כולה',
            '`--minGridArea|0.5`; חרוטים עם `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Dungeon Master’s Guide: כלל חצי המשבצת ניתן לאזורים עגולים (כדורים, גלילים)',
            '`--minGridArea|0.5` בעיגולים; ברירות המחדל בצורות אחרות',
          ],
          [
            'D&D 5e 2014, שיטת התבנית של Xanathar’s: משבצת נחשבת אם חלק כלשהו ממנה נמצא מתחת לתבנית',
            'ברירות המחדל (`0.01` / `0.01`); חרוטים עם `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: פרצים וחרוטים מתחילים בצומת רשת, כל אלכסון שני נספר כפול, ומשבצת נמצאת באזור אם הקצה הרחוק שלה נמצא',
            '`--aoeType|PFcircle, float` או `PFcone` עם `--forceIntersection|1` (בודק את הפינה הרחוקה ביותר של כל משבצת)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: פרצים מתחילים בפינת רשת ונמדדים כמו תנועה; יצור נפגע אם משבצת כלשהי מהשטח שלו נמצאת באזור',
            '`PFcircle` עם `--forceIntersection|1` לפרצים, `PFcone` לחרוטים, `line` לקווים; השאירו את `--minTokArea` על `0.01`. הקרנות (מצדי השטח של יצור) אינן ממודלות במדויק: `PFcircle` ממרכזו של יצור בינוני הוא הקרוב ביותר',
          ],
          ['תבניות שבהן כל יצור שהתבנית נוגעת בו מושפע', 'ברירות המחדל (`0.01` / `0.01`)'],
          ['משבצת נחשבת רק אם מרכזה נמצא באזור', 'אין הגדרה מדויקת; `--minGridArea|0.5` הוא הקרוב ביותר לעיגולים'],
        ],
        ruling:
          '**המשבצות המצוירות הן הקובעות.** SmartAoE מחשב כמה מכל משבצת הצורה מכסה ומצייר רק את המשבצות שנחשבות, כך שאין קצה תבנית שצריך לשפוט בעין, לא משנה באיזה כלל אתם משתמשים.',
        size: '**גודל היצור.** הפגיעות נקבעות לפי משבצות, ולא לפי כמה מהיצור האזור מכסה. אסימון נפגע כאשר לפחות `--minTokArea` ממנו נמצא במשבצות שנחשבות. עם ברירת המחדל `0.01`, יצור זעיר במשבצת שנחשבת נפגע ולא משנה כמה קטן האסימון שלו, ואסימון שחוצה כמה משבצות נפגע אם חלק כלשהו ממנו נמצא במשבצת שנחשבת. העלו את `--minTokArea` (למשל `0.5`) רק אם השולחן שלכם רוצה שרוב השטח של היצור יהיה בפנים.',
        note: 'SmartAoE צריך עמוד עם רשת. אלה הנחיות בלבד: בדקו בספר הכללים שלכם, כי שולחנות רבים משנים את כללי אזורי ההשפעה.',
      },
      integration: {
        heading: 'Mods אחרים',
        body: 'Mods יכולים להגיב לשינויי האסימונים של SmartAoE עם `SmartAoE.ObserveTokenChange(fn)`, ולקרוא את תגי סמני ה-0 HP שהוא השתמש בהם עם `SmartAoE.ZeroHPMarkers()`. HealthColors משתמש בשניהם.',
      },
      tips: {
        heading: 'טיפים ומגבלות ידועות',
        rows: [
          [
            'שכבות ב-Jumpgate',
            'ב-Jumpgate משבצות ה-AoE עלולות לכסות אסימונים (בעיה של Roll20). הוסיפו `--aoeLayer|map`, או רעננו את הדפדפן. לחיצה על אסימון השליטה עלולה לבחור משבצת במקומו; Trigger עדיין עובד.',
          ],
          [
            'ריבועים ועיגולים צמודים למטיל הלחש',
            'ריבועים ועיגולים ברדיוס קבוע בלי `float` מתאימים רק למטילי לחש בגודל משבצת אחת.',
          ],
          [
            'אורכי קווים',
            'קווים משתמשים במרחק אמיתי, לכן אלכסונים קצרים יותר מספירת הרשת של 5e. השמיטו את `--radius` ומקמו את האסימון ידנית לספירה מדויקת.',
          ],
          [
            'קריאה מ-Mods אחרים',
            'העבירו `--selectedID` ו-`--playerID`, או התקינו את SelectManager והריצו `!smconfig +playerid` פעם אחת.',
          ],
          [
            '!forselected וגלגולים מוטבעים',
            'הפקודה `!forselected` של SelectManager משמיטה גלגולים מוטבעים, לכן כתבו גלגולים כ-`<<…>>` במקום `[[…]]`, למשל `--damageFormula1|<<8d6>>`.',
          ],
          [
            'גיליונות 2024 (Beacon)',
            'השתמשו ב-Mod Script Sandbox v1.5. גלגולי הצלה, תכונות סוגי נזק, `--ignore` ו-`--resource` קוראים את גיליון 2024; משבצות לחש (`lvlN_slots_expended`) עולות עד `lvlN_slots_total`. Magic Resistance נלקח מיכולת בשם הזה.',
          ],
          [
            'אין אסימון ברירת מחדל',
            'הדמות `AoEControlToken` צריכה אסימון ברירת מחדל. אם מופיעה הודעה שאין לה, מחקו את הדמות או שנו את שמה והפעילו מחדש את ה-API sandbox: SmartAoE ייצור דמות חדשה.',
          ],
          ['קישורים ישנים', 'אם ה-AoE כבר לא תואמים את המפה (למשל אחרי העתקת עמודים), הריצו `!smartclearcache`.'],
        ],
      },
      settings: {
        heading: 'הגדרות',
        intro: 'שנו אותן עם `!smartaoe set`, או בעמוד של ה-Mod במסך API Scripts.',
        colKey: 'הגדרה',
        colName: 'שם',
        colDesc: 'תיאור',
      },
      languages: {
        heading: 'שפות',
        body: 'התפריטים, ההודעות, כרטיסי הצ׳אט של SmartAoE ודף המידע הזה יכולים להיות מוצגים בשפות האלה. שמות הלחשים והפרמטרים (--parameters) נשארים באנגלית.',
        switch: 'לחצו על קוד כדי לעבור לשפה הזו.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם מקורי',
      },
      credits: {
        heading: 'קרדיטים',
        original: 'מחבר מקורי:',
        maintainer: 'מתוחזק על ידי',
      },
      footer: 'תיעוד מלא: wiki.roll20.net/SmartAoE',
    },
  };

  // Hungarian text for SmartAoE (translated from en-US).
  const TRANSLATION$b = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-beállítások',
      spells: 'Varázslatsablonok',
      spell: '{name}',
      macro: 'Varázslatsablon-makró',
    },
    welcome: {
      body: 'A **SmartAoE {version}** kész. Jelöld ki a varázsló tokenjét, és válassz egy varázslatsablont, vagy nyisd meg a Súgó segédanyagot az összes lehetőségért.',
    },
    ready: {
      body: 'A **SmartAoE {version}** kész.',
      hint: 'Ha az API sandbox minden indulásakor látni szeretnél egy rövid „kész” kártyát, kapcsold be a „{setting}” beállítást.',
    },
    buttons: {
      menu: 'Menü',
      help: 'Súgó',
      settings: 'Beállítások',
      hideReady: 'Elrejtés betöltéskor',
      spells: 'Varázslatok sablonjai',
      generator: 'Alakzatmenü',
      macro: 'Makró készítése',
      clearCache: 'Kapcsolatok törlése',
      allBooks: 'Minden könyv',
      rules2014: '2014-es lista',
      rules2024: '2024-es lista',
    },
    values: {
      on: 'Be',
      off: 'Ki',
    },
    menu: {
      body: 'Először jelöld ki a varázsló tokenjét, aztán válaszd ki, mit szeretnél rajzolni.',
      tools: 'Eszközök',
      clearConfirm: 'Írd be: YES az összes AoE-kapcsolat elfelejtéséhez',
    },
    shapesMenu: {
      body: 'Először jelöld ki a varázsló tokenjét, majd válassz formát és méretet.',
      atRange: 'Távolról',
      fromCaster: 'A varázslótól',
      square: 'Négyzet / kocka',
      circle: 'Kör / gömb',
      pfCircle: 'PF kör / gömb',
      line: 'Vonal',
      cone: 'Kúp (rákérdez a szögre)',
      cone5e: '5e kúp',
      conePF: 'PF kúp',
      variable: 'Változó',
      size: '{size} láb',
    },
    settings: {
      language: {
        label: 'Nyelv',
        desc: 'A menük, üzenetek, csevegőkártyák és a Súgó segédanyag nyelve.',
      },
      spellRules: {
        label: 'Varázslatszabályok',
        desc: 'Melyik Player’s Handbookot követik a varázslatsablonok: a varázslatlistát, a megváltozott méreteket és a rácsszabályt (2024: egy mező akkor számít, ha legalább a fele le van fedve; 2014: ez a szabály csak kör alakú területekre).',
        options: {
          2014: '2014-es szabályok',
          2024: '2024-es szabályok',
        },
      },
      showReadyMessage: {
        label: 'A „kész” üzenet megjelenítése betöltéskor',
        desc: 'Az API sandbox minden indulásakor egy rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
      },
    },
    spells: {
      intro:
        'Jelöld ki a varázsló tokenjét, majd kattints egy varázslatra. A ⟳ jelű varázslatok tartósak: egy lényre a Trigger-Target segítségével váltsd ki őket.',
      listFor: 'Megjelenítve: {list}.',
      lists: {
        2014: '2014-es Player’s Handbook és Tasha’s',
        2024: '2024-es Player’s Handbook és Tasha’s',
        all: 'minden könyv',
      },
      extra:
        'Mentődobást, sebzést és jelölőket a név után írt --parameters segítségével adhatsz hozzá, például: {example}',
      unknown: 'Nincs „{name}” nevű varázslatsablon. Nyisd meg a varázslatsablonok menüt a listához.',
      macroMade:
        'A(z) {macro} makró kész: megnyitja a varázslatsablonok menüt. Jelöld be az „In Bar” opciót a makrón, hogy megjelenjen.',
      macroUpdated: 'A(z) {macro} makró frissült.',
      shapes: {
        sphere: '{size} láb sugarú',
        cube: '{size} láb élű kocka',
        cone: '{size} láb hosszú kúp',
        line: '{size} láb hosszú vonal',
        wideLine: '{size} láb hosszú, {width} láb széles vonal',
        emanation: '{size} láb a varázsló körül',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'A SmartAoE súgó segédanyag megnyitása',
      helpMissing: 'Nem sikerült létrehozni a súgó segédanyagot; lásd az API konzolt.',
      cacheCleared:
        'A SmartAoE gyorsítótára törölve, és minden AoE kapcsolata megszűnt. A térképen maradt AoE-ket kézzel kell törölni.',
      characterMade:
        'A SmartAoE létrehozta a(z) {name} karaktert (alapértelmezett tokennel és képességekkel) vezérlőtokennek.',
      macroMade:
        'A SmartAoE létrehozta a(z) {name} gyűjtő makrót. Érdemes lehet a beállításait a játékrendszeredhez szabni.',
      macroFailed: 'A SmartAoE nem tudta létrehozni a(z) {name} gyűjtő makrót.',
      damageApplied: '{name}: {amount} sebzés',
      healed: '{name}: {amount} gyógyulás',
      healedMax: '{name}: {amount} gyógyulás (elérte a maximumot)',
      resourceSpentUp: '{alias}: {cost} felhasználva. Most {value} / {limit} felhasználva.',
      resourceSpentDown: '{alias}: {cost} levonva. Jelenlegi érték = {value}',
      coneWidth: 'Nem sikerült kiszámítani a kúp szélességét, ezért 90°-os kúpot használ.',
      playerColour: 'Nem sikerült a játékos színét használni ({key}), ezért az alapértelmezett szín marad.',
      gridlessUnits:
        '„u” egység rács nélküli térképen: a sugár pixelben számolódik, és valószínűleg jóval kisebb lesz a vártnál.',
      moveFirst: 'Mozgasd az AoE vezérlőtokenjét, hogy kirajzolódjon a terület, mielőtt kiváltod.',
    },
    errors: {
      gmOnly: 'Ezt csak a KM teheti meg.',
      badSetting: '„{value}” nem érvényes érték a(z) {key} beállításhoz.',
      badSettingHint: 'Nyisd meg a Beállításokat, és válassz egy értéket a listából.',
      selectToken: 'A folytatáshoz jelölj ki egy tokent, vagy add meg egy token azonosítóját.',
      selectCaster: 'Jelöld ki a varázsló tokenjét, vagy add meg az azonosítóját a --selectedID segítségével.',
      selectTokenToPing: 'Jelölj ki egy tokent, vagy add meg az azonosítóját a pingeléshez.',
      selectTokenToRotate: 'A folytatáshoz jelölj ki egy tokent.',
      selectControlToken:
        'Jelölj ki egy AoE vezérlőtokent (vagy a varázslóját) a kiváltáshoz, vagy add meg az azonosítóját.',
      notAnAoE: 'Ez a token nem része egy SmartAoE-nek. Jelölj ki egy AoE vezérlőtokent (vagy a varázslóját).',
      noToken: 'Nincs token ezzel az azonosítóval: {id}.',
      noTokenMaybeDeleted: 'Nincs token ezzel az azonosítóval: {id}. Lehet, hogy törölték, vagy hibás az azonosító.',
      apiNeedsIds: 'Ha egy másik Mod hívja a SmartAoE-t, át kell adnia a --selectedID és a --playerID értékét is.',
      noOrigin:
        'A --selectedID alapján nem található a varázsló. Ha karakterazonosítót adtál át, ellenőrizd, melyik oldalon van a játékosszalag.',
      resourceMissing: 'A(z) „{name}” erőforrás nem található.',
      resourceNotNumber: 'A(z) {name} jelenlegi értéke nem szám ({value}).',
      resourceLimit: 'A(z) {alias} korlátja („{limit}”) nem található, vagy nem szám{shown}.',
      resourceWrite:
        'Nem sikerült frissíteni a(z) {alias} („{name}”) értékét a lapon, ezért az AoE nem jött létre. Lehet, hogy a lap nem engedi, hogy Modok módosítsák.',
      notEnoughUp: 'Nincs elég {alias}! Felhasznált {alias} = {current} / {limit}, költség = {cost}',
      notEnoughDown: 'Nincs elég {alias}! Jelenlegi {alias} = {current}, költség = {cost}',
      createFailed: 'A Roll20 nem tudta létrehozni az AoE rajzát, ezért az AoE nem jött létre.',
      offMap: 'A megadott --offset a térképen kívülre tenné a vezérlőtokent.',
      selfShape:
        'Csak rögzített sugarú lebegő kör vagy négyzet használhatja a --controlTokName|self beállítást (például --aoeType|circle, float és --radius|15ft).',
      noControlCharacter: 'A(z) „{name}” karakternek alapértelmezett tokennel a journalban kell lennie.',
      noDefaultToken: 'A(z) „{name}” karakternek nincs alapértelmezett tokenje, ezért az AoE nem jött létre.',
      remakeCharacter:
        'A leggyorsabb megoldás, ha törlöd vagy átnevezed ezt a karaktert, majd újraindítod az API sandboxot: a SmartAoE létrehoz egy újat a tokenjével és a képességeivel együtt.',
      setDefaultToken:
        'Ha magad szeretnéd beállítani az alapértelmezett tokent, tedd a tokent a térképre, és jelöld ki, majd szerkeszd a karaktert, és állítsd be a kijelölt tokent alapértelmezettként.',
      gmToldNoToken:
        'Az AoE nem jött létre: a(z) „{name}” karakternek nincs alapértelmezett tokenje. A KM megkapta a javításhoz szükséges útmutatást.',
      noControlSide: 'A vezérlőtokennek nincs {side}. oldala (ennyi van: {count}).',
      noImage:
        'Nem található {name} alapértelmezett tokenjének képe. A képnek a Roll20 könyvtáradba feltöltve kell lennie.',
      unexpected: 'Valami hiba történt: {message}',
      rollsFailed: 'Valami hiba történt a dobások feldolgozása közben. A Roll20 válasza: {message}',
      jukebox: 'Nincs {name} nevű jukebox szám ebben a játékban.',
      offsetNotNumber: 'A --offset nem szám. Így írd: --offset|x,y mezőkben.',
      offsetRange: 'A --offset túl messze van. Így írd: --offset|x,y mezőkben (legfeljebb 50).',
      resourceCost: 'A --resource költsége nem szám ({value}).',
      turnValue: 'A --turnorder értéke nem szám, ezért 0-t használ.',
      turnFormula: 'A --turnorder képlete nem szám, ezért kimarad.',
      blockedBy: 'Ismeretlen --blockedBy érték. Használd: walls, "walls, spread" vagy none.',
      layer: 'Ismeretlen --aoeLayer érték. Használd: objects, token, gm vagy map.',
      ignore: 'A --ignore formája: --ignore|attributeName,value.',
      unknownParameter: 'Ismeretlen paraméter: --{name}.',
      inlineRoll:
        'A(z) {index}. beágyazott dobásnak nincs eredménye. Valószínűleg egy másik Mod a dobások nélkül továbbította ezt a parancsot, ahogy a SelectManager !forselected parancsa teszi. Írd a dobást <<formula>> alakban [[formula]] helyett, például --damageFormula1|<<8d6>>, így a SmartAoE maga dobja.',
    },
    card: {
      target: 'Célpont',
      roll: 'Dob.',
      passFail: 'S/B?',
      damage: 'Sebz.',
      dmg: 'Sebz.:',
      pass: 'S',
      fail: 'B',
      unnamed: 'Célpont_{n}',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Súgó és referencia',
      overview: {
        heading: 'Áttekintés',
        body: 'A SmartAoE hatásterületeket rajzol rácsos térképekre, és következetesen eldönti, mely mezők és lények vannak benne. Képes mentődobásokat dobni, sebzést alkalmazni (ellenállásokkal, sebezhetőségekkel és immunitásokkal), állapotjelölőket hozzáadni és eredménykártyát közzétenni. Ez a segédanyag csak a KM számára látható, és a Mod minden betöltésekor újraépül.',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Jelöld ki a varázsló tokenjét, és futtasd a `!smartaoe menu` parancsot, majd válassz egy varázslatsablont (vagy futtasd egy saját `!smartaoe` makródat; az `AoEGenerator` makró egyszerű alakzatok menüjét suttogja).',
          'Mozgasd a vezérlőtokent (a célkeresztet) a célzáshoz; a kúpok és vonalak a varázslótól a vezérlőtoken felé haladnak.',
          'Jelöld ki a vezérlőtokent, és futtasd a `!smarttrigger` parancsot (Trigger-ALL tokenművelet). A SmartAoE elvégzi a mentődobásokat, és kiír egy eredménykártyát.',
          '`--autoApply|true` esetén a sebzés és a jelölők azonnal érvényesülnek; különben használd a kártya gombjait.',
          'Töröld a vezérlőtokent (vagy használd a `--instant|true` paramétert) az AoE eltávolításához.',
        ],
      },
      spells: {
        heading: 'Varázslatsablonok',
        intro:
          'Kész alakzatok gyakori területi varázslatokhoz és támadásokhoz a 2014-es és 2024-es Player’s Handbookból és a Tasha’s Cauldron of Everythingből. Csak a név, az alak és a méret adott: a játékodhoz szükséges mentődobást, sebzést és jelölőket extra paraméterként add hozzá. A Varázslatszabályok beállítás választja ki a listát és a rácsszabályt.',
        usage: [
          'Menü: `!smartaoe spells` (más listához írd hozzá: `2014`, `2024`, `tce` vagy `all`), vagy a `!smartaoe spells macro` által készített AoESpells makró.',
          'Egy varázslat: `!smartaoe spell fireball`, utána a saját paramétereiddel, például `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'A ⟳ jelű varázslatok tartós területet hoznak létre: váltsd ki egy lényre, amely belép vagy ott kezdi a körét, a Trigger-Target segítségével (`!smartquery`). A többi kiváltás után eltűnik.',
          'A kockák és gömbök lebegnek: a vezérlőtoken mozgatásával helyezd el őket. A kisugárzások (emanations) a varázslóval együtt mozognak.',
        ],
        colSpell: 'Varázslat',
        colShape: 'Alak',
        colBooks: 'Könyvek',
        colCommand: 'Parancs',
      },
      commands: {
        heading: 'Parancsok',
        colCommand: 'Parancs',
        colDesc: 'Leírás',
        create: 'AoE létrehozása a kijelölt tokenhez (vagy a --selectedID-hez). Lásd lent a Paramétereket.',
        menu: 'A menü suttogása: varázslatsablonok, alakzatok, beállítások és súgó.',
        spells:
          'A varázslatsablonok menü suttogása; más listához add hozzá: 2014, 2024, tce vagy all, illetve macro az AoESpells makró elkészítéséhez.',
        spell: 'Egy varázslatsablon AoE-jének létrehozása a kijelölt tokenhez; az extra paraméterek utána jönnek.',
        set: 'A beállítások megjelenítése vagy egy módosítása (csak KM).',
        help: 'Ennek a súgó segédanyagnak az újraépítése és egy rá mutató link suttogása.',
        trigger:
          'A kijelölt vezérlőtoken AoE-jének (vagy a megadott azonosítójúnak) kiváltása mindenre, ami benne van. Az AoE egyik mezőjének kijelölése is működik.',
        query:
          'Csak azokat az AoE-ket váltja ki, amelyek átfedik egy token mezőjét, pl. `!smartquery @{target|Choose a Target|token_id}` kör eleji/végi hatásokhoz.',
        rotate: 'A kúp kiindulópontjának áthelyezése a varázsló következő sarkára vagy oldalára.',
        remove: 'A kijelölt tokenhez kapcsolt összes AoE és vezérlőtoken eltávolítása.',
        clearCache:
          'A játékban tárolt összes AoE-kapcsolat elfelejtése (a tokenek és rajzok megmaradnak). Csak akkor használd, ha a kapcsolatok sérültek.',
        apply: 'A csevegőkártya alkalmazás gombjai használják. Általában nem kézzel írjuk be.',
      },
      params: {
        heading: '!smartaoe paraméterek',
        intro:
          'A paraméterek nem érzékenyek a kis- és nagybetűkre. Az igen/nem opciók elfogadják a true/yes/1 és false/no/0 értékeket.',
        colParameter: 'Paraméter',
        colValues: 'Értékek',
        colDefault: 'Alapérték',
        groups: {
          shape: 'Alak és elhelyezés',
          control: 'Vezérlőtoken és megjelenés',
          saves: 'Mentődobások, sebzés és jelölők',
          card: 'Csevegőkártya',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, szög], PFcone, 5econe; négyzetekhez és körökhöz írd hozzá: ", float" a leválasztáshoz',
            def: 'line',
          },
          radius: { values: 'szám mértékegységgel (30ft, 6u), puszta szám = pixel, vagy variable', def: 'variable' },
          width: { values: 'falvastagság (csak wall)', def: '1 mező' },
          origin: { values: 'center, nearest vagy "nearest, face"', def: 'center' },
          offset: { values: 'a kiindulópont x, y eltolása a varázslótól, rácsmezőkben', def: '0, 0' },
          forceIntersection: { values: 'a vezérlőtoken rácsmetszéspontokra illesztése', def: 'auto' },
          minArea: { values: 'egy mező / token lefedendő hányada (0–1)', def: '0.01' },
          instant: { values: 'a vezérlőtoken törlése kiváltás után', def: 'false' },
          affectsCaster: { values: 'a varázslóra is hathat', def: 'false' },
          blockedBy: {
            values: 'walls (falaknál és zárt ajtóknál megáll), "walls, spread" (sarkok körül is szétterjed) vagy none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm vagy map (a map elkerüli a Jumpgate rétegezési hibáját)',
            def: 'objects',
          },
          ids: {
            values: 'varázsló tokenazonosítója / irányító játékos azonosítója (más Modok hívásaihoz)',
            def: 'kijelölés',
          },
          controlTokName: {
            values: 'karakter, akinek alapértelmezett tokenje használatos, vagy self',
            def: 'AoEControlToken',
          },
          controlTokSize: { values: 'méret mezőkben / többoldalú token oldala', def: '1 / alapértelmezett' },
          isDrawing: { values: 'vezérlőtoken rajz jelzője / tooltip szöveg', def: 'false / nincs' },
          aoeColor: { values: '#RRGGBBAA kitöltés / #RRGGBB körvonal, vagy player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'rácsvonal színe (alpha 00 elrejti) / körvonal kitöltés nélkül',
            def: '#000000 / false',
          },
          fx: { values: 'Roll20 effekt <típus>-<szín> minden érintett mezőn', def: 'nincs' },
          sounds: { values: 'jukebox számok nevei', def: 'nincs' },
          turnorder: { values: 'név, érték, képlet, linked', def: 'linked' },
          dc: {
            values: 'mentődobás DC / 5eSTR…5eCHA vagy képlet (a <<…>> és a{…} célpontonként dob)',
            def: '0 / nincs',
          },
          noSave: {
            values:
              'nincs mentődobás (ezt feltételezi, ha nincs --saveFormula) / attrName, value karakterek kihagyásához',
            def: 'false / nincs',
          },
          damageFormula: {
            values: 'szám vagy dobás mindegyikhez; a negatív gyógyít; a 2. képlet önmagában is használható',
            def: 'nincs',
          },
          damageType: { values: 'az egyes képletek sebzéstípusa', def: 'nincs' },
          damageSaveRule: { values: 'művelet sikeres mentődobásnál', def: '*0.5' },
          bar: { values: 'módosítandó sáv(ok), pl. 3,1 / alkalmazás a csevegőgombok nélkül', def: '1 / false' },
          defences: {
            values:
              'a célpont védelmeit felsoroló attribútumok; az AoE-k mágikusnak számítanak, ezért a csak nem mágikus támadások elleni ellenállások figyelmen kívül maradnak',
            def: 'npc_resistances …',
          },
          rules: { values: 'művelet ellenállásnál / sebezhetőségnél (az immunitás *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: a varázsló által elköltött erőforrás (pl. varázslathely). 0-ig számol lefelé, vagy korláttal (szám, max vagy attribútum) felfelé addig. A 2024-es lap varázslathelyei (lvlN_slots_expended) korlát nélkül is lvlN_slots_total-ig számolnak felfelé',
            def: 'költség 1',
          },
          conditions: { values: 'jelölő(k) sikertelen / sikeres mentődobásnál (a @# számot ad hozzá)', def: 'nincs' },
          zeroHP: { values: 'jelölő, amikor az utolsó sáv 0-ra ér / a token eltávolítása 0-nál', def: 'nincs / false' },
          casterCondition: { values: 'jelölő a varázslón, vagy "marker, onFail"', def: 'nincs' },
          cardText: { values: 'kártyacím, alcímek és leírás (%br% = sortörés)', def: 'SmartAoE' },
          hideNames: { values: 'célpontok megjelenítése így: Target_1, Target_2…', def: 'false' },
          whisper: { values: 'az egész kártya / csak az eredmények suttogása', def: 'false' },
          chatAvatars: { values: 'false, ha a csevegő avatarjai ki vannak kapcsolva', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'lásd README',
          },
        },
      },
      examples: {
        heading: 'Példák',
        cube: 'Szabadon lebegő, 20 láb élű kocka',
        cone: 'A varázsló körül forduló 5e kúp',
        fireball: 'Fireball: Ügyesség-mentődobás, fél sebzés, jelölő 0 ÉP-nál',
        healing: 'Gyógyítás mentődobás nélkül',
      },
      grid: {
        heading: 'Rácsszabályok játékrendszerenként',
        intro:
          'Két beállítás dönti el, mely mezőket és lényeket éri egy AoE: a `--minGridArea` (egy mező mekkora részét kell lefedni, hogy számítson) és a `--minTokArea` (egy token mekkora részének kell a számító mezőkben lennie). Mindkettő alapértéke `0.01`, így szinte bármilyen átfedés számít. Állítsd be őket a játékod szabályai szerint:',
        colRules: 'Szabályok',
        colSettings: 'Beállítások',
        rows: [
          [
            'D&D 5e 2024: a mező legalább felét lefedő terület az egész mezőre hat',
            '`--minGridArea|0.5`; kúpok: `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: a félmezős szabály kör alakú területekre (gömbök, hengerek) vonatkozik',
            '`--minGridArea|0.5` köröknél; a többi alakzatnál az alapértékek',
          ],
          [
            'D&D 5e 2014, a Xanathar’s sablonmódszere: egy mező számít, ha bármely része a sablon alatt van',
            'Az alapértékek (`0.01` / `0.01`); kúpok: `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: a kitörések és kúpok rácsmetszéspontból indulnak, minden második átló duplán számít, és egy mező a területen van, ha a túlsó széle ott van',
            '`--aoeType|PFcircle, float` vagy `PFcone` a `--forceIntersection|1` beállítással (minden mező legtávolabbi sarkát vizsgálja)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: a kitörések rácssarokból indulnak, és úgy mérjük őket, mint a mozgást; egy lényt akkor ér, ha a helyének bármely mezője a területen van',
            '`PFcircle` a `--forceIntersection|1` beállítással kitörésekhez, `PFcone` kúpokhoz, `line` vonalakhoz; a `--minTokArea` maradjon `0.01`. A kisugárzások (egy lény helyének oldalairól) nincsenek pontosan modellezve: egy Közepes méretű lény közepéből induló `PFcircle` áll hozzá a legközelebb',
          ],
          ['Sablonok, ahol minden lényre hat, amelyhez a sablon hozzáér', 'Az alapértékek (`0.01` / `0.01`)'],
          [
            'Egy mező csak akkor számít, ha a közepe a területen van',
            'Nincs pontos beállítás; köröknél a `--minGridArea|0.5` áll hozzá a legközelebb',
          ],
        ],
        ruling:
          '**A kirajzolt mezők döntenek.** A SmartAoE kiszámítja, hogy az alakzat mennyit fed le az egyes mezőkből, és csak a számító mezőket rajzolja ki, így nincs sablonszél, amit szemre kellene megítélni, bármelyik szabályt használod is.',
        size: '**Lényméret.** A találatot a mezők döntik el, nem az, hogy a terület mennyit fed le egy lényből. Egy tokent akkor ér, ha legalább `--minTokArea` része számító mezőkben van. Az alapértelmezett `0.01` mellett egy számító mezőben lévő Apró lényt eltalál, bármilyen kicsi is a tokenje, és a több mezőre átnyúló tokent is eltalál, ha bármely része számító mezőben van. Csak akkor növeld a `--minTokArea` értékét (pl. `0.5`), ha az asztalotok azt szeretné, hogy egy lény helyének nagy része bent legyen.',
        note: 'A SmartAoE-nek rácsos oldalra van szüksége. Ezek iránymutatások: nézd meg a szabálykönyvedet, mert az asztalok gyakran saját szabályokat használnak a hatásterületekre.',
      },
      integration: {
        heading: 'Más Modok',
        body: 'A Modok reagálhatnak a SmartAoE tokenváltozásaira a `SmartAoE.ObserveTokenChange(fn)` segítségével, és kiolvashatják az általa használt 0 ÉP-jelölők címkéit a `SmartAoE.ZeroHPMarkers()` segítségével. A HealthColors mindkettőt használja.',
      },
      tips: {
        heading: 'Tippek és ismert korlátok',
        rows: [
          [
            'Jumpgate rétegezés',
            'Jumpgate-ben az AoE mezői eltakarhatják a tokeneket (Roll20 hiba). Add hozzá a `--aoeLayer|map` paramétert, vagy frissítsd a böngészőt. A vezérlőtokenre kattintva helyette egy mező jelölődhet ki; a Trigger ettől még működik.',
          ],
          [
            'Csatolt négyzetek és körök',
            'A `float` nélküli rögzített sugarú négyzetek és körök csak egymezős varázslókhoz illeszkednek.',
          ],
          [
            'Vonalhosszak',
            'A vonalak valódi távolságot használnak, ezért az átlók rövidebbek, mint az 5e rácsszámolásnál. Pontos számoláshoz hagyd el a `--radius` paramétert, és helyezd el kézzel a tokent.',
          ],
          [
            'Hívás más Modokból',
            'Add át a `--selectedID` és `--playerID` értéket, vagy telepítsd a SelectManagert, és futtasd egyszer a `!smconfig +playerid` parancsot.',
          ],
          [
            '!forselected és beágyazott dobások',
            'A SelectManager `!forselected` parancsa elhagyja a beágyazott dobásokat, ezért a dobásokat `<<…>>` alakban írd `[[…]]` helyett, pl. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-es (Beacon) lapok',
            'Használd a Mod Script Sandbox v1.5-öt. A mentődobások, a sebzéstípus-attribútumok, a `--ignore` és a `--resource` a 2024-es lapról olvas; a varázslathelyek (`lvlN_slots_expended`) `lvlN_slots_total`-ig számolnak. A Magic Resistance az ilyen nevű képességből jön.',
          ],
          [
            'Nincs alapértelmezett token',
            'Az `AoEControlToken` karakternek szüksége van alapértelmezett tokenre. Ha egy üzenet szerint nincs neki, töröld vagy nevezd át a karaktert, és indítsd újra az API sandboxot: a SmartAoE létrehoz egy újat.',
          ],
          [
            'Elavult kapcsolatok',
            'Ha az AoE-k már nem egyeznek a térképpel (pl. oldalak másolása után), futtasd a `!smartclearcache` parancsot.',
          ],
        ],
      },
      settings: {
        heading: 'Beállítások',
        intro: 'Ezeket a `!smartaoe set` paranccsal, vagy a Mod oldalán az API Scripts képernyőn módosíthatod.',
        colKey: 'Beállítás',
        colName: 'Név',
        colDesc: 'Leírás',
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A SmartAoE menüi, üzenetei, csevegőkártyái és ez a segédanyag ezeken a nyelveken jeleníthetők meg. A varázslatnevek és a --parameters angolul maradnak.',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját nyelvén',
      },
      credits: {
        heading: 'Közreműködők',
        original: 'Eredeti szerző:',
        maintainer: 'Karbantartó:',
      },
      footer: 'Teljes dokumentáció: wiki.roll20.net/SmartAoE',
    },
  };

  // Italian text for SmartAoE (translated from en-US).
  const TRANSLATION$a = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Impostazioni di SmartAoE',
      spells: 'Modelli di incantesimi',
      spell: '{name}',
      macro: 'Macro dei modelli di incantesimi',
    },
    welcome: {
      body: '**SmartAoE {version}** è pronto. Seleziona il token di un incantatore e scegli un modello di incantesimo, oppure apri la dispensa di aiuto per tutte le opzioni.',
    },
    ready: {
      body: '**SmartAoE {version}** è pronto.',
      hint: 'Per vedere un breve riquadro di avvio ogni volta che parte la sandbox API, attiva «{setting}» nelle Impostazioni.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aiuto',
      settings: 'Impostazioni',
      hideReady: 'Nascondi all’avvio',
      spells: 'Modelli di incantesimi',
      generator: 'Menu delle forme',
      macro: 'Crea macro',
      clearCache: 'Dimentica collegamenti AoE',
      allBooks: 'Tutti i manuali',
      rules2014: 'Elenco 2014',
      rules2024: 'Elenco 2024',
    },
    values: {
      on: 'Attivato',
      off: 'Disattivato',
    },
    menu: {
      body: 'Seleziona prima il token dell’incantatore, poi scegli cosa disegnare.',
      tools: 'Strumenti',
      clearConfirm: 'Scrivi YES per dimenticare tutti i collegamenti delle aree di effetto',
    },
    shapesMenu: {
      body: 'Seleziona prima il token dell’incantatore, poi scegli una forma e una dimensione.',
      atRange: 'A distanza',
      fromCaster: 'Dall’incantatore',
      square: 'Quadrato / cubo',
      circle: 'Cerchio / sfera',
      pfCircle: 'Cerchio / sfera PF',
      line: 'Linea',
      cone: 'Cono (chiede l’angolo)',
      cone5e: 'Cono 5e',
      conePF: 'Cono PF',
      variable: 'Libera',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Lingua',
        desc: 'Lingua di menu, messaggi, riquadri della chat e dispensa di aiuto.',
      },
      spellRules: {
        label: 'Regole degli incantesimi',
        desc: 'Quale Manuale del Giocatore seguono i modelli di incantesimi: l’elenco degli incantesimi, le dimensioni cambiate e la regola della griglia (2024: un quadretto conta se almeno metà è coperta; 2014: questa regola solo per le aree circolari).',
        options: {
          2014: 'Regole 2014',
          2024: 'Regole 2024',
        },
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: 'Sussurra al GM un breve riquadro con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox API.',
      },
    },
    spells: {
      intro:
        'Seleziona il token dell’incantatore, poi fai clic su un incantesimo. Gli incantesimi segnati con ⟳ durano: attivali per una creatura con Trigger-Target.',
      listFor: 'Elenco mostrato: {list}.',
      lists: {
        2014: 'Manuale del Giocatore 2014 e Tasha',
        2024: 'Manuale del Giocatore 2024 e Tasha',
        all: 'tutti i manuali',
      },
      extra:
        'Aggiungi un tiro salvezza, danni e segnalini mettendo i --parameters dopo il nome, per esempio: {example}',
      unknown:
        'Non esiste un modello di incantesimo chiamato «{name}». Apri il menu dei modelli di incantesimi per vedere l’elenco.',
      macroMade:
        'La macro {macro} è pronta: apre il menu dei modelli di incantesimi. Spunta "In Bar" sulla macro per mostrarla.',
      macroUpdated: 'La macro {macro} è stata aggiornata.',
      shapes: {
        sphere: 'raggio di {size} ft',
        cube: 'cubo di {size} ft',
        cone: 'cono di {size} ft',
        line: 'linea di {size} ft',
        wideLine: 'linea di {size} ft, larga {width} ft',
        emanation: '{size} ft attorno all’incantatore',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha',
      },
    },
    messages: {
      helpLink: 'Apri la dispensa di aiuto di SmartAoE',
      helpMissing: 'Impossibile creare la dispensa di aiuto; vedi la console API.',
      cacheCleared:
        'La cache di SmartAoE è stata svuotata e tutte le aree di effetto sono state scollegate. Quelle ancora sulla mappa vanno eliminate a mano.',
      characterMade:
        'SmartAoE ha creato il personaggio {name} (con un token predefinito e abilità) da usare come token di controllo.',
      macroMade:
        'SmartAoE ha creato la macro di raccolta {name}. Potresti voler ridurre le sue opzioni per adattarle al tuo sistema di gioco.',
      macroFailed: 'SmartAoE non è riuscito a creare la macro di raccolta {name}.',
      damageApplied: 'Applicati {amount} danni a {name}',
      healed: 'Curati {amount} punti a {name}',
      healedMax: 'Curati {amount} punti a {name} (al massimo)',
      resourceSpentUp: '{alias}: usati {cost}. Ora ne sono usati {value} su {limit}.',
      resourceSpentDown: '{alias} ridotto di {cost}. Valore attuale = {value}',
      coneWidth: 'Impossibile calcolare l’ampiezza del cono, quindi si usa un cono di 90°.',
      playerColour: 'Impossibile usare il colore del giocatore per {key}, quindi si usa il colore predefinito.',
      gridlessUnits:
        'Unità «u» su una mappa senza griglia: il raggio viene calcolato in pixel e sarà probabilmente molto più piccolo del previsto.',
      moveFirst: 'Sposta il token di controllo dell’area per disegnarla prima di attivarla.',
    },
    errors: {
      gmOnly: 'Solo il GM può farlo.',
      badSetting: '«{value}» non è un valore per l’impostazione {key}.',
      badSettingHint: 'Apri le Impostazioni e scegli un valore dall’elenco.',
      selectToken: 'Seleziona un token o indica l’id di un token per continuare.',
      selectCaster: 'Seleziona il token dell’incantatore, oppure indica il suo id con --selectedID.',
      selectTokenToPing: 'Seleziona un token, o indica il suo id, per segnalarlo.',
      selectTokenToRotate: 'Seleziona un token per continuare.',
      selectControlToken:
        'Seleziona un token di controllo AoE (o il suo incantatore) da attivare, oppure indica il suo id.',
      notAnAoE:
        'Quel token non fa parte di nessuna area SmartAoE. Seleziona un token di controllo AoE (o il suo incantatore).',
      noToken: 'Non c’è nessun token con l’id {id}.',
      noTokenMaybeDeleted: 'Non c’è nessun token con l’id {id}. Forse è stato eliminato, oppure l’id è sbagliato.',
      apiNeedsIds:
        'Quando SmartAoE viene chiamato da un’altra Mod, questa deve passare sia --selectedID sia --playerID.',
      noOrigin:
        'Impossibile trovare l’incantatore da --selectedID. Se è stato passato l’id di un personaggio, controlla su quale pagina si trova il nastro dei giocatori.',
      resourceMissing: 'Risorsa «{name}» non trovata.',
      resourceNotNumber: 'Il valore attuale di {name} non è un numero ({value}).',
      resourceLimit: 'Il limite per {alias} («{limit}») non è stato trovato o non è un numero{shown}.',
      resourceWrite:
        'Impossibile aggiornare {alias} («{name}») sulla scheda, quindi l’area non è stata creata. Forse la scheda non permette alle Mod di modificarlo.',
      notEnoughUp: '{alias} insufficiente! {alias} usato = {current} di {limit}, costo = {cost}',
      notEnoughDown: '{alias} insufficiente! {alias} attuale = {current}, costo = {cost}',
      createFailed: 'Roll20 non è riuscito a creare il disegno dell’area, quindi l’area non è stata creata.',
      offMap: 'Il --offset indicato porterebbe il token di controllo fuori dalla mappa.',
      selfShape:
        'Solo un cerchio o un quadrato fluttuante con un raggio fisso può usare --controlTokName|self (per esempio --aoeType|circle, float con --radius|15ft).',
      noControlCharacter: 'Il personaggio «{name}» deve essere nel diario con un token predefinito.',
      noDefaultToken: 'Il personaggio «{name}» non ha un token predefinito, quindi l’area non è stata creata.',
      remakeCharacter:
        'La soluzione più rapida è eliminare o rinominare quel personaggio e poi riavviare la sandbox API: SmartAoE ne crea uno nuovo con il suo token e le sue abilità.',
      setDefaultToken:
        'Per assegnare tu un token predefinito al personaggio, metti il token sulla mappa e selezionalo, poi modifica il personaggio e imposta il token selezionato come token predefinito.',
      gmToldNoToken:
        'L’area non è stata creata: il personaggio «{name}» non ha un token predefinito. Il GM ha ricevuto le istruzioni per risolvere.',
      noControlSide: 'Il token di controllo non ha la faccia {side} (ne ha {count}).',
      noImage:
        'Impossibile trovare l’immagine del token predefinito di {name}. L’immagine deve essere caricata nella tua libreria di Roll20.',
      unexpected: 'Qualcosa è andato storto: {message}',
      rollsFailed: 'Qualcosa è andato storto durante l’elaborazione dei tiri. Roll20 ha risposto: {message}',
      jukebox: 'In questa partita non c’è nessuna traccia del jukebox chiamata {name}.',
      offsetNotNumber: 'Il --offset non è un numero. Scrivilo come --offset|x,y in quadretti.',
      offsetRange: 'Il --offset è troppo grande. Scrivilo come --offset|x,y in quadretti (al massimo 50).',
      resourceCost: 'Il costo di --resource non è un numero ({value}).',
      turnValue: 'Il valore di --turnorder non è un numero, quindi si usa 0.',
      turnFormula: 'La formula di --turnorder non è un numero, quindi viene omessa.',
      blockedBy: 'Valore di --blockedBy sconosciuto. Usa walls, "walls, spread" o none.',
      layer: 'Valore di --aoeLayer sconosciuto. Usa objects, token, gm o map.',
      ignore: 'Scrivi --ignore come --ignore|nomeAttributo,valore.',
      unknownParameter: 'Parametro sconosciuto: --{name}.',
      inlineRoll:
        'Il tiro in linea {index} non ha risultato. Probabilmente un’altra Mod ha inoltrato questo comando senza i suoi tiri, come fa !forselected di SelectManager. Scrivi il tiro come <<formula>> invece di [[formula]], per esempio --damageFormula1|<<8d6>>, così SmartAoE lo tira da sé.',
    },
    card: {
      target: 'Bersaglio',
      roll: 'Tiro',
      passFail: 'S/F?',
      damage: 'Danni',
      dmg: 'Danni:',
      pass: 'S',
      fail: 'F',
      unnamed: 'Bersaglio_{n}',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Aiuto e riferimento',
      overview: {
        heading: 'Panoramica',
        body: 'SmartAoE disegna aree di effetto sulle mappe con griglia e decide in modo coerente quali quadretti e quali creature sono dentro. Può effettuare i tiri salvezza, applicare i danni (con resistenze, vulnerabilità e immunità), aggiungere segnalini di condizione e pubblicare un riquadro dei risultati. Questa dispensa è riservata al GM e viene ricreata ogni volta che la Mod si carica.',
      },
      quickStart: {
        heading: 'Guida rapida',
        steps: [
          'Seleziona il token dell’incantatore ed esegui `!smartaoe menu`, poi scegli un modello di incantesimo (oppure esegui una tua macro `!smartaoe`; la macro `AoEGenerator` sussurra un menu di forme semplici).',
          'Sposta il token di controllo (il mirino) per mirare; coni e linee partono dall’incantatore verso di esso.',
          'Seleziona il token di controllo ed esegui `!smarttrigger` (azione del token Trigger-ALL). Vengono effettuati i tiri salvezza e pubblicato un riquadro dei risultati.',
          'Con `--autoApply|true` danni e segnalini vengono applicati subito; altrimenti usa i pulsanti nel riquadro.',
          'Elimina il token di controllo (o usa `--instant|true`) per rimuovere l’area di effetto.',
        ],
      },
      spells: {
        heading: 'Modelli di incantesimi',
        intro:
          'Forme già pronte per gli incantesimi e gli attacchi ad area più comuni del Manuale del Giocatore 2014 e 2024 e del Calderone Omnicomprensivo di Tasha. Sono indicati solo nome, forma e dimensione: aggiungi il tiro salvezza, i danni e i segnalini che servono alla tua partita come parametri extra. L’impostazione Regole degli incantesimi sceglie l’elenco e la regola della griglia.',
        usage: [
          'Menu: `!smartaoe spells` (aggiungi `2014`, `2024`, `tce` o `all` per un altro elenco), oppure la macro AoESpells creata da `!smartaoe spells macro`.',
          'Un incantesimo: `!smartaoe spell fireball`, seguito dai tuoi parametri, per esempio `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Gli incantesimi segnati con ⟳ creano un’area che dura: attivala per una creatura che vi entra o vi inizia il turno con Trigger-Target (`!smartquery`). Gli altri vengono rimossi una volta attivati.',
          'Cubi e sfere fluttuano: sposta il token di controllo per posizionarli. Le emanazioni si spostano con l’incantatore.',
        ],
        colSpell: 'Incantesimo',
        colShape: 'Forma',
        colBooks: 'Manuali',
        colCommand: 'Comando',
      },
      commands: {
        heading: 'Comandi',
        colCommand: 'Comando',
        colDesc: 'Descrizione',
        create: 'Crea un’area di effetto per il token selezionato (o --selectedID). Vedi i parametri più sotto.',
        menu: 'Sussurra il menu: modelli di incantesimi, forme, impostazioni e aiuto.',
        spells:
          'Sussurra il menu dei modelli di incantesimi; aggiungi 2014, 2024, tce o all per un altro elenco, oppure macro per creare la macro AoESpells.',
        spell: 'Crea l’area di un modello di incantesimo per il token selezionato; i parametri extra vanno dopo.',
        set: 'Mostra le impostazioni, o ne cambia una (solo GM).',
        help: 'Ricrea questa dispensa di aiuto e sussurra un link a essa.',
        trigger:
          'Attiva l’area del token di controllo selezionato (o quello di cui è dato l’id) su tutto ciò che contiene. Funziona anche selezionare uno dei quadretti dell’area.',
        query:
          'Attiva solo le aree che si sovrappongono al quadretto di un token, ad es. `!smartquery @{target|Choose a Target|token_id}` per gli effetti a inizio o fine turno.',
        rotate: 'Sposta l’origine di un cono all’angolo o al lato successivo dell’incantatore.',
        remove: 'Rimuove tutte le aree e i token di controllo collegati al token selezionato.',
        clearCache:
          'Dimentica tutti i collegamenti delle aree salvati nella partita (token e disegni restano). Usalo solo se i collegamenti sono danneggiati.',
        apply: 'Usato dai pulsanti Applica del riquadro della chat. Di norma non si scrive a mano.',
      },
      params: {
        heading: 'Parametri di !smartaoe',
        intro: 'I parametri non distinguono maiuscole e minuscole. Le opzioni sì/no accettano true/yes/1 e false/no/0.',
        colParameter: 'Parametro',
        colValues: 'Valori',
        colDefault: 'Predefinito',
        groups: {
          shape: 'Forma e posizionamento',
          control: 'Token di controllo e aspetto',
          saves: 'Tiri salvezza, danni e segnalini',
          card: 'Riquadro della chat',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, angolo], PFcone, 5econe; aggiungi ", float" a quadrati e cerchi per staccarli',
            def: 'line',
          },
          radius: { values: 'numero con unità (30ft, 6u), numero semplice = pixel, oppure variable', def: 'variable' },
          width: { values: 'spessore del muro (solo wall)', def: '1 quadretto' },
          origin: { values: 'center, nearest, oppure "nearest, face"', def: 'center' },
          offset: { values: 'spostamento x, y dell’origine rispetto all’incantatore, in quadretti', def: '0, 0' },
          forceIntersection: { values: 'aggancia il token di controllo alle intersezioni della griglia', def: 'auto' },
          minArea: { values: 'frazione (0–1) di un quadretto / un token che deve essere coperta', def: '0.01' },
          instant: { values: 'elimina il token di controllo una volta attivato', def: 'false' },
          affectsCaster: { values: 'l’incantatore può essere colpito', def: 'false' },
          blockedBy: {
            values: 'walls (si ferma a muri e porte chiuse), "walls, spread" (aggira anche gli angoli) o none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm o map (map evita il problema dei livelli di Jumpgate)',
            def: 'objects',
          },
          ids: {
            values: 'id del token dell’incantatore / id del giocatore che controlla (per chiamate da altre Mod)',
            def: 'selezione',
          },
          controlTokName: {
            values: 'personaggio di cui si usa il token predefinito, oppure self',
            def: 'AoEControlToken',
          },
          controlTokSize: {
            values: 'dimensione in quadretti / faccia di un token a più facce',
            def: '1 / predefinita',
          },
          isDrawing: {
            values: 'flag di disegno del token di controllo / testo del suggerimento',
            def: 'false / nessuno',
          },
          aoeColor: { values: 'riempimento #RRGGBBAA / contorno #RRGGBB, oppure player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'colore delle linee della griglia (alfa 00 le nasconde) / contorno senza riempimento',
            def: '#000000 / false',
          },
          fx: { values: 'effetto Roll20 <tipo>-<colore> su ogni quadretto colpito', def: 'nessuno' },
          sounds: { values: 'nomi delle tracce del jukebox', def: 'nessuno' },
          turnorder: { values: 'nome, valore, formula, linked', def: 'linked' },
          dc: {
            values: 'CD del tiro salvezza / 5eSTR…5eCHA o una formula (<<…>> e a{…} tirano per bersaglio)',
            def: '0 / nessuno',
          },
          noSave: {
            values:
              'nessun tiro salvezza (presunto se manca --saveFormula) / nomeAttributo, valore per escludere personaggi',
            def: 'false / nessuno',
          },
          damageFormula: {
            values: 'numero o tiro per ciascuna; negativo cura; la formula 2 si può usare da sola',
            def: 'nessuno',
          },
          damageType: { values: 'tipo di danno di ogni formula', def: 'nessuno' },
          damageSaveRule: { values: 'operazione in caso di tiro salvezza riuscito', def: '*0.5' },
          bar: { values: 'barra/e da modificare, ad es. 3,1 / applica senza i pulsanti della chat', def: '1 / false' },
          defences: {
            values:
              'attributi che elencano le difese del bersaglio; le aree di effetto contano come magiche, quindi i tipi a cui si resiste solo contro attacchi non magici vengono ignorati',
            def: 'npc_resistances …',
          },
          rules: { values: 'operazione per resistenza / vulnerabilità (l’immunità è *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'nomeAttributo, costo, alias, limite: una risorsa (ad es. uno slot incantesimo) che l’incantatore spende. Scende fino a 0 oppure, con un limite (un numero, max o un attributo), sale fino a quel limite. Gli slot incantesimo della scheda 2024 (lvlN_slots_expended) salgono fino a lvlN_slots_total senza limite',
            def: 'costo 1',
          },
          conditions: {
            values: 'segnalino/i su tiro salvezza fallito / riuscito (@# aggiunge un numero)',
            def: 'nessuno',
          },
          zeroHP: {
            values: 'segnalino quando l’ultima barra arriva a 0 / rimuovi il token a 0',
            def: 'nessuno / false',
          },
          casterCondition: { values: 'segnalino sull’incantatore, oppure "segnalino, onFail"', def: 'nessuno' },
          cardText: { values: 'titolo, sottotitoli e descrizione del riquadro (%br% = a capo)', def: 'SmartAoE' },
          hideNames: { values: 'mostra i bersagli come Target_1, Target_2…', def: 'false' },
          whisper: { values: 'sussurra l’intero riquadro / solo i risultati', def: 'false' },
          chatAvatars: { values: 'false se gli avatar della chat sono disattivati', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'vedi il README',
          },
        },
      },
      examples: {
        heading: 'Esempi',
        cube: 'Cubo di 20 ft che fluttua liberamente',
        cone: 'Cono 5e che ruota attorno all’incantatore',
        fireball: 'Fireball: tiro salvezza su DES, metà danni, segnalino a 0 PF',
        healing: 'Cura senza tiro salvezza',
      },
      grid: {
        heading: 'Regole della griglia per sistema di gioco',
        intro:
          'Due impostazioni decidono quali quadretti e quali creature un’area colpisce: `--minGridArea` (quanta parte di un quadretto deve essere coperta perché conti) e `--minTokArea` (quanta parte di un token deve stare nei quadretti contati). Entrambe valgono `0.01` per impostazione predefinita, quindi quasi ogni sovrapposizione conta. Regolale secondo le regole del tuo gioco:',
        colRules: 'Regole',
        colSettings: 'Impostazioni',
        rows: [
          [
            'D&D 5e 2024: un’area che copre almeno metà di un quadretto ha effetto sull’intero quadretto',
            '`--minGridArea|0.5`; coni con `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Guida del Dungeon Master: la regola del mezzo quadretto vale per le aree circolari (sfere, cilindri)',
            '`--minGridArea|0.5` sui cerchi; i valori predefiniti sulle altre forme',
          ],
          [
            'D&D 5e 2014, metodo delle sagome della Guida Omnicomprensiva di Xanathar: un quadretto conta se una qualsiasi sua parte è sotto la sagoma',
            'I valori predefiniti (`0.01` / `0.01`); coni con `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: esplosioni e coni partono da un’intersezione della griglia, una diagonale su due conta doppio, e un quadretto è nell’area se lo è il suo bordo più lontano',
            '`--aoeType|PFcircle, float` o `PFcone` con `--forceIntersection|1` (controlla l’angolo più lontano di ogni quadretto)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: le esplosioni partono da un angolo della griglia e si misurano come il movimento; una creatura è colpita se un qualsiasi quadretto del suo spazio è nell’area',
            '`PFcircle` con `--forceIntersection|1` per le esplosioni, `PFcone` per i coni, `line` per le linee; lascia `--minTokArea` a `0.01`. Le emanazioni (dai lati dello spazio di una creatura) non sono riprodotte esattamente: un `PFcircle` dal centro di una creatura Media è il più vicino',
          ],
          ['Sagome per cui è colpita ogni creatura che la sagoma tocca', 'I valori predefiniti (`0.01` / `0.01`)'],
          [
            'Un quadretto conta solo se il suo centro è nell’area',
            'Nessuna impostazione esatta; `--minGridArea|0.5` è la più vicina per i cerchi',
          ],
        ],
        ruling:
          '**Decidono i quadretti disegnati.** SmartAoE calcola quanta parte di ogni quadretto la forma copre e disegna solo i quadretti che contano, quindi non c’è un bordo della sagoma da giudicare a occhio, qualunque regola tu usi.',
        size: '**Taglia delle creature.** A decidere chi è colpito sono i quadretti, non quanta parte della creatura copre l’area. Un token è colpito quando almeno una frazione `--minTokArea` della sua superficie sta in quadretti contati. Con il valore predefinito `0.01`, una creatura Minuscola in un quadretto contato è colpita per quanto piccolo sia il suo token, e un token a cavallo di più quadretti è colpito se una sua parte qualsiasi è in un quadretto contato. Alza `--minTokArea` (ad es. `0.5`) solo se il tuo tavolo vuole che gran parte dello spazio di una creatura sia dentro.',
        note: 'SmartAoE ha bisogno di una pagina con griglia. Queste sono indicazioni: controlla il tuo manuale, perché molti tavoli usano regole della casa per le aree di effetto.',
      },
      integration: {
        heading: 'Altre Mod',
        body: 'Le Mod possono reagire alle modifiche ai token fatte da SmartAoE con `SmartAoE.ObserveTokenChange(fn)` e leggere i segnalini di 0 PF che ha usato con `SmartAoE.ZeroHPMarkers()`. HealthColors li usa entrambi.',
      },
      tips: {
        heading: 'Consigli e limiti noti',
        rows: [
          [
            'Livelli in Jumpgate',
            'In Jumpgate i quadretti dell’area possono coprire i token (un problema di Roll20). Aggiungi `--aoeLayer|map` o ricarica il browser. Facendo clic sul token di controllo può venire selezionato un quadretto; l’attivazione funziona lo stesso.',
          ],
          [
            'Quadrati e cerchi agganciati',
            'Quadrati e cerchi a raggio fisso senza `float` vanno bene solo per incantatori di un quadretto.',
          ],
          [
            'Lunghezza delle linee',
            'Le linee usano la distanza reale, quindi le diagonali sono più corte del conteggio a quadretti della 5e. Ometti `--radius` e posiziona il token a mano per un conteggio esatto.',
          ],
          [
            'Chiamate da altre Mod',
            'Passa `--selectedID` e `--playerID`, oppure installa SelectManager ed esegui una volta `!smconfig +playerid`.',
          ],
          [
            '!forselected e tiri in linea',
            'Il `!forselected` di SelectManager scarta i tiri in linea, quindi scrivi i tiri come `<<…>>` invece di `[[…]]`, ad es. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Schede 2024 (Beacon)',
            'Usa la Mod Script Sandbox v1.5. Tiri salvezza, attributi dei tipi di danno, `--ignore` e `--resource` leggono la scheda 2024; gli slot incantesimo (`lvlN_slots_expended`) salgono fino a `lvlN_slots_total`. La Resistenza alla magia deriva da un privilegio con quel nome.',
          ],
          [
            'Nessun token predefinito',
            'Il personaggio `AoEControlToken` ha bisogno di un token predefinito. Se un messaggio dice che non ne ha uno, elimina o rinomina il personaggio e riavvia la sandbox API: SmartAoE ne crea uno nuovo.',
          ],
          [
            'Collegamenti obsoleti',
            'Se le aree non corrispondono più alla mappa (ad es. dopo aver copiato delle pagine), esegui `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Impostazioni',
        intro: 'Modificale con `!smartaoe set`, oppure nella pagina della Mod nella schermata API Scripts.',
        colKey: 'Impostazione',
        colName: 'Nome',
        colDesc: 'Descrizione',
      },
      languages: {
        heading: 'Lingue',
        body: 'Menu, messaggi, riquadri della chat di SmartAoE e questa dispensa possono essere mostrati in queste lingue. I nomi degli incantesimi e i --parameters restano in inglese.',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Riconoscimenti',
        original: 'Autore originale:',
        maintainer: 'Mantenuto da',
      },
      footer: 'Documentazione completa: wiki.roll20.net/SmartAoE',
    },
  };

  // Japanese text for SmartAoE (translated from en-US).
  const TRANSLATION$9 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE 設定',
      spells: '呪文テンプレート',
      spell: '{name}',
      macro: '呪文テンプレート・マクロ',
    },
    welcome: {
      body: '**SmartAoE {version}** の準備ができました。術者のトークンを選択して呪文テンプレートを選ぶか、ヘルプ・ハンドアウトですべてのオプションを確認してください。',
    },
    ready: {
      body: '**SmartAoE {version}** の準備ができました。',
      hint: 'API サンドボックスの起動時に毎回短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    buttons: {
      menu: 'メニュー',
      help: 'ヘルプ',
      settings: '設定',
      hideReady: '起動時は非表示',
      spells: '呪文テンプレート',
      generator: '図形メニュー',
      macro: 'マクロを作成',
      clearCache: 'AoEリンクを破棄',
      allBooks: '全書籍',
      rules2014: '2014版',
      rules2024: '2024版',
    },
    values: {
      on: 'オン',
      off: 'オフ',
    },
    menu: {
      body: 'まず術者のトークンを選択し、それから描くものを選んでください。',
      tools: 'ツール',
      clearConfirm: 'すべての AoE リンクを破棄するには YES と入力してください',
    },
    shapesMenu: {
      body: 'まず術者のトークンを選び、次に形と大きさを選んでください。',
      atRange: '離れた地点に',
      fromCaster: '術者を起点に',
      square: '正方形 / 立方体',
      circle: '円 / 球形',
      pfCircle: 'PF 円 / 球形',
      line: '直線',
      cone: '円錐形（角度を指定）',
      cone5e: '5e 円錐形',
      conePF: 'PF 円錐形',
      variable: '可変',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: '言語',
        desc: 'メニュー、メッセージ、チャット・カード、ヘルプ・ハンドアウトの言語です。',
      },
      spellRules: {
        label: '呪文ルール',
        desc: '呪文テンプレートが従う『プレイヤーズ・ハンドブック』の版です。呪文リスト、変更されたサイズ、グリッドのルールが変わります（2024：マスの半分以上が覆われていればそのマスを数える。2014：そのルールを円形の範囲にだけ使う）。',
        options: {
          2014: '2014 ルール',
          2024: '2024 ルール',
        },
      },
      showReadyMessage: {
        label: '起動時に準備完了メッセージを表示',
        desc: 'API サンドボックスの起動時に毎回、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
      },
    },
    spells: {
      intro:
        '術者のトークンを選択し、呪文をクリックしてください。⟳ の付いた呪文は持続します。クリーチャーに対しては Trigger-Target で発動させてください。',
      listFor: '表示中：{list}。',
      lists: {
        2014: '2014年版『プレイヤーズ・ハンドブック』と『ターシャの万物の大釜』',
        2024: '2024年版『プレイヤーズ・ハンドブック』と『ターシャの万物の大釜』',
        all: 'すべての書籍',
      },
      extra: '名前の後に --parameters を付けると、セーヴ、ダメージ、マーカーを追加できます。例：{example}',
      unknown:
        '「{name}」という呪文テンプレートはありません。呪文テンプレート・メニューを開いて一覧を確認してください。',
      macroMade:
        '{macro} マクロの準備ができました。呪文テンプレート・メニューを開きます。マクロの「In Bar」にチェックを入れると表示されます。',
      macroUpdated: '{macro} マクロを更新しました。',
      shapes: {
        sphere: '半径{size}フィート',
        cube: '{size}フィートの立方体',
        cone: '{size}フィートの円錐形',
        line: '長さ{size}フィートの直線',
        wideLine: '長さ{size}フィート、幅{width}フィートの直線',
        emanation: '術者の周囲{size}フィート',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'ターシャ',
      },
    },
    messages: {
      helpLink: 'SmartAoE ヘルプ・ハンドアウトを開く',
      helpMissing: 'ヘルプ・ハンドアウトを作成できませんでした。API コンソールを確認してください。',
      cacheCleared:
        'SmartAoE のキャッシュを消去し、すべての AoE のリンクを解除しました。マップに残っている AoE は手作業で削除してください。',
      characterMade:
        'SmartAoE はコントロール・トークン用にキャラクター {name}（デフォルト・トークンとアビリティ付き）を作成しました。',
      macroMade:
        'SmartAoE はコレクション・マクロ {name} を作成しました。ゲーム・システムに合わせてオプションを減らすとよいでしょう。',
      macroFailed: 'SmartAoE はコレクション・マクロ {name} を作成できませんでした。',
      damageApplied: '{name} に {amount} ダメージを与えました',
      healed: '{name} を {amount} 回復しました',
      healedMax: '{name} を {amount} 回復しました（最大値）',
      resourceSpentUp: '{alias}：{cost} 使用。現在 {limit} 中 {value} 使用済み。',
      resourceSpentDown: '{alias} が {cost} 減りました。現在の値 = {value}',
      coneWidth: '円錐形の幅を求められなかったため、90°の円錐形を使います。',
      playerColour: '{key} にプレイヤーの色を使えなかったため、デフォルトの色を使います。',
      gridlessUnits:
        'グリッドのないマップで単位「u」が使われています。半径はピクセルで計算されるため、予想よりかなり小さくなるでしょう。',
      moveFirst: '発動させる前に、AoE のコントロール・トークンを動かして範囲を描いてください。',
    },
    errors: {
      gmOnly: 'それができるのは GM だけです。',
      badSetting: '「{value}」は設定 {key} の値ではありません。',
      badSettingHint: '設定を開いて、一覧から値を選んでください。',
      selectToken: '続けるには、トークンを選択するかトークン ID を指定してください。',
      selectCaster: '術者のトークンを選択するか、--selectedID でその ID を指定してください。',
      selectTokenToPing: 'ピンを打つには、トークンを選択するかそのトークン ID を指定してください。',
      selectTokenToRotate: '続けるにはトークンを選択してください。',
      selectControlToken:
        '発動させる AoE コントロール・トークン（またはその術者）を選択するか、そのトークン ID を指定してください。',
      notAnAoE:
        'そのトークンは SmartAoE の一部ではありません。AoE コントロール・トークン（またはその術者）を選択してください。',
      noToken: 'ID {id} のトークンはありません。',
      noTokenMaybeDeleted: 'ID {id} のトークンはありません。削除されたか、ID が間違っている可能性があります。',
      apiNeedsIds: '他の Mod から SmartAoE を呼び出すときは、--selectedID と --playerID の両方を渡す必要があります。',
      noOrigin:
        '--selectedID から術者が見つかりませんでした。キャラクター ID を渡した場合は、プレイヤー・リボンがどのページにあるか確認してください。',
      resourceMissing: 'リソース「{name}」が見つかりませんでした。',
      resourceNotNumber: '{name} の現在の値が数値ではありません（{value}）。',
      resourceLimit: '{alias} の上限（「{limit}」）が見つからないか、数値ではありません{shown}。',
      resourceWrite:
        'シートの {alias}（「{name}」）を更新できなかったため、AoE は作成されませんでした。シートが Mod による変更を許可していない可能性があります。',
      notEnoughUp: '{alias} が足りません！ {alias} 使用済み = {limit} 中 {current}、コスト = {cost}',
      notEnoughDown: '{alias} が足りません！ 現在の {alias} = {current}、コスト = {cost}',
      createFailed: 'Roll20 が AoE の図形を作成できなかったため、AoE は作成されませんでした。',
      offMap: '指定された --offset ではコントロール・トークンがマップの外に出てしまいます。',
      selfShape:
        '--controlTokName|self を使えるのは、半径が決まった浮動する円か正方形だけです（例：--aoeType|circle, float と --radius|15ft）。',
      noControlCharacter: 'キャラクター「{name}」がデフォルト・トークン付きでジャーナルにある必要があります。',
      noDefaultToken: 'キャラクター「{name}」にデフォルト・トークンがないため、AoE を作成できませんでした。',
      remakeCharacter:
        '一番早い解決方法は、そのキャラクターを削除するか名前を変えてから、API サンドボックスを再起動することです。SmartAoE がトークンとアビリティ付きの新しいキャラクターを作成します。',
      setDefaultToken:
        '自分でデフォルト・トークンを設定するには、トークンをマップに置いて選択し、キャラクターを編集して、選択したトークンをデフォルト・トークンに設定してください。',
      gmToldNoToken:
        'AoE を作成できませんでした。キャラクター「{name}」にデフォルト・トークンがありません。直し方は GM に伝えてあります。',
      noControlSide: 'コントロール・トークンに面 {side} はありません（面は {count} 個です）。',
      noImage:
        '{name} のデフォルト・トークンの画像が見つかりませんでした。画像は Roll20 ライブラリにアップロードされている必要があります。',
      unexpected: '問題が発生しました：{message}',
      rollsFailed: 'ロールの処理中に問題が発生しました。Roll20 のメッセージ：{message}',
      jukebox: 'このゲームには {name} というジュークボックスのトラックはありません。',
      offsetNotNumber: '--offset が数値ではありません。マス単位で --offset|x,y と書いてください。',
      offsetRange: '--offset が遠すぎます。マス単位で --offset|x,y と書いてください（最大 50）。',
      resourceCost: '--resource のコストが数値ではありません（{value}）。',
      turnValue: '--turnorder の値が数値ではないため、0 を使います。',
      turnFormula: '--turnorder の式が数値ではないため、省略します。',
      blockedBy: '不明な --blockedBy の値です。walls、"walls, spread" または none を使ってください。',
      layer: '不明な --aoeLayer の値です。objects、token、gm または map を使ってください。',
      ignore: '--ignore は --ignore|attributeName,value の形で書いてください。',
      unknownParameter: '不明なパラメーター：--{name}。',
      inlineRoll:
        'インライン・ロール {index} に結果がありません。SelectManager の !forselected のように、別の Mod がロールなしでこのコマンドを渡した可能性があります。ロールを [[formula]] ではなく <<formula>> と書くと（例：--damageFormula1|<<8d6>>）、SmartAoE が自分でロールします。',
    },
    card: {
      target: '対象',
      roll: '出目',
      passFail: '成/失',
      damage: 'ダメージ',
      dmg: 'ダメージ：',
      pass: '成',
      fail: '失',
      unnamed: '対象_{n}',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: 'ヘルプとリファレンス',
      overview: {
        heading: '概要',
        body: 'SmartAoE はグリッドのあるマップに効果範囲を描き、どのマスとクリーチャーが範囲内かを一貫したルールで判定します。セーヴィング・スローのロール、ダメージの適用（抵抗、脆弱性、完全耐性を含む）、状態マーカーの追加、結果カードの投稿ができます。このハンドアウトは GM 専用で、Mod が読み込まれるたびに作り直されます。',
      },
      quickStart: {
        heading: 'クイック・スタート',
        steps: [
          '術者のトークンを選択して `!smartaoe menu` を実行し、呪文テンプレートを選びます（または自作の `!smartaoe` マクロを実行します。`AoEGenerator` マクロは基本図形のメニューをささやきます）。',
          'コントロール・トークン（照準）を動かして狙います。円錐形と直線は術者からその方向へ伸びます。',
          'コントロール・トークンを選択して `!smarttrigger`（トークン・アクション Trigger-ALL）を実行します。セーヴがロールされ、結果カードが投稿されます。',
          '`--autoApply|true` を付けるとダメージとマーカーがすぐに適用されます。付けない場合はカードのボタンを使います。',
          'コントロール・トークンを削除する（または `--instant|true` を使う）と AoE が消えます。',
        ],
      },
      spells: {
        heading: '呪文テンプレート',
        intro:
          '2014年版と2024年版の『プレイヤーズ・ハンドブック』および『ターシャの万物の大釜』にある、よく使う範囲呪文や攻撃の既成の図形です。名前、形、サイズだけが決まっています。ゲームに必要なセーヴ、ダメージ、マーカーは追加のパラメーターで加えてください。呪文ルールの設定で、リストとグリッドのルールが決まります。',
        usage: [
          'メニュー：`!smartaoe spells`（別のリストには `2014`、`2024`、`tce` または `all` を付けます）、または `!smartaoe spells macro` で作られる AoESpells マクロ。',
          '1 つの呪文：`!smartaoe spell fireball` の後に自分のパラメーターを付けます。例：`!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`。',
          '⟳ の付いた呪文は持続する範囲を作ります。範囲に入ったクリーチャーや範囲内でターンを開始したクリーチャーに対して、Trigger-Target（`!smartquery`）で発動させてください。それ以外は発動すると消えます。',
          '立方体と球形は浮動します。コントロール・トークンを動かして配置してください。放射は術者と一緒に動きます。',
        ],
        colSpell: '呪文',
        colShape: '形',
        colBooks: '書籍',
        colCommand: 'コマンド',
      },
      commands: {
        heading: 'コマンド',
        colCommand: 'コマンド',
        colDesc: '説明',
        create: '選択したトークン（または --selectedID）の AoE を作成します。下の「パラメーター」を参照してください。',
        menu: 'メニューをささやきます：呪文テンプレート、図形、設定、ヘルプ。',
        spells:
          '呪文テンプレート・メニューをささやきます。別のリストには 2014、2024、tce または all を、AoESpells マクロを作るには macro を付けます。',
        spell: '選択したトークンに 1 つの呪文テンプレートの AoE を作成します。追加のパラメーターはその後に付けます。',
        set: '設定を表示するか、1 つを変更します（GM のみ）。',
        help: 'このヘルプ・ハンドアウトを作り直し、そのリンクをささやきます。',
        trigger:
          '選択したコントロール・トークンの AoE（または ID を指定したもの）を、範囲内のすべてに対して発動させます。AoE のマスの 1 つを選択しても動作します。',
        query:
          'トークンのマスに重なる AoE だけを発動させます。例：ターン開始時・終了時の効果には `!smartquery @{target|Choose a Target|token_id}`。',
        rotate: '円錐形の起点を術者の次の角または辺に移します。',
        remove: '選択したトークンにリンクされたすべての AoE とコントロール・トークンを削除します。',
        clearCache:
          'ゲームに保存されたすべての AoE リンクを消去します（トークンと図形は残ります）。リンクが壊れた場合にだけ使ってください。',
        apply: 'チャット・カードの適用ボタンが使います。通常は手で入力しません。',
      },
      params: {
        heading: '!smartaoe のパラメーター',
        intro:
          'パラメーターは大文字と小文字を区別しません。はい／いいえのオプションには true/yes/1 と false/no/0 が使えます。',
        colParameter: 'パラメーター',
        colValues: '値',
        colDefault: 'デフォルト',
        groups: {
          shape: '形と配置',
          control: 'コントロール・トークンと外観',
          saves: 'セーヴ、ダメージ、マーカー',
          card: 'チャット・カード',
        },
        rows: {
          aoeType: {
            values:
              'line、square、circle、PFcircle、wall、cone[, angle]、PFcone、5econe。正方形と円に ", float" を付けると術者から切り離されます',
            def: 'line',
          },
          radius: { values: '単位付きの数値（30ft、6u）、単位なしの数値 = ピクセル、または variable', def: 'variable' },
          width: { values: '壁の厚さ（wall のみ）', def: '1 マス' },
          origin: { values: 'center、nearest、または "nearest, face"', def: 'center' },
          offset: { values: '術者からの起点の x, y オフセット（グリッドのマス単位）', def: '0, 0' },
          forceIntersection: { values: 'コントロール・トークンをグリッドの交点に吸着させる', def: 'auto' },
          minArea: { values: '覆われる必要があるマス／トークンの割合（0–1）', def: '0.01' },
          instant: { values: '発動したらコントロール・トークンを削除する', def: 'false' },
          affectsCaster: { values: '術者も影響を受ける', def: 'false' },
          blockedBy: {
            values: 'walls（壁と閉じた扉で止まる）、"walls, spread"（角を回り込んで広がる）または none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token、gm または map（map なら Jumpgate の重なり順の問題を避けられる）',
            def: 'objects',
          },
          ids: {
            values: '術者のトークン ID ／操作するプレイヤーの ID（他の Mod からの呼び出し用）',
            def: '選択',
          },
          controlTokName: { values: 'デフォルト・トークンを使うキャラクター、または self', def: 'AoEControlToken' },
          controlTokSize: { values: 'マス単位のサイズ／多面トークンの面', def: '1 ／ デフォルト' },
          isDrawing: { values: 'コントロール・トークンの描画フラグ／ツールチップの文', def: 'false ／ none' },
          aoeColor: { values: '#RRGGBBAA の塗り／#RRGGBB の輪郭、または player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'グリッド線の色（アルファ 00 で非表示）／塗りなしの輪郭', def: '#000000 / false' },
          fx: { values: '影響を受ける各マスに Roll20 のエフェクト <type>-<colour>', def: 'none' },
          sounds: { values: 'ジュークボックスのトラック名', def: 'none' },
          turnorder: { values: '名前、値、式、linked', def: 'linked' },
          dc: { values: 'セーヴ DC ／ 5eSTR…5eCHA または式（<<…>> と a{…} は対象ごとにロール）', def: '0 ／ none' },
          noSave: {
            values: 'セーヴなし（--saveFormula がないときはこれとみなす）／除外するキャラクターの attrName, value',
            def: 'false ／ none',
          },
          damageFormula: { values: 'それぞれ数値またはロール。負の値は回復。式 2 は単独でも使える', def: 'none' },
          damageType: { values: '各式のダメージ種別', def: 'none' },
          damageSaveRule: { values: 'セーヴ成功時の演算', def: '*0.5' },
          bar: { values: '変更するバー（例：3,1）／チャットのボタンなしで適用', def: '1 / false' },
          defences: {
            values: '対象の防御を列挙する属性。AoE は魔法として扱うため、非魔法の攻撃にだけ抵抗する種別は無視されます',
            def: 'npc_resistances …',
          },
          rules: { values: '抵抗／脆弱性の演算（完全耐性は *0）', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit：術者が消費するリソース（例：呪文スロット）。0 まで減っていくか、上限（数値、max または属性）があればそこまで増えていきます。2024 シートの呪文スロット（lvlN_slots_expended）は上限なしで lvlN_slots_total まで増えます',
            def: 'コスト 1',
          },
          conditions: { values: 'セーヴ失敗時／成功時のマーカー（@# で数値を付ける）', def: 'none' },
          zeroHP: { values: '最後のバーが 0 になったときのマーカー／0 でトークンを削除', def: 'none / false' },
          casterCondition: { values: '術者へのマーカー、または "marker, onFail"', def: 'none' },
          cardText: { values: 'カードのタイトル、サブタイトル、説明（%br% = 改行）', def: 'SmartAoE' },
          hideNames: { values: '対象を「対象_1」「対象_2」…と表示する', def: 'false' },
          whisper: { values: 'カード全体／結果だけをささやく', def: 'false' },
          chatAvatars: { values: 'チャット・アバターをオフにしている場合は false', def: 'true' },
          styling: {
            values:
              '--titleCardBackground、--titleFontFace/Color/Size、--bodyFontFace/Size、--tableBGColor、--evenRowBackground、…',
            def: 'README を参照',
          },
        },
      },
      examples: {
        heading: '例',
        cube: '自由に浮動する20フィートの立方体',
        cone: '術者の周りを回る5eの円錐形',
        fireball: 'Fireball：【敏捷力】セーヴ、半減ダメージ、HP 0 マーカー',
        healing: 'セーヴなしの回復',
      },
      grid: {
        heading: 'ゲーム・システム別のグリッド・ルール',
        intro:
          'AoE がどのマスとクリーチャーに当たるかは 2 つの設定で決まります。`--minGridArea`（マスがどれだけ覆われれば数えるか）と `--minTokArea`（トークンのどれだけが数えたマスに入っている必要があるか）です。どちらもデフォルトは `0.01` なので、ほとんどどんな重なりでも数えます。ゲームのルールに合わせて設定してください：',
        colRules: 'ルール',
        colSettings: '設定',
        rows: [
          [
            'D&D 5e 2024：マスの半分以上を覆う範囲は、そのマス全体に効果がある',
            '`--minGridArea|0.5`。円錐形には `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014、『ダンジョン・マスターズ・ガイド』：半マス・ルールは円形の範囲（球形、円柱形）について示されている',
            '円には `--minGridArea|0.5`。他の形にはデフォルト',
          ],
          [
            'D&D 5e 2014、『ザナサーの百科全書』のテンプレート方式：テンプレートの下に少しでも入っているマスは数える',
            'デフォルト（`0.01` / `0.01`）。円錐形には `5econe`',
          ],
          [
            'Pathfinder 1e、D&D 3.5、Starfinder 1e：爆発と円錐形はグリッドの交点から始まり、斜めは 2 回目ごとに 2 倍に数え、マスの遠い側の辺が範囲内ならそのマスは範囲内',
            '`--aoeType|PFcircle, float` または `PFcone` と `--forceIntersection|1`（各マスの最も遠い角を調べる）',
          ],
          [
            'Pathfinder 2e、Starfinder 2e：爆発はグリッドの角から始まり移動と同じように測る。クリーチャーの占有空間のどれか 1 マスが範囲内なら当たる',
            '爆発には `PFcircle` と `--forceIntersection|1`、円錐形には `PFcone`、直線には `line`。`--minTokArea` は `0.01` のままにします。放射（クリーチャーの占有空間の辺から）は正確には再現できません。中型クリーチャーの中心からの `PFcircle` が最も近くなります',
          ],
          ['テンプレートが触れたクリーチャーすべてに効果があるテンプレート', 'デフォルト（`0.01` / `0.01`）'],
          [
            'マスの中心が範囲内にあるときだけそのマスを数える',
            '正確な設定はありません。円には `--minGridArea|0.5` が最も近くなります',
          ],
        ],
        ruling:
          '**描かれたマスがそのまま裁定です。** SmartAoE は形が各マスをどれだけ覆うかを計算し、数えるマスだけを描きます。どのルールを使っても、テンプレートの縁を目で判断する必要はありません。',
        size: '**クリーチャーのサイズ。** 当たりはマスで決まり、範囲がクリーチャーをどれだけ覆うかでは決まりません。トークンの `--minTokArea` 以上が数えたマスにあれば当たります。デフォルトの `0.01` では、数えたマスにいる超小型クリーチャーはトークンがどれだけ小さくても当たり、複数のマスにまたがるトークンは、どこか一部が数えたマスにあれば当たります。クリーチャーの占有空間の大部分が範囲内であることを求める場合にだけ、`--minTokArea` を上げてください（例：`0.5`）。',
        note: 'SmartAoE にはグリッドのあるページが必要です。これらは目安です。卓では効果範囲にハウス・ルールを使うことが多いので、ルールブックを確認してください。',
      },
      integration: {
        heading: '他の Mod',
        body: 'Mod は `SmartAoE.ObserveTokenChange(fn)` で SmartAoE によるトークンの変更に反応でき、`SmartAoE.ZeroHPMarkers()` で SmartAoE が使った HP 0 マーカーのタグを読めます。HealthColors は両方を使います。',
      },
      tips: {
        heading: 'ヒントと既知の制限',
        rows: [
          [
            'Jumpgate の重なり順',
            'Jumpgate では AoE のマスがトークンを覆うことがあります（Roll20 の問題）。`--aoeLayer|map` を付けるか、ブラウザーを再読み込みしてください。コントロール・トークンをクリックすると代わりにマスが選択されることがありますが、Trigger は動作します。',
          ],
          ['術者に固定された正方形と円', '`float` なしの半径固定の正方形と円は、1 マスの術者にしか合いません。'],
          [
            '直線の長さ',
            '直線は実際の距離を使うため、斜めは 5e のグリッドの数え方より短くなります。正確に数えるには `--radius` を省き、トークンを手で置いてください。',
          ],
          [
            '他の Mod からの呼び出し',
            '`--selectedID` と `--playerID` を渡すか、SelectManager をインストールして `!smconfig +playerid` を一度実行してください。',
          ],
          [
            '!forselected とインライン・ロール',
            'SelectManager の `!forselected` はインライン・ロールを落とすので、ロールは `[[…]]` ではなく `<<…>>` と書いてください。例：`--damageFormula1|<<8d6>>`。',
          ],
          [
            '2024（Beacon）シート',
            'Mod Script Sandbox v1.5 を使ってください。セーヴ、ダメージ種別の属性、`--ignore` と `--resource` は 2024 シートを読みます。呪文スロット（`lvlN_slots_expended`）は `lvlN_slots_total` まで増えます。魔法抵抗は同じ名前の特徴から取得します。',
          ],
          [
            'デフォルト・トークンがない',
            'キャラクター `AoEControlToken` にはデフォルト・トークンが必要です。ないというメッセージが出たら、そのキャラクターを削除するか名前を変えて、API サンドボックスを再起動してください。SmartAoE が新しいキャラクターを作成します。',
          ],
          [
            '古いリンク',
            'AoE がマップと合わなくなったら（例：ページをコピーした後）、`!smartclearcache` を実行してください。',
          ],
        ],
      },
      settings: {
        heading: '設定',
        intro: '`!smartaoe set` で、または API Scripts 画面の Mod のページで変更します。',
        colKey: '設定',
        colName: '名前',
        colDesc: '説明',
      },
      languages: {
        heading: '言語',
        body: 'SmartAoE のメニュー、メッセージ、チャット・カード、このハンドアウトは次の言語で表示できます。呪文名と --parameters は英語のままです。',
        switch: 'コードをクリックすると、その言語に切り替わります。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語での名前',
      },
      credits: {
        heading: 'クレジット',
        original: 'オリジナルの作者：',
        maintainer: 'メンテナンス：',
      },
      footer: '完全なドキュメント：wiki.roll20.net/SmartAoE',
    },
  };

  // Korean text for SmartAoE (translated from en-US).
  const TRANSLATION$8 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE 설정',
      spells: '주문 템플릿',
      spell: '{name}',
      macro: '주문 템플릿 매크로',
    },
    welcome: {
      body: '**SmartAoE {version}** 준비되었습니다. 시전자의 토큰을 선택하고 주문 템플릿을 고르거나, 도움말 핸드아웃에서 모든 옵션을 확인하세요.',
    },
    ready: {
      body: '**SmartAoE {version}** 준비되었습니다.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    buttons: {
      menu: '메뉴',
      help: '도움말',
      settings: '설정',
      hideReady: '시작 시 숨기기',
      spells: '주문 템플릿',
      generator: '도형 메뉴',
      macro: '매크로 만들기',
      clearCache: 'AoE 연결 초기화',
      allBooks: '모든 책',
      rules2014: '2014 목록',
      rules2024: '2024 목록',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
    },
    menu: {
      body: '먼저 시전자의 토큰을 선택한 다음, 그릴 것을 고르세요.',
      tools: '도구',
      clearConfirm: '모든 AoE 연결을 초기화하려면 YES를 입력하세요',
    },
    shapesMenu: {
      body: '먼저 시전자의 토큰을 선택한 다음 모양과 크기를 고르세요.',
      atRange: '떨어진 곳에 시전',
      fromCaster: '시전자에게서',
      square: '정사각형 / 정육면체',
      circle: '원 / 구체',
      pfCircle: 'PF 원 / 구체',
      line: '직선',
      cone: '원뿔(각도 입력)',
      cone5e: '5e 원뿔',
      conePF: 'PF 원뿔',
      variable: '가변',
      size: '{size}피트',
    },
    settings: {
      language: {
        label: '언어',
        desc: '메뉴, 메시지, 채팅 카드, 도움말 핸드아웃의 언어입니다.',
      },
      spellRules: {
        label: '주문 규칙',
        desc: '주문 템플릿이 따르는 플레이어 핸드북 판본입니다. 주문 목록, 바뀐 크기, 격자 규칙이 달라집니다(2024: 칸의 절반 이상이 덮이면 그 칸을 셉니다. 2014: 그 규칙을 원형 범위에만 씁니다).',
        options: {
          2014: '2014 규칙',
          2024: '2024 규칙',
        },
      },
      showReadyMessage: {
        label: '시작 시 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
    },
    spells: {
      intro:
        '시전자의 토큰을 선택한 다음 주문을 클릭하세요. ⟳ 표시가 있는 주문은 지속됩니다. 크리처에게는 Trigger-Target으로 발동하세요.',
      listFor: '표시 중: {list}.',
      lists: {
        2014: '2014년판 플레이어 핸드북과 Tasha’s',
        2024: '2024년판 플레이어 핸드북과 Tasha’s',
        all: '모든 책',
      },
      extra: '이름 뒤에 --parameters를 붙여 내성 굴림, 피해, 마커를 추가할 수 있습니다. 예: {example}',
      unknown: '"{name}"(이)라는 주문 템플릿이 없습니다. 주문 템플릿 메뉴를 열어 목록을 확인하세요.',
      macroMade: '{macro} 매크로가 준비되었습니다. 주문 템플릿 메뉴를 엽니다. 매크로의 "In Bar"에 체크하면 표시됩니다.',
      macroUpdated: '{macro} 매크로를 업데이트했습니다.',
      shapes: {
        sphere: '반경 {size}피트',
        cube: '{size}피트 정육면체',
        cone: '{size}피트 원뿔',
        line: '{size}피트 직선',
        wideLine: '{size}피트 직선, 폭 {width}피트',
        emanation: '시전자 주위 {size}피트',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'SmartAoE 도움말 핸드아웃 열기',
      helpMissing: '도움말 핸드아웃을 만들 수 없습니다. API 콘솔을 확인하세요.',
      cacheCleared: 'SmartAoE 캐시를 지우고 모든 AoE의 연결을 해제했습니다. 맵에 남아 있는 AoE는 직접 삭제해야 합니다.',
      characterMade: 'SmartAoE가 컨트롤 토큰으로 쓸 캐릭터 {name}(기본 토큰과 능력 포함)을(를) 만들었습니다.',
      macroMade: 'SmartAoE가 모음 매크로 {name}을(를) 만들었습니다. 게임 시스템에 맞게 옵션을 줄이는 것이 좋습니다.',
      macroFailed: 'SmartAoE가 모음 매크로 {name}을(를) 만들지 못했습니다.',
      damageApplied: '{name}에게 피해 {amount}을(를) 적용했습니다',
      healed: '{name}을(를) {amount}만큼 치유했습니다',
      healedMax: '{name}을(를) {amount}만큼 치유했습니다(최대치)',
      resourceSpentUp: '{alias}: {cost} 사용. 현재 {limit} 중 {value} 사용.',
      resourceSpentDown: '{alias}이(가) {cost}만큼 줄었습니다. 현재 값 = {value}',
      coneWidth: '원뿔의 폭을 계산할 수 없어 90° 원뿔을 씁니다.',
      playerColour: '{key}에 플레이어 색을 쓸 수 없어 기본 색을 씁니다.',
      gridlessUnits: '격자가 없는 맵에서 단위 "u"가 쓰였습니다. 반경은 픽셀로 계산되므로 예상보다 훨씬 작을 것입니다.',
      moveFirst: '발동하기 전에 AoE의 컨트롤 토큰을 움직여 범위를 그리세요.',
    },
    errors: {
      gmOnly: 'GM만 할 수 있습니다.',
      badSetting: '"{value}"은(는) {key} 설정의 값이 아닙니다.',
      badSettingHint: '설정을 열고 목록에서 값을 고르세요.',
      selectToken: '계속하려면 토큰을 선택하거나 토큰 ID를 지정하세요.',
      selectCaster: '시전자의 토큰을 선택하거나, --selectedID로 그 ID를 지정하세요.',
      selectTokenToPing: '핑을 찍으려면 토큰을 선택하거나 그 토큰 ID를 지정하세요.',
      selectTokenToRotate: '계속하려면 토큰을 선택하세요.',
      selectControlToken: '발동할 AoE 컨트롤 토큰(또는 그 시전자)을 선택하거나, 그 토큰 ID를 지정하세요.',
      notAnAoE: '그 토큰은 SmartAoE의 일부가 아닙니다. AoE 컨트롤 토큰(또는 그 시전자)을 선택하세요.',
      noToken: 'ID가 {id}인 토큰이 없습니다.',
      noTokenMaybeDeleted: 'ID가 {id}인 토큰이 없습니다. 삭제되었거나 ID가 틀렸을 수 있습니다.',
      apiNeedsIds: '다른 Mod가 SmartAoE를 호출할 때는 --selectedID와 --playerID를 모두 넘겨야 합니다.',
      noOrigin:
        '--selectedID에서 시전자를 찾을 수 없습니다. 캐릭터 ID를 넘겼다면 플레이어 리본이 어느 페이지에 있는지 확인하세요.',
      resourceMissing: '자원 "{name}"을(를) 찾을 수 없습니다.',
      resourceNotNumber: '{name}의 현재 값이 숫자가 아닙니다({value}).',
      resourceLimit: '{alias}의 한도("{limit}")를 찾을 수 없거나 숫자가 아닙니다{shown}.',
      resourceWrite:
        '시트의 {alias}("{name}")을(를) 업데이트할 수 없어 AoE를 만들지 않았습니다. 시트가 Mod의 변경을 허용하지 않을 수 있습니다.',
      notEnoughUp: '{alias}이(가) 부족합니다! {alias} 사용 = {limit} 중 {current}, 비용 = {cost}',
      notEnoughDown: '{alias}이(가) 부족합니다! 현재 {alias} = {current}, 비용 = {cost}',
      createFailed: 'Roll20이 AoE 그림을 만들 수 없어 AoE를 만들지 않았습니다.',
      offMap: '지정한 --offset으로는 컨트롤 토큰이 맵 밖으로 나갑니다.',
      selfShape:
        '--controlTokName|self는 반경이 정해진 떠 있는 원이나 정사각형만 쓸 수 있습니다(예: --aoeType|circle, float와 --radius|15ft).',
      noControlCharacter: '캐릭터 "{name}"이(가) 기본 토큰과 함께 저널에 있어야 합니다.',
      noDefaultToken: '캐릭터 "{name}"에 기본 토큰이 없어 AoE를 만들 수 없었습니다.',
      remakeCharacter:
        '가장 빠른 해결 방법은 그 캐릭터를 삭제하거나 이름을 바꾼 뒤 API 샌드박스를 다시 시작하는 것입니다. 그러면 SmartAoE가 토큰과 능력을 갖춘 새 캐릭터를 만듭니다.',
      setDefaultToken:
        '기본 토큰을 직접 설정하려면 토큰을 맵에 놓고 선택한 다음, 캐릭터를 편집해 선택한 토큰을 기본 토큰으로 설정하세요.',
      gmToldNoToken: 'AoE를 만들 수 없었습니다. 캐릭터 "{name}"에 기본 토큰이 없습니다. 해결 방법은 GM에게 알렸습니다.',
      noControlSide: '컨트롤 토큰에 {side}번 면이 없습니다(면은 {count}개입니다).',
      noImage: '{name}의 기본 토큰 이미지를 찾을 수 없습니다. 이미지는 Roll20 라이브러리에 업로드되어 있어야 합니다.',
      unexpected: '문제가 생겼습니다: {message}',
      rollsFailed: '굴림을 처리하는 중 문제가 생겼습니다. Roll20 메시지: {message}',
      jukebox: '이 게임에는 {name}(이)라는 주크박스 트랙이 없습니다.',
      offsetNotNumber: '--offset이 숫자가 아닙니다. 칸 단위로 --offset|x,y 형식으로 쓰세요.',
      offsetRange: '--offset이 너무 멉니다. 칸 단위로 --offset|x,y 형식으로 쓰세요(최대 50).',
      resourceCost: '--resource 비용이 숫자가 아닙니다({value}).',
      turnValue: '--turnorder 값이 숫자가 아니므로 0을 씁니다.',
      turnFormula: '--turnorder 공식이 숫자가 아니므로 생략합니다.',
      blockedBy: '알 수 없는 --blockedBy 값입니다. walls, "walls, spread" 또는 none을 쓰세요.',
      layer: '알 수 없는 --aoeLayer 값입니다. objects, token, gm 또는 map을 쓰세요.',
      ignore: '--ignore는 --ignore|attributeName,value 형식으로 쓰세요.',
      unknownParameter: '알 수 없는 매개변수: --{name}.',
      inlineRoll:
        '인라인 굴림 {index}에 결과가 없습니다. SelectManager의 !forselected처럼 다른 Mod가 굴림 없이 이 명령을 넘겼을 수 있습니다. 굴림을 [[formula]] 대신 <<formula>>로 쓰면(예: --damageFormula1|<<8d6>>) SmartAoE가 직접 굴립니다.',
    },
    card: {
      target: '대상',
      roll: '굴림',
      passFail: '성/실',
      damage: '피해',
      dmg: '피해:',
      pass: '성',
      fail: '실',
      unnamed: '대상_{n}',
    },
    handout: {
      versionLabel: '버전',
      subtitle: '도움말 및 참고',
      overview: {
        heading: '개요',
        body: 'SmartAoE는 격자가 있는 맵에 효과 범위를 그리고, 어느 칸과 크리처가 그 안에 있는지 일관되게 판정합니다. 내성 굴림을 하고, 피해를 적용하고(저항, 취약성, 면역 포함), 상태 마커를 붙이고, 결과 카드를 올릴 수 있습니다. 이 핸드아웃은 GM 전용이며 Mod를 불러올 때마다 다시 만들어집니다.',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '시전자의 토큰을 선택하고 `!smartaoe menu`를 실행한 다음 주문 템플릿을 고르세요(또는 직접 만든 `!smartaoe` 매크로를 실행하세요. `AoEGenerator` 매크로는 기본 도형 메뉴를 귓속말로 보냅니다).',
          '컨트롤 토큰(조준점)을 움직여 겨냥하세요. 원뿔과 직선은 시전자에서 그쪽으로 뻗습니다.',
          '컨트롤 토큰을 선택하고 `!smarttrigger`(토큰 액션 Trigger-ALL)를 실행하세요. 내성 굴림이 이루어지고 결과 카드가 올라옵니다.',
          '`--autoApply|true`를 쓰면 피해와 마커가 바로 적용됩니다. 그렇지 않으면 카드의 버튼을 쓰세요.',
          '컨트롤 토큰을 삭제하면(또는 `--instant|true`를 쓰면) AoE가 사라집니다.',
        ],
      },
      spells: {
        heading: '주문 템플릿',
        intro:
          '2014년판과 2024년판 플레이어 핸드북, Tasha’s Cauldron of Everything에 나오는 자주 쓰는 범위 주문과 공격을 미리 만들어 둔 도형입니다. 이름, 모양, 크기만 정해져 있으니 게임에 필요한 내성 굴림, 피해, 마커는 추가 매개변수로 넣으세요. 주문 규칙 설정이 목록과 격자 규칙을 정합니다.',
        usage: [
          '메뉴: `!smartaoe spells`(다른 목록은 `2014`, `2024`, `tce` 또는 `all`을 붙임), 또는 `!smartaoe spells macro`로 만드는 AoESpells 매크로.',
          '주문 하나: `!smartaoe spell fireball` 뒤에 원하는 매개변수를 붙입니다. 예: `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          '⟳ 표시가 있는 주문은 지속되는 범위를 만듭니다. 범위에 들어오거나 범위 안에서 턴을 시작하는 크리처에게 Trigger-Target(`!smartquery`)으로 발동하세요. 나머지는 발동하면 사라집니다.',
          '정육면체와 구체는 떠 있습니다. 컨트롤 토큰을 움직여 놓으세요. 발산은 시전자와 함께 움직입니다.',
        ],
        colSpell: '주문',
        colShape: '모양',
        colBooks: '책',
        colCommand: '명령',
      },
      commands: {
        heading: '명령',
        colCommand: '명령',
        colDesc: '설명',
        create: '선택한 토큰(또는 --selectedID)의 AoE를 만듭니다. 아래 매개변수를 보세요.',
        menu: '메뉴를 귓속말로 보냅니다: 주문 템플릿, 도형, 설정, 도움말.',
        spells:
          '주문 템플릿 메뉴를 귓속말로 보냅니다. 다른 목록은 2014, 2024, tce 또는 all을, AoESpells 매크로를 만들려면 macro를 붙이세요.',
        spell: '선택한 토큰에 주문 템플릿 하나의 AoE를 만듭니다. 추가 매개변수는 그 뒤에 붙입니다.',
        set: '설정을 보여 주거나 하나를 바꿉니다(GM 전용).',
        help: '이 도움말 핸드아웃을 다시 만들고 링크를 귓속말로 보냅니다.',
        trigger:
          '선택한 컨트롤 토큰의 AoE(또는 ID를 준 AoE)를 그 안의 모든 것에 발동합니다. AoE 칸 하나를 선택해도 됩니다.',
        query:
          '토큰의 칸과 겹치는 AoE만 발동합니다. 예: 턴 시작/끝 효과에는 `!smartquery @{target|Choose a Target|token_id}`.',
        rotate: '원뿔의 시작점을 시전자의 다음 모서리나 면으로 옮깁니다.',
        remove: '선택한 토큰에 연결된 모든 AoE와 컨트롤 토큰을 제거합니다.',
        clearCache: '게임에 저장된 모든 AoE 연결을 잊습니다(토큰과 그림은 남습니다). 연결이 손상되었을 때만 쓰세요.',
        apply: '채팅 카드의 적용 버튼이 씁니다. 보통 직접 입력하지 않습니다.',
      },
      params: {
        heading: '!smartaoe 매개변수',
        intro: '매개변수는 대소문자를 구분하지 않습니다. 예/아니요 옵션은 true/yes/1과 false/no/0을 받습니다.',
        colParameter: '매개변수',
        colValues: '값',
        colDefault: '기본값',
        groups: {
          shape: '모양과 배치',
          control: '컨트롤 토큰과 외형',
          saves: '내성 굴림, 피해, 마커',
          card: '채팅 카드',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe. 정사각형과 원에 ", float"를 붙이면 시전자에서 분리됩니다',
            def: 'line',
          },
          radius: { values: '단위가 있는 숫자(30ft, 6u), 단위 없는 숫자 = 픽셀, 또는 variable', def: 'variable' },
          width: { values: '벽 두께(wall 전용)', def: '1칸' },
          origin: { values: 'center, nearest, 또는 "nearest, face"', def: 'center' },
          offset: { values: '시전자로부터 시작점의 x, y 오프셋(격자 칸 단위)', def: '0, 0' },
          forceIntersection: { values: '컨트롤 토큰을 격자 교차점에 맞춤', def: 'auto' },
          minArea: { values: '덮여야 하는 칸/토큰의 비율(0–1)', def: '0.01' },
          instant: { values: '발동하면 컨트롤 토큰을 삭제', def: 'false' },
          affectsCaster: { values: '시전자도 영향을 받을 수 있음', def: 'false' },
          blockedBy: {
            values: 'walls(벽과 닫힌 문에서 멈춤), "walls, spread"(모퉁이를 돌아 퍼지기도 함) 또는 none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm 또는 map(map은 Jumpgate 레이어 문제를 피함)', def: 'objects' },
          ids: {
            values: '시전자 토큰 ID / 조종하는 플레이어 ID(다른 Mod에서 호출할 때)',
            def: '선택',
          },
          controlTokName: { values: '기본 토큰을 쓸 캐릭터, 또는 self', def: 'AoEControlToken' },
          controlTokSize: { values: '칸 단위 크기 / 여러 면 토큰의 면', def: '1 / 기본' },
          isDrawing: { values: '컨트롤 토큰 그림 플래그 / 툴팁 텍스트', def: 'false / none' },
          aoeColor: { values: '#RRGGBBAA 채우기 / #RRGGBB 윤곽선, 또는 player', def: '#ff000050 / #ff0000' },
          gridColor: { values: '격자선 색(알파 00은 숨김) / 채우기 없는 윤곽선', def: '#000000 / false' },
          fx: { values: '영향받는 각 칸에 Roll20 효과 <type>-<colour>', def: 'none' },
          sounds: { values: '주크박스 트랙 이름', def: 'none' },
          turnorder: { values: '이름, 값, 공식, linked', def: 'linked' },
          dc: { values: '내성 DC / 5eSTR…5eCHA 또는 공식(<<…>>와 a{…}는 대상마다 굴림)', def: '0 / none' },
          noSave: {
            values: '내성 없음(--saveFormula가 없으면 이렇게 간주) / 캐릭터를 제외할 attrName, value',
            def: 'false / none',
          },
          damageFormula: { values: '각각 숫자 또는 굴림. 음수는 치유. 공식 2는 단독으로 쓸 수 있음', def: 'none' },
          damageType: { values: '각 공식의 피해 유형', def: 'none' },
          damageSaveRule: { values: '내성에 성공했을 때의 연산', def: '*0.5' },
          bar: { values: '바꿀 바(예: 3,1) / 채팅 버튼 없이 적용', def: '1 / false' },
          defences: {
            values: '대상의 방어를 나열하는 속성. AoE는 마법으로 취급되므로 비마법 공격에만 저항하는 유형은 무시됩니다',
            def: 'npc_resistances …',
          },
          rules: { values: '저항 / 취약성의 연산(면역은 *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: 시전자가 쓰는 자원(예: 주문 슬롯). 0까지 줄어들거나, 한도(숫자, max 또는 속성)가 있으면 그 한도까지 늘어납니다. 2024 시트의 주문 슬롯(lvlN_slots_expended)은 한도 없이 lvlN_slots_total까지 늘어납니다',
            def: '비용 1',
          },
          conditions: { values: '내성 실패 / 성공 시 마커(@#는 숫자를 붙임)', def: 'none' },
          zeroHP: { values: '마지막 바가 0이 되면 붙일 마커 / 0에서 토큰 제거', def: 'none / false' },
          casterCondition: { values: '시전자에게 붙일 마커, 또는 "marker, onFail"', def: 'none' },
          cardText: { values: '카드 제목, 부제목, 설명(%br% = 줄 바꿈)', def: 'SmartAoE' },
          hideNames: { values: '대상을 대상_1, 대상_2…로 표시', def: 'false' },
          whisper: { values: '카드 전체 / 결과만 귓속말로 보냄', def: 'false' },
          chatAvatars: { values: '채팅 아바타를 껐다면 false', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'README 참고',
          },
        },
      },
      examples: {
        heading: '예시',
        cube: '자유롭게 떠 있는 20피트 정육면체',
        cone: '시전자 주위를 도는 5e 원뿔',
        fireball: 'Fireball: 민첩 내성 굴림, 절반 피해, HP 0 마커',
        healing: '내성 굴림 없는 치유',
      },
      grid: {
        heading: '게임 시스템별 격자 규칙',
        intro:
          'AoE가 어느 칸과 크리처에 맞는지는 두 설정이 정합니다. `--minGridArea`(칸이 얼마나 덮여야 세는지)와 `--minTokArea`(토큰이 센 칸 안에 얼마나 있어야 하는지)입니다. 둘 다 기본값이 `0.01`이라 거의 모든 겹침을 셉니다. 게임 규칙에 맞게 설정하세요:',
        colRules: '규칙',
        colSettings: '설정',
        rows: [
          [
            'D&D 5e 2024: 칸의 절반 이상을 덮는 범위는 그 칸 전체에 영향을 줌',
            '`--minGridArea|0.5`. 원뿔은 `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, 던전 마스터 가이드: 절반 칸 규칙은 원형 범위(구체, 원기둥)에 대해 나옴',
            '원에는 `--minGridArea|0.5`. 다른 모양에는 기본값',
          ],
          [
            'D&D 5e 2014, Xanathar’s 템플릿 방식: 템플릿 아래에 조금이라도 있는 칸은 셈',
            '기본값(`0.01` / `0.01`). 원뿔은 `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: 폭발과 원뿔은 격자 교차점에서 시작하고, 대각선은 두 번째마다 두 배로 세며, 칸의 먼 쪽 가장자리가 범위 안이면 그 칸은 범위 안',
            '`--aoeType|PFcircle, float` 또는 `PFcone`에 `--forceIntersection|1`(각 칸의 가장 먼 모서리를 확인)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: 폭발은 격자 모서리에서 시작하고 이동처럼 잼. 크리처가 차지한 공간의 칸 하나라도 범위 안이면 맞음',
            '폭발은 `PFcircle`에 `--forceIntersection|1`, 원뿔은 `PFcone`, 직선은 `line`. `--minTokArea`는 `0.01`로 두세요. 발산(크리처 공간의 옆면에서 나옴)은 정확히 구현되지 않습니다. 중형 크리처의 중심에서 시작하는 `PFcircle`이 가장 가깝습니다',
          ],
          ['템플릿이 닿는 모든 크리처가 영향을 받는 템플릿', '기본값(`0.01` / `0.01`)'],
          [
            '칸의 중심이 범위 안에 있을 때만 그 칸을 셈',
            '정확한 설정은 없습니다. 원에는 `--minGridArea|0.5`가 가장 가깝습니다',
          ],
        ],
        ruling:
          '**그려진 칸이 곧 판정입니다.** SmartAoE는 도형이 각 칸을 얼마나 덮는지 계산하고 세는 칸만 그립니다. 그래서 어떤 규칙을 쓰든 템플릿 가장자리를 눈으로 판단할 필요가 없습니다.',
        size: '**크리처 크기.** 명중은 칸으로 정해지며, 범위가 크리처를 얼마나 덮는지로 정해지지 않습니다. 토큰의 `--minTokArea` 이상이 센 칸 안에 있으면 맞습니다. 기본값 `0.01`에서는 센 칸 안의 초소형 크리처는 토큰이 아무리 작아도 맞고, 여러 칸에 걸친 토큰은 일부라도 센 칸 안에 있으면 맞습니다. 크리처 공간의 대부분이 범위 안에 있어야 한다고 보는 테이블이라면 그때만 `--minTokArea`를 올리세요(예: `0.5`).',
        note: 'SmartAoE에는 격자가 있는 페이지가 필요합니다. 이것들은 안내일 뿐입니다. 테이블마다 효과 범위를 하우스 룰로 정하는 경우가 많으니 규칙서를 확인하세요.',
      },
      integration: {
        heading: '다른 Mod',
        body: 'Mod는 `SmartAoE.ObserveTokenChange(fn)`으로 SmartAoE의 토큰 변경에 반응할 수 있고, `SmartAoE.ZeroHPMarkers()`로 SmartAoE가 쓴 HP 0 마커 태그를 읽을 수 있습니다. HealthColors는 둘 다 씁니다.',
      },
      tips: {
        heading: '팁과 알려진 제한',
        rows: [
          [
            'Jumpgate 레이어',
            'Jumpgate에서는 AoE 칸이 토큰을 가릴 수 있습니다(Roll20 문제). `--aoeLayer|map`을 붙이거나 브라우저를 새로 고치세요. 컨트롤 토큰을 클릭하면 대신 칸이 선택될 수 있지만 Trigger는 그대로 작동합니다.',
          ],
          ['시전자에게 고정된 정사각형과 원', '`float` 없는 고정 반경 정사각형과 원은 1칸짜리 시전자에게만 맞습니다.'],
          [
            '직선 길이',
            '직선은 실제 거리를 쓰므로 대각선이 5e 격자 세기보다 짧습니다. 정확히 세려면 `--radius`를 빼고 토큰을 직접 놓으세요.',
          ],
          [
            '다른 Mod에서 호출',
            '`--selectedID`와 `--playerID`를 넘기거나, SelectManager를 설치하고 `!smconfig +playerid`를 한 번 실행하세요.',
          ],
          [
            '!forselected와 인라인 굴림',
            'SelectManager의 `!forselected`는 인라인 굴림을 버리므로 굴림을 `[[…]]` 대신 `<<…>>`로 쓰세요. 예: `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024(Beacon) 시트',
            'Mod Script Sandbox v1.5를 쓰세요. 내성, 피해 유형 속성, `--ignore`와 `--resource`는 2024 시트를 읽습니다. 주문 슬롯(`lvlN_slots_expended`)은 `lvlN_slots_total`까지 늘어납니다. 마법 저항은 같은 이름의 특징에서 가져옵니다.',
          ],
          [
            '기본 토큰 없음',
            '`AoEControlToken` 캐릭터에는 기본 토큰이 필요합니다. 기본 토큰이 없다는 메시지가 나오면 캐릭터를 삭제하거나 이름을 바꾸고 API 샌드박스를 다시 시작하세요. SmartAoE가 새 캐릭터를 만듭니다.',
          ],
          ['오래된 연결', 'AoE가 맵과 맞지 않게 되면(예: 페이지를 복사한 뒤) `!smartclearcache`를 실행하세요.'],
        ],
      },
      settings: {
        heading: '설정',
        intro: '`!smartaoe set`으로, 또는 API Scripts 화면의 Mod 페이지에서 바꾸세요.',
        colKey: '설정',
        colName: '이름',
        colDesc: '설명',
      },
      languages: {
        heading: '언어',
        body: 'SmartAoE의 메뉴, 메시지, 채팅 카드, 이 핸드아웃은 다음 언어로 볼 수 있습니다. 주문 이름과 --parameters는 영어 그대로입니다.',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colCode: '코드',
        colName: '언어',
        colNative: '현지어 이름',
      },
      credits: {
        heading: '제작',
        original: '원작자:',
        maintainer: '관리자:',
      },
      footer: '전체 문서: wiki.roll20.net/SmartAoE',
    },
  };

  // Polish text for SmartAoE (translated from en-US).
  const TRANSLATION$7 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Ustawienia SmartAoE',
      spells: 'Szablony czarów',
      spell: '{name}',
      macro: 'Makro szablonów czarów',
    },
    welcome: {
      body: '**SmartAoE {version}** jest gotowy. Zaznacz żeton czarującego i wybierz szablon czaru albo otwórz materiał pomocy, aby zobaczyć wszystkie opcje.',
    },
    ready: {
      body: '**SmartAoE {version}** jest gotowy.',
      hint: 'Aby przy każdym starcie piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w ustawieniach.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Pomoc',
      settings: 'Ustawienia',
      hideReady: 'Ukryj przy starcie',
      spells: 'Szablony czarów',
      generator: 'Menu kształtów',
      macro: 'Utwórz makro',
      clearCache: 'Wyczyść powiązania AoE',
      allBooks: 'Pełna lista',
      rules2014: 'Lista 2014',
      rules2024: 'Lista 2024',
    },
    values: {
      on: 'Wł.',
      off: 'Wył.',
    },
    menu: {
      body: 'Najpierw zaznacz żeton czarującego, potem wybierz, co narysować.',
      tools: 'Narzędzia',
      clearConfirm: 'Wpisz YES, aby usunąć wszystkie powiązania AoE',
    },
    shapesMenu: {
      body: 'Najpierw zaznacz żeton czarującego, a potem wybierz kształt i rozmiar.',
      atRange: 'Na odległość',
      fromCaster: 'Od czarującego',
      square: 'Kwadrat / sześcian',
      circle: 'Koło / kula',
      pfCircle: 'Koło / kula PF',
      line: 'Linia',
      cone: 'Stożek (pyta o kąt)',
      cone5e: 'Stożek 5e',
      conePF: 'Stożek PF',
      variable: 'Zmienny',
      size: '{size} st.',
    },
    settings: {
      language: {
        label: 'Język',
        desc: 'Język menu, komunikatów, kart na czacie i materiału pomocy.',
      },
      spellRules: {
        label: 'Zasady czarów',
        desc: 'Którego Podręcznika Gracza trzymają się szablony czarów: lista czarów, zmienione rozmiary i zasada siatki (2024: pole się liczy, gdy jest pokryte co najmniej w połowie; 2014: ta zasada tylko dla obszarów okrągłych).',
        options: {
          2014: 'Zasady 2014',
          2024: 'Zasady 2024',
        },
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy starcie',
        desc: 'Szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia przy każdym starcie piaskownicy API.',
      },
    },
    spells: {
      intro:
        'Zaznacz żeton czarującego, a potem kliknij czar. Czary oznaczone ⟳ trwają: wyzwalaj je dla stworzenia przez Trigger-Target.',
      listFor: 'Wyświetlane: {list}.',
      lists: {
        2014: 'Podręcznik Gracza 2014 i Tasha’s',
        2024: 'Podręcznik Gracza 2024 i Tasha’s',
        all: 'wszystkie książki',
      },
      extra: 'Dodaj rzut obronny, obrażenia i znaczniki, wpisując --parameters po nazwie, na przykład: {example}',
      unknown: 'Nie ma szablonu czaru o nazwie „{name}”. Otwórz menu szablonów czarów, aby zobaczyć listę.',
      macroMade: 'Makro {macro} jest gotowe: otwiera menu szablonów czarów. Zaznacz w makrze „In Bar”, aby je pokazać.',
      macroUpdated: 'Makro {macro} zostało zaktualizowane.',
      shapes: {
        sphere: 'promień {size} st.',
        cube: 'sześcian {size} st.',
        cone: 'stożek {size} st.',
        line: 'linia {size} st.',
        wideLine: 'linia {size} st., szerokość {width} st.',
        emanation: '{size} st. wokół czarującego',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Otwórz materiał pomocy SmartAoE',
      helpMissing: 'Nie udało się utworzyć materiału pomocy; zobacz konsolę API.',
      cacheCleared:
        'Pamięć podręczna SmartAoE została wyczyszczona, a wszystkie AoE odłączone. AoE, które zostały na mapie, trzeba usunąć ręcznie.',
      characterMade: 'SmartAoE utworzył postać {name} (domyślny żeton i zdolności) do użycia jako żeton sterujący.',
      macroMade: 'SmartAoE utworzył makro zbiorcze {name}. Warto przyciąć jego opcje do swojego systemu gry.',
      macroFailed: 'SmartAoE nie mógł utworzyć makra zbiorczego {name}.',
      damageApplied: '{name}: zadano {amount} obrażeń',
      healed: '{name}: uleczono o {amount}',
      healedMax: '{name}: uleczono o {amount} (do maksimum)',
      resourceSpentUp: '{alias}: zużyto {cost}. Teraz zużyto {value} z {limit}.',
      resourceSpentDown: '{alias} zmniejszono o {cost}. Obecna wartość = {value}',
      coneWidth: 'Nie udało się ustalić szerokości stożka, więc użyto stożka 90°.',
      playerColour: 'Nie udało się użyć koloru gracza dla {key}, więc użyto koloru domyślnego.',
      gridlessUnits:
        'Jednostki „u” na mapie bez siatki: promień jest liczony w pikselach i zapewne będzie dużo mniejszy, niż się spodziewasz.',
      moveFirst: 'Przesuń żeton sterujący AoE, aby narysować obszar, zanim go wyzwolisz.',
    },
    errors: {
      gmOnly: 'Tylko MG może to zrobić.',
      badSetting: '„{value}” nie jest wartością ustawienia {key}.',
      badSettingHint: 'Otwórz Ustawienia i wybierz wartość z listy.',
      selectToken: 'Zaznacz żeton albo podaj id żetonu, aby kontynuować.',
      selectCaster: 'Zaznacz żeton czarującego albo podaj jego id przez --selectedID.',
      selectTokenToPing: 'Zaznacz żeton albo podaj jego id, aby go wskazać na mapie.',
      selectTokenToRotate: 'Zaznacz żeton, aby kontynuować.',
      selectControlToken: 'Zaznacz żeton sterujący AoE (albo jego czarującego), aby go wyzwolić, lub podaj id żetonu.',
      notAnAoE: 'Ten żeton nie należy do SmartAoE. Zaznacz żeton sterujący AoE (albo jego czarującego).',
      noToken: 'Nie ma żetonu o id {id}.',
      noTokenMaybeDeleted: 'Nie ma żetonu o id {id}. Mógł zostać usunięty albo id jest błędne.',
      apiNeedsIds:
        'Gdy SmartAoE jest wywoływany przez inny Mod, musi on przekazać zarówno --selectedID, jak i --playerID.',
      noOrigin:
        'Nie udało się znaleźć czarującego z --selectedID. Jeśli przekazano id postaci, sprawdź, na której stronie jest wstęga graczy.',
      resourceMissing: 'Nie znaleziono zasobu „{name}”.',
      resourceNotNumber: 'Obecna wartość {name} nie jest liczbą ({value}).',
      resourceLimit: 'Nie znaleziono limitu dla {alias} („{limit}”) albo nie jest on liczbą{shown}.',
      resourceWrite:
        'Nie udało się zaktualizować {alias} („{name}”) na karcie postaci, więc AoE nie zostało utworzone. Karta może nie pozwalać Modom tego zmieniać.',
      notEnoughUp: 'Za mało {alias}! Zużyto {alias} = {current} z {limit}, koszt = {cost}',
      notEnoughDown: 'Za mało {alias}! Obecnie {alias} = {current}, koszt = {cost}',
      createFailed: 'Roll20 nie mógł utworzyć rysunku AoE, więc AoE nie zostało utworzone.',
      offMap: 'Podany --offset umieściłby żeton sterujący poza mapą.',
      selfShape:
        'Tylko pływające koło lub kwadrat o ustalonym promieniu może używać --controlTokName|self (na przykład --aoeType|circle, float z --radius|15ft).',
      noControlCharacter: 'Postać „{name}” musi być w dzienniku i mieć domyślny żeton.',
      noDefaultToken: 'Postać „{name}” nie ma domyślnego żetonu, więc AoE nie zostało utworzone.',
      remakeCharacter:
        'Najszybciej jest usunąć tę postać lub zmienić jej nazwę, a potem ponownie uruchomić piaskownicę API: SmartAoE utworzy nową postać z żetonem i zdolnościami.',
      setDefaultToken:
        'Aby samodzielnie ustawić domyślny żeton, umieść żeton na mapie i zaznacz go, a potem otwórz edycję postaci i ustaw zaznaczony żeton jako domyślny.',
      gmToldNoToken:
        'AoE nie zostało utworzone: postać „{name}” nie ma domyślnego żetonu. MG wie już, jak to naprawić.',
      noControlSide: 'Żeton sterujący nie ma strony {side} (ma ich {count}).',
      noImage:
        'Nie udało się znaleźć obrazu domyślnego żetonu postaci {name}. Obraz musi być przesłany do Twojej biblioteki Roll20.',
      unexpected: 'Coś poszło nie tak: {message}',
      rollsFailed: 'Coś poszło nie tak przy przetwarzaniu rzutów. Roll20 zwrócił: {message}',
      jukebox: 'W tej grze nie ma utworu szafy grającej o nazwie {name}.',
      offsetNotNumber: '--offset nie jest liczbą. Wpisz go jako --offset|x,y w polach.',
      offsetRange: '--offset jest za daleko. Wpisz go jako --offset|x,y w polach (najwyżej 50).',
      resourceCost: 'Koszt --resource nie jest liczbą ({value}).',
      turnValue: 'Wartość --turnorder nie jest liczbą, więc użyto 0.',
      turnFormula: 'Formuła --turnorder nie jest liczbą, więc została pominięta.',
      blockedBy: 'Nieznana wartość --blockedBy. Użyj walls, „walls, spread” albo none.',
      layer: 'Nieznana wartość --aoeLayer. Użyj objects, token, gm albo map.',
      ignore: 'Wpisz --ignore jako --ignore|attributeName,value.',
      unknownParameter: 'Nieznany parametr: --{name}.',
      inlineRoll:
        'Rzut w linii {index} nie ma wyniku. Prawdopodobnie inny Mod przekazał to polecenie dalej bez jego rzutów, tak jak robi to !forselected z SelectManager. Wpisz rzut jako <<formula>> zamiast [[formula]], na przykład --damageFormula1|<<8d6>>, aby SmartAoE sam go wykonał.',
    },
    card: {
      target: 'Cel',
      roll: 'Rzut',
      passFail: 'Z/N?',
      damage: 'Obr.',
      dmg: 'Obr.:',
      pass: 'Z',
      fail: 'N',
      unnamed: 'Cel_{n}',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Pomoc i dokumentacja',
      overview: {
        heading: 'Przegląd',
        body: 'SmartAoE rysuje obszary działania na mapach z siatką i konsekwentnie ustala, które pola i stworzenia są w środku. Potrafi wykonać rzuty obronne, zadać obrażenia (z odpornościami, podatnościami i niewrażliwościami), dodać znaczniki stanów i opublikować kartę wyników. Ten materiał jest tylko dla MG i jest odtwarzany przy każdym wczytaniu Moda.',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Zaznacz żeton czarującego i uruchom `!smartaoe menu`, a potem wybierz szablon czaru (albo uruchom własne makro `!smartaoe`; makro `AoEGenerator` szepcze menu prostych kształtów).',
          'Przesuwaj żeton sterujący (celownik), aby celować; stożki i linie biegną od czarującego w jego stronę.',
          'Zaznacz żeton sterujący i uruchom `!smarttrigger` (akcja żetonu Trigger-ALL). Rzuty obronne zostają wykonane, a karta wyników opublikowana.',
          'Z `--autoApply|true` obrażenia i znaczniki są nakładane od razu; w przeciwnym razie użyj przycisków na karcie.',
          'Usuń żeton sterujący (albo użyj `--instant|true`), aby usunąć AoE.',
        ],
      },
      spells: {
        heading: 'Szablony czarów',
        intro:
          'Gotowe kształty dla popularnych czarów i ataków obszarowych z Podręcznika Gracza 2014 i 2024 oraz Tasha’s Cauldron of Everything. Podane są tylko nazwa, kształt i rozmiar: dodaj rzut obronny, obrażenia i znaczniki, których potrzebuje Twoja gra, jako dodatkowe parametry. Ustawienie Zasady czarów wybiera listę i zasadę siatki.',
        usage: [
          'Menu: `!smartaoe spells` (dodaj `2014`, `2024`, `tce` albo `all`, aby wybrać inną listę) albo makro AoESpells utworzone przez `!smartaoe spells macro`.',
          'Jeden czar: `!smartaoe spell fireball`, z własnymi parametrami po nim, na przykład `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Czary oznaczone ⟳ tworzą trwały obszar: wyzwalaj go dla stworzenia, które w niego wchodzi lub zaczyna w nim turę, przez Trigger-Target (`!smartquery`). Pozostałe znikają po wyzwoleniu.',
          'Sześciany i kule pływają: przesuń żeton sterujący, aby je umieścić. Emanacje poruszają się razem z czarującym.',
        ],
        colSpell: 'Czar',
        colShape: 'Kształt',
        colBooks: 'Książki',
        colCommand: 'Polecenie',
      },
      commands: {
        heading: 'Polecenia',
        colCommand: 'Polecenie',
        colDesc: 'Opis',
        create: 'Tworzy AoE dla zaznaczonego żetonu (lub --selectedID). Zobacz Parametry poniżej.',
        menu: 'Szepcze menu: szablony czarów, kształty, ustawienia i pomoc.',
        spells:
          'Szepcze menu szablonów czarów; dodaj 2014, 2024, tce albo all, aby wybrać inną listę, lub macro, aby utworzyć makro AoESpells.',
        spell: 'Tworzy AoE jednego szablonu czaru dla zaznaczonego żetonu; dodatkowe parametry dopisuje się po nim.',
        set: 'Pokazuje ustawienia albo zmienia jedno z nich (tylko MG).',
        help: 'Odtwarza ten materiał pomocy i szepcze link do niego.',
        trigger:
          'Wyzwala AoE zaznaczonego żetonu sterującego (lub tego o podanym id) na wszystkim, co jest w środku. Zaznaczenie jednego z pól AoE też działa.',
        query:
          'Wyzwala tylko te AoE, które nachodzą na pole żetonu, np. `!smartquery @{target|Choose a Target|token_id}` dla efektów na początku/końcu tury.',
        rotate: 'Przenosi punkt początkowy stożka do następnego narożnika lub boku czarującego.',
        remove: 'Usuwa wszystkie AoE i żetony sterujące powiązane z zaznaczonym żetonem.',
        clearCache:
          'Usuwa wszystkie zapisane powiązania AoE w grze (żetony i rysunki zostają). Używaj tylko, gdy powiązania są uszkodzone.',
        apply: 'Używane przez przyciski nakładania na karcie czatu. Zwykle nie wpisuje się tego ręcznie.',
      },
      params: {
        heading: 'Parametry !smartaoe',
        intro: 'Wielkość liter w parametrach nie ma znaczenia. Opcje tak/nie przyjmują true/yes/1 i false/no/0.',
        colParameter: 'Parametr',
        colValues: 'Wartości',
        colDefault: 'Domyślnie',
        groups: {
          shape: 'Kształt i położenie',
          control: 'Żeton sterujący i wygląd',
          saves: 'Rzuty obronne, obrażenia i znaczniki',
          card: 'Karta czatu',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, kąt], PFcone, 5econe; dodaj „, float” do kwadratów i kół, aby je odczepić',
            def: 'line',
          },
          radius: { values: 'liczba z jednostkami (30ft, 6u), sama liczba = piksele, albo variable', def: 'variable' },
          width: { values: 'grubość ściany (tylko wall)', def: '1 pole' },
          origin: { values: 'center, nearest albo „nearest, face”', def: 'center' },
          offset: { values: 'przesunięcie x, y punktu początkowego od czarującego, w polach siatki', def: '0, 0' },
          forceIntersection: { values: 'przyciągaj żeton sterujący do przecięć siatki', def: 'auto' },
          minArea: { values: 'część (0–1) pola / żetonu, która musi być pokryta', def: '0.01' },
          instant: { values: 'usuń żeton sterujący po wyzwoleniu', def: 'false' },
          affectsCaster: { values: 'czarujący może zostać objęty działaniem', def: 'false' },
          blockedBy: {
            values:
              'walls (zatrzymuje się na ścianach i zamkniętych drzwiach), „walls, spread” (też opływa narożniki) albo none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm albo map (map omija problem warstw w Jumpgate)', def: 'objects' },
          ids: {
            values: 'id żetonu czarującego / id sterującego gracza (dla wywołań z innych Modów)',
            def: 'zaznaczenie',
          },
          controlTokName: { values: 'postać, której domyślny żeton jest używany, albo self', def: 'AoEControlToken' },
          controlTokSize: { values: 'rozmiar w polach / strona żetonu wielostronnego', def: '1 / domyślna' },
          isDrawing: { values: 'flaga rysunku żetonu sterującego / tekst podpowiedzi', def: 'false / brak' },
          aoeColor: { values: '#RRGGBBAA wypełnienie / #RRGGBB obrys, albo player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'kolor linii siatki (alfa 00 ukrywa) / obrys bez wypełnienia', def: '#000000 / false' },
          fx: { values: 'efekt Roll20 <typ>-<kolor> na każdym objętym polu', def: 'brak' },
          sounds: { values: 'nazwy utworów szafy grającej', def: 'brak' },
          turnorder: { values: 'name, value, formula, linked', def: 'linked' },
          dc: {
            values: 'ST rzutu obronnego / 5eSTR…5eCHA albo formuła (<<…>> i a{…} rzucane dla każdego celu)',
            def: '0 / brak',
          },
          noSave: {
            values:
              'bez rzutu obronnego (przyjmowane, gdy nie ma --saveFormula) / attrName, value, aby pominąć postacie',
            def: 'false / brak',
          },
          damageFormula: {
            values: 'liczba lub rzut dla każdej; wartość ujemna leczy; formuły 2 można użyć samodzielnie',
            def: 'brak',
          },
          damageType: { values: 'typ obrażeń każdej formuły', def: 'brak' },
          damageSaveRule: { values: 'działanie przy udanym rzucie obronnym', def: '*0.5' },
          bar: { values: 'pasek(-ki) do zmiany, np. 3,1 / nakładaj bez przycisków na czacie', def: '1 / false' },
          defences: {
            values:
              'atrybuty z listą obron celu; AoE liczą się jako magiczne, więc typy, na które jest odporność tylko od niemagicznych ataków, są pomijane',
            def: 'npc_resistances …',
          },
          rules: { values: 'działanie dla odporności / podatności (niewrażliwość to *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: zasób (np. komórka czarów), który wydaje czarujący. Odlicza w dół do 0 albo, z limitem (liczba, max lub atrybut), w górę do niego. Komórki czarów z karty 2024 (lvlN_slots_expended) liczą w górę do lvlN_slots_total bez limitu',
            def: 'koszt 1',
          },
          conditions: { values: 'znacznik(i) przy nieudanym / udanym rzucie obronnym (@# dodaje liczbę)', def: 'brak' },
          zeroHP: { values: 'znacznik, gdy ostatni pasek osiągnie 0 / usuń żeton przy 0', def: 'brak / false' },
          casterCondition: { values: 'znacznik na czarującym albo „marker, onFail”', def: 'brak' },
          cardText: { values: 'tytuł, podtytuły i opis karty (%br% = nowa linia)', def: 'SmartAoE' },
          hideNames: { values: 'pokazuj cele jako Target_1, Target_2…', def: 'false' },
          whisper: { values: 'szepcz całą kartę / tylko wyniki', def: 'false' },
          chatAvatars: { values: 'false, jeśli awatary na czacie są wyłączone', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'zob. README',
          },
        },
      },
      examples: {
        heading: 'Przykłady',
        cube: 'Swobodnie pływający sześcian 20 st.',
        cone: 'Stożek 5e obracający się wokół czarującego',
        fireball: 'Fireball: rzut obronny ZRC, połowa obrażeń, znacznik 0 PW',
        healing: 'Leczenie bez rzutu obronnego',
      },
      grid: {
        heading: 'Zasady siatki według systemu gry',
        intro:
          'Dwa ustawienia decydują, które pola i stworzenia trafia AoE: `--minGridArea` (jaka część pola musi być pokryta, aby się liczyło) i `--minTokArea` (jaka część żetonu musi być w liczonych polach). Oba domyślnie wynoszą `0.01`, więc liczy się prawie każde nachodzenie. Ustaw je zgodnie z zasadami swojej gry:',
        colRules: 'Zasady',
        colSettings: 'Ustawienia',
        rows: [
          [
            'D&D 5e 2024: obszar pokrywający co najmniej połowę pola działa na całe pole',
            '`--minGridArea|0.5`; stożki z `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: zasada połowy pola jest podana dla obszarów okrągłych (kule, walce)',
            '`--minGridArea|0.5` na kołach; wartości domyślne na innych kształtach',
          ],
          [
            'D&D 5e 2014, metoda szablonów z Xanathar’s: pole się liczy, jeśli jakakolwiek jego część jest pod szablonem',
            'Wartości domyślne (`0.01` / `0.01`); stożki z `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: wybuchy i stożki zaczynają się na przecięciu siatki, co druga przekątna liczy się podwójnie, a pole jest w obszarze, jeśli jest w nim jego dalsza krawędź',
            '`--aoeType|PFcircle, float` albo `PFcone` z `--forceIntersection|1` (sprawdza najdalszy narożnik każdego pola)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: wybuchy zaczynają się w narożniku siatki i są mierzone jak ruch; stworzenie jest trafione, jeśli dowolne pole jego przestrzeni jest w obszarze',
            '`PFcircle` z `--forceIntersection|1` dla wybuchów, `PFcone` dla stożków, `line` dla linii; zostaw `--minTokArea` na `0.01`. Emanacje (od boków przestrzeni stworzenia) nie są odwzorowane dokładnie: najbliżej jest `PFcircle` ze środka Średniego stworzenia',
          ],
          [
            'Szablony, przy których działanie obejmuje każde stworzenie dotknięte szablonem',
            'Wartości domyślne (`0.01` / `0.01`)',
          ],
          [
            'Pole liczy się tylko, jeśli jego środek jest w obszarze',
            'Brak dokładnego ustawienia; dla kół najbliżej jest `--minGridArea|0.5`',
          ],
        ],
        ruling:
          '**Narysowane pola rozstrzygają.** SmartAoE oblicza, jaką część każdego pola pokrywa kształt, i rysuje tylko liczone pola, więc nie trzeba oceniać krawędzi szablonu na oko, niezależnie od używanej zasady.',
        size: '**Rozmiar stworzenia.** O trafieniu decydują pola, a nie to, jaką część stworzenia pokrywa obszar. Żeton jest trafiony, gdy co najmniej `--minTokArea` jego powierzchni leży w liczonych polach. Przy domyślnym `0.01` Drobne stworzenie w liczonym polu jest trafione bez względu na to, jak mały jest jego żeton, a żeton leżący na kilku polach jest trafiony, jeśli jakakolwiek jego część jest w liczonym polu. Podnieś `--minTokArea` (np. `0.5`) tylko wtedy, gdy przy Twoim stole większość przestrzeni stworzenia ma być w środku.',
        note: 'SmartAoE potrzebuje strony z siatką. To tylko wskazówki: sprawdź w podręczniku zasad, bo przy wielu stołach stosuje się domowe zasady dla obszarów działania.',
      },
      integration: {
        heading: 'Inne Mody',
        body: 'Mody mogą reagować na zmiany żetonów przez SmartAoE za pomocą `SmartAoE.ObserveTokenChange(fn)` i odczytywać użyte przez niego tagi znacznika 0 PW za pomocą `SmartAoE.ZeroHPMarkers()`. HealthColors korzysta z obu.',
      },
      tips: {
        heading: 'Wskazówki i znane ograniczenia',
        rows: [
          [
            'Warstwy w Jumpgate',
            'W Jumpgate pola AoE mogą zasłaniać żetony (problem Roll20). Dodaj `--aoeLayer|map` albo odśwież przeglądarkę. Kliknięcie żetonu sterującego może zaznaczyć pole zamiast niego; wyzwalanie i tak działa.',
          ],
          [
            'Przyczepione kwadraty i koła',
            'Kwadraty i koła o stałym promieniu bez `float` pasują tylko do czarujących zajmujących jedno pole.',
          ],
          [
            'Długość linii',
            'Linie używają rzeczywistej odległości, więc przekątne są krótsze niż przy liczeniu pól w 5e. Pomiń `--radius` i ustaw żeton ręcznie, aby policzyć dokładnie.',
          ],
          [
            'Wywołanie z innych Modów',
            'Przekaż `--selectedID` i `--playerID` albo zainstaluj SelectManager i raz uruchom `!smconfig +playerid`.',
          ],
          [
            '!forselected i rzuty w linii',
            '`!forselected` z SelectManager gubi rzuty w linii, więc wpisuj rzuty jako `<<…>>` zamiast `[[…]]`, np. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Karty 2024 (Beacon)',
            'Używaj Mod Script Sandbox v1.5. Rzuty obronne, atrybuty typów obrażeń, `--ignore` i `--resource` odczytują kartę 2024; komórki czarów (`lvlN_slots_expended`) liczą w górę do `lvlN_slots_total`. Odporność na magię pochodzi z cechy o tej nazwie.',
          ],
          [
            'Brak domyślnego żetonu',
            'Postać `AoEControlToken` musi mieć domyślny żeton. Jeśli komunikat mówi, że go nie ma, usuń tę postać lub zmień jej nazwę i ponownie uruchom piaskownicę API: SmartAoE utworzy nową.',
          ],
          [
            'Nieaktualne powiązania',
            'Jeśli AoE przestały pasować do mapy (np. po skopiowaniu stron), uruchom `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Ustawienia',
        intro: 'Zmieniaj je przez `!smartaoe set` albo na stronie Moda w ekranie API Scripts.',
        colKey: 'Ustawienie',
        colName: 'Nazwa',
        colDesc: 'Opis',
      },
      languages: {
        heading: 'Języki',
        body: 'Menu, komunikaty, karty czatu SmartAoE i ten materiał mogą być wyświetlane w tych językach. Nazwy czarów i --parameters pozostają po angielsku.',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
      },
      credits: {
        heading: 'Autorzy',
        original: 'Autor oryginału:',
        maintainer: 'Opiekun:',
      },
      footer: 'Pełna dokumentacja: wiki.roll20.net/SmartAoE',
    },
  };

  // Portuguese (Portugal) text for SmartAoE (translated from en-US).
  const TRANSLATION$6 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Definições do SmartAoE',
      spells: 'Modelos de feitiço',
      spell: '{name}',
      macro: 'Macro de modelos de feitiço',
    },
    welcome: {
      body: '**SmartAoE {version}** está pronto. Selecione o token do conjurador e escolha um modelo de feitiço, ou abra o folheto de Ajuda para ver todas as opções.',
    },
    ready: {
      body: '**SmartAoE {version}** está pronto.',
      hint: 'Para receber um cartão curto a avisar que o Mod está pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      settings: 'Definições',
      hideReady: 'Ocultar ao carregar',
      spells: 'Modelos de feitiço',
      generator: 'Menu de formas',
      macro: 'Criar macro',
      clearCache: 'Limpar ligações de AoE',
      allBooks: 'Todos os livros',
      rules2014: 'Lista 2014',
      rules2024: 'Lista 2024',
    },
    values: {
      on: 'Ativado',
      off: 'Desativado',
    },
    menu: {
      body: 'Selecione primeiro o token do conjurador e depois escolha o que desenhar.',
      tools: 'Ferramentas',
      clearConfirm: 'Escreva YES para esquecer todas as ligações de AoE',
    },
    shapesMenu: {
      body: 'Selecione primeiro o token do conjurador e depois escolha uma forma e um tamanho.',
      atRange: 'À distância',
      fromCaster: 'A partir do conjurador',
      square: 'Quadrado / cubo',
      circle: 'Círculo / esfera',
      pfCircle: 'Círculo / esfera PF',
      line: 'Linha',
      cone: 'Cone (pergunta o ângulo)',
      cone5e: 'Cone 5e',
      conePF: 'Cone PF',
      variable: 'Variável',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, mensagens, cartões de chat e do folheto de Ajuda.',
      },
      spellRules: {
        label: 'Regras de feitiços',
        desc: 'Qual Player’s Handbook os modelos de feitiço seguem: a lista de feitiços, os tamanhos que mudaram e a regra da grelha (2024: um quadrado conta quando pelo menos metade dele está coberta; 2014: essa regra apenas em áreas circulares).',
        options: {
          2014: 'Regras de 2014',
          2024: 'Regras de 2024',
        },
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre de Jogo um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arrancar.',
      },
    },
    spells: {
      intro:
        'Selecione o token do conjurador e clique num feitiço. Os feitiços marcados com ⟳ perduram: ative-os para uma criatura com Trigger-Target.',
      listFor: 'A mostrar: {list}.',
      lists: {
        2014: 'Player’s Handbook de 2014 e Tasha’s',
        2024: 'Player’s Handbook de 2024 e Tasha’s',
        all: 'todos os livros',
      },
      extra:
        'Acrescente um teste de resistência, dano e marcadores pondo --parameters depois do nome, por exemplo: {example}',
      unknown:
        'Não existe nenhum modelo de feitiço chamado "{name}". Abra o menu de modelos de feitiço para ver a lista.',
      macroMade:
        'A macro {macro} está pronta: abre o menu de modelos de feitiço. Marque "In Bar" na macro para a mostrar.',
      macroUpdated: 'A macro {macro} foi atualizada.',
      shapes: {
        sphere: 'raio de {size} ft',
        cube: 'cubo de {size} ft',
        cone: 'cone de {size} ft',
        line: 'linha de {size} ft',
        wideLine: 'linha de {size} ft, {width} ft de largura',
        emanation: '{size} ft à volta do conjurador',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Abrir o folheto de ajuda do SmartAoE',
      helpMissing: 'Não foi possível criar o folheto de ajuda; veja a consola da API.',
      cacheCleared:
        'A cache do SmartAoE foi limpa e todas as AoE foram desligadas. As AoE que ainda estejam no mapa têm de ser apagadas à mão.',
      characterMade:
        'O SmartAoE criou a personagem {name} (com um token predefinido e habilidades) para usar como token de controlo.',
      macroMade:
        'O SmartAoE criou a macro de coleção {name}. Talvez queira reduzir as opções para se adequarem ao seu sistema de jogo.',
      macroFailed: 'O SmartAoE não conseguiu criar a macro de coleção {name}.',
      damageApplied: '{amount} de dano aplicado a {name}',
      healed: '{name} curado em {amount}',
      healedMax: '{name} curado em {amount} (no máximo)',
      resourceSpentUp: '{alias}: {cost} gasto(s). Agora {value} de {limit} gastos.',
      resourceSpentDown: '{alias} reduzido em {cost}. Valor atual = {value}',
      coneWidth: 'Não foi possível calcular a largura do cone, por isso é usado um cone de 90°.',
      playerColour: 'Não foi possível usar a cor do jogador para {key}, por isso é usada a cor predefinida.',
      gridlessUnits:
        'Unidades "u" num mapa sem grelha: o raio é calculado em píxeis e será provavelmente muito menor do que o esperado.',
      moveFirst: 'Mova o token de controlo da AoE para desenhar a área antes de a ativar.',
    },
    errors: {
      gmOnly: 'Só o Mestre de Jogo pode fazer isso.',
      badSetting: '"{value}" não é um valor válido para a definição {key}.',
      badSettingHint: 'Abra as Definições e escolha um valor da lista.',
      selectToken: 'Selecione um token ou indique o id de um token para continuar.',
      selectCaster: 'Selecione o token do conjurador, ou indique o id dele com --selectedID.',
      selectTokenToPing: 'Selecione um token, ou indique o id dele, para o assinalar.',
      selectTokenToRotate: 'Selecione um token para continuar.',
      selectControlToken:
        'Selecione um token de controlo de AoE (ou o seu conjurador) para ativar, ou indique o id do token.',
      notAnAoE:
        'Esse token não faz parte de uma SmartAoE. Selecione um token de controlo de AoE (ou o seu conjurador).',
      noToken: 'Não existe nenhum token com o id {id}.',
      noTokenMaybeDeleted: 'Não existe nenhum token com o id {id}. Pode ter sido apagado, ou o id está errado.',
      apiNeedsIds: 'Quando o SmartAoE é chamado por outro Mod, tem de receber --selectedID e --playerID.',
      noOrigin:
        'Não foi possível encontrar o conjurador a partir de --selectedID. Se foi passado o id de uma personagem, verifique em que página está a fita dos jogadores.',
      resourceMissing: 'O recurso "{name}" não foi encontrado.',
      resourceNotNumber: 'O valor atual de {name} não é um número ({value}).',
      resourceLimit: 'O limite de {alias} ("{limit}") não foi encontrado ou não é um número{shown}.',
      resourceWrite:
        'Não foi possível atualizar {alias} ("{name}") na ficha, por isso a AoE não foi criada. A ficha pode não deixar os Mods alterá-lo.',
      notEnoughUp: '{alias} insuficiente! {alias} gasto = {current} de {limit}, custo = {cost}',
      notEnoughDown: '{alias} insuficiente! {alias} atual = {current}, custo = {cost}',
      createFailed: 'O Roll20 não conseguiu criar o desenho da AoE, por isso a AoE não foi criada.',
      offMap: 'O --offset indicado poria o token de controlo fora do mapa.',
      selfShape:
        'Só um círculo ou quadrado flutuante com raio definido pode usar --controlTokName|self (por exemplo --aoeType|circle, float com --radius|15ft).',
      noControlCharacter: 'A personagem "{name}" tem de estar no diário com um token predefinido.',
      noDefaultToken: 'A personagem "{name}" não tem um token predefinido, por isso não foi possível criar a AoE.',
      remakeCharacter:
        'A solução mais rápida é apagar essa personagem ou mudar-lhe o nome e reiniciar a sandbox da API: o SmartAoE cria uma nova, com token e habilidades.',
      setDefaultToken:
        'Para definir o token predefinido manualmente, coloque o token no mapa e selecione-o. Depois, edite a personagem e defina o token selecionado como token predefinido.',
      gmToldNoToken:
        'Não foi possível criar a AoE: a personagem "{name}" não tem um token predefinido. O Mestre de Jogo já foi informado de como resolver o problema.',
      noControlSide: 'O token de controlo não tem o lado {side} (tem {count}).',
      noImage:
        'Não foi possível encontrar a imagem do token predefinido de {name}. A imagem tem de estar carregada na sua biblioteca do Roll20.',
      unexpected: 'Algo correu mal: {message}',
      rollsFailed: 'Algo correu mal ao processar as rolagens. O Roll20 disse: {message}',
      jukebox: 'Não existe nenhuma faixa de jukebox chamada {name} neste jogo.',
      offsetNotNumber: 'O --offset não é um número. Escreva-o como --offset|x,y em quadrados.',
      offsetRange: 'O --offset está demasiado longe. Escreva-o como --offset|x,y em quadrados (50 no máximo).',
      resourceCost: 'O custo de --resource não é um número ({value}).',
      turnValue: 'O valor de --turnorder não é um número, por isso é usado 0.',
      turnFormula: 'A fórmula de --turnorder não é um número, por isso é deixada de fora.',
      blockedBy: 'Valor de --blockedBy desconhecido. Use walls, "walls, spread" ou none.',
      layer: 'Valor de --aoeLayer desconhecido. Use objects, token, gm ou map.',
      ignore: 'Escreva --ignore como --ignore|nomeDoAtributo,valor.',
      unknownParameter: 'Parâmetro desconhecido: --{name}.',
      inlineRoll:
        'A rolagem em linha {index} não tem resultado. Provavelmente outro Mod reencaminhou este comando sem as rolagens, como faz o !forselected do SelectManager. Escreva a rolagem como <<fórmula>> em vez de [[fórmula]], por exemplo --damageFormula1|<<8d6>>, para que o próprio SmartAoE a role.',
    },
    card: {
      target: 'Alvo',
      roll: 'Rol.',
      passFail: 'S/F?',
      damage: 'Dano',
      dmg: 'Dano:',
      pass: 'S',
      fail: 'F',
      unnamed: 'Alvo_{n}',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Ajuda e referência',
      overview: {
        heading: 'Visão geral',
        body: 'O SmartAoE desenha áreas de efeito em mapas com grelha e decide de forma coerente que quadrados e criaturas ficam dentro delas. Pode rolar testes de resistência, aplicar dano (com resistências, vulnerabilidades e imunidades), acrescentar marcadores de condição e publicar um cartão de resultados. Este folheto é só para o Mestre de Jogo e é refeito sempre que o Mod carrega.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Selecione o token do conjurador e execute `!smartaoe menu`, depois escolha um modelo de feitiço (ou execute uma macro `!smartaoe` sua; a macro `AoEGenerator` sussurra um menu de formas simples).',
          'Mova o token de controlo (a mira) para apontar; cones e linhas vão do conjurador em direção a ele.',
          'Selecione o token de controlo e execute `!smarttrigger` (ação de token Trigger-ALL). Os testes de resistência são rolados e é publicado um cartão de resultados.',
          'Com `--autoApply|true` o dano e os marcadores são aplicados de imediato; caso contrário, use os botões do cartão.',
          'Apague o token de controlo (ou use `--instant|true`) para remover a AoE.',
        ],
      },
      spells: {
        heading: 'Modelos de feitiço',
        intro:
          'Formas prontas para feitiços de área e ataques comuns dos Player’s Handbook de 2014 e 2024 e do Tasha’s Cauldron of Everything. Só o nome, a forma e o tamanho são dados: acrescente o teste de resistência, o dano e os marcadores de que o seu jogo precisa como parâmetros extra. A definição Regras de feitiços escolhe a lista e a regra da grelha.',
        usage: [
          'Menu: `!smartaoe spells` (acrescente `2014`, `2024`, `tce` ou `all` para outra lista), ou a macro AoESpells criada por `!smartaoe spells macro`.',
          'Um feitiço: `!smartaoe spell fireball`, com os seus parâmetros a seguir, por exemplo `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Os feitiços marcados com ⟳ criam uma área que perdura: ative-a para uma criatura que entre nela ou comece o turno nela com Trigger-Target (`!smartquery`). Os outros são removidos depois de ativados.',
          'Cubos e esferas flutuam: mova o token de controlo para os colocar. As emanações movem-se com o conjurador.',
        ],
        colSpell: 'Feitiço',
        colShape: 'Forma',
        colBooks: 'Livros',
        colCommand: 'Comando',
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'Descrição',
        create: 'Cria uma AoE para o token selecionado (ou --selectedID). Ver Parâmetros abaixo.',
        menu: 'Sussurra o menu: modelos de feitiço, formas, definições e ajuda.',
        spells:
          'Sussurra o menu de modelos de feitiço; acrescente 2014, 2024, tce ou all para outra lista, ou macro para criar a macro AoESpells.',
        spell: 'Cria a AoE de um modelo de feitiço para o token selecionado; os parâmetros extra vêm a seguir.',
        set: 'Mostra as definições, ou altera uma (só o Mestre de Jogo).',
        help: 'Refaz este folheto de ajuda e sussurra uma ligação para ele.',
        trigger:
          'Ativa a AoE do token de controlo selecionado (ou daquele cujo id é indicado) em tudo o que estiver dentro dela. Selecionar um dos quadrados da AoE também funciona.',
        query:
          'Ativa só as AoE que se sobrepõem ao quadrado de um token, por exemplo `!smartquery @{target|Choose a Target|token_id}` para efeitos de início/fim de turno.',
        rotate: 'Move a origem de um cone para o canto ou face seguinte do conjurador.',
        remove: 'Remove todas as AoE e tokens de controlo ligados ao token selecionado.',
        clearCache:
          'Esquece todas as ligações de AoE guardadas no jogo (tokens e desenhos ficam). Use só se as ligações estiverem corrompidas.',
        apply: 'Usado pelos botões de aplicar do cartão de chat. Normalmente não é escrito à mão.',
      },
      params: {
        heading: 'Parâmetros de !smartaoe',
        intro:
          'Os parâmetros não distinguem maiúsculas de minúsculas. As opções sim/não aceitam true/yes/1 e false/no/0.',
        colParameter: 'Parâmetro',
        colValues: 'Valores',
        colDefault: 'Predefinição',
        groups: {
          shape: 'Forma e colocação',
          control: 'Token de controlo e aspeto',
          saves: 'Testes de resistência, dano e marcadores',
          card: 'Cartão de chat',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, ângulo], PFcone, 5econe; acrescente ", float" a quadrados e círculos para os soltar',
            def: 'line',
          },
          radius: {
            values: 'número com unidades (30ft, 6u), número sem unidades = píxeis, ou variable',
            def: 'variable',
          },
          width: { values: 'espessura da parede (só wall)', def: '1 quadrado' },
          origin: { values: 'center, nearest, ou "nearest, face"', def: 'center' },
          offset: { values: 'desvio x, y da origem em relação ao conjurador, em quadrados da grelha', def: '0, 0' },
          forceIntersection: { values: 'encaixar o token de controlo nas interseções da grelha', def: 'auto' },
          minArea: { values: 'fração (0–1) de um quadrado / token que tem de estar coberta', def: '0.01' },
          instant: { values: 'apagar o token de controlo depois de ativado', def: 'false' },
          affectsCaster: { values: 'o conjurador pode ser afetado', def: 'false' },
          blockedBy: {
            values: 'walls (para em paredes e portas fechadas), "walls, spread" (também contorna esquinas) ou none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm ou map (map evita o problema de camadas do Jumpgate)',
            def: 'objects',
          },
          ids: {
            values: 'id do token do conjurador / id do jogador que controla (para chamadas de outros Mods)',
            def: 'seleção',
          },
          controlTokName: { values: 'personagem cujo token predefinido é usado, ou self', def: 'AoEControlToken' },
          controlTokSize: { values: 'tamanho em quadrados / lado de um token de vários lados', def: '1 / predefinido' },
          isDrawing: { values: 'indicador de desenho do token de controlo / texto da dica', def: 'false / nenhum' },
          aoeColor: { values: '#RRGGBBAA preenchimento / #RRGGBB contorno, ou player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'cor das linhas da grelha (alfa 00 oculta) / contorno sem preenchimento',
            def: '#000000 / false',
          },
          fx: { values: 'efeito do Roll20 <tipo>-<cor> em cada quadrado afetado', def: 'nenhum' },
          sounds: { values: 'nomes de faixas da jukebox', def: 'nenhum' },
          turnorder: { values: 'nome, valor, fórmula, linked', def: 'linked' },
          dc: {
            values: 'CD do teste de resistência / 5eSTR…5eCHA ou uma fórmula (<<…>> e a{…} rolam por alvo)',
            def: '0 / nenhum',
          },
          noSave: {
            values:
              'sem teste de resistência (assumido quando não há --saveFormula) / nomeDoAtributo, valor para deixar personagens de fora',
            def: 'false / nenhum',
          },
          damageFormula: {
            values: 'número ou rolagem de cada uma; negativo cura; a fórmula 2 pode ser usada sozinha',
            def: 'nenhum',
          },
          damageType: { values: 'tipo de dano de cada fórmula', def: 'nenhum' },
          damageSaveRule: { values: 'operação num teste de resistência bem-sucedido', def: '*0.5' },
          bar: { values: 'barra(s) a alterar, por exemplo 3,1 / aplicar sem os botões do chat', def: '1 / false' },
          defences: {
            values:
              'atributos que listam as defesas do alvo; as AoE contam como mágicas, por isso os tipos a que só se resiste contra ataques não mágicos são ignorados',
            def: 'npc_resistances …',
          },
          rules: { values: 'operação para resistência / vulnerabilidade (imunidade é *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'nomeDoAtributo, custo, alcunha, limite: um recurso (por exemplo um espaço de feitiço) que o conjurador gasta. Conta para baixo até 0 ou, com um limite (um número, max ou um atributo), conta para cima até ele. Os espaços de feitiço da ficha 2024 (lvlN_slots_expended) contam até lvlN_slots_total sem limite',
            def: 'custo 1',
          },
          conditions: {
            values: 'marcador(es) num teste de resistência falhado / bem-sucedido (@# acrescenta um número)',
            def: 'nenhum',
          },
          zeroHP: { values: 'marcador quando a última barra chega a 0 / remover o token a 0', def: 'nenhum / false' },
          casterCondition: { values: 'marcador no conjurador, ou "marcador, onFail"', def: 'nenhum' },
          cardText: { values: 'título, subtítulos e descrição do cartão (%br% = quebra de linha)', def: 'SmartAoE' },
          hideNames: { values: 'mostrar os alvos como Target_1, Target_2…', def: 'false' },
          whisper: { values: 'sussurrar o cartão inteiro / só os resultados', def: 'false' },
          chatAvatars: { values: 'false se os avatares do chat estiverem desativados', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'ver o README',
          },
        },
      },
      examples: {
        heading: 'Exemplos',
        cube: 'Cubo de 20 ft que flutua livremente',
        cone: 'Cone 5e que roda à volta do conjurador',
        fireball: 'Fireball: teste de resistência de DES, metade do dano, marcador de 0 PV',
        healing: 'Cura sem teste de resistência',
      },
      grid: {
        heading: 'Regras de grelha por sistema de jogo',
        intro:
          'Há duas definições que decidem que quadrados e criaturas uma AoE atinge: `--minGridArea` (quanto de um quadrado tem de estar coberto para contar) e `--minTokArea` (quanto de um token tem de estar nos quadrados contados). Ambas têm a predefinição `0.01`, por isso quase qualquer sobreposição conta. Ajuste-as às regras do seu jogo:',
        colRules: 'Regras',
        colSettings: 'Definições',
        rows: [
          [
            'D&D 5e 2024: uma área que cubra pelo menos metade de um quadrado afeta o quadrado inteiro',
            '`--minGridArea|0.5`; cones com `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: a regra do meio quadrado é dada para áreas circulares (esferas, cilindros)',
            '`--minGridArea|0.5` em círculos; as predefinições nas outras formas',
          ],
          [
            'D&D 5e 2014, método do modelo do Xanathar’s: um quadrado conta se qualquer parte dele estiver sob o modelo',
            'As predefinições (`0.01` / `0.01`); cones com `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: explosões e cones começam numa interseção da grelha, cada segunda diagonal conta a dobrar, e um quadrado está na área se a sua aresta mais distante estiver',
            '`--aoeType|PFcircle, float` ou `PFcone` com `--forceIntersection|1` (testa o canto mais distante de cada quadrado)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: as explosões começam num canto da grelha e medem-se como o movimento; uma criatura é atingida se qualquer quadrado do seu espaço estiver na área',
            '`PFcircle` com `--forceIntersection|1` para explosões, `PFcone` para cones, `line` para linhas; mantenha `--minTokArea` em `0.01`. As emanações (a partir dos lados do espaço de uma criatura) não são modeladas com exatidão: um `PFcircle` a partir do centro de uma criatura Média é o mais próximo',
          ],
          ['Modelos em que qualquer criatura que o modelo toque é afetada', 'As predefinições (`0.01` / `0.01`)'],
          [
            'Um quadrado só conta se o seu centro estiver na área',
            'Não há definição exata; `--minGridArea|0.5` é o mais próximo para círculos',
          ],
        ],
        ruling:
          '**Quem decide são os quadrados desenhados.** O SmartAoE calcula quanto de cada quadrado a forma cobre e desenha só os quadrados que contam, por isso não há margem do modelo para avaliar a olho, seja qual for a regra que usa.',
        size: '**Tamanho da criatura.** Os acertos decidem-se por quadrados, não por quanto da criatura a área cobre. Um token é atingido quando pelo menos `--minTokArea` dele está em quadrados contados. Com a predefinição `0.01`, uma criatura Minúscula num quadrado contado é atingida por mais pequeno que seja o token, e um token que fique entre quadrados é atingido se qualquer parte dele estiver num quadrado contado. Aumente `--minTokArea` (por exemplo `0.5`) só se a sua mesa quiser que a maior parte do espaço da criatura esteja dentro.',
        note: 'O SmartAoE precisa de uma página com grelha. São apenas orientações: confirme no seu livro de regras, pois as mesas costumam ter regras da casa para áreas de efeito.',
      },
      integration: {
        heading: 'Outros Mods',
        body: 'Os Mods podem reagir às alterações de tokens do SmartAoE com `SmartAoE.ObserveTokenChange(fn)` e ler as etiquetas de marcador de 0 PV que ele usou com `SmartAoE.ZeroHPMarkers()`. O HealthColors usa ambos.',
      },
      tips: {
        heading: 'Dicas e limitações conhecidas',
        rows: [
          [
            'Camadas no Jumpgate',
            'No Jumpgate os quadrados da AoE podem tapar os tokens (um problema do Roll20). Acrescente `--aoeLayer|map`, ou atualize o browser. Clicar no token de controlo pode selecionar antes um quadrado; a ativação continua a funcionar.',
          ],
          [
            'Quadrados e círculos presos',
            'Quadrados e círculos de raio fixo sem `float` só servem para conjuradores de um quadrado.',
          ],
          [
            'Comprimento das linhas',
            'As linhas usam a distância real, por isso as diagonais ficam mais curtas do que na contagem de grelha do 5e. Deixe `--radius` de fora e coloque o token à mão para uma contagem exata.',
          ],
          [
            'Chamado por outros Mods',
            'Passe `--selectedID` e `--playerID`, ou instale o SelectManager e execute `!smconfig +playerid` uma vez.',
          ],
          [
            '!forselected e rolagens em linha',
            'O `!forselected` do SelectManager descarta as rolagens em linha, por isso escreva as rolagens como `<<…>>` em vez de `[[…]]`, por exemplo `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Fichas 2024 (Beacon)',
            'Use a Mod Script Sandbox v1.5. Os testes de resistência, os atributos de tipo de dano, `--ignore` e `--resource` leem a ficha 2024; os espaços de feitiço (`lvlN_slots_expended`) contam até `lvlN_slots_total`. A Resistência à Magia vem de uma característica com esse nome.',
          ],
          [
            'Sem token predefinido',
            'A personagem `AoEControlToken` precisa de um token predefinido. Se uma mensagem disser que não o tem, apague a personagem ou mude-lhe o nome e reinicie a sandbox da API: o SmartAoE cria uma nova.',
          ],
          [
            'Ligações desatualizadas',
            'Se as AoE deixarem de corresponder ao mapa (por exemplo depois de copiar páginas), execute `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Definições',
        intro: 'Altere-as com `!smartaoe set`, ou na página do Mod no ecrã API Scripts.',
        colKey: 'Definição',
        colName: 'Nome',
        colDesc: 'Descrição',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Os menus, mensagens, cartões de chat e este folheto do SmartAoE podem ser mostrados nestes idiomas. Os nomes dos feitiços e os --parameters ficam em inglês.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Créditos',
        original: 'Autor original:',
        maintainer: 'Mantido por',
      },
      footer: 'Documentação completa: wiki.roll20.net/SmartAoE',
    },
  };

  // Portuguese (Brazil) text for SmartAoE (translated from en-US).
  const TRANSLATION$5 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Configurações do SmartAoE',
      spells: 'Modelos de magia',
      spell: '{name}',
      macro: 'Macro de modelos de magia',
    },
    welcome: {
      body: '**SmartAoE {version}** está pronto. Selecione o token do conjurador e escolha um modelo de magia, ou abra o folheto de Ajuda para ver todas as opções.',
    },
    ready: {
      body: '**SmartAoE {version}** está pronto.',
      hint: 'Para receber um cartão curto avisando que o Mod está pronto sempre que o sandbox da API iniciar, ative "{setting}" nas Configurações.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      settings: 'Configurações',
      hideReady: 'Ocultar ao carregar',
      spells: 'Modelos de magia',
      generator: 'Menu de formas',
      macro: 'Criar macro',
      clearCache: 'Limpar vínculos de AoE',
      allBooks: 'Todos os livros',
      rules2014: 'Lista 2014',
      rules2024: 'Lista 2024',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
    },
    menu: {
      body: 'Selecione primeiro o token do conjurador e depois escolha o que desenhar.',
      tools: 'Ferramentas',
      clearConfirm: 'Digite YES para esquecer todos os vínculos de AoE',
    },
    shapesMenu: {
      body: 'Selecione primeiro o token do conjurador e depois escolha uma forma e um tamanho.',
      atRange: 'À distância',
      fromCaster: 'A partir do conjurador',
      square: 'Quadrado / cubo',
      circle: 'Círculo / esfera',
      pfCircle: 'Círculo / esfera PF',
      line: 'Linha',
      cone: 'Cone (pergunta o ângulo)',
      cone5e: 'Cone 5e',
      conePF: 'Cone PF',
      variable: 'Variável',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, mensagens, cartões de chat e do folheto de Ajuda.',
      },
      spellRules: {
        label: 'Regras de magia',
        desc: 'Qual Livro do Jogador os modelos de magia seguem: a lista de magias, os tamanhos que mudaram e a regra da grade (2024: um quadrado conta quando pelo menos metade dele está coberta; 2014: essa regra apenas em áreas circulares).',
        options: {
          2014: 'Regras de 2014',
          2024: 'Regras de 2024',
        },
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API iniciar.',
      },
    },
    spells: {
      intro:
        'Selecione o token do conjurador e clique numa magia. Magias marcadas com ⟳ permanecem: ative-as para uma criatura com Trigger-Target.',
      listFor: 'Mostrando: {list}.',
      lists: {
        2014: 'Livro do Jogador de 2014 e Tasha',
        2024: 'Livro do Jogador de 2024 e Tasha',
        all: 'todos os livros',
      },
      extra:
        'Adicione um teste de resistência, dano e marcadores colocando --parameters depois do nome, por exemplo: {example}',
      unknown: 'Não existe um modelo de magia chamado "{name}". Abra o menu de modelos de magia para ver a lista.',
      macroMade:
        'A macro {macro} está pronta: ela abre o menu de modelos de magia. Marque "In Bar" na macro para mostrá-la.',
      macroUpdated: 'A macro {macro} foi atualizada.',
      shapes: {
        sphere: 'raio de {size} ft',
        cube: 'cubo de {size} ft',
        cone: 'cone de {size} ft',
        line: 'linha de {size} ft',
        wideLine: 'linha de {size} ft, {width} ft de largura',
        emanation: '{size} ft ao redor do conjurador',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha',
      },
    },
    messages: {
      helpLink: 'Abrir o folheto de ajuda do SmartAoE',
      helpMissing: 'Não foi possível criar o folheto de ajuda; veja o console da API.',
      cacheCleared:
        'O cache do SmartAoE foi limpo e todas as AoEs foram desvinculadas. As AoEs que ainda estiverem no mapa precisam ser apagadas à mão.',
      characterMade:
        'O SmartAoE criou o personagem {name} (com um token padrão e habilidades) para usar como token de controle.',
      macroMade:
        'O SmartAoE criou a macro de coleção {name}. Talvez você queira enxugar as opções para o seu sistema de jogo.',
      macroFailed: 'O SmartAoE não conseguiu criar a macro de coleção {name}.',
      damageApplied: '{amount} de dano aplicado a {name}',
      healed: '{name} curado em {amount}',
      healedMax: '{name} curado em {amount} (no máximo)',
      resourceSpentUp: '{alias}: {cost} usado(s). Agora {value} de {limit} usados.',
      resourceSpentDown: '{alias} reduzido em {cost}. Valor atual = {value}',
      coneWidth: 'Não foi possível calcular a largura do cone, então será usado um cone de 90°.',
      playerColour: 'Não foi possível usar a cor do jogador para {key}, então será usada a cor padrão.',
      gridlessUnits:
        'Unidades "u" num mapa sem grade: o raio é calculado em pixels e provavelmente ficará bem menor que o esperado.',
      moveFirst: 'Mova o token de controle da AoE para desenhar a área antes de ativá-la.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode fazer isso.',
      badSetting: '"{value}" não é um valor válido para a configuração {key}.',
      badSettingHint: 'Abra as Configurações e escolha um valor da lista.',
      selectToken: 'Selecione um token ou informe o id de um token para continuar.',
      selectCaster: 'Selecione o token do conjurador, ou informe o id dele com --selectedID.',
      selectTokenToPing: 'Selecione um token, ou informe o id dele, para pingá-lo.',
      selectTokenToRotate: 'Selecione um token para continuar.',
      selectControlToken:
        'Selecione um token de controle de AoE (ou o conjurador dele) para ativar, ou informe o id do token.',
      notAnAoE:
        'Esse token não faz parte de uma SmartAoE. Selecione um token de controle de AoE (ou o conjurador dele).',
      noToken: 'Não há nenhum token com o id {id}.',
      noTokenMaybeDeleted: 'Não há nenhum token com o id {id}. Ele pode ter sido apagado, ou o id está errado.',
      apiNeedsIds: 'Quando o SmartAoE é chamado por outro Mod, ele precisa passar --selectedID e --playerID.',
      noOrigin:
        'Não foi possível encontrar o conjurador a partir de --selectedID. Se foi passado o id de um personagem, verifique em qual página está a faixa dos jogadores.',
      resourceMissing: 'O recurso "{name}" não foi encontrado.',
      resourceNotNumber: 'O valor atual de {name} não é um número ({value}).',
      resourceLimit: 'O limite de {alias} ("{limit}") não foi encontrado ou não é um número{shown}.',
      resourceWrite:
        'Não foi possível atualizar {alias} ("{name}") na ficha, então a AoE não foi criada. Talvez a ficha não permita que Mods a alterem.',
      notEnoughUp: '{alias} insuficiente! {alias} usado = {current} de {limit}, custo = {cost}',
      notEnoughDown: '{alias} insuficiente! {alias} atual = {current}, custo = {cost}',
      createFailed: 'O Roll20 não conseguiu criar o desenho da AoE, então a AoE não foi criada.',
      offMap: 'O --offset informado colocaria o token de controle fora do mapa.',
      selfShape:
        'Só um círculo ou quadrado flutuante com raio definido pode usar --controlTokName|self (por exemplo --aoeType|circle, float com --radius|15ft).',
      noControlCharacter: 'O personagem "{name}" precisa estar no diário com um token padrão.',
      noDefaultToken: 'O personagem "{name}" não tem um token padrão, por isso não foi possível criar a AoE.',
      remakeCharacter:
        'A solução mais rápida é apagar ou renomear esse personagem e reiniciar o sandbox da API: o SmartAoE cria um novo, com token e habilidades.',
      setDefaultToken:
        'Para definir o token padrão você mesmo, coloque o token no mapa e selecione-o. Depois, edite o personagem e defina o token selecionado como token padrão.',
      gmToldNoToken:
        'Não foi possível criar a AoE: o personagem "{name}" não tem um token padrão. O Mestre já foi avisado de como resolver.',
      noControlSide: 'O token de controle não tem o lado {side} (ele tem {count}).',
      noImage:
        'Não foi possível encontrar a imagem do token padrão de {name}. A imagem precisa estar enviada para a sua biblioteca do Roll20.',
      unexpected: 'Algo deu errado: {message}',
      rollsFailed: 'Algo deu errado ao processar as rolagens. O Roll20 disse: {message}',
      jukebox: 'Não há nenhuma faixa de jukebox chamada {name} neste jogo.',
      offsetNotNumber: 'O --offset não é um número. Escreva como --offset|x,y em quadrados.',
      offsetRange: 'O --offset está longe demais. Escreva como --offset|x,y em quadrados (no máximo 50).',
      resourceCost: 'O custo de --resource não é um número ({value}).',
      turnValue: 'O valor de --turnorder não é um número, então será usado 0.',
      turnFormula: 'A fórmula de --turnorder não é um número, então foi deixada de fora.',
      blockedBy: 'Valor de --blockedBy desconhecido. Use walls, "walls, spread" ou none.',
      layer: 'Valor de --aoeLayer desconhecido. Use objects, token, gm ou map.',
      ignore: 'Escreva --ignore como --ignore|nomeDoAtributo,valor.',
      unknownParameter: 'Parâmetro desconhecido: --{name}.',
      inlineRoll:
        'A rolagem embutida {index} não tem resultado. Provavelmente outro Mod repassou este comando sem as rolagens, como faz o !forselected do SelectManager. Escreva a rolagem como <<fórmula>> em vez de [[fórmula]], por exemplo --damageFormula1|<<8d6>>, para que o próprio SmartAoE a role.',
    },
    card: {
      target: 'Alvo',
      roll: 'Rol.',
      passFail: 'S/F?',
      damage: 'Dano',
      dmg: 'Dano:',
      pass: 'S',
      fail: 'F',
      unnamed: 'Alvo_{n}',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Ajuda e referência',
      overview: {
        heading: 'Visão geral',
        body: 'O SmartAoE desenha áreas de efeito em mapas com grade e decide de forma consistente quais quadrados e criaturas ficam dentro delas. Ele pode rolar testes de resistência, aplicar dano (com resistências, vulnerabilidades e imunidades), adicionar marcadores de condição e publicar um cartão de resultados. Este folheto é só para o Mestre e é recriado sempre que o Mod carrega.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Selecione o token do conjurador e execute `!smartaoe menu`, depois escolha um modelo de magia (ou execute uma macro `!smartaoe` sua; a macro `AoEGenerator` sussurra um menu de formas simples).',
          'Mova o token de controle (a mira) para apontar; cones e linhas vão do conjurador em direção a ele.',
          'Selecione o token de controle e execute `!smarttrigger` (ação de token Trigger-ALL). Os testes de resistência são rolados e um cartão de resultados é publicado.',
          'Com `--autoApply|true` o dano e os marcadores são aplicados na hora; caso contrário, use os botões do cartão.',
          'Apague o token de controle (ou use `--instant|true`) para remover a AoE.',
        ],
      },
      spells: {
        heading: 'Modelos de magia',
        intro:
          'Formas prontas para magias de área e ataques comuns dos Livros do Jogador de 2014 e 2024 e do Caldeirão de Tasha para Tudo. Só o nome, a forma e o tamanho são definidos: adicione o teste de resistência, o dano e os marcadores que o seu jogo precisa como parâmetros extras. A configuração Regras de magia escolhe a lista e a regra da grade.',
        usage: [
          'Menu: `!smartaoe spells` (adicione `2014`, `2024`, `tce` ou `all` para outra lista), ou a macro AoESpells criada por `!smartaoe spells macro`.',
          'Uma magia: `!smartaoe spell fireball`, com os seus parâmetros depois, por exemplo `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Magias marcadas com ⟳ criam uma área que permanece: ative-a para uma criatura que entrar nela ou começar o turno nela com Trigger-Target (`!smartquery`). As outras são removidas depois de ativadas.',
          'Cubos e esferas flutuam: mova o token de controle para posicioná-los. Emanações se movem com o conjurador.',
        ],
        colSpell: 'Magia',
        colShape: 'Forma',
        colBooks: 'Livros',
        colCommand: 'Comando',
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'Descrição',
        create: 'Cria uma AoE para o token selecionado (ou --selectedID). Veja Parâmetros abaixo.',
        menu: 'Sussurra o menu: modelos de magia, formas, configurações e ajuda.',
        spells:
          'Sussurra o menu de modelos de magia; adicione 2014, 2024, tce ou all para outra lista, ou macro para criar a macro AoESpells.',
        spell: 'Cria a AoE de um modelo de magia para o token selecionado; parâmetros extras vêm depois.',
        set: 'Mostra as configurações, ou altera uma (só o Mestre).',
        help: 'Recria este folheto de ajuda e sussurra um link para ele.',
        trigger:
          'Ativa a AoE do token de controle selecionado (ou daquele cujo id foi informado) em tudo o que estiver dentro dela. Selecionar um dos quadrados da AoE também funciona.',
        query:
          'Ativa só as AoEs que se sobrepõem ao quadrado de um token, por exemplo `!smartquery @{target|Choose a Target|token_id}` para efeitos de início/fim de turno.',
        rotate: 'Move a origem de um cone para o próximo canto ou face do conjurador.',
        remove: 'Remove todas as AoEs e tokens de controle vinculados ao token selecionado.',
        clearCache:
          'Esquece todos os vínculos de AoE guardados no jogo (tokens e desenhos permanecem). Use só se os vínculos estiverem corrompidos.',
        apply: 'Usado pelos botões de aplicar do cartão de chat. Normalmente não é digitado à mão.',
      },
      params: {
        heading: 'Parâmetros de !smartaoe',
        intro:
          'Os parâmetros não diferenciam maiúsculas de minúsculas. Opções de sim/não aceitam true/yes/1 e false/no/0.',
        colParameter: 'Parâmetro',
        colValues: 'Valores',
        colDefault: 'Padrão',
        groups: {
          shape: 'Forma e posicionamento',
          control: 'Token de controle e aparência',
          saves: 'Testes de resistência, dano e marcadores',
          card: 'Cartão de chat',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, ângulo], PFcone, 5econe; adicione ", float" a quadrados e círculos para soltá-los',
            def: 'line',
          },
          radius: {
            values: 'número com unidades (30ft, 6u), número sem unidade = pixels, ou variable',
            def: 'variable',
          },
          width: { values: 'espessura da parede (só wall)', def: '1 quadrado' },
          origin: { values: 'center, nearest, ou "nearest, face"', def: 'center' },
          offset: {
            values: 'deslocamento x, y da origem em relação ao conjurador, em quadrados da grade',
            def: '0, 0',
          },
          forceIntersection: { values: 'encaixar o token de controle nas interseções da grade', def: 'auto' },
          minArea: { values: 'fração (0–1) de um quadrado / token que precisa estar coberta', def: '0.01' },
          instant: { values: 'apagar o token de controle depois de ativado', def: 'false' },
          affectsCaster: { values: 'o conjurador pode ser afetado', def: 'false' },
          blockedBy: {
            values: 'walls (para em paredes e portas fechadas), "walls, spread" (também contorna cantos) ou none',
            def: 'none',
          },
          aoeLayer: {
            values: 'objects/token, gm ou map (map evita o problema de camadas do Jumpgate)',
            def: 'objects',
          },
          ids: {
            values: 'id do token do conjurador / id do jogador que controla (para chamadas de outros Mods)',
            def: 'seleção',
          },
          controlTokName: { values: 'personagem cujo token padrão é usado, ou self', def: 'AoEControlToken' },
          controlTokSize: { values: 'tamanho em quadrados / lado de um token de vários lados', def: '1 / padrão' },
          isDrawing: { values: 'flag de desenho do token de controle / texto da dica', def: 'false / nenhum' },
          aoeColor: { values: '#RRGGBBAA preenchimento / #RRGGBB contorno, ou player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'cor das linhas da grade (alfa 00 oculta) / contorno sem preenchimento',
            def: '#000000 / false',
          },
          fx: { values: 'efeito do Roll20 <tipo>-<cor> em cada quadrado afetado', def: 'nenhum' },
          sounds: { values: 'nomes de faixas da jukebox', def: 'nenhum' },
          turnorder: { values: 'nome, valor, fórmula, linked', def: 'linked' },
          dc: { values: 'CD do teste / 5eSTR…5eCHA ou uma fórmula (<<…>> e a{…} rolam por alvo)', def: '0 / nenhum' },
          noSave: {
            values:
              'sem teste (assumido quando não há --saveFormula) / nomeDoAtributo, valor para deixar personagens de fora',
            def: 'false / nenhum',
          },
          damageFormula: {
            values: 'número ou rolagem de cada um; negativo cura; a fórmula 2 pode ser usada sozinha',
            def: 'nenhum',
          },
          damageType: { values: 'tipo de dano de cada fórmula', def: 'nenhum' },
          damageSaveRule: { values: 'operação num teste bem-sucedido', def: '*0.5' },
          bar: { values: 'barra(s) a alterar, por exemplo 3,1 / aplicar sem os botões do chat', def: '1 / false' },
          defences: {
            values:
              'atributos que listam as defesas do alvo; AoEs contam como mágicas, então tipos resistidos só contra ataques não mágicos são ignorados',
            def: 'npc_resistances …',
          },
          rules: { values: 'operação para resistência / vulnerabilidade (imunidade é *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'nomeDoAtributo, custo, apelido, limite: um recurso (por exemplo um espaço de magia) que o conjurador gasta. Ele conta para baixo até 0 ou, com um limite (um número, max ou um atributo), conta para cima até ele. Espaços de magia da ficha 2024 (lvlN_slots_expended) contam até lvlN_slots_total sem limite',
            def: 'custo 1',
          },
          conditions: { values: 'marcador(es) num teste falho / bem-sucedido (@# adiciona um número)', def: 'nenhum' },
          zeroHP: { values: 'marcador quando a última barra chega a 0 / remover o token em 0', def: 'nenhum / false' },
          casterCondition: { values: 'marcador no conjurador, ou "marcador, onFail"', def: 'nenhum' },
          cardText: { values: 'título, subtítulos e descrição do cartão (%br% = quebra de linha)', def: 'SmartAoE' },
          hideNames: { values: 'mostrar os alvos como Target_1, Target_2…', def: 'false' },
          whisper: { values: 'sussurrar o cartão inteiro / só os resultados', def: 'false' },
          chatAvatars: { values: 'false se os avatares do chat estiverem desligados', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'veja o README',
          },
        },
      },
      examples: {
        heading: 'Exemplos',
        cube: 'Cubo de 20 ft que flutua livremente',
        cone: 'Cone 5e que gira em torno do conjurador',
        fireball: 'Fireball: teste de DES, metade do dano, marcador de 0 PV',
        healing: 'Cura sem teste de resistência',
      },
      grid: {
        heading: 'Regras de grade por sistema de jogo',
        intro:
          'Duas configurações decidem quais quadrados e criaturas uma AoE atinge: `--minGridArea` (quanto de um quadrado precisa estar coberto para ele contar) e `--minTokArea` (quanto de um token precisa estar nos quadrados contados). As duas têm padrão `0.01`, então quase qualquer sobreposição conta. Ajuste-as conforme as regras do seu jogo:',
        colRules: 'Regras',
        colSettings: 'Configurações',
        rows: [
          [
            'D&D 5e 2024: uma área que cobre pelo menos metade de um quadrado afeta o quadrado inteiro',
            '`--minGridArea|0.5`; cones com `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Guia do Mestre: a regra de meio quadrado é dada para áreas circulares (esferas, cilindros)',
            '`--minGridArea|0.5` em círculos; os padrões nas outras formas',
          ],
          [
            'D&D 5e 2014, método de modelo do Guia de Xanathar: um quadrado conta se qualquer parte dele estiver sob o modelo',
            'Os padrões (`0.01` / `0.01`); cones com `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: explosões e cones começam numa interseção da grade, cada segunda diagonal conta em dobro, e um quadrado está na área se a borda mais distante dele estiver',
            '`--aoeType|PFcircle, float` ou `PFcone` com `--forceIntersection|1` (testa o canto mais distante de cada quadrado)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: explosões começam num canto da grade e são medidas como movimento; uma criatura é atingida se qualquer quadrado do seu espaço estiver na área',
            '`PFcircle` com `--forceIntersection|1` para explosões, `PFcone` para cones, `line` para linhas; mantenha `--minTokArea` em `0.01`. Emanações (a partir dos lados do espaço de uma criatura) não são modeladas com exatidão: um `PFcircle` a partir do centro de uma criatura Média é o mais próximo',
          ],
          ['Modelos em que qualquer criatura tocada pelo modelo é afetada', 'Os padrões (`0.01` / `0.01`)'],
          [
            'Um quadrado só conta se o centro dele estiver na área',
            'Não há configuração exata; `--minGridArea|0.5` é o mais próximo para círculos',
          ],
        ],
        ruling:
          '**Valem os quadrados desenhados.** O SmartAoE calcula quanto de cada quadrado a forma cobre e desenha só os quadrados que contam, então não há borda de modelo para julgar a olho, seja qual for a regra usada.',
        size: '**Tamanho da criatura.** Os acertos são decididos por quadrados, não por quanto da criatura a área cobre. Um token é atingido quando pelo menos `--minTokArea` dele está em quadrados contados. Com o padrão `0.01`, uma criatura Miúda num quadrado contado é atingida por menor que seja o token, e um token que fica entre quadrados é atingido se qualquer parte dele estiver num quadrado contado. Aumente `--minTokArea` (por exemplo `0.5`) só se a sua mesa quiser que a maior parte do espaço da criatura esteja dentro.',
        note: 'O SmartAoE precisa de uma página com grade. São apenas orientações: confira o seu livro de regras, pois as mesas costumam ter regras da casa para áreas de efeito.',
      },
      integration: {
        heading: 'Outros Mods',
        body: 'Mods podem reagir às alterações de token do SmartAoE com `SmartAoE.ObserveTokenChange(fn)` e ler as tags de marcador de 0 PV que ele usou com `SmartAoE.ZeroHPMarkers()`. O HealthColors usa os dois.',
      },
      tips: {
        heading: 'Dicas e limitações conhecidas',
        rows: [
          [
            'Camadas no Jumpgate',
            'No Jumpgate os quadrados da AoE podem cobrir os tokens (um problema do Roll20). Adicione `--aoeLayer|map`, ou atualize o navegador. Clicar no token de controle pode selecionar um quadrado em vez dele; a ativação continua funcionando.',
          ],
          [
            'Quadrados e círculos presos',
            'Quadrados e círculos de raio fixo sem `float` só servem para conjuradores de um quadrado.',
          ],
          [
            'Comprimento das linhas',
            'As linhas usam a distância real, então as diagonais ficam mais curtas que na contagem de grade do 5e. Deixe `--radius` de fora e posicione o token à mão para uma contagem exata.',
          ],
          [
            'Chamado por outros Mods',
            'Passe `--selectedID` e `--playerID`, ou instale o SelectManager e execute `!smconfig +playerid` uma vez.',
          ],
          [
            '!forselected e rolagens embutidas',
            'O `!forselected` do SelectManager descarta rolagens embutidas, então escreva as rolagens como `<<…>>` em vez de `[[…]]`, por exemplo `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Fichas 2024 (Beacon)',
            'Use o Mod Script Sandbox v1.5. Testes de resistência, atributos de tipo de dano, `--ignore` e `--resource` leem a ficha 2024; espaços de magia (`lvlN_slots_expended`) contam até `lvlN_slots_total`. Resistência à Magia vem de uma característica com esse nome.',
          ],
          [
            'Sem token padrão',
            'O personagem `AoEControlToken` precisa de um token padrão. Se uma mensagem disser que ele não tem, apague ou renomeie o personagem e reinicie o sandbox da API: o SmartAoE cria um novo.',
          ],
          [
            'Vínculos desatualizados',
            'Se as AoEs deixarem de corresponder ao mapa (por exemplo depois de copiar páginas), execute `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Configurações',
        intro: 'Altere-as com `!smartaoe set`, ou na página do Mod na tela API Scripts.',
        colKey: 'Configuração',
        colName: 'Nome',
        colDesc: 'Descrição',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Os menus, mensagens, cartões de chat e este folheto do SmartAoE podem ser mostrados nestes idiomas. Os nomes das magias e os --parameters ficam em inglês.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Créditos',
        original: 'Autor original:',
        maintainer: 'Mantido por',
      },
      footer: 'Documentação completa: wiki.roll20.net/SmartAoE',
    },
  };

  // Russian text for SmartAoE (translated from en-US).
  const TRANSLATION$4 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Настройки SmartAoE',
      spells: 'Шаблоны заклинаний',
      spell: '{name}',
      macro: 'Макрос шаблонов заклинаний',
    },
    welcome: {
      body: '**SmartAoE {version}** готов. Выберите токен заклинателя и шаблон заклинания или откройте раздаточный материал справки, чтобы увидеть все возможности.',
    },
    ready: {
      body: '**SmartAoE {version}** готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в настройках.',
    },
    buttons: {
      menu: 'Меню',
      help: 'Справка',
      settings: 'Настройки',
      hideReady: 'Скрыть при загрузке',
      spells: 'Шаблоны заклинаний',
      generator: 'Меню фигур',
      macro: 'Создать макрос',
      clearCache: 'Сбросить связи AoE',
      allBooks: 'Все книги',
      rules2014: 'Список 2014',
      rules2024: 'Список 2024',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
    },
    menu: {
      body: 'Сначала выберите токен заклинателя, затем решите, что нарисовать.',
      tools: 'Инструменты',
      clearConfirm: 'Введите YES для сброса всех связей AoE',
    },
    shapesMenu: {
      body: 'Сначала выберите токен заклинателя, затем форму и размер.',
      atRange: 'На расстоянии',
      fromCaster: 'От заклинателя',
      square: 'Квадрат / куб',
      circle: 'Круг / сфера',
      pfCircle: 'Круг / сфера PF',
      line: 'Линия',
      cone: 'Конус (спросит угол)',
      cone5e: 'Конус 5e',
      conePF: 'Конус PF',
      variable: 'Свой размер',
      size: '{size} фт',
    },
    settings: {
      language: {
        label: 'Язык',
        desc: 'Язык меню, сообщений, карточек в чате и раздаточного материала справки.',
      },
      spellRules: {
        label: 'Правила заклинаний',
        desc: 'Какой Книге игрока следуют шаблоны заклинаний: список заклинаний, изменившиеся размеры и правило сетки (2024: клетка считается, если покрыта хотя бы наполовину; 2014: это правило только для круглых областей).',
        options: {
          2014: 'Правила 2014',
          2024: 'Правила 2024',
        },
      },
      showReadyMessage: {
        label: 'Показывать сообщение о готовности при загрузке',
        desc: 'Шептать Мастеру короткую карточку с кнопками «Меню», «Справка» и «Настройки» при каждом запуске песочницы API.',
      },
    },
    spells: {
      intro:
        'Выберите токен заклинателя, затем нажмите на заклинание. Заклинания с ⟳ действуют какое-то время: активируйте их для существа через Trigger-Target.',
      listFor: 'Показано: {list}.',
      lists: {
        2014: 'Книга игрока 2014 и Tasha’s',
        2024: 'Книга игрока 2024 и Tasha’s',
        all: 'все книги',
      },
      extra: 'Добавьте спасбросок, урон и маркеры, указав --parameters после названия, например: {example}',
      unknown: 'Шаблона заклинания «{name}» нет. Откройте меню шаблонов заклинаний, чтобы увидеть список.',
      macroMade:
        'Макрос {macro} готов: он открывает меню шаблонов заклинаний. Отметьте у макроса «In Bar», чтобы показать его.',
      macroUpdated: 'Макрос {macro} обновлён.',
      shapes: {
        sphere: 'радиус {size} фт',
        cube: 'куб {size} фт',
        cone: 'конус {size} фт',
        line: 'линия {size} фт',
        wideLine: 'линия {size} фт, ширина {width} фт',
        emanation: '{size} фт вокруг заклинателя',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Открыть раздаточный материал справки SmartAoE',
      helpMissing: 'Не удалось создать раздаточный материал справки; см. консоль API.',
      cacheCleared: 'Кэш SmartAoE очищен, все AoE отвязаны. AoE, оставшиеся на карте, нужно удалить вручную.',
      characterMade:
        'SmartAoE создал персонажа {name} (токен по умолчанию и способности) для использования в качестве управляющего токена.',
      macroMade:
        'SmartAoE создал макрос-коллекцию {name}. Возможно, стоит сократить его варианты под вашу игровую систему.',
      macroFailed: 'SmartAoE не смог создать макрос-коллекцию {name}.',
      damageApplied: '{name}: нанесено {amount} урона',
      healed: '{name}: вылечено {amount}',
      healedMax: '{name}: вылечено {amount} (до максимума)',
      resourceSpentUp: '{alias}: потрачено {cost}. Теперь использовано {value} из {limit}.',
      resourceSpentDown: '{alias} уменьшено на {cost}. Текущее значение = {value}',
      coneWidth: 'Не удалось определить ширину конуса, поэтому используется конус 90°.',
      playerColour: 'Не удалось использовать цвет игрока для {key}, поэтому используется цвет по умолчанию.',
      gridlessUnits:
        'Единицы «u» на карте без сетки: радиус считается в пикселях и, скорее всего, будет намного меньше ожидаемого.',
      moveFirst: 'Переместите управляющий токен AoE, чтобы нарисовать область, прежде чем активировать её.',
    },
    errors: {
      gmOnly: 'Это может сделать только Мастер.',
      badSetting: '«{value}» — недопустимое значение для настройки {key}.',
      badSettingHint: 'Откройте настройки и выберите значение из списка.',
      selectToken: 'Выберите токен или укажите id токена, чтобы продолжить.',
      selectCaster: 'Выберите токен заклинателя или укажите его id через --selectedID.',
      selectTokenToPing: 'Выберите токен или укажите его id, чтобы отметить его на карте.',
      selectTokenToRotate: 'Выберите токен, чтобы продолжить.',
      selectControlToken: 'Выберите управляющий токен AoE (или его заклинателя) для активации или укажите id токена.',
      notAnAoE: 'Этот токен не относится к SmartAoE. Выберите управляющий токен AoE (или его заклинателя).',
      noToken: 'Токена с id {id} нет.',
      noTokenMaybeDeleted: 'Токена с id {id} нет. Возможно, он удалён или id неверен.',
      apiNeedsIds: 'Когда SmartAoE вызывается другим модом, тот должен передать и --selectedID, и --playerID.',
      noOrigin:
        'Не удалось найти заклинателя по --selectedID. Если передан id персонажа, проверьте, на какой странице находится лента игроков.',
      resourceMissing: 'Ресурс «{name}» не найден.',
      resourceNotNumber: 'Текущее значение {name} — не число ({value}).',
      resourceLimit: 'Предел для {alias} («{limit}») не найден или не является числом{shown}.',
      resourceWrite:
        'Не удалось обновить {alias} («{name}») на листе, поэтому AoE не создан. Возможно, лист не позволяет модам менять это значение.',
      notEnoughUp: 'Недостаточно {alias}! {alias} использовано = {current} из {limit}, стоимость = {cost}',
      notEnoughDown: 'Недостаточно {alias}! Текущее {alias} = {current}, стоимость = {cost}',
      createFailed: 'Roll20 не смог создать рисунок AoE, поэтому AoE не создан.',
      offMap: 'Указанный --offset вывел бы управляющий токен за пределы карты.',
      selfShape:
        'Только плавающий круг или квадрат с заданным радиусом может использовать --controlTokName|self (например, --aoeType|circle, float с --radius|15ft).',
      noControlCharacter: 'Персонаж «{name}» должен быть в журнале и иметь токен по умолчанию.',
      noDefaultToken: 'У персонажа «{name}» нет токена по умолчанию, поэтому создать AoE не удалось.',
      remakeCharacter:
        'Проще всего удалить или переименовать этого персонажа и перезапустить песочницу API: SmartAoE создаст нового, с токеном и способностями.',
      setDefaultToken:
        'Чтобы задать токен по умолчанию вручную, поместите токен на карту и выделите его, затем откройте персонажа для редактирования и назначьте выделенный токен токеном по умолчанию.',
      gmToldNoToken:
        'Не удалось создать AoE: у персонажа «{name}» нет токена по умолчанию. Мастер уже получил инструкции, как это исправить.',
      noControlSide: 'У управляющего токена нет стороны {side} (всего сторон: {count}).',
      noImage:
        'Не удалось найти изображение токена по умолчанию для {name}. Изображение должно быть загружено в вашу библиотеку Roll20.',
      unexpected: 'Что-то пошло не так: {message}',
      rollsFailed: 'Что-то пошло не так при обработке бросков. Ответ Roll20: {message}',
      jukebox: 'В этой игре нет трека музыкального автомата с названием {name}.',
      offsetNotNumber: '--offset — не число. Пишите его как --offset|x,y в клетках.',
      offsetRange: '--offset слишком далеко. Пишите его как --offset|x,y в клетках (не больше 50).',
      resourceCost: 'Стоимость --resource — не число ({value}).',
      turnValue: 'Значение --turnorder — не число, поэтому используется 0.',
      turnFormula: 'Формула --turnorder — не число, поэтому она пропущена.',
      blockedBy: 'Неизвестное значение --blockedBy. Используйте walls, «walls, spread» или none.',
      layer: 'Неизвестное значение --aoeLayer. Используйте objects, token, gm или map.',
      ignore: 'Пишите --ignore как --ignore|attributeName,value.',
      unknownParameter: 'Неизвестный параметр: --{name}.',
      inlineRoll:
        'У встроенного броска {index} нет результата. Вероятно, другой мод передал эту команду дальше без её бросков, как это делает !forselected из SelectManager. Пишите бросок как <<formula>> вместо [[formula]], например --damageFormula1|<<8d6>>, чтобы SmartAoE бросил его сам.',
    },
    card: {
      target: 'Цель',
      roll: 'Брос.',
      passFail: 'У/П?',
      damage: 'Урон',
      dmg: 'Урон:',
      pass: 'У',
      fail: 'П',
      unnamed: 'Цель_{n}',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Справка и описание',
      overview: {
        heading: 'Обзор',
        body: 'SmartAoE рисует области действия на картах с сеткой и последовательно определяет, какие клетки и существа находятся внутри. Он умеет бросать спасброски, наносить урон (с учётом сопротивлений, уязвимостей и иммунитетов), ставить маркеры состояний и выводить в чат карточку с результатами. Этот раздаточный материал виден только Мастеру и пересоздаётся при каждой загрузке мода.',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Выберите токен заклинателя и выполните `!smartaoe menu`, затем выберите шаблон заклинания (или запустите свой макрос `!smartaoe`; макрос `AoEGenerator` шепчет меню простых фигур).',
          'Перемещайте управляющий токен (прицел), чтобы целиться; конусы и линии идут от заклинателя к нему.',
          'Выберите управляющий токен и выполните `!smarttrigger` (действие токена Trigger-ALL). SmartAoE бросает спасброски и выводит в чат карточку с результатами.',
          'С `--autoApply|true` урон и маркеры применяются сразу; иначе используйте кнопки на карточке.',
          'Удалите управляющий токен (или используйте `--instant|true`), чтобы убрать AoE.',
        ],
      },
      spells: {
        heading: 'Шаблоны заклинаний',
        intro:
          'Готовые фигуры для распространённых заклинаний и атак по области из Книги игрока 2014 и 2024 и Tasha’s Cauldron of Everything. Указаны только название, фигура и размер: добавьте нужные вашей игре спасбросок, урон и маркеры дополнительными параметрами. Настройка «Правила заклинаний» выбирает список и правило сетки.',
        usage: [
          'Меню: `!smartaoe spells` (добавьте `2014`, `2024`, `tce` или `all` для другого списка) или макрос AoESpells, созданный командой `!smartaoe spells macro`.',
          'Одно заклинание: `!smartaoe spell fireball`, со своими параметрами после него, например `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Заклинания с ⟳ создают длящуюся область: активируйте её для существа, которое входит в неё или начинает в ней ход, через Trigger-Target (`!smartquery`). Остальные убираются после активации.',
          'Кубы и сферы плавают: перемещайте управляющий токен, чтобы разместить их. Эманации двигаются вместе с заклинателем.',
        ],
        colSpell: 'Заклинание',
        colShape: 'Фигура',
        colBooks: 'Книги',
        colCommand: 'Команда',
      },
      commands: {
        heading: 'Команды',
        colCommand: 'Команда',
        colDesc: 'Описание',
        create: 'Создать AoE для выбранного токена (или --selectedID). См. «Параметры» ниже.',
        menu: 'Шепнуть меню: шаблоны заклинаний, фигуры, настройки и справка.',
        spells:
          'Шепнуть меню шаблонов заклинаний; добавьте 2014, 2024, tce или all для другого списка или macro, чтобы создать макрос AoESpells.',
        spell:
          'Создать AoE одного шаблона заклинания для выбранного токена; дополнительные параметры добавляются после него.',
        set: 'Показать настройки или изменить одну из них (только Мастер).',
        help: 'Пересоздать этот раздаточный материал справки и шепнуть ссылку на него.',
        trigger:
          'Активировать AoE выбранного управляющего токена (или того, чей id указан) для всего, что внутри. Можно также выбрать одну из клеток AoE.',
        query:
          'Активировать только те AoE, что перекрывают клетку токена, например `!smartquery @{target|Choose a Target|token_id}` для эффектов в начале/конце хода.',
        rotate: 'Перенести исходную точку конуса к следующему углу или стороне заклинателя.',
        remove: 'Убрать все AoE и управляющие токены, связанные с выбранным токеном.',
        clearCache:
          'Забыть все сохранённые связи AoE в игре (токены и рисунки остаются). Используйте, только если связи повреждены.',
        apply: 'Используется кнопками применения на карточке в чате. Обычно вручную не вводится.',
      },
      params: {
        heading: 'Параметры !smartaoe',
        intro: 'Параметры не зависят от регистра. Параметры «да/нет» принимают true/yes/1 и false/no/0.',
        colParameter: 'Параметр',
        colValues: 'Значения',
        colDefault: 'По умолчанию',
        groups: {
          shape: 'Фигура и размещение',
          control: 'Управляющий токен и внешний вид',
          saves: 'Спасброски, урон и маркеры',
          card: 'Карточка в чате',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, угол], PFcone, 5econe; добавьте «, float» к квадратам и кругам, чтобы открепить их',
            def: 'line',
          },
          radius: { values: 'число с единицами (30ft, 6u), просто число = пиксели, или variable', def: 'variable' },
          width: { values: 'толщина стены (только wall)', def: '1 клетка' },
          origin: { values: 'center, nearest или «nearest, face»', def: 'center' },
          offset: { values: 'смещение x, y исходной точки от заклинателя, в клетках сетки', def: '0, 0' },
          forceIntersection: { values: 'привязывать управляющий токен к пересечениям сетки', def: 'auto' },
          minArea: { values: 'доля (0–1) клетки / токена, которая должна быть покрыта', def: '0.01' },
          instant: { values: 'удалить управляющий токен после активации', def: 'false' },
          affectsCaster: { values: 'заклинатель может быть затронут', def: 'false' },
          blockedBy: {
            values: 'walls (останавливается у стен и закрытых дверей), «walls, spread» (ещё и огибает углы) или none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm или map (map обходит проблему слоёв Jumpgate)', def: 'objects' },
          ids: {
            values: 'id токена заклинателя / id управляющего игрока (для вызовов из других модов)',
            def: 'выделение',
          },
          controlTokName: { values: 'персонаж, чей токен по умолчанию используется, или self', def: 'AoEControlToken' },
          controlTokSize: { values: 'размер в клетках / сторона многостороннего токена', def: '1 / по умолчанию' },
          isDrawing: { values: 'флаг рисунка управляющего токена / текст подсказки', def: 'false / нет' },
          aoeColor: { values: '#RRGGBBAA заливка / #RRGGBB контур, или player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'цвет линий сетки (альфа 00 скрывает) / контур без заливки', def: '#000000 / false' },
          fx: { values: 'эффект Roll20 <тип>-<цвет> на каждой затронутой клетке', def: 'нет' },
          sounds: { values: 'названия треков музыкального автомата', def: 'нет' },
          turnorder: { values: 'name, value, formula, linked', def: 'linked' },
          dc: {
            values: 'СЛ спасброска / 5eSTR…5eCHA или формула (<<…>> и a{…} бросаются для каждой цели)',
            def: '0 / нет',
          },
          noSave: {
            values:
              'без спасброска (подразумевается, если нет --saveFormula) / attrName, value, чтобы исключить персонажей',
            def: 'false / нет',
          },
          damageFormula: {
            values: 'число или бросок для каждой; отрицательное значение лечит; формулу 2 можно использовать отдельно',
            def: 'нет',
          },
          damageType: { values: 'тип урона каждой формулы', def: 'нет' },
          damageSaveRule: { values: 'операция при успешном спасброске', def: '*0.5' },
          bar: { values: 'полоса(-ы) для изменения, например 3,1 / применять без кнопок в чате', def: '1 / false' },
          defences: {
            values:
              'атрибуты со списком защит цели; AoE считаются магическими, поэтому типы, к которым есть сопротивление только от немагических атак, игнорируются',
            def: 'npc_resistances …',
          },
          rules: { values: 'операция для сопротивления / уязвимости (иммунитет — *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: ресурс (например, ячейка заклинаний), который тратит заклинатель. Он уменьшается до 0 или, с пределом (число, max или атрибут), растёт до него. Ячейки заклинаний листа 2024 (lvlN_slots_expended) растут до lvlN_slots_total без предела',
            def: 'стоимость 1',
          },
          conditions: { values: 'маркер(ы) при проваленном / успешном спасброске (@# добавляет число)', def: 'нет' },
          zeroHP: { values: 'маркер, когда последняя полоса достигает 0 / убрать токен при 0', def: 'нет / false' },
          casterCondition: { values: 'маркер на заклинателе или «marker, onFail»', def: 'нет' },
          cardText: { values: 'заголовок, подзаголовки и описание карточки (%br% = перенос строки)', def: 'SmartAoE' },
          hideNames: { values: 'показывать цели как Target_1, Target_2…', def: 'false' },
          whisper: { values: 'шептать всю карточку / только результаты', def: 'false' },
          chatAvatars: { values: 'false, если аватары в чате выключены', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'см. README',
          },
        },
      },
      examples: {
        heading: 'Примеры',
        cube: 'Свободно плавающий куб 20 фт',
        cone: 'Конус 5e, поворачивающийся вокруг заклинателя',
        fireball: 'Fireball: спасбросок Ловкости, половина урона, маркер при 0 хитов',
        healing: 'Лечение без спасброска',
      },
      grid: {
        heading: 'Правила сетки по игровым системам',
        intro:
          'Две настройки решают, какие клетки и существа поражает AoE: `--minGridArea` (какая часть клетки должна быть покрыта, чтобы она считалась) и `--minTokArea` (какая часть токена должна быть в засчитанных клетках). Обе по умолчанию равны `0.01`, так что считается почти любое перекрытие. Настройте их под правила вашей игры:',
        colRules: 'Правила',
        colSettings: 'Настройки',
        rows: [
          [
            'D&D 5e 2024: область, покрывающая хотя бы половину клетки, действует на всю клетку',
            '`--minGridArea|0.5`; конусы с `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: правило половины клетки дано для круглых областей (сферы, цилиндры)',
            '`--minGridArea|0.5` на кругах; значения по умолчанию на других фигурах',
          ],
          [
            'D&D 5e 2014, метод шаблонов из Xanathar’s: клетка считается, если любая её часть под шаблоном',
            'Значения по умолчанию (`0.01` / `0.01`); конусы с `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: взрывы и конусы начинаются на пересечении сетки, каждая вторая диагональ считается за две клетки, и клетка входит в область, если в неё входит её дальний край',
            '`--aoeType|PFcircle, float` или `PFcone` с `--forceIntersection|1` (проверяет самый дальний угол каждой клетки)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: взрывы начинаются в углу сетки и измеряются как перемещение; существо поражено, если любая клетка его пространства в области',
            '`PFcircle` с `--forceIntersection|1` для взрывов, `PFcone` для конусов, `line` для линий; оставьте `--minTokArea` равным `0.01`. Эманации (от сторон пространства существа) не моделируются точно: ближе всего `PFcircle` из центра Среднего существа',
          ],
          [
            'Шаблоны, где затронуто любое существо, которого касается шаблон',
            'Значения по умолчанию (`0.01` / `0.01`)',
          ],
          [
            'Клетка считается, только если её центр в области',
            'Точной настройки нет; для кругов ближе всего `--minGridArea|0.5`',
          ],
        ],
        ruling:
          '**Решают нарисованные клетки.** SmartAoE вычисляет, какую часть каждой клетки покрывает фигура, и рисует только засчитанные клетки, так что не нужно судить на глаз по краю шаблона, какое бы правило вы ни использовали.',
        size: '**Размер существа.** Попадание определяется по клеткам, а не по тому, какую часть существа покрывает область. Токен поражён, если хотя бы `--minTokArea` его площади лежит в засчитанных клетках. При значении по умолчанию `0.01` Крошечное существо в засчитанной клетке поражается, каким бы маленьким ни был его токен, а токен, стоящий на нескольких клетках, поражается, если любая его часть в засчитанной клетке. Повышайте `--minTokArea` (например, `0.5`), только если за вашим столом хотят, чтобы большая часть пространства существа была внутри.',
        note: 'SmartAoE нужна страница с сеткой. Это лишь ориентиры: сверяйтесь с книгой правил, ведь за столами области действия часто решают по домашним правилам.',
      },
      integration: {
        heading: 'Другие моды',
        body: 'Моды могут реагировать на изменения токенов SmartAoE через `SmartAoE.ObserveTokenChange(fn)` и читать использованные им теги маркера «0 хитов» через `SmartAoE.ZeroHPMarkers()`. HealthColors использует оба.',
      },
      tips: {
        heading: 'Советы и известные ограничения',
        rows: [
          [
            'Слои в Jumpgate',
            'В Jumpgate клетки AoE могут перекрывать токены (проблема Roll20). Добавьте `--aoeLayer|map` или обновите страницу браузера. Щелчок по управляющему токену может выбрать вместо него клетку; активация всё равно работает.',
          ],
          [
            'Прикреплённые квадраты и круги',
            'Квадраты и круги с фиксированным радиусом без `float` подходят только заклинателям размером в одну клетку.',
          ],
          [
            'Длина линий',
            'Линии используют истинное расстояние, поэтому диагонали короче, чем при подсчёте клеток в 5e. Не указывайте `--radius` и поставьте токен вручную для точного подсчёта.',
          ],
          [
            'Вызов из других модов',
            'Передайте `--selectedID` и `--playerID` или установите SelectManager и один раз выполните `!smconfig +playerid`.',
          ],
          [
            '!forselected и встроенные броски',
            '`!forselected` из SelectManager теряет встроенные броски, поэтому пишите броски как `<<…>>` вместо `[[…]]`, например `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Листы 2024 (Beacon)',
            'Используйте Mod Script Sandbox v1.5. Спасброски, атрибуты типов урона, `--ignore` и `--resource` читают лист 2024; ячейки заклинаний (`lvlN_slots_expended`) растут до `lvlN_slots_total`. Сопротивление магии берётся из умения с таким названием.',
          ],
          [
            'Нет токена по умолчанию',
            'Персонажу `AoEControlToken` нужен токен по умолчанию. Если в сообщении сказано, что его нет, удалите или переименуйте персонажа и перезапустите песочницу API: SmartAoE создаст нового.',
          ],
          [
            'Устаревшие связи',
            'Если AoE перестали соответствовать карте (например, после копирования страниц), выполните `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Настройки',
        intro: 'Меняйте их через `!smartaoe set` или на странице мода в разделе API Scripts.',
        colKey: 'Настройка',
        colName: 'Название',
        colDesc: 'Описание',
      },
      languages: {
        heading: 'Языки',
        body: 'Меню, сообщения, карточки в чате SmartAoE и этот раздаточный материал могут показываться на этих языках. Названия заклинаний и --parameters остаются на английском.',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Родное название',
      },
      credits: {
        heading: 'Авторы',
        original: 'Автор оригинала:',
        maintainer: 'Поддерживает',
      },
      footer: 'Полная документация: wiki.roll20.net/SmartAoE',
    },
  };

  // Spanish text for SmartAoE (translated from en-US).
  const TRANSLATION$3 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Ajustes de SmartAoE',
      spells: 'Plantillas de conjuros',
      spell: '{name}',
      macro: 'Macro de plantillas de conjuros',
    },
    welcome: {
      body: '**SmartAoE {version}** está listo. Selecciona la ficha de un lanzador y elige una plantilla de conjuro, o abre el documento de ayuda para ver todas las opciones.',
    },
    ready: {
      body: '**SmartAoE {version}** está listo.',
      hint: 'Para ver una breve tarjeta de inicio cada vez que arranque el entorno de la API, activa «{setting}» en Ajustes.',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ayuda',
      settings: 'Ajustes',
      hideReady: 'Ocultar al cargar',
      spells: 'Plantillas de conjuros',
      generator: 'Menú de formas',
      macro: 'Crear macro',
      clearCache: 'Olvidar vínculos de áreas',
      allBooks: 'Todos los libros',
      rules2014: 'Lista 2014',
      rules2024: 'Lista 2024',
    },
    values: {
      on: 'Activado',
      off: 'Desactivado',
    },
    menu: {
      body: 'Selecciona primero la ficha del lanzador y luego elige qué dibujar.',
      tools: 'Herramientas',
      clearConfirm: 'Escribe YES para olvidar todos los vínculos de áreas de efecto',
    },
    shapesMenu: {
      body: 'Primero selecciona la ficha del lanzador y después elige una forma y un tamaño.',
      atRange: 'A distancia',
      fromCaster: 'Desde el lanzador',
      square: 'Cuadrado / cubo',
      circle: 'Círculo / esfera',
      pfCircle: 'Círculo / esfera PF',
      line: 'Línea',
      cone: 'Cono (pregunta el ángulo)',
      cone5e: 'Cono 5e',
      conePF: 'Cono PF',
      variable: 'Variable',
      size: '{size} pies',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma de los menús, los mensajes, las tarjetas del chat y el documento de ayuda.',
      },
      spellRules: {
        label: 'Reglas de conjuros',
        desc: 'Qué Manual del Jugador siguen las plantillas de conjuros: la lista de conjuros, los tamaños que cambiaron y la regla de la cuadrícula (2024: una casilla cuenta si al menos la mitad está cubierta; 2014: esa regla solo en áreas circulares).',
        options: {
          2014: 'Reglas de 2014',
          2024: 'Reglas de 2024',
        },
      },
      showReadyMessage: {
        label: 'Mostrar el mensaje de inicio al cargar',
        desc: 'Susurra al DJ una breve tarjeta con los botones Menú, Ayuda y Ajustes cada vez que arranca el entorno de la API.',
      },
    },
    spells: {
      intro:
        'Selecciona la ficha del lanzador y haz clic en un conjuro. Los conjuros marcados con ⟳ duran: actívalos para una criatura con Trigger-Target.',
      listFor: 'Mostrando: {list}.',
      lists: {
        2014: 'Manual del Jugador 2014 y Tasha',
        2024: 'Manual del Jugador 2024 y Tasha',
        all: 'todos los libros',
      },
      extra:
        'Añade una tirada de salvación, daño y marcadores poniendo --parameters después del nombre, por ejemplo: {example}',
      unknown:
        'No hay ninguna plantilla de conjuro llamada «{name}». Abre el menú de plantillas de conjuros para ver la lista.',
      macroMade:
        'La macro {macro} está lista: abre el menú de plantillas de conjuros. Marca "In Bar" en la macro para mostrarla.',
      macroUpdated: 'Se ha actualizado la macro {macro}.',
      shapes: {
        sphere: 'radio de {size} pies',
        cube: 'cubo de {size} pies',
        cone: 'cono de {size} pies',
        line: 'línea de {size} pies',
        wideLine: 'línea de {size} pies, {width} pies de ancho',
        emanation: '{size} pies alrededor del lanzador',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha',
      },
    },
    messages: {
      helpLink: 'Abrir el documento de ayuda de SmartAoE',
      helpMissing: 'No se pudo crear el documento de ayuda; consulta la consola de la API.',
      cacheCleared:
        'Se ha vaciado la caché de SmartAoE y se han desvinculado todas las áreas de efecto. Las que sigan en el mapa hay que borrarlas a mano.',
      characterMade:
        'SmartAoE ha creado el personaje {name} (con una ficha por defecto y habilidades) para usarlo como ficha de control.',
      macroMade:
        'SmartAoE ha creado la macro de colección {name}. Quizá quieras recortar sus opciones para adaptarlas a tu sistema de juego.',
      macroFailed: 'SmartAoE no pudo crear la macro de colección {name}.',
      damageApplied: 'Se ha aplicado {amount} de daño a {name}',
      healed: 'Se ha curado {amount} a {name}',
      healedMax: 'Se ha curado {amount} a {name} (al máximo)',
      resourceSpentUp: '{alias}: se gasta {cost}. Ya van {value} de {limit} gastados.',
      resourceSpentDown: '{alias} reducido en {cost}. Valor actual = {value}',
      coneWidth: 'No se pudo calcular la anchura del cono, así que se usa un cono de 90°.',
      playerColour: 'No se pudo usar el color del jugador para {key}, así que se usa el color por defecto.',
      gridlessUnits:
        'Unidades «u» en un mapa sin cuadrícula: el radio se calcula en píxeles y probablemente será mucho menor de lo esperado.',
      moveFirst: 'Mueve la ficha de control del área para dibujarla antes de activarla.',
    },
    errors: {
      gmOnly: 'Solo el DJ puede hacer eso.',
      badSetting: '«{value}» no es un valor para el ajuste {key}.',
      badSettingHint: 'Abre Ajustes y elige un valor de la lista.',
      selectToken: 'Selecciona una ficha o indica un id de ficha para continuar.',
      selectCaster: 'Selecciona la ficha del lanzador o indica su id con --selectedID.',
      selectTokenToPing: 'Selecciona una ficha, o indica su id, para señalarla.',
      selectTokenToRotate: 'Selecciona una ficha para continuar.',
      selectControlToken: 'Selecciona una ficha de control de área (o su lanzador) para activarla, o indica su id.',
      notAnAoE:
        'Esa ficha no forma parte de ningún área de SmartAoE. Selecciona una ficha de control de área (o su lanzador).',
      noToken: 'No hay ninguna ficha con el id {id}.',
      noTokenMaybeDeleted: 'No hay ninguna ficha con el id {id}. Puede que se haya borrado o que el id esté mal.',
      apiNeedsIds: 'Cuando otro Mod llama a SmartAoE, debe pasar --selectedID y --playerID.',
      noOrigin:
        'No se encontró al lanzador a partir de --selectedID. Si se pasó un id de personaje, comprueba en qué página está la cinta de jugadores.',
      resourceMissing: 'No se encontró el recurso «{name}».',
      resourceNotNumber: 'El valor actual de {name} no es un número ({value}).',
      resourceLimit: 'No se encontró el límite de {alias} («{limit}») o no es un número{shown}.',
      resourceWrite:
        'No se pudo actualizar {alias} («{name}») en la hoja, así que no se creó el área. Puede que la hoja no permita que los Mods lo cambien.',
      notEnoughUp: '¡No hay suficiente {alias}! {alias} gastado = {current} de {limit}, coste = {cost}',
      notEnoughDown: '¡No hay suficiente {alias}! {alias} actual = {current}, coste = {cost}',
      createFailed: 'Roll20 no pudo crear el dibujo del área, así que no se creó el área.',
      offMap: 'El --offset indicado dejaría la ficha de control fuera del mapa.',
      selfShape:
        'Solo un círculo o un cuadrado flotante con un radio fijo puede usar --controlTokName|self (por ejemplo --aoeType|circle, float con --radius|15ft).',
      noControlCharacter: 'El personaje «{name}» debe estar en el diario con una ficha por defecto.',
      noDefaultToken: 'El personaje «{name}» no tiene ficha por defecto, así que no se pudo crear el área.',
      remakeCharacter:
        'La solución más rápida es eliminar ese personaje o cambiarle el nombre y luego reiniciar el entorno de la API: SmartAoE crea uno nuevo con su ficha y sus habilidades.',
      setDefaultToken:
        'Para asignar tú mismo una ficha por defecto al personaje, coloca la ficha en el mapa y selecciónala; después edita el personaje y establece la ficha seleccionada como su ficha por defecto.',
      gmToldNoToken:
        'No se pudo crear el área: el personaje «{name}» no tiene ficha por defecto. El DJ ya ha recibido instrucciones para solucionarlo.',
      noControlSide: 'La ficha de control no tiene cara {side} (tiene {count}).',
      noImage:
        'No se encontró la imagen de la ficha por defecto de {name}. La imagen debe estar subida a tu biblioteca de Roll20.',
      unexpected: 'Algo ha fallado: {message}',
      rollsFailed: 'Algo ha fallado al procesar las tiradas. Roll20 dijo: {message}',
      jukebox: 'No hay ninguna pista de la gramola llamada {name} en esta partida.',
      offsetNotNumber: 'El --offset no es un número. Escríbelo como --offset|x,y en casillas.',
      offsetRange: 'El --offset es demasiado grande. Escríbelo como --offset|x,y en casillas (50 como máximo).',
      resourceCost: 'El coste de --resource no es un número ({value}).',
      turnValue: 'El valor de --turnorder no es un número, así que se usa 0.',
      turnFormula: 'La fórmula de --turnorder no es un número, así que se omite.',
      blockedBy: 'Valor de --blockedBy desconocido. Usa walls, "walls, spread" o none.',
      layer: 'Valor de --aoeLayer desconocido. Usa objects, token, gm o map.',
      ignore: 'Escribe --ignore como --ignore|nombreAtributo,valor.',
      unknownParameter: 'Parámetro desconocido: --{name}.',
      inlineRoll:
        'La tirada en línea {index} no tiene resultado. Probablemente otro Mod reenvió este comando sin sus tiradas, como hace !forselected de SelectManager. Escribe la tirada como <<fórmula>> en lugar de [[fórmula]], por ejemplo --damageFormula1|<<8d6>>, para que SmartAoE la tire por sí mismo.',
    },
    card: {
      target: 'Objetivo',
      roll: 'Tir.',
      passFail: 'É/F',
      damage: 'Daño',
      dmg: 'Daño:',
      pass: 'É',
      fail: 'F',
      unnamed: 'Objetivo_{n}',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Ayuda y referencia',
      overview: {
        heading: 'Descripción general',
        body: 'SmartAoE dibuja áreas de efecto en mapas con cuadrícula y decide de forma coherente qué casillas y criaturas quedan dentro. Puede hacer las tiradas de salvación, aplicar daño (con resistencias, vulnerabilidades e inmunidades), añadir marcadores de estado y publicar una tarjeta de resultados. Este documento es solo para el DJ y se reconstruye cada vez que se carga el Mod.',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Selecciona la ficha del lanzador y ejecuta `!smartaoe menu`, luego elige una plantilla de conjuro (o ejecuta una macro `!smartaoe` propia; la macro `AoEGenerator` susurra un menú de formas simples).',
          'Mueve la ficha de control (la retícula) para apuntar; los conos y las líneas van desde el lanzador hacia ella.',
          'Selecciona la ficha de control y ejecuta `!smarttrigger` (acción de ficha Trigger-ALL). Se hacen las tiradas de salvación y se publica una tarjeta de resultados.',
          'Con `--autoApply|true` el daño y los marcadores se aplican al momento; si no, usa los botones de la tarjeta.',
          'Borra la ficha de control (o usa `--instant|true`) para quitar el área de efecto.',
        ],
      },
      spells: {
        heading: 'Plantillas de conjuros',
        intro:
          'Formas ya preparadas para conjuros y ataques de área habituales del Manual del Jugador de 2014 y de 2024 y del Caldero de Tasha para todo. Solo se dan el nombre, la forma y el tamaño: añade la salvación, el daño y los marcadores que necesite tu partida como parámetros adicionales. El ajuste Reglas de conjuros elige la lista y la regla de la cuadrícula.',
        usage: [
          'Menú: `!smartaoe spells` (añade `2014`, `2024`, `tce` o `all` para otra lista), o la macro AoESpells que crea `!smartaoe spells macro`.',
          'Un conjuro: `!smartaoe spell fireball`, con tus propios parámetros detrás, por ejemplo `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Los conjuros marcados con ⟳ crean un área que dura: actívala para una criatura que entre en ella o empiece su turno dentro con Trigger-Target (`!smartquery`). Los demás se quitan al activarse.',
          'Los cubos y las esferas flotan: mueve la ficha de control para colocarlos. Las emanaciones se mueven con el lanzador.',
        ],
        colSpell: 'Conjuro',
        colShape: 'Forma',
        colBooks: 'Libros',
        colCommand: 'Comando',
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'Descripción',
        create:
          'Crea un área de efecto para la ficha seleccionada (o --selectedID). Consulta los parámetros más abajo.',
        menu: 'Susurra el menú: plantillas de conjuros, formas, ajustes y ayuda.',
        spells:
          'Susurra el menú de plantillas de conjuros; añade 2014, 2024, tce o all para otra lista, o macro para crear la macro AoESpells.',
        spell:
          'Crea el área de una plantilla de conjuro para la ficha seleccionada; los parámetros adicionales van detrás.',
        set: 'Muestra los ajustes o cambia uno (solo el DJ).',
        help: 'Reconstruye este documento de ayuda y susurra un enlace a él.',
        trigger:
          'Activa el área de la ficha de control seleccionada (o la del id indicado) sobre todo lo que haya dentro. También funciona seleccionar una de las casillas del área.',
        query:
          'Activa solo las áreas que se solapan con la casilla de una ficha, p. ej. `!smartquery @{target|Choose a Target|token_id}` para efectos al inicio o al final del turno.',
        rotate: 'Mueve el origen de un cono a la siguiente esquina o cara del lanzador.',
        remove: 'Quita todas las áreas y fichas de control vinculadas a la ficha seleccionada.',
        clearCache:
          'Olvida todos los vínculos de áreas guardados en la partida (las fichas y los dibujos se quedan). Úsalo solo si los vínculos están dañados.',
        apply: 'Lo usan los botones Aplicar de la tarjeta del chat. Normalmente no se escribe a mano.',
      },
      params: {
        heading: 'Parámetros de !smartaoe',
        intro:
          'Los parámetros no distinguen mayúsculas y minúsculas. Las opciones de sí/no aceptan true/yes/1 y false/no/0.',
        colParameter: 'Parámetro',
        colValues: 'Valores',
        colDefault: 'Por defecto',
        groups: {
          shape: 'Forma y colocación',
          control: 'Ficha de control y aspecto',
          saves: 'Salvaciones, daño y marcadores',
          card: 'Tarjeta del chat',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, ángulo], PFcone, 5econe; añade ", float" a cuadrados y círculos para separarlos',
            def: 'line',
          },
          radius: { values: 'número con unidades (30ft, 6u), número solo = píxeles, o variable', def: 'variable' },
          width: { values: 'grosor del muro (solo wall)', def: '1 casilla' },
          origin: { values: 'center, nearest o "nearest, face"', def: 'center' },
          offset: { values: 'desplazamiento x, y del origen respecto al lanzador, en casillas', def: '0, 0' },
          forceIntersection: {
            values: 'ajusta la ficha de control a las intersecciones de la cuadrícula',
            def: 'auto',
          },
          minArea: { values: 'fracción (0–1) de una casilla / ficha que debe quedar cubierta', def: '0.01' },
          instant: { values: 'borra la ficha de control al activarse', def: 'false' },
          affectsCaster: { values: 'el lanzador puede verse afectado', def: 'false' },
          blockedBy: {
            values: 'walls (se detiene en muros y puertas cerradas), "walls, spread" (además rodea esquinas) o none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm o map (map evita el problema de capas de Jumpgate)', def: 'objects' },
          ids: {
            values: 'id de la ficha del lanzador / id del jugador que controla (para llamadas desde otros Mods)',
            def: 'selección',
          },
          controlTokName: { values: 'personaje cuya ficha por defecto se usa, o self', def: 'AoEControlToken' },
          controlTokSize: { values: 'tamaño en casillas / cara de una ficha de varias caras', def: '1 / por defecto' },
          isDrawing: {
            values: 'indicador de dibujo de la ficha de control / texto de ayuda emergente',
            def: 'false / ninguno',
          },
          aoeColor: { values: 'relleno #RRGGBBAA / contorno #RRGGBB, o player', def: '#ff000050 / #ff0000' },
          gridColor: {
            values: 'color de las líneas de cuadrícula (alfa 00 las oculta) / contorno sin relleno',
            def: '#000000 / false',
          },
          fx: { values: 'efecto de Roll20 <tipo>-<color> en cada casilla afectada', def: 'ninguno' },
          sounds: { values: 'nombres de pistas de la gramola', def: 'ninguno' },
          turnorder: { values: 'nombre, valor, fórmula, linked', def: 'linked' },
          dc: {
            values: 'CD de la salvación / 5eSTR…5eCHA o una fórmula (<<…>> y a{…} tiran por objetivo)',
            def: '0 / ninguna',
          },
          noSave: {
            values:
              'sin salvación (se supone si no hay --saveFormula) / nombreAtributo, valor para dejar fuera personajes',
            def: 'false / ninguno',
          },
          damageFormula: {
            values: 'número o tirada para cada una; negativo cura; la fórmula 2 puede usarse sola',
            def: 'ninguna',
          },
          damageType: { values: 'tipo de daño de cada fórmula', def: 'ninguno' },
          damageSaveRule: { values: 'operación si la salvación tiene éxito', def: '*0.5' },
          bar: { values: 'barra(s) que cambiar, p. ej. 3,1 / aplicar sin los botones del chat', def: '1 / false' },
          defences: {
            values:
              'atributos con las defensas del objetivo; las áreas de efecto cuentan como mágicas, así que se ignoran los tipos resistidos solo frente a ataques no mágicos',
            def: 'npc_resistances …',
          },
          rules: { values: 'operación para resistencia / vulnerabilidad (la inmunidad es *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'nombreAtributo, coste, alias, límite: un recurso (p. ej. un espacio de conjuro) que gasta el lanzador. Baja hasta 0 o, con un límite (un número, max o un atributo), sube hasta ese límite. Los espacios de conjuro de la hoja de 2024 (lvlN_slots_expended) suben hasta lvlN_slots_total sin límite',
            def: 'coste 1',
          },
          conditions: {
            values: 'marcador(es) si se falla / se supera la salvación (@# añade un número)',
            def: 'ninguno',
          },
          zeroHP: { values: 'marcador cuando la última barra llega a 0 / quitar la ficha a 0', def: 'ninguno / false' },
          casterCondition: { values: 'marcador en el lanzador, o "marcador, onFail"', def: 'ninguno' },
          cardText: {
            values: 'título, subtítulos y descripción de la tarjeta (%br% = salto de línea)',
            def: 'SmartAoE',
          },
          hideNames: { values: 'muestra los objetivos como Target_1, Target_2…', def: 'false' },
          whisper: { values: 'susurra toda la tarjeta / solo los resultados', def: 'false' },
          chatAvatars: { values: 'false si los avatares del chat están desactivados', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'ver el README',
          },
        },
      },
      examples: {
        heading: 'Ejemplos',
        cube: 'Cubo de 20 pies que flota libremente',
        cone: 'Cono de 5e que gira alrededor del lanzador',
        fireball: 'Fireball: salvación de DES, mitad de daño, marcador a 0 PG',
        healing: 'Curación sin salvación',
      },
      grid: {
        heading: 'Reglas de cuadrícula por sistema de juego',
        intro:
          'Dos ajustes deciden qué casillas y criaturas alcanza un área: `--minGridArea` (cuánto de una casilla debe quedar cubierto para que cuente) y `--minTokArea` (cuánto de una ficha debe estar en las casillas que cuentan). Ambos valen `0.01` por defecto, así que casi cualquier solapamiento cuenta. Ajústalos según las reglas de tu juego:',
        colRules: 'Reglas',
        colSettings: 'Ajustes',
        rows: [
          [
            'D&D 5e 2024: un área que cubre al menos media casilla afecta a toda la casilla',
            '`--minGridArea|0.5`; conos con `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, Guía del Dungeon Master: la regla de media casilla se aplica a las áreas circulares (esferas, cilindros)',
            '`--minGridArea|0.5` en círculos; los valores por defecto en otras formas',
          ],
          [
            'D&D 5e 2014, método de plantillas de la Guía de Xanathar para todo: una casilla cuenta si cualquier parte de ella está bajo la plantilla',
            'Los valores por defecto (`0.01` / `0.01`); conos con `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: las explosiones y los conos empiezan en una intersección de la cuadrícula, una de cada dos diagonales cuenta doble, y una casilla está en el área si su borde más lejano lo está',
            '`--aoeType|PFcircle, float` o `PFcone` con `--forceIntersection|1` (comprueba la esquina más lejana de cada casilla)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: las explosiones empiezan en una esquina de la cuadrícula y se miden como el movimiento; una criatura es alcanzada si cualquier casilla de su espacio está en el área',
            '`PFcircle` con `--forceIntersection|1` para explosiones, `PFcone` para conos, `line` para líneas; deja `--minTokArea` en `0.01`. Las emanaciones (desde los lados del espacio de una criatura) no se modelan con exactitud: un `PFcircle` desde el centro de una criatura Mediana es lo más parecido',
          ],
          [
            'Plantillas en las que se ve afectada cualquier criatura que toque la plantilla',
            'Los valores por defecto (`0.01` / `0.01`)',
          ],
          [
            'Una casilla solo cuenta si su centro está en el área',
            'No hay un ajuste exacto; `--minGridArea|0.5` es lo más parecido para círculos',
          ],
        ],
        ruling:
          '**Las casillas dibujadas mandan.** SmartAoE calcula cuánto de cada casilla cubre la forma y dibuja solo las casillas que cuentan, así que no hay un borde de plantilla que juzgar a ojo, uses la regla que uses.',
        size: '**Tamaño de las criaturas.** Lo que decide quién resulta alcanzado son las casillas, no qué parte de la criatura cubre el área. Una ficha queda alcanzada cuando al menos una fracción `--minTokArea` de su superficie está en casillas que cuentan. Con el valor por defecto `0.01`, una criatura Diminuta en una casilla que cuenta queda alcanzada por pequeña que sea su ficha, y una ficha que ocupa varias casillas queda alcanzada si cualquier parte de ella está en una casilla que cuenta. Sube `--minTokArea` (p. ej. `0.5`) solo si tu mesa quiere que la mayor parte del espacio de una criatura quede dentro.',
        note: 'SmartAoE necesita una página con cuadrícula. Son solo orientaciones: consulta tu reglamento, ya que muchas mesas aplican reglas caseras a las áreas de efecto.',
      },
      integration: {
        heading: 'Otros Mods',
        body: 'Los Mods pueden reaccionar a los cambios de fichas de SmartAoE con `SmartAoE.ObserveTokenChange(fn)` y leer las etiquetas de marcadores de 0 PG que ha usado con `SmartAoE.ZeroHPMarkers()`. HealthColors usa ambos.',
      },
      tips: {
        heading: 'Consejos y limitaciones conocidas',
        rows: [
          [
            'Capas en Jumpgate',
            'En Jumpgate las casillas del área pueden tapar las fichas (un problema de Roll20). Añade `--aoeLayer|map` o recarga el navegador. Al hacer clic en la ficha de control puede que se seleccione una casilla; la activación sigue funcionando.',
          ],
          [
            'Cuadrados y círculos unidos',
            'Los cuadrados y círculos de radio fijo sin `float` solo encajan con lanzadores de una casilla.',
          ],
          [
            'Longitud de las líneas',
            'Las líneas usan la distancia real, así que las diagonales son más cortas que contando casillas en 5e. Omite `--radius` y coloca la ficha a mano para una cuenta exacta.',
          ],
          [
            'Llamadas desde otros Mods',
            'Pasa `--selectedID` y `--playerID`, o instala SelectManager y ejecuta `!smconfig +playerid` una vez.',
          ],
          [
            '!forselected y tiradas en línea',
            'El `!forselected` de SelectManager descarta las tiradas en línea, así que escribe las tiradas como `<<…>>` en lugar de `[[…]]`, p. ej. `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Hojas de 2024 (Beacon)',
            'Usa el Mod Script Sandbox v1.5. Las salvaciones, los atributos de tipo de daño, `--ignore` y `--resource` leen la hoja de 2024; los espacios de conjuro (`lvlN_slots_expended`) suben hasta `lvlN_slots_total`. La Resistencia mágica viene de un rasgo con ese nombre.',
          ],
          [
            'Sin ficha por defecto',
            'El personaje `AoEControlToken` necesita una ficha por defecto. Si un mensaje dice que no la tiene, elimina el personaje o cámbiale el nombre y reinicia el entorno de la API: SmartAoE crea uno nuevo.',
          ],
          [
            'Vínculos obsoletos',
            'Si las áreas dejan de coincidir con el mapa (p. ej. tras copiar páginas), ejecuta `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Ajustes',
        intro: 'Cámbialos con `!smartaoe set` o en la página del Mod en la pantalla API Scripts.',
        colKey: 'Ajuste',
        colName: 'Nombre',
        colDesc: 'Descripción',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Los menús, los mensajes, las tarjetas del chat de SmartAoE y este documento pueden mostrarse en estos idiomas. Los nombres de los conjuros y los --parameters siguen en inglés.',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
      },
      credits: {
        heading: 'Créditos',
        original: 'Autor original:',
        maintainer: 'Mantenido por',
      },
      footer: 'Documentación completa: wiki.roll20.net/SmartAoE',
    },
  };

  // Swedish text for SmartAoE (translated from en-US).
  const TRANSLATION$2 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE-inställningar',
      spells: 'Besvärjelsemallar',
      spell: '{name}',
      macro: 'Makro för besvärjelsemallar',
    },
    welcome: {
      body: '**SmartAoE {version}** är redo. Markera besvärjarens token och välj en besvärjelsemall, eller öppna hjälp-handouten för alla alternativ.',
    },
    ready: {
      body: '**SmartAoE {version}** är redo.',
      hint: 'Slå på "{setting}" i Inställningar för att få ett litet startkort varje gång API-sandlådan startar.',
    },
    buttons: {
      menu: 'Meny',
      help: 'Hjälp',
      settings: 'Inställningar',
      hideReady: 'Dölj vid start',
      spells: 'Besvärjelser',
      generator: 'Formmeny',
      macro: 'Skapa makro',
      clearCache: 'Glöm AoE-länkar',
      allBooks: 'Alla böcker',
      rules2014: 'Lista 2014',
      rules2024: 'Lista 2024',
    },
    values: {
      on: 'På',
      off: 'Av',
    },
    menu: {
      body: 'Markera besvärjarens token först och välj sedan vad som ska ritas.',
      tools: 'Verktyg',
      clearConfirm: 'Skriv YES för att glömma alla AoE-länkar',
    },
    shapesMenu: {
      body: 'Markera först besvärjarens token och välj sedan en form och storlek.',
      atRange: 'På avstånd',
      fromCaster: 'Från besvärjaren',
      square: 'Kvadrat / kub',
      circle: 'Cirkel / sfär',
      pfCircle: 'PF-cirkel / sfär',
      line: 'Linje',
      cone: 'Kon (frågar efter vinkeln)',
      cone5e: '5e-kon',
      conePF: 'PF-kon',
      variable: 'Valfri',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Språk',
        desc: 'Språk för menyer, meddelanden, chattkort och hjälp-handouten.',
      },
      spellRules: {
        label: 'Besvärjelseregler',
        desc: 'Vilken Player’s Handbook besvärjelsemallarna följer: besvärjelselistan, storlekar som har ändrats och rutnätsregeln (2024: en ruta räknas när minst hälften av den är täckt; 2014: den regeln bara för cirkulära områden).',
        options: {
          2014: '2014 års regler',
          2024: '2024 års regler',
        },
      },
      showReadyMessage: {
        label: 'Visa startkortet vid laddning',
        desc: 'Viska ett litet kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
      },
    },
    spells: {
      intro:
        'Markera besvärjarens token och klicka sedan på en besvärjelse. Besvärjelser märkta ⟳ ligger kvar: utlös dem med Trigger-Target för en varelse.',
      listFor: 'Visar: {list}.',
      lists: {
        2014: '2014 års Player’s Handbook och Tasha’s',
        2024: '2024 års Player’s Handbook och Tasha’s',
        all: 'alla böcker',
      },
      extra:
        'Lägg till räddningsslag, skada och markörer genom att skriva --parameters efter namnet, till exempel: {example}',
      unknown:
        'Det finns ingen besvärjelsemall som heter "{name}". Öppna menyn med besvärjelsemallar för att se listan.',
      macroMade:
        'Makrot {macro} är klart: det öppnar menyn med besvärjelsemallar. Kryssa i "In Bar" på makrot för att visa det.',
      macroUpdated: 'Makrot {macro} har uppdaterats.',
      shapes: {
        sphere: '{size} ft radie',
        cube: '{size} ft kub',
        cone: '{size} ft kon',
        line: '{size} ft linje',
        wideLine: '{size} ft linje, {width} ft bred',
        emanation: '{size} ft runt besvärjaren',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Öppna hjälp-handouten för SmartAoE',
      helpMissing: 'Kunde inte skapa hjälp-handouten; se API-konsolen.',
      cacheCleared:
        'SmartAoE-cachen har rensats och alla AoE har kopplats loss. AoE som fortfarande ligger på kartan måste tas bort för hand.',
      characterMade:
        'SmartAoE skapade rollpersonen {name} (en standardtoken och förmågor) att använda som kontrolltoken.',
      macroMade:
        'SmartAoE skapade samlingsmakrot {name}. Du kan vilja skala ner dess alternativ så att de passar ditt spelsystem.',
      macroFailed: 'SmartAoE kunde inte skapa samlingsmakrot {name}.',
      damageApplied: '{name} tog {amount} i skada',
      healed: 'Läkte {name} med {amount}',
      healedMax: 'Läkte {name} med {amount} (på max)',
      resourceSpentUp: '{alias}: {cost} använt. Nu {value} av {limit} använt.',
      resourceSpentDown: '{alias} minskat med {cost}. Nuvarande värde = {value}',
      coneWidth: 'Kunde inte räkna ut konens bredd, så en kon på 90° används.',
      playerColour: 'Kunde inte använda spelarens färg för {key}, så standardfärgen används.',
      gridlessUnits:
        'Enheten "u" på en karta utan rutnät: radien räknas ut i pixlar och blir troligen mycket mindre än väntat.',
      moveFirst: 'Flytta AoE:ns kontrolltoken för att rita området innan du utlöser det.',
    },
    errors: {
      gmOnly: 'Bara SL kan göra det.',
      badSetting: '"{value}" är inte ett värde för inställningen {key}.',
      badSettingHint: 'Öppna Inställningar och välj ett värde i listan.',
      selectToken: 'Markera en token eller ange ett token-id för att fortsätta.',
      selectCaster: 'Markera besvärjarens token, eller ange dess id med --selectedID.',
      selectTokenToPing: 'Markera en token, eller ange dess token-id, för att pinga den.',
      selectTokenToRotate: 'Markera en token för att fortsätta.',
      selectControlToken: 'Markera en AoE-kontrolltoken (eller dess besvärjare) att utlösa, eller ange dess token-id.',
      notAnAoE: 'Den token är inte en del av en SmartAoE. Markera en AoE-kontrolltoken (eller dess besvärjare).',
      noToken: 'Det finns ingen token med id {id}.',
      noTokenMaybeDeleted: 'Det finns ingen token med id {id}. Den kan ha tagits bort, eller så är id:t fel.',
      apiNeedsIds: 'När SmartAoE anropas av en annan Mod måste den skicka både --selectedID och --playerID.',
      noOrigin:
        'Kunde inte hitta besvärjaren utifrån --selectedID. Om ett rollperson-id skickades, kontrollera vilken sida spelarbandet står på.',
      resourceMissing: 'Resursen "{name}" hittades inte.',
      resourceNotNumber: 'Det nuvarande värdet för {name} är inte ett tal ({value}).',
      resourceLimit: 'Gränsen för {alias} ("{limit}") hittades inte eller är inte ett tal{shown}.',
      resourceWrite:
        'Kunde inte uppdatera {alias} ("{name}") på bladet, så AoE:n skapades inte. Bladet kanske inte låter Mods ändra det.',
      notEnoughUp: 'Inte tillräckligt med {alias}! {alias} använt = {current} av {limit}, kostnad = {cost}',
      notEnoughDown: 'Inte tillräckligt med {alias}! Nuvarande {alias} = {current}, kostnad = {cost}',
      createFailed: 'Roll20 kunde inte skapa AoE-ritningen, så AoE:n skapades inte.',
      offMap: 'Angiven --offset skulle placera kontrolltoken utanför kartan.',
      selfShape:
        'Bara en flytande cirkel eller kvadrat med fast radie kan använda --controlTokName|self (till exempel --aoeType|circle, float med --radius|15ft).',
      noControlCharacter: 'Rollpersonen "{name}" måste finnas i journalen med en standardtoken.',
      noDefaultToken: 'Rollpersonen "{name}" har ingen standardtoken, så AoE:n kunde inte skapas.',
      remakeCharacter:
        'Den snabbaste lösningen är att ta bort rollpersonen eller byta namn på den och sedan starta om API-sandlådan: SmartAoE skapar en ny med token och förmågor.',
      setDefaultToken:
        'Om du vill ange en standardtoken själv lägger du en token på kartan och markerar den. Redigera sedan rollpersonen och ange den markerade token som standardtoken.',
      gmToldNoToken:
        'AoE:n kunde inte skapas: rollpersonen "{name}" har ingen standardtoken. SL har fått veta hur det åtgärdas.',
      noControlSide: 'Kontrolltoken har ingen sida {side} (den har {count}).',
      noImage:
        'Kunde inte hitta bilden för standardtoken för {name}. Bilden måste vara uppladdad till ditt Roll20-bibliotek.',
      unexpected: 'Något gick fel: {message}',
      rollsFailed: 'Något gick fel när slagen behandlades. Roll20 sa: {message}',
      jukebox: 'Det finns inget jukeboxspår som heter {name} i det här spelet.',
      offsetNotNumber: '--offset är inte ett tal. Skriv det som --offset|x,y i rutor.',
      offsetRange: '--offset är för långt. Skriv det som --offset|x,y i rutor (högst 50).',
      resourceCost: 'Kostnaden för --resource är inte ett tal ({value}).',
      turnValue: 'Värdet för --turnorder är inte ett tal, så 0 används.',
      turnFormula: 'Formeln för --turnorder är inte ett tal, så den utelämnas.',
      blockedBy: 'Okänt värde för --blockedBy. Använd walls, "walls, spread" eller none.',
      layer: 'Okänt värde för --aoeLayer. Använd objects, token, gm eller map.',
      ignore: 'Skriv --ignore som --ignore|attributnamn,värde.',
      unknownParameter: 'Okänd parameter: --{name}.',
      inlineRoll:
        'Inline-slag {index} har inget resultat. En annan Mod skickade troligen vidare kommandot utan dess slag, som SelectManagers !forselected gör. Skriv slaget som <<formel>> i stället för [[formel]], till exempel --damageFormula1|<<8d6>>, så att SmartAoE slår det själv.',
    },
    card: {
      target: 'Mål',
      roll: 'Slag',
      passFail: 'L/M?',
      damage: 'Skada',
      dmg: 'Skada:',
      pass: 'L',
      fail: 'M',
      unnamed: 'Mål_{n}',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hjälp och referens',
      overview: {
        heading: 'Översikt',
        body: 'SmartAoE ritar verkansområden på kartor med rutnät och avgör konsekvent vilka rutor och varelser som är innanför. Den kan slå räddningsslag, ge skada (med motstånd, sårbarheter och immuniteter), lägga till tillståndsmarkörer och skicka ett resultatkort till chatten. Den här handouten är bara för SL och byggs om varje gång Moden laddas.',
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Markera besvärjarens token, kör `!smartaoe menu` och välj en besvärjelsemall (eller kör ett eget `!smartaoe`-makro; makrot `AoEGenerator` viskar en meny med enkla former).',
          'Flytta kontrolltoken (siktet) för att sikta; koner och linjer går från besvärjaren mot den.',
          'Markera kontrolltoken och kör `!smarttrigger` (tokenhandlingen Trigger-ALL). Räddningsslag slås och ett resultatkort visas i chatten.',
          'Med `--autoApply|true` ges skada och markörer direkt; annars används knapparna på kortet.',
          'Ta bort kontrolltoken (eller använd `--instant|true`) för att ta bort AoE:n.',
        ],
      },
      spells: {
        heading: 'Besvärjelsemallar',
        intro:
          'Färdiga former för vanliga områdesbesvärjelser och attacker från 2014 och 2024 års Player’s Handbook och Tasha’s Cauldron of Everything. Bara namn, form och storlek anges: lägg till räddningsslag, skada och markörer som ditt spel behöver som extra parametrar. Inställningen Besvärjelseregler väljer listan och rutnätsregeln.',
        usage: [
          'Meny: `!smartaoe spells` (lägg till `2014`, `2024`, `tce` eller `all` för en annan lista), eller makrot AoESpells som skapas av `!smartaoe spells macro`.',
          'En besvärjelse: `!smartaoe spell fireball`, med egna parametrar efter, till exempel `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Besvärjelser märkta ⟳ skapar ett område som ligger kvar: utlös det för en varelse som går in i det eller börjar sin tur i det med Trigger-Target (`!smartquery`). De andra tas bort när de har utlösts.',
          'Kuber och sfärer flyter: flytta kontrolltoken för att placera dem. Utstrålningar följer med besvärjaren.',
        ],
        colSpell: 'Besvärjelse',
        colShape: 'Form',
        colBooks: 'Böcker',
        colCommand: 'Kommando',
      },
      commands: {
        heading: 'Kommandon',
        colCommand: 'Kommando',
        colDesc: 'Beskrivning',
        create: 'Skapa en AoE för den markerade token (eller --selectedID). Se Parametrar nedan.',
        menu: 'Viska menyn: besvärjelsemallar, former, inställningar och hjälp.',
        spells:
          'Viska menyn med besvärjelsemallar; lägg till 2014, 2024, tce eller all för en annan lista, eller macro för att skapa makrot AoESpells.',
        spell: 'Skapa AoE:n för en besvärjelsemall för den markerade token; extra parametrar läggs till efter.',
        set: 'Visa inställningarna, eller ändra en (bara SL).',
        help: 'Bygg om den här hjälp-handouten och viska en länk till den.',
        trigger:
          'Utlös AoE:n för den markerade kontrolltoken (eller den vars id anges) på allt som är innanför. Det går också att markera en av AoE:ns rutor.',
        query:
          'Utlös bara de AoE som överlappar en tokens ruta, t.ex. `!smartquery @{target|Choose a Target|token_id}` för effekter i början eller slutet av en tur.',
        rotate: 'Flytta en kons utgångspunkt till nästa hörn eller sida av besvärjaren.',
        remove: 'Ta bort alla AoE och kontrolltokens som är länkade till den markerade token.',
        clearCache:
          'Glöm alla sparade AoE-länkar i spelet (tokens och ritningar finns kvar). Använd bara om länkarna är trasiga.',
        apply: 'Används av chattkortets knappar för att ge skada. Skrivs normalt inte för hand.',
      },
      params: {
        heading: 'Parametrar för !smartaoe',
        intro: 'Parametrar är skiftlägesokänsliga. Ja/nej-alternativ godtar true/yes/1 och false/no/0.',
        colParameter: 'Parameter',
        colValues: 'Värden',
        colDefault: 'Standard',
        groups: {
          shape: 'Form och placering',
          control: 'Kontrolltoken och utseende',
          saves: 'Räddningsslag, skada och markörer',
          card: 'Chattkort',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, vinkel], PFcone, 5econe; lägg till ", float" på kvadrater och cirklar för att lösgöra dem',
            def: 'line',
          },
          radius: { values: 'tal med enhet (30ft, 6u), tal utan enhet = pixlar, eller variable', def: 'variable' },
          width: { values: 'väggens tjocklek (bara wall)', def: '1 ruta' },
          origin: { values: 'center, nearest, eller "nearest, face"', def: 'center' },
          offset: { values: 'x, y-förskjutning av utgångspunkten från besvärjaren, i rutor', def: '0, 0' },
          forceIntersection: { values: 'fäst kontrolltoken vid rutnätets skärningspunkter', def: 'auto' },
          minArea: { values: 'andel (0–1) av en ruta / token som måste vara täckt', def: '0.01' },
          instant: { values: 'ta bort kontrolltoken när den har utlösts', def: 'false' },
          affectsCaster: { values: 'besvärjaren kan påverkas', def: 'false' },
          blockedBy: {
            values: 'walls (stannar vid väggar och stängda dörrar), "walls, spread" (flyter även runt hörn) eller none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm eller map (map undviker lagerproblemet i Jumpgate)', def: 'objects' },
          ids: {
            values: 'besvärjarens token-id / kontrollerande spelares id (för anrop från andra Mods)',
            def: 'markering',
          },
          controlTokName: { values: 'rollperson vars standardtoken används, eller self', def: 'AoEControlToken' },
          controlTokSize: { values: 'storlek i rutor / sida av en token med flera sidor', def: '1 / standard' },
          isDrawing: { values: 'ritningsflagga för kontrolltoken / verktygstipstext', def: 'false / ingen' },
          aoeColor: { values: '#RRGGBBAA fyllning / #RRGGBB kontur, eller player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'rutnätslinjens färg (alfa 00 döljer) / kontur utan fyllning', def: '#000000 / false' },
          fx: { values: 'Roll20-effekt <typ>-<färg> på varje påverkad ruta', def: 'ingen' },
          sounds: { values: 'namn på jukeboxspår', def: 'inga' },
          turnorder: { values: 'namn, värde, formel, linked', def: 'linked' },
          dc: {
            values: 'räddningsslagets DC / 5eSTR…5eCHA eller en formel (<<…>> och a{…} slås per mål)',
            def: '0 / ingen',
          },
          noSave: {
            values:
              'inget räddningsslag (antas när --saveFormula saknas) / attributnamn, värde för att utesluta rollpersoner',
            def: 'false / ingen',
          },
          damageFormula: {
            values: 'tal eller slag för varje; negativt läker; formel 2 kan användas ensam',
            def: 'ingen',
          },
          damageType: { values: 'skadetyp för varje formel', def: 'ingen' },
          damageSaveRule: { values: 'operation vid lyckat räddningsslag', def: '*0.5' },
          bar: { values: 'mätare att ändra, t.ex. 3,1 / ge utan chattknapparna', def: '1 / false' },
          defences: {
            values:
              'attribut som listar målets försvar; AoE räknas som magiska, så typer som bara motstås från icke-magiska attacker ignoreras',
            def: 'npc_resistances …',
          },
          rules: { values: 'operation för motstånd / sårbarhet (immunitet är *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attributnamn, kostnad, alias, gräns: en resurs (t.ex. en besvärjelseplats) som besvärjaren förbrukar. Den räknar ner till 0, eller med en gräns (ett tal, max eller ett attribut) räknar upp till den. Besvärjelseplatser på 2024-bladet (lvlN_slots_expended) räknar upp till lvlN_slots_total utan gräns',
            def: 'kostnad 1',
          },
          conditions: {
            values: 'markör(er) vid misslyckat / lyckat räddningsslag (@# lägger till ett tal)',
            def: 'ingen',
          },
          zeroHP: { values: 'markör när sista mätaren når 0 / ta bort token vid 0', def: 'ingen / false' },
          casterCondition: { values: 'markör på besvärjaren, eller "markör, onFail"', def: 'ingen' },
          cardText: { values: 'kortets rubrik, underrubriker och beskrivning (%br% = radbrytning)', def: 'SmartAoE' },
          hideNames: { values: 'visa mål som Mål_1, Mål_2…', def: 'false' },
          whisper: { values: 'viska hela kortet / bara resultaten', def: 'false' },
          chatAvatars: { values: 'false om chattavatarer är avstängda', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'se README',
          },
        },
      },
      examples: {
        heading: 'Exempel',
        cube: 'Kub på 20 ft som flyter fritt',
        cone: '5e-kon som vrids runt besvärjaren',
        fireball: 'Fireball: DEX-räddningsslag, halv skada, markör vid 0 HP',
        healing: 'Läkning utan räddningsslag',
      },
      grid: {
        heading: 'Rutnätsregler per spelsystem',
        intro:
          'Två inställningar avgör vilka rutor och varelser en AoE träffar: `--minGridArea` (hur mycket av en ruta som måste vara täckt för att den ska räknas) och `--minTokArea` (hur mycket av en token som måste ligga i de räknade rutorna). Båda är `0.01` som standard, så nästan all överlappning räknas. Ställ in dem efter ditt spels regler:',
        colRules: 'Regler',
        colSettings: 'Inställningar',
        rows: [
          [
            'D&D 5e 2024: ett område som täcker minst halva rutan påverkar hela rutan',
            '`--minGridArea|0.5`; koner med `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: halvrutsregeln anges för cirkulära områden (sfärer, cylindrar)',
            '`--minGridArea|0.5` på cirklar; standardvärdena på andra former',
          ],
          [
            'D&D 5e 2014, Xanathar’s mallmetod: en ruta räknas om någon del av den är under mallen',
            'Standardvärdena (`0.01` / `0.01`); koner med `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: utbrott och koner börjar i en skärningspunkt i rutnätet, varannan diagonal räknas dubbelt, och en ruta är i området om dess bortre kant är det',
            '`--aoeType|PFcircle, float` eller `PFcone` med `--forceIntersection|1` (testar varje rutas bortersta hörn)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: utbrott börjar i ett hörn i rutnätet och mäts som förflyttning; en varelse träffas om någon ruta av dess utrymme är i området',
            '`PFcircle` med `--forceIntersection|1` för utbrott, `PFcone` för koner, `line` för linjer; behåll `--minTokArea` på `0.01`. Utstrålningar (från sidorna av en varelses utrymme) modelleras inte exakt: en `PFcircle` från mitten av en medelstor (Medium) varelse är närmast',
          ],
          ['Mallar där varje varelse som mallen rör påverkas', 'Standardvärdena (`0.01` / `0.01`)'],
          [
            'En ruta räknas bara om dess mitt är i området',
            'Ingen exakt inställning; `--minGridArea|0.5` är närmast för cirklar',
          ],
        ],
        ruling:
          '**De ritade rutorna avgör.** SmartAoE räknar ut hur mycket av varje ruta formen täcker och ritar bara de rutor som räknas, så det finns ingen mallkant att bedöma med ögat, vilken regel du än använder.',
        size: '**Varelsens storlek.** Vad som träffas avgörs av rutorna, inte av hur mycket av en varelse området täcker. En token träffas när minst `--minTokArea` av den ligger i räknade rutor. Med standardvärdet `0.01` träffas en pytteliten (Tiny) varelse i en räknad ruta hur liten dess token än är, och en token som ligger över flera rutor träffas om någon del av den är i en räknad ruta. Höj `--minTokArea` (t.ex. `0.5`) bara om ert bord vill att det mesta av en varelses utrymme ska vara innanför.',
        note: 'SmartAoE behöver en sida med rutnät. Det här är riktlinjer: kontrollera din regelbok, eftersom spelbord ofta har husregler för verkansområden.',
      },
      integration: {
        heading: 'Andra Mods',
        body: 'Mods kan reagera på SmartAoEs tokenändringar med `SmartAoE.ObserveTokenChange(fn)`, och läsa de 0 HP-markörer den har använt med `SmartAoE.ZeroHPMarkers()`. HealthColors använder båda.',
      },
      tips: {
        heading: 'Tips och kända begränsningar',
        rows: [
          [
            'Lager i Jumpgate',
            'I Jumpgate kan AoE-rutorna täcka tokens (ett problem i Roll20). Lägg till `--aoeLayer|map`, eller uppdatera webbläsaren. Ett klick på kontrolltoken kan markera en ruta i stället; Trigger fungerar ändå.',
          ],
          [
            'Fästa kvadrater och cirklar',
            'Kvadrater och cirklar med fast radie utan `float` passar bara besvärjare som tar upp en ruta.',
          ],
          [
            'Linjelängder',
            'Linjer använder verkligt avstånd, så diagonaler blir kortare än med 5e:s rutnätsräkning. Utelämna `--radius` och placera token för hand för en exakt räkning.',
          ],
          [
            'Anrop från andra Mods',
            'Skicka `--selectedID` och `--playerID`, eller installera SelectManager och kör `!smconfig +playerid` en gång.',
          ],
          [
            '!forselected och inline-slag',
            'SelectManagers `!forselected` tappar inline-slag, så skriv slag som `<<…>>` i stället för `[[…]]`, t.ex. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024-blad (Beacon)',
            'Använd Mod Script Sandbox v1.5. Räddningsslag, skadetypsattribut, `--ignore` och `--resource` läser 2024-bladet; besvärjelseplatser (`lvlN_slots_expended`) räknar upp till `lvlN_slots_total`. Magic Resistance kommer från en förmåga med det namnet.',
          ],
          [
            'Ingen standardtoken',
            'Rollpersonen `AoEControlToken` behöver en standardtoken. Om ett meddelande säger att den saknas, ta bort rollpersonen eller byt namn på den och starta om API-sandlådan: SmartAoE skapar en ny.',
          ],
          [
            'Inaktuella länkar',
            'Om AoE slutar stämma med kartan (t.ex. efter att sidor har kopierats), kör `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Inställningar',
        intro: 'Ändra dessa med `!smartaoe set`, eller på Modens sida på skärmen API Scripts.',
        colKey: 'Inställning',
        colName: 'Namn',
        colDesc: 'Beskrivning',
      },
      languages: {
        heading: 'Språk',
        body: 'SmartAoEs menyer, meddelanden, chattkort och den här handouten kan visas på dessa språk. Besvärjelsenamn och --parameters förblir på engelska.',
        switch: 'Klicka på en kod för att byta till det språket.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
      },
      credits: {
        heading: 'Tack',
        original: 'Ursprunglig upphovsperson:',
        maintainer: 'Underhålls av',
      },
      footer: 'Fullständig dokumentation: wiki.roll20.net/SmartAoE',
    },
  };

  // Turkish text for SmartAoE (translated from en-US).
  const TRANSLATION$1 = {
    titles: {
      menu: 'SmartAoE',
      settings: 'SmartAoE Ayarları',
      spells: 'Büyü Şablonları',
      spell: '{name}',
      macro: 'Büyü Şablonları Makrosu',
    },
    welcome: {
      body: '**SmartAoE {version}** hazır. Büyücünün token’ını seçip bir büyü şablonuna tıklayın ya da tüm seçenekler için Yardım belgesini açın.',
    },
    ready: {
      body: '**SmartAoE {version}** hazır.',
      hint: 'API sandbox her başladığında Mod’un hazır olduğunu bildiren kısa bir kart görmek için Ayarlar’da "{setting}" seçeneğini açın.',
    },
    buttons: {
      menu: 'Menü',
      help: 'Yardım',
      settings: 'Ayarlar',
      hideReady: 'Yüklemede gizle',
      spells: 'Büyü şablonları',
      generator: 'Şekiller menüsü',
      macro: 'Makro oluştur',
      clearCache: 'AoE bağlantılarını unut',
      allBooks: 'Tümü',
      rules2014: '2014 listesi',
      rules2024: '2024 listesi',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
    },
    menu: {
      body: 'Önce büyücünün token’ını seçin, sonra ne çizeceğinizi belirleyin.',
      tools: 'Araçlar',
      clearConfirm: 'Tüm AoE bağlantılarını unutmak için YES yazın',
    },
    shapesMenu: {
      body: 'Önce büyücünün token’ını seçin, ardından bir şekil ve boyut seçin.',
      atRange: 'Menzilde',
      fromCaster: 'Büyücüden',
      square: 'Kare / küp',
      circle: 'Daire / küre',
      pfCircle: 'PF daire / küre',
      line: 'Çizgi',
      cone: 'Koni (açıyı sorar)',
      cone5e: '5e koni',
      conePF: 'PF koni',
      variable: 'Serbest',
      size: '{size} ft',
    },
    settings: {
      language: {
        label: 'Dil',
        desc: 'Menüler, mesajlar, sohbet kartları ve Yardım belgesi için dil.',
      },
      spellRules: {
        label: 'Büyü kuralları',
        desc: 'Büyü şablonlarının hangi Player’s Handbook’u izlediği: büyü listesi, değişen boyutlar ve ızgara kuralı (2024: bir kare en az yarısı kaplandığında sayılır; 2014: bu kural yalnızca dairesel alanlarda).',
        options: {
          2014: '2014 kuralları',
          2024: '2024 kuralları',
        },
      },
      showReadyMessage: {
        label: 'Yüklemede hazır mesajını göster',
        desc: 'API sandbox her başladığında GM’e Menü, Yardım ve Ayarlar düğmeleri olan kısa bir kart fısıldar.',
      },
    },
    spells: {
      intro:
        'Büyücünün token’ını seçin, sonra bir büyüye tıklayın. ⟳ işaretli büyüler bir süre devam eder: bir yaratık için Trigger-Target ile tetikleyin.',
      listFor: 'Gösterilen: {list}.',
      lists: {
        2014: '2014 Player’s Handbook ve Tasha’s',
        2024: '2024 Player’s Handbook ve Tasha’s',
        all: 'tüm kitaplar',
      },
      extra: 'Adın ardından --parameters ekleyerek kurtarma zarı, hasar ve işaretçiler ekleyin, örneğin: {example}',
      unknown: '"{name}" adında bir büyü şablonu yok. Listeyi görmek için büyü şablonları menüsünü açın.',
      macroMade:
        '{macro} makrosu hazır: büyü şablonları menüsünü açar. Göstermek için makroda "In Bar" seçeneğini işaretleyin.',
      macroUpdated: '{macro} makrosu güncellendi.',
      shapes: {
        sphere: '{size} ft yarıçap',
        cube: '{size} ft küp',
        cone: '{size} ft koni',
        line: '{size} ft çizgi',
        wideLine: '{size} ft çizgi, {width} ft genişlik',
        emanation: 'büyücünün çevresinde {size} ft',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'SmartAoE yardım belgesini aç',
      helpMissing: 'Yardım belgesi oluşturulamadı; API konsoluna bakın.',
      cacheCleared:
        'SmartAoE önbelleği temizlendi ve tüm AoE’lerin bağlantısı kaldırıldı. Haritada kalan AoE’lerin elle silinmesi gerekir.',
      characterMade:
        'SmartAoE, kontrol token’ı olarak kullanılmak üzere {name} karakterini (varsayılan token ve yeteneklerle) oluşturdu.',
      macroMade:
        'SmartAoE, {name} koleksiyon makrosunu oluşturdu. Seçeneklerini oyun sisteminize göre kısaltmak isteyebilirsiniz.',
      macroFailed: 'SmartAoE, {name} koleksiyon makrosunu oluşturamadı.',
      damageApplied: '{name} hedefine {amount} hasar uygulandı',
      healed: '{name}, {amount} can puanı iyileştirildi',
      healedMax: '{name}, {amount} can puanı iyileştirildi (en yüksek değerde)',
      resourceSpentUp: '{alias}: {cost} kullanıldı. Şu an {limit} içinden {value} kullanıldı.',
      resourceSpentDown: '{alias} {cost} kadar azaldı. Güncel değer = {value}',
      coneWidth: 'Koni genişliği hesaplanamadı, bu yüzden 90° koni kullanılıyor.',
      playerColour: '{key} için oyuncu rengi kullanılamadı, bu yüzden varsayılan renk kullanılıyor.',
      gridlessUnits:
        'Izgarasız haritada "u" birimi: yarıçap piksel olarak hesaplanır ve büyük olasılıkla beklenenden çok daha küçük olur.',
      moveFirst: 'Tetiklemeden önce alanı çizmek için AoE’nin kontrol token’ını hareket ettirin.',
    },
    errors: {
      gmOnly: 'Bunu yalnızca GM yapabilir.',
      badSetting: '"{value}", {key} ayarı için geçerli bir değer değil.',
      badSettingHint: 'Ayarlar’ı açın ve listeden bir değer seçin.',
      selectToken: 'Devam etmek için bir token seçin ya da bir token kimliği (id) verin.',
      selectCaster: 'Büyücünün token’ını seçin ya da kimliğini --selectedID ile verin.',
      selectTokenToPing: 'Ping atmak için bir token seçin ya da token kimliğini verin.',
      selectTokenToRotate: 'Devam etmek için bir token seçin.',
      selectControlToken:
        'Tetiklemek için bir AoE kontrol token’ı (ya da büyücüsünü) seçin veya token kimliğini verin.',
      notAnAoE: 'Bu token bir SmartAoE’nin parçası değil. Bir AoE kontrol token’ı (ya da büyücüsünü) seçin.',
      noToken: '{id} kimlikli bir token yok.',
      noTokenMaybeDeleted: '{id} kimlikli bir token yok. Silinmiş olabilir ya da kimlik yanlış olabilir.',
      apiNeedsIds: 'SmartAoE başka bir Mod tarafından çağrıldığında hem --selectedID hem de --playerID verilmelidir.',
      noOrigin:
        '--selectedID ile büyücü bulunamadı. Bir karakter kimliği verildiyse oyuncu şeridinin hangi sayfada olduğunu kontrol edin.',
      resourceMissing: '"{name}" kaynağı bulunamadı.',
      resourceNotNumber: '{name} için güncel değer bir sayı değil ({value}).',
      resourceLimit: '{alias} için sınır ("{limit}") bulunamadı ya da bir sayı değil{shown}.',
      resourceWrite:
        'Karakter sayfasındaki {alias} ("{name}") güncellenemedi, bu yüzden AoE oluşturulmadı. Sayfa, Mod’ların bunu değiştirmesine izin vermiyor olabilir.',
      notEnoughUp: 'Yeterli {alias} yok! Kullanılan {alias} = {limit} içinden {current}, maliyet = {cost}',
      notEnoughDown: 'Yeterli {alias} yok! Güncel {alias} = {current}, maliyet = {cost}',
      createFailed: 'Roll20 AoE çizimini oluşturamadı, bu yüzden AoE oluşturulmadı.',
      offMap: 'Verilen --offset, kontrol token’ını haritanın dışına çıkarır.',
      selfShape:
        'Yalnızca sabit yarıçaplı yüzen bir daire ya da kare --controlTokName|self kullanabilir (örneğin --radius|15ft ile --aoeType|circle, float).',
      noControlCharacter: '"{name}" karakteri, varsayılan token’ı ile journal’da bulunmalıdır.',
      noDefaultToken: '"{name}" karakterinin varsayılan token’ı yok, bu yüzden AoE oluşturulamadı.',
      remakeCharacter:
        'En hızlı çözüm, bu karakteri silmek ya da yeniden adlandırmak ve ardından API sandbox’ı yeniden başlatmaktır: SmartAoE, token’ı ve yetenekleriyle yeni bir karakter oluşturur.',
      setDefaultToken:
        'Varsayılan token’ı kendiniz ayarlamak için token’ı haritaya yerleştirip seçin, ardından karakteri düzenleyin ve seçili token’ı varsayılan token olarak ayarlayın.',
      gmToldNoToken:
        'AoE oluşturulamadı: "{name}" karakterinin varsayılan token’ı yok. Sorunun nasıl çözüleceği GM’e bildirildi.',
      noControlSide: 'Kontrol token’ının {side}. yüzü yok ({count} yüzü var).',
      noImage: '{name} varsayılan token’ının resmi bulunamadı. Resmin Roll20 kitaplığınıza yüklenmiş olması gerekir.',
      unexpected: 'Bir şeyler ters gitti: {message}',
      rollsFailed: 'Zarlar işlenirken bir şeyler ters gitti. Roll20’nin yanıtı: {message}',
      jukebox: 'Bu oyunda {name} adında bir jukebox parçası yok.',
      offsetNotNumber: '--offset bir sayı değil. Kare cinsinden --offset|x,y olarak yazın.',
      offsetRange: '--offset çok uzak. Kare cinsinden --offset|x,y olarak yazın (en fazla 50).',
      resourceCost: '--resource maliyeti bir sayı değil ({value}).',
      turnValue: '--turnorder değeri bir sayı değil, bu yüzden 0 kullanılıyor.',
      turnFormula: '--turnorder formülü bir sayı değil, bu yüzden dışarıda bırakılıyor.',
      blockedBy: 'Bilinmeyen --blockedBy değeri. walls, "walls, spread" ya da none kullanın.',
      layer: 'Bilinmeyen --aoeLayer değeri. objects, token, gm ya da map kullanın.',
      ignore: '--ignore değerini --ignore|attributeName,value olarak yazın.',
      unknownParameter: 'Bilinmeyen parametre: --{name}.',
      inlineRoll:
        '{index}. satır içi zarın sonucu yok. Muhtemelen başka bir Mod bu komutu zarları olmadan iletti; SelectManager’ın !forselected komutu bunu yapar. Zarı [[formula]] yerine <<formula>> olarak yazın, örneğin --damageFormula1|<<8d6>>; böylece SmartAoE zarı kendisi atar.',
    },
    card: {
      target: 'Hedef',
      roll: 'Zar',
      passFail: 'G/K?',
      damage: 'Hsr.',
      dmg: 'Hsr:',
      pass: 'G',
      fail: 'K',
      unnamed: 'Hedef_{n}',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Yardım ve Başvuru',
      overview: {
        heading: 'Genel bakış',
        body: 'SmartAoE, ızgaralı haritalarda etki alanları çizer ve hangi karelerin ve yaratıkların içeride olduğuna tutarlı biçimde karar verir. Kurtarma zarları atabilir, hasar uygulayabilir (dirençler, zayıflıklar ve bağışıklıklarla), durum işaretçileri ekleyebilir ve bir sonuç kartı paylaşabilir. Bu belge yalnızca GM içindir ve Mod her yüklendiğinde yeniden oluşturulur.',
      },
      quickStart: {
        heading: 'Hızlı başlangıç',
        steps: [
          'Büyücünün token’ını seçin ve `!smartaoe menu` çalıştırın, sonra bir büyü şablonu seçin (ya da kendi `!smartaoe` makronuzu çalıştırın; `AoEGenerator` makrosu basit şekillerden oluşan bir menü fısıldar).',
          'Nişan almak için kontrol token’ını (nişangâhı) hareket ettirin; koniler ve çizgiler büyücüden ona doğru uzanır.',
          'Kontrol token’ını seçin ve `!smarttrigger` çalıştırın (Trigger-ALL token eylemi). Kurtarma zarları atılır ve bir sonuç kartı paylaşılır.',
          '`--autoApply|true` ile hasar ve işaretçiler hemen uygulanır; aksi halde karttaki düğmeleri kullanın.',
          'AoE’yi kaldırmak için kontrol token’ını silin (ya da `--instant|true` kullanın).',
        ],
      },
      spells: {
        heading: 'Büyü şablonları',
        intro:
          '2014 ve 2024 Player’s Handbook’ları ile Tasha’s Cauldron of Everything’deki yaygın alan büyüleri ve saldırıları için hazır şekiller. Yalnızca ad, şekil ve boyut verilir: oyununuzun ihtiyaç duyduğu kurtarma zarını, hasarı ve işaretçileri ek parametre olarak ekleyin. Büyü kuralları ayarı listeyi ve ızgara kuralını seçer.',
        usage: [
          'Menü: `!smartaoe spells` (başka bir liste için `2014`, `2024`, `tce` ya da `all` ekleyin) ya da `!smartaoe spells macro` ile oluşturulan AoESpells makrosu.',
          'Tek büyü: `!smartaoe spell fireball`, ardından kendi parametreleriniz, örneğin `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          '⟳ işaretli büyüler bir süre kalan bir alan oluşturur: alana giren ya da turuna orada başlayan bir yaratık için Trigger-Target (`!smartquery`) ile tetikleyin. Diğerleri tetiklendikten sonra kaldırılır.',
          'Küpler ve küreler yüzer: yerleştirmek için kontrol token’ını hareket ettirin. Yayılımlar büyücüyle birlikte hareket eder.',
        ],
        colSpell: 'Büyü',
        colShape: 'Şekil',
        colBooks: 'Kitaplar',
        colCommand: 'Komut',
      },
      commands: {
        heading: 'Komutlar',
        colCommand: 'Komut',
        colDesc: 'Açıklama',
        create: 'Seçili token (ya da --selectedID) için bir AoE oluşturur. Aşağıdaki Parametreler’e bakın.',
        menu: 'Menüyü fısıldar: büyü şablonları, şekiller, ayarlar ve yardım.',
        spells:
          'Büyü şablonları menüsünü fısıldar; başka bir liste için 2014, 2024, tce ya da all, AoESpells makrosunu oluşturmak için macro ekleyin.',
        spell: 'Seçili token için tek bir büyü şablonunun AoE’sini oluşturur; ek parametreler ardından eklenir.',
        set: 'Ayarları gösterir ya da birini değiştirir (yalnızca GM).',
        help: 'Bu yardım belgesini yeniden oluşturur ve ona bir bağlantı fısıldar.',
        trigger:
          'Seçili kontrol token’ının (ya da kimliği verilenin) AoE’sini içindeki her şey üzerinde tetikler. AoE karelerinden birini seçmek de işe yarar.',
        query:
          'Yalnızca bir token’ın karesiyle çakışan AoE’leri tetikler, örn. tur başı/sonu etkileri için `!smartquery @{target|Choose a Target|token_id}`.',
        rotate: 'Bir koninin başlangıç noktasını büyücünün bir sonraki köşesine ya da kenarına taşır.',
        remove: 'Seçili token’a bağlı tüm AoE’leri ve kontrol token’larını kaldırır.',
        clearCache:
          'Oyunda kayıtlı tüm AoE bağlantılarını unutur (token’lar ve çizimler kalır). Yalnızca bağlantılar bozulduysa kullanın.',
        apply: 'Sohbet kartındaki uygula düğmeleri tarafından kullanılır. Normalde elle yazılmaz.',
      },
      params: {
        heading: '!smartaoe parametreleri',
        intro:
          'Parametreler büyük/küçük harfe duyarlı değildir. Evet/hayır seçenekleri true/yes/1 ve false/no/0 kabul eder.',
        colParameter: 'Parametre',
        colValues: 'Değerler',
        colDefault: 'Varsayılan',
        groups: {
          shape: 'Şekil ve yerleşim',
          control: 'Kontrol token’ı ve görünüm',
          saves: 'Kurtarma zarları, hasar ve işaretçiler',
          card: 'Sohbet kartı',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, açı], PFcone, 5econe; kareleri ve daireleri ayırmak için ", float" ekleyin',
            def: 'line',
          },
          radius: { values: 'birimli sayı (30ft, 6u), yalın sayı = piksel ya da variable', def: 'variable' },
          width: { values: 'duvar kalınlığı (yalnızca wall)', def: '1 kare' },
          origin: { values: 'center, nearest ya da "nearest, face"', def: 'center' },
          offset: { values: 'başlangıç noktasının büyücüden x, y kayması, ızgara karesi cinsinden', def: '0, 0' },
          forceIntersection: { values: 'kontrol token’ını ızgara kesişimlerine oturtur', def: 'auto' },
          minArea: { values: 'bir karenin / token’ın kaplanması gereken oranı (0–1)', def: '0.01' },
          instant: { values: 'tetiklendikten sonra kontrol token’ını sil', def: 'false' },
          affectsCaster: { values: 'büyücü de etkilenebilir', def: 'false' },
          blockedBy: {
            values:
              'walls (duvarlarda ve kapalı kapılarda durur), "walls, spread" (köşelerin etrafından da dolanır) ya da none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm ya da map (map, Jumpgate katman sorununu önler)', def: 'objects' },
          ids: {
            values: 'büyücü token kimliği / kontrol eden oyuncu kimliği (başka Mod’lardan çağrılar için)',
            def: 'seçim',
          },
          controlTokName: { values: 'varsayılan token’ı kullanılan karakter ya da self', def: 'AoEControlToken' },
          controlTokSize: { values: 'kare cinsinden boyut / çok yüzlü token’ın yüzü', def: '1 / varsayılan' },
          isDrawing: { values: 'kontrol token’ı çizim bayrağı / ipucu (tooltip) metni', def: 'false / yok' },
          aoeColor: { values: '#RRGGBBAA dolgu / #RRGGBB kontur ya da player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'ızgara çizgisi rengi (alfa 00 gizler) / dolgusuz kontur', def: '#000000 / false' },
          fx: { values: 'etkilenen her karede Roll20 efekti <tür>-<renk>', def: 'yok' },
          sounds: { values: 'jukebox parça adları', def: 'yok' },
          turnorder: { values: 'ad, değer, formül, linked', def: 'linked' },
          dc: {
            values: 'kurtarma DC’si / 5eSTR…5eCHA ya da formül (<<…>> ve a{…} her hedef için atılır)',
            def: '0 / yok',
          },
          noSave: {
            values:
              'kurtarma zarı yok (--saveFormula yoksa varsayılır) / karakterleri dışarıda bırakmak için attrName, value',
            def: 'false / yok',
          },
          damageFormula: {
            values: 'her biri için sayı ya da zar; negatif iyileştirir; 2. formül tek başına kullanılabilir',
            def: 'yok',
          },
          damageType: { values: 'her formülün hasar türü', def: 'yok' },
          damageSaveRule: { values: 'başarılı kurtarma zarında uygulanacak işlem', def: '*0.5' },
          bar: { values: 'değişecek çubuk(lar), örn. 3,1 / sohbet düğmeleri olmadan uygula', def: '1 / false' },
          defences: {
            values:
              'hedefin savunmalarını listeleyen nitelikler; AoE’ler büyülü sayılır, bu yüzden yalnızca büyülü olmayan saldırılara karşı direnilen türler yok sayılır',
            def: 'npc_resistances …',
          },
          rules: { values: 'direnç / zayıflık için işlem (bağışıklık *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: büyücünün harcadığı bir kaynak (örn. büyü yuvası). 0’a doğru geri sayar ya da bir sınırla (sayı, max ya da nitelik) ona kadar ileri sayar. 2024 sayfasının büyü yuvaları (lvlN_slots_expended) sınır olmadan lvlN_slots_total’a kadar ileri sayar',
            def: 'maliyet 1',
          },
          conditions: { values: 'başarısız / başarılı kurtarmada işaretçi(ler) (@# bir sayı ekler)', def: 'yok' },
          zeroHP: { values: 'son çubuk 0’a ulaştığında işaretçi / 0’da token’ı kaldır', def: 'yok / false' },
          casterCondition: { values: 'büyücü üzerinde işaretçi ya da "işaretçi, onFail"', def: 'yok' },
          cardText: { values: 'kart başlığı, alt başlıklar ve açıklama (%br% = satır sonu)', def: 'SmartAoE' },
          hideNames: { values: 'hedefleri Hedef_1, Hedef_2… olarak göster', def: 'false' },
          whisper: { values: 'tüm kartı / yalnızca sonuçları fısılda', def: 'false' },
          chatAvatars: { values: 'sohbet avatarları kapalıysa false', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'README’ye bakın',
          },
        },
      },
      examples: {
        heading: 'Örnekler',
        cube: 'Serbestçe yüzen 20 ft küp',
        cone: 'Büyücünün çevresinde dönen 5e konisi',
        fireball: 'Fireball: DEX kurtarma zarı, yarım hasar, 0 HP işaretçisi',
        healing: 'Kurtarma zarı olmadan iyileştirme',
      },
      grid: {
        heading: 'Oyun sistemine göre ızgara kuralları',
        intro:
          'Bir AoE’nin hangi karelere ve yaratıklara isabet edeceğini iki ayar belirler: `--minGridArea` (bir karenin sayılması için ne kadarının kaplanması gerektiği) ve `--minTokArea` (bir token’ın ne kadarının sayılan karelerde olması gerektiği). İkisinin de varsayılanı `0.01`’dir, yani neredeyse her çakışma sayılır. Bunları oyununuzun kurallarına göre ayarlayın:',
        colRules: 'Kurallar',
        colSettings: 'Ayarlar',
        rows: [
          [
            'D&D 5e 2024: bir karenin en az yarısını kaplayan alan tüm kareyi etkiler',
            '`--minGridArea|0.5`; koniler için `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: yarım kare kuralı dairesel alanlar (küreler, silindirler) için verilir',
            'Dairelerde `--minGridArea|0.5`; diğer şekillerde varsayılanlar',
          ],
          [
            'D&D 5e 2014, Xanathar’s şablon yöntemi: bir karenin herhangi bir kısmı şablonun altındaysa kare sayılır',
            'Varsayılanlar (`0.01` / `0.01`); koniler için `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: patlamalar ve koniler bir ızgara kesişiminden başlar, her ikinci çapraz iki kat sayılır ve uzak kenarı alandaysa kare alandadır',
            '`--forceIntersection|1` ile `--aoeType|PFcircle, float` ya da `PFcone` (her karenin en uzak köşesini sınar)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: patlamalar bir ızgara köşesinden başlar ve hareket gibi ölçülür; bir yaratığın kapladığı alandaki herhangi bir kare alandaysa yaratık etkilenir',
            'Patlamalar için `--forceIntersection|1` ile `PFcircle`, koniler için `PFcone`, çizgiler için `line`; `--minTokArea` değerini `0.01` bırakın. Yayılımlar (bir yaratığın alanının kenarlarından) tam olarak modellenmez: orta boy (Medium) bir yaratığın merkezinden çizilen bir `PFcircle` en yakın sonucu verir',
          ],
          ['Şablonun dokunduğu her yaratığın etkilendiği şablonlar', 'Varsayılanlar (`0.01` / `0.01`)'],
          [
            'Bir kare yalnızca merkezi alandaysa sayılır',
            'Tam karşılığı olan bir ayar yok; daireler için en yakını `--minGridArea|0.5`',
          ],
        ],
        ruling:
          '**Son sözü çizilen kareler söyler.** SmartAoE şeklin her kareyi ne kadar kapladığını hesaplar ve yalnızca sayılan kareleri çizer; böylece hangi kuralı kullanırsanız kullanın gözle değerlendirilecek bir şablon kenarı kalmaz.',
        size: '**Yaratık boyutu.** İsabetler, alanın bir yaratığın ne kadarını kapladığına göre değil, karelere göre belirlenir. Bir token’ın en az `--minTokArea` kadarı sayılan karelerdeyse token etkilenir. Varsayılan `0.01` ile sayılan bir karedeki minik (Tiny) bir yaratık, token’ı ne kadar küçük olursa olsun etkilenir; birden fazla kareye taşan bir token da herhangi bir kısmı sayılan bir karedeyse etkilenir. `--minTokArea` değerini (örn. `0.5`) yalnızca grubunuz bir yaratığın alanının çoğunun içeride olmasını istiyorsa yükseltin.',
        note: 'SmartAoE ızgaralı bir sayfa gerektirir. Bunlar yalnızca rehberdir: kural kitabınıza bakın, çünkü oyun grupları etki alanları için sık sık ev kuralları kullanır.',
      },
      integration: {
        heading: 'Diğer Mod’lar',
        body: 'Mod’lar, SmartAoE’nin token değişikliklerine `SmartAoE.ObserveTokenChange(fn)` ile tepki verebilir ve kullandığı 0 HP işaretçi etiketlerini `SmartAoE.ZeroHPMarkers()` ile okuyabilir. HealthColors ikisini de kullanır.',
      },
      tips: {
        heading: 'İpuçları ve bilinen sınırlamalar',
        rows: [
          [
            'Jumpgate katmanları',
            'Jumpgate’te AoE kareleri token’ları örtebilir (bir Roll20 sorunu). `--aoeLayer|map` ekleyin ya da tarayıcıyı yenileyin. Kontrol token’ına tıklamak onun yerine bir kare seçebilir; tetikleme yine çalışır.',
          ],
          [
            'Bağlı kareler ve daireler',
            '`float` olmadan sabit yarıçaplı kareler ve daireler yalnızca tek karelik büyücülere uyar.',
          ],
          [
            'Çizgi uzunlukları',
            'Çizgiler gerçek mesafeyi kullanır, bu yüzden çaprazlar 5e ızgara sayımından kısadır. Tam sayım için `--radius` vermeyin ve token’ı elle yerleştirin.',
          ],
          [
            'Başka Mod’lardan çağrılma',
            '`--selectedID` ve `--playerID` verin ya da SelectManager’ı kurup bir kez `!smconfig +playerid` çalıştırın.',
          ],
          [
            '!forselected ve satır içi zarlar',
            'SelectManager’ın `!forselected` komutu satır içi zarları düşürür, bu yüzden zarları `[[…]]` yerine `<<…>>` olarak yazın, örn. `--damageFormula1|<<8d6>>`.',
          ],
          [
            '2024 (Beacon) sayfaları',
            'Mod Script Sandbox v1.5 kullanın. Kurtarma zarları, hasar türü nitelikleri, `--ignore` ve `--resource` 2024 sayfasını okur; büyü yuvaları (`lvlN_slots_expended`) `lvlN_slots_total` değerine kadar sayar. Magic Resistance bu addaki bir özellikten gelir.',
          ],
          [
            'Varsayılan token yok',
            '`AoEControlToken` karakterinin varsayılan bir token’ı olmalıdır. Bir mesaj token’ın olmadığını söylüyorsa karakteri silin ya da yeniden adlandırın ve API sandbox’ı yeniden başlatın: SmartAoE yenisini oluşturur.',
          ],
          [
            'Eskimiş bağlantılar',
            'AoE’ler haritayla artık eşleşmiyorsa (örn. sayfalar kopyalandıktan sonra) `!smartclearcache` çalıştırın.',
          ],
        ],
      },
      settings: {
        heading: 'Ayarlar',
        intro: 'Bunları `!smartaoe set` ile ya da API Scripts ekranında Mod’un sayfasından değiştirin.',
        colKey: 'Ayar',
        colName: 'Ad',
        colDesc: 'Açıklama',
      },
      languages: {
        heading: 'Diller',
        body: 'SmartAoE’nin menüleri, mesajları, sohbet kartları ve bu belge bu dillerde gösterilebilir. Büyü adları ve --parameters İngilizce kalır.',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel ad',
      },
      credits: {
        heading: 'Emeği geçenler',
        original: 'Özgün yazar:',
        maintainer: 'Bakımını yapan',
      },
      footer: 'Tam belgeler: wiki.roll20.net/SmartAoE',
    },
  };

  // Ukrainian text for SmartAoE (translated from en-US).
  const TRANSLATION = {
    titles: {
      menu: 'SmartAoE',
      settings: 'Налаштування SmartAoE',
      spells: 'Шаблони заклинань',
      spell: '{name}',
      macro: 'Макрос шаблонів заклинань',
    },
    welcome: {
      body: '**SmartAoE {version}** готовий. Виберіть токен заклинача й шаблон заклинання або відкрийте роздатковий матеріал довідки, щоб побачити всі можливості.',
    },
    ready: {
      body: '**SmartAoE {version}** готовий.',
      hint: 'Щоб під час кожного запуску пісочниці API бачити коротку картку готовності, увімкніть «{setting}» у налаштуваннях.',
    },
    buttons: {
      menu: 'Меню',
      help: 'Довідка',
      settings: 'Налаштування',
      hideReady: 'Не показувати під час запуску',
      spells: 'Шаблони заклинань',
      generator: 'Меню фігур',
      macro: 'Створити макрос',
      clearCache: 'Скинути зв’язки AoE',
      allBooks: 'Усі книги',
      rules2014: 'Список 2014',
      rules2024: 'Список 2024',
    },
    values: {
      on: 'Увімк.',
      off: 'Вимк.',
    },
    menu: {
      body: 'Спочатку виберіть токен заклинача, потім вирішіть, що намалювати.',
      tools: 'Інструменти',
      clearConfirm: 'Введіть YES для скидання всіх зв’язків AoE',
    },
    shapesMenu: {
      body: 'Спершу виберіть токен заклинача, потім форму й розмір.',
      atRange: 'На відстані',
      fromCaster: 'Від заклинача',
      square: 'Квадрат / куб',
      circle: 'Коло / сфера',
      pfCircle: 'Коло / сфера PF',
      line: 'Лінія',
      cone: 'Конус (запитає кут)',
      cone5e: 'Конус 5e',
      conePF: 'Конус PF',
      variable: 'Свій розмір',
      size: '{size} фт',
    },
    settings: {
      language: {
        label: 'Мова',
        desc: 'Мова меню, повідомлень, карток у чаті та роздаткового матеріалу довідки.',
      },
      spellRules: {
        label: 'Правила заклинань',
        desc: 'Якого Player’s Handbook дотримуються шаблони заклинань: список заклинань, змінені розміри та правило сітки (2024: клітинка зараховується, якщо вкрита хоча б наполовину; 2014: це правило лише для круглих областей).',
        options: {
          2014: 'Правила 2014',
          2024: 'Правила 2024',
        },
      },
      showReadyMessage: {
        label: 'Показувати повідомлення про готовність під час завантаження',
        desc: 'Шепоче Майстрові коротку картку з кнопками «Меню», «Довідка» й «Налаштування» під час кожного запуску пісочниці API.',
      },
    },
    spells: {
      intro:
        'Виберіть токен заклинача, потім натисніть на заклинання. Заклинання з ⟳ діють певний час: активуйте їх для істоти через Trigger-Target.',
      listFor: 'Показано: {list}.',
      lists: {
        2014: 'Player’s Handbook 2014 і Tasha’s',
        2024: 'Player’s Handbook 2024 і Tasha’s',
        all: 'усі книги',
      },
      extra: 'Додайте рятівний кидок, шкоду й маркери, вказавши --parameters після назви, наприклад: {example}',
      unknown: 'Шаблону заклинання «{name}» немає. Відкрийте меню шаблонів заклинань, щоб побачити список.',
      macroMade:
        'Макрос {macro} готовий: він відкриває меню шаблонів заклинань. Позначте в макросі «In Bar», щоб показати його.',
      macroUpdated: 'Макрос {macro} оновлено.',
      shapes: {
        sphere: 'радіус {size} фт',
        cube: 'куб {size} фт',
        cone: 'конус {size} фт',
        line: 'лінія {size} фт',
        wideLine: 'лінія {size} фт, ширина {width} фт',
        emanation: '{size} фт навколо заклинача',
      },
      books: {
        2014: 'PHB 2014',
        2024: 'PHB 2024',
        tce: 'Tasha’s',
      },
    },
    messages: {
      helpLink: 'Відкрити роздатковий матеріал довідки SmartAoE',
      helpMissing: 'Не вдалося створити роздатковий матеріал довідки; див. консоль API.',
      cacheCleared: 'Кеш SmartAoE очищено, усі AoE відв’язано. AoE, що лишилися на мапі, треба видалити вручну.',
      characterMade:
        'SmartAoE створив персонажа {name} (токен за замовчуванням і здібності) для використання як керувального токена.',
      macroMade:
        'SmartAoE створив макрос-колекцію {name}. Можливо, варто скоротити його варіанти під вашу ігрову систему.',
      macroFailed: 'SmartAoE не зміг створити макрос-колекцію {name}.',
      damageApplied: '{name}: завдано {amount} шкоди',
      healed: '{name}: вилікувано {amount}',
      healedMax: '{name}: вилікувано {amount} (до максимуму)',
      resourceSpentUp: '{alias}: витрачено {cost}. Тепер використано {value} з {limit}.',
      resourceSpentDown: '{alias} зменшено на {cost}. Поточне значення = {value}',
      coneWidth: 'Не вдалося визначити ширину конуса, тому використано конус 90°.',
      playerColour: 'Не вдалося використати колір гравця для {key}, тому використано колір за замовчуванням.',
      gridlessUnits:
        'Одиниці «u» на мапі без сітки: радіус рахується в пікселях і, найпевніше, буде значно меншим, ніж очікувалося.',
      moveFirst: 'Перемістіть керувальний токен AoE, щоб намалювати область, перш ніж активувати її.',
    },
    errors: {
      gmOnly: 'Це може зробити лише Майстер.',
      badSetting: '«{value}» — неприпустиме значення для налаштування {key}.',
      badSettingHint: 'Відкрийте налаштування й виберіть значення зі списку.',
      selectToken: 'Виберіть токен або вкажіть id токена, щоб продовжити.',
      selectCaster: 'Виберіть токен заклинача або вкажіть його id через --selectedID.',
      selectTokenToPing: 'Виберіть токен або вкажіть його id, щоб позначити його на мапі.',
      selectTokenToRotate: 'Виберіть токен, щоб продовжити.',
      selectControlToken: 'Виберіть керувальний токен AoE (або його заклинача) для активації чи вкажіть id токена.',
      notAnAoE: 'Цей токен не належить до SmartAoE. Виберіть керувальний токен AoE (або його заклинача).',
      noToken: 'Токена з id {id} немає.',
      noTokenMaybeDeleted: 'Токена з id {id} немає. Можливо, його видалено або id неправильний.',
      apiNeedsIds: 'Коли SmartAoE викликає інший мод, той має передати і --selectedID, і --playerID.',
      noOrigin:
        'Не вдалося знайти заклинача за --selectedID. Якщо передано id персонажа, перевірте, на якій сторінці стрічка гравців.',
      resourceMissing: 'Ресурс «{name}» не знайдено.',
      resourceNotNumber: 'Поточне значення {name} — не число ({value}).',
      resourceLimit: 'Межу для {alias} («{limit}») не знайдено або вона не є числом{shown}.',
      resourceWrite:
        'Не вдалося оновити {alias} («{name}») на аркуші, тому AoE не створено. Можливо, аркуш не дозволяє модам змінювати це значення.',
      notEnoughUp: 'Недостатньо {alias}! {alias} використано = {current} з {limit}, вартість = {cost}',
      notEnoughDown: 'Недостатньо {alias}! Поточне {alias} = {current}, вартість = {cost}',
      createFailed: 'Roll20 не зміг створити малюнок AoE, тому AoE не створено.',
      offMap: 'Вказаний --offset вивів би керувальний токен за межі мапи.',
      selfShape:
        'Лише плаваюче коло або квадрат із заданим радіусом може використовувати --controlTokName|self (наприклад, --aoeType|circle, float з --radius|15ft).',
      noControlCharacter: 'Персонаж «{name}» має бути в журналі й мати токен за замовчуванням.',
      noDefaultToken: 'Персонаж «{name}» не має токена за замовчуванням, тому створити AoE не вдалося.',
      remakeCharacter:
        'Найпростіше видалити або перейменувати цього персонажа й перезапустити пісочницю API: SmartAoE створить нового, з токеном і здібностями.',
      setDefaultToken:
        'Щоб задати токен за замовчуванням вручну, розмістіть токен на мапі й виділіть його, потім відкрийте персонажа для редагування та призначте виділений токен токеном за замовчуванням.',
      gmToldNoToken:
        'Не вдалося створити AoE: персонаж «{name}» не має токена за замовчуванням. Майстер уже отримав інструкції, як це виправити.',
      noControlSide: 'Керувальний токен не має сторони {side} (усього сторін: {count}).',
      noImage:
        'Не вдалося знайти зображення токена за замовчуванням для {name}. Зображення має бути завантажене до вашої бібліотеки Roll20.',
      unexpected: 'Щось пішло не так: {message}',
      rollsFailed: 'Щось пішло не так під час обробки кидків. Відповідь Roll20: {message}',
      jukebox: 'У цій грі немає треку музичного автомата з назвою {name}.',
      offsetNotNumber: '--offset — не число. Пишіть його як --offset|x,y у клітинках.',
      offsetRange: '--offset задалеко. Пишіть його як --offset|x,y у клітинках (щонайбільше 50).',
      resourceCost: 'Вартість --resource — не число ({value}).',
      turnValue: 'Значення --turnorder — не число, тому використано 0.',
      turnFormula: 'Формула --turnorder — не число, тому її пропущено.',
      blockedBy: 'Невідоме значення --blockedBy. Використовуйте walls, «walls, spread» або none.',
      layer: 'Невідоме значення --aoeLayer. Використовуйте objects, token, gm або map.',
      ignore: 'Пишіть --ignore як --ignore|attributeName,value.',
      unknownParameter: 'Невідомий параметр: --{name}.',
      inlineRoll:
        'Вбудований кидок {index} не має результату. Імовірно, інший мод передав цю команду далі без її кидків, як це робить !forselected із SelectManager. Пишіть кидок як <<formula>> замість [[formula]], наприклад --damageFormula1|<<8d6>>, щоб SmartAoE кинув його сам.',
    },
    card: {
      target: 'Ціль',
      roll: 'Кид.',
      passFail: 'У/П?',
      damage: 'Шкода',
      dmg: 'Шк.:',
      pass: 'У',
      fail: 'П',
      unnamed: 'Ціль_{n}',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Довідка й опис',
      overview: {
        heading: 'Огляд',
        body: 'SmartAoE малює області дії на мапах із сіткою та послідовно визначає, які клітинки й істоти всередині. Він уміє кидати рятівні кидки, завдавати шкоди (з урахуванням опору, вразливостей та імунітетів), ставити маркери станів і виводити в чат картку з результатами. Цей роздатковий матеріал видимий лише Майстрові й перестворюється під час кожного завантаження мода.',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Виберіть токен заклинача й виконайте `!smartaoe menu`, потім виберіть шаблон заклинання (або запустіть власний макрос `!smartaoe`; макрос `AoEGenerator` шепоче меню простих фігур).',
          'Переміщуйте керувальний токен (приціл), щоб цілитися; конуси й лінії йдуть від заклинача до нього.',
          'Виберіть керувальний токен і виконайте `!smarttrigger` (дія токена Trigger-ALL). SmartAoE кидає рятівні кидки й виводить у чат картку з результатами.',
          'З `--autoApply|true` шкода й маркери застосовуються одразу; інакше використовуйте кнопки на картці.',
          'Видаліть керувальний токен (або використайте `--instant|true`), щоб прибрати AoE.',
        ],
      },
      spells: {
        heading: 'Шаблони заклинань',
        intro:
          'Готові фігури для поширених заклинань і атак по області з Player’s Handbook 2014 і 2024 та Tasha’s Cauldron of Everything. Указано лише назву, фігуру й розмір: додайте потрібні вашій грі рятівний кидок, шкоду й маркери додатковими параметрами. Налаштування «Правила заклинань» вибирає список і правило сітки.',
        usage: [
          'Меню: `!smartaoe spells` (додайте `2014`, `2024`, `tce` або `all` для іншого списку) або макрос AoESpells, створений командою `!smartaoe spells macro`.',
          'Одне заклинання: `!smartaoe spell fireball`, із власними параметрами після нього, наприклад `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
          'Заклинання з ⟳ створюють тривалу область: активуйте її для істоти, яка входить у неї або починає в ній хід, через Trigger-Target (`!smartquery`). Інші прибираються після активації.',
          'Куби й сфери плавають: переміщуйте керувальний токен, щоб розмістити їх. Еманації рухаються разом із заклиначем.',
        ],
        colSpell: 'Заклинання',
        colShape: 'Фігура',
        colBooks: 'Книги',
        colCommand: 'Команда',
      },
      commands: {
        heading: 'Команди',
        colCommand: 'Команда',
        colDesc: 'Опис',
        create: 'Створити AoE для вибраного токена (або --selectedID). Див. «Параметри» нижче.',
        menu: 'Шепнути меню: шаблони заклинань, фігури, налаштування й довідка.',
        spells:
          'Шепнути меню шаблонів заклинань; додайте 2014, 2024, tce або all для іншого списку чи macro, щоб створити макрос AoESpells.',
        spell:
          'Створити AoE одного шаблону заклинання для вибраного токена; додаткові параметри додаються після нього.',
        set: 'Показати налаштування або змінити одне з них (лише Майстер).',
        help: 'Перестворити цей роздатковий матеріал довідки й шепнути посилання на нього.',
        trigger:
          'Активувати AoE вибраного керувального токена (або того, чий id указано) для всього, що всередині. Можна також вибрати одну з клітинок AoE.',
        query:
          'Активувати лише ті AoE, що перекривають клітинку токена, наприклад `!smartquery @{target|Choose a Target|token_id}` для ефектів на початку/в кінці ходу.',
        rotate: 'Перенести вихідну точку конуса до наступного кута або сторони заклинача.',
        remove: 'Прибрати всі AoE й керувальні токени, пов’язані з вибраним токеном.',
        clearCache:
          'Забути всі збережені зв’язки AoE у грі (токени й малюнки лишаються). Використовуйте, лише якщо зв’язки пошкоджено.',
        apply: 'Використовується кнопками застосування на картці в чаті. Зазвичай уручну не вводиться.',
      },
      params: {
        heading: 'Параметри !smartaoe',
        intro: 'Параметри не залежать від регістру. Параметри «так/ні» приймають true/yes/1 і false/no/0.',
        colParameter: 'Параметр',
        colValues: 'Значення',
        colDefault: 'За замовчуванням',
        groups: {
          shape: 'Фігура й розміщення',
          control: 'Керувальний токен і вигляд',
          saves: 'Рятівні кидки, шкода й маркери',
          card: 'Картка в чаті',
        },
        rows: {
          aoeType: {
            values:
              'line, square, circle, PFcircle, wall, cone[, кут], PFcone, 5econe; додайте «, float» до квадратів і кіл, щоб відкріпити їх',
            def: 'line',
          },
          radius: { values: 'число з одиницями (30ft, 6u), просто число = пікселі, або variable', def: 'variable' },
          width: { values: 'товщина стіни (лише wall)', def: '1 клітинка' },
          origin: { values: 'center, nearest або «nearest, face»', def: 'center' },
          offset: { values: 'зсув x, y вихідної точки від заклинача, у клітинках сітки', def: '0, 0' },
          forceIntersection: { values: 'прив’язувати керувальний токен до перетинів сітки', def: 'auto' },
          minArea: { values: 'частка (0–1) клітинки / токена, яку має бути вкрито', def: '0.01' },
          instant: { values: 'видалити керувальний токен після активації', def: 'false' },
          affectsCaster: { values: 'заклинач може зазнати дії', def: 'false' },
          blockedBy: {
            values: 'walls (зупиняється біля стін і зачинених дверей), «walls, spread» (ще й огинає кути) або none',
            def: 'none',
          },
          aoeLayer: { values: 'objects/token, gm або map (map обходить проблему шарів Jumpgate)', def: 'objects' },
          ids: {
            values: 'id токена заклинача / id гравця, який керує (для викликів з інших модів)',
            def: 'виділення',
          },
          controlTokName: {
            values: 'персонаж, чий токен за замовчуванням використовується, або self',
            def: 'AoEControlToken',
          },
          controlTokSize: {
            values: 'розмір у клітинках / сторона багатостороннього токена',
            def: '1 / за замовчуванням',
          },
          isDrawing: { values: 'прапорець малюнка керувального токена / текст підказки', def: 'false / немає' },
          aoeColor: { values: '#RRGGBBAA заливка / #RRGGBB контур, або player', def: '#ff000050 / #ff0000' },
          gridColor: { values: 'колір ліній сітки (альфа 00 приховує) / контур без заливки', def: '#000000 / false' },
          fx: { values: 'ефект Roll20 <тип>-<колір> на кожній ураженій клітинці', def: 'немає' },
          sounds: { values: 'назви треків музичного автомата', def: 'немає' },
          turnorder: { values: 'name, value, formula, linked', def: 'linked' },
          dc: {
            values: 'КС рятівного кидка / 5eSTR…5eCHA або формула (<<…>> і a{…} кидаються для кожної цілі)',
            def: '0 / немає',
          },
          noSave: {
            values:
              'без рятівного кидка (мається на увазі, якщо немає --saveFormula) / attrName, value, щоб виключити персонажів',
            def: 'false / немає',
          },
          damageFormula: {
            values: 'число або кидок для кожної; від’ємне значення лікує; формулу 2 можна використовувати окремо',
            def: 'немає',
          },
          damageType: { values: 'тип шкоди кожної формули', def: 'немає' },
          damageSaveRule: { values: 'операція при успішному рятівному кидку', def: '*0.5' },
          bar: { values: 'смуга(-и) для зміни, наприклад 3,1 / застосовувати без кнопок у чаті', def: '1 / false' },
          defences: {
            values:
              'атрибути зі списком захистів цілі; AoE вважаються магічними, тому типи, до яких є опір лише від немагічних атак, ігноруються',
            def: 'npc_resistances …',
          },
          rules: { values: 'операція для опору / вразливості (імунітет — *0)', def: '*0.5 / *2' },
          resource: {
            values:
              'attrName, cost, alias, limit: ресурс (наприклад, комірка заклинань), який витрачає заклинач. Він зменшується до 0 або, з межею (число, max чи атрибут), зростає до неї. Комірки заклинань аркуша 2024 (lvlN_slots_expended) зростають до lvlN_slots_total без межі',
            def: 'вартість 1',
          },
          conditions: {
            values: 'маркер(и) при проваленому / успішному рятівному кидку (@# додає число)',
            def: 'немає',
          },
          zeroHP: { values: 'маркер, коли остання смуга досягає 0 / прибрати токен при 0', def: 'немає / false' },
          casterCondition: { values: 'маркер на заклиначі або «marker, onFail»', def: 'немає' },
          cardText: { values: 'заголовок, підзаголовки й опис картки (%br% = перенесення рядка)', def: 'SmartAoE' },
          hideNames: { values: 'показувати цілі як Target_1, Target_2…', def: 'false' },
          whisper: { values: 'шепотіти всю картку / лише результати', def: 'false' },
          chatAvatars: { values: 'false, якщо аватари в чаті вимкнено', def: 'true' },
          styling: {
            values:
              '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
            def: 'див. README',
          },
        },
      },
      examples: {
        heading: 'Приклади',
        cube: 'Вільно плаваючий куб 20 фт',
        cone: 'Конус 5e, що повертається навколо заклинача',
        fireball: 'Fireball: рятівний кидок Спритності, половина шкоди, маркер при 0 ОЗ',
        healing: 'Лікування без рятівного кидка',
      },
      grid: {
        heading: 'Правила сітки за ігровими системами',
        intro:
          'Два налаштування вирішують, які клітинки й істоти вражає AoE: `--minGridArea` (яку частину клітинки має бути вкрито, щоб вона зараховувалася) і `--minTokArea` (яка частина токена має бути в зарахованих клітинках). Обидва за замовчуванням дорівнюють `0.01`, тож зараховується майже будь-яке перекриття. Налаштуйте їх під правила вашої гри:',
        colRules: 'Правила',
        colSettings: 'Налаштування',
        rows: [
          [
            'D&D 5e 2024: область, що вкриває хоча б половину клітинки, діє на всю клітинку',
            '`--minGridArea|0.5`; конуси з `--aoeType|5econe`',
          ],
          [
            'D&D 5e 2014, DMG: правило половини клітинки дано для круглих областей (сфери, циліндри)',
            '`--minGridArea|0.5` на колах; значення за замовчуванням на інших фігурах',
          ],
          [
            'D&D 5e 2014, метод шаблонів із Xanathar’s: клітинка зараховується, якщо будь-яка її частина під шаблоном',
            'Значення за замовчуванням (`0.01` / `0.01`); конуси з `5econe`',
          ],
          [
            'Pathfinder 1e, D&D 3.5, Starfinder 1e: вибухи й конуси починаються на перетині сітки, кожна друга діагональ рахується за дві клітинки, а клітинка входить в область, якщо в неї входить її дальній край',
            '`--aoeType|PFcircle, float` або `PFcone` з `--forceIntersection|1` (перевіряє найдальший кут кожної клітинки)',
          ],
          [
            'Pathfinder 2e, Starfinder 2e: вибухи починаються в куті сітки й вимірюються як переміщення; істоту вражено, якщо будь-яка клітинка її простору в області',
            '`PFcircle` з `--forceIntersection|1` для вибухів, `PFcone` для конусів, `line` для ліній; залиште `--minTokArea` рівним `0.01`. Еманації (від сторін простору істоти) не моделюються точно: найближче `PFcircle` із центру Середньої істоти',
          ],
          [
            'Шаблони, де зазнає дії будь-яка істота, якої торкається шаблон',
            'Значення за замовчуванням (`0.01` / `0.01`)',
          ],
          [
            'Клітинка зараховується, лише якщо її центр в області',
            'Точного налаштування немає; для кіл найближче `--minGridArea|0.5`',
          ],
        ],
        ruling:
          '**Вирішують намальовані клітинки.** SmartAoE обчислює, яку частину кожної клітинки вкриває фігура, і малює лише зараховані клітинки, тож не треба судити на око за краєм шаблону, хоч би яке правило ви використовували.',
        size: '**Розмір істоти.** Влучання визначається за клітинками, а не за тим, яку частину істоти вкриває область. Токен уражено, якщо хоча б `--minTokArea` його площі лежить у зарахованих клітинках. За значення за замовчуванням `0.01` Крихітну істоту в зарахованій клітинці вражено, хоч би яким малим був її токен, а токен, що стоїть на кількох клітинках, вражено, якщо будь-яка його частина в зарахованій клітинці. Підвищуйте `--minTokArea` (наприклад, `0.5`), лише якщо за вашим столом хочуть, щоб більша частина простору істоти була всередині.',
        note: 'SmartAoE потрібна сторінка із сіткою. Це лише орієнтири: звіряйтеся з книгою правил, адже за столами області дії часто вирішують за домашніми правилами.',
      },
      integration: {
        heading: 'Інші моди',
        body: 'Моди можуть реагувати на зміни токенів SmartAoE через `SmartAoE.ObserveTokenChange(fn)` і читати використані ним теги маркера 0 ОЗ через `SmartAoE.ZeroHPMarkers()`. HealthColors використовує обидва.',
      },
      tips: {
        heading: 'Поради й відомі обмеження',
        rows: [
          [
            'Шари в Jumpgate',
            'У Jumpgate клітинки AoE можуть перекривати токени (проблема Roll20). Додайте `--aoeLayer|map` або оновіть сторінку браузера. Клацання по керувальному токену може вибрати замість нього клітинку; активація однаково працює.',
          ],
          [
            'Прикріплені квадрати й кола',
            'Квадрати й кола з фіксованим радіусом без `float` підходять лише заклиначам розміром в одну клітинку.',
          ],
          [
            'Довжина ліній',
            'Лінії використовують справжню відстань, тому діагоналі коротші, ніж при підрахунку клітинок у 5e. Не вказуйте `--radius` і поставте токен уручну для точного підрахунку.',
          ],
          [
            'Виклик з інших модів',
            'Передайте `--selectedID` і `--playerID` або встановіть SelectManager і один раз виконайте `!smconfig +playerid`.',
          ],
          [
            '!forselected і вбудовані кидки',
            '`!forselected` із SelectManager губить вбудовані кидки, тому пишіть кидки як `<<…>>` замість `[[…]]`, наприклад `--damageFormula1|<<8d6>>`.',
          ],
          [
            'Аркуші 2024 (Beacon)',
            'Використовуйте Mod Script Sandbox v1.5. Рятівні кидки, атрибути типів шкоди, `--ignore` і `--resource` читають аркуш 2024; комірки заклинань (`lvlN_slots_expended`) зростають до `lvlN_slots_total`. Опір магії береться з уміння з такою назвою.',
          ],
          [
            'Немає токена за замовчуванням',
            'Персонажу `AoEControlToken` потрібен токен за замовчуванням. Якщо в повідомленні сказано, що його немає, видаліть або перейменуйте персонажа й перезапустіть пісочницю API: SmartAoE створить нового.',
          ],
          [
            'Застарілі зв’язки',
            'Якщо AoE перестали відповідати мапі (наприклад, після копіювання сторінок), виконайте `!smartclearcache`.',
          ],
        ],
      },
      settings: {
        heading: 'Налаштування',
        intro: 'Змінюйте їх через `!smartaoe set` або на сторінці мода в розділі API Scripts.',
        colKey: 'Налаштування',
        colName: 'Назва',
        colDesc: 'Опис',
      },
      languages: {
        heading: 'Мови',
        body: 'Меню, повідомлення, картки в чаті SmartAoE й цей роздатковий матеріал можуть показуватися цими мовами. Назви заклинань і --parameters лишаються англійською.',
        switch: 'Натисніть на код, щоб перейти на цю мову.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Рідна назва',
      },
      credits: {
        heading: 'Автори',
        original: 'Автор оригіналу:',
        maintainer: 'Підтримує',
      },
      footer: 'Повна документація: wiki.roll20.net/SmartAoE',
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  /** The languages by code, in menu order. The flag is the country's; text runs left to right unless direction says so. */
  const LOCALES = {
    af: { name: 'Afrikaans', flag: '🇿🇦', country: 'South Africa' },
    ca: { name: 'Catalan', nativeName: 'Català', flag: '🇪🇸', country: 'Spain' },
    'zh-TW': { name: 'Chinese (Traditional)', nativeName: '正體中文', aliases: ['zh'], flag: '🇹🇼', country: 'Taiwan' },
    cs: { name: 'Czech', nativeName: 'Čeština', flag: '🇨🇿', country: 'Czechia' },
    da: { name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', country: 'Denmark' },
    nl: { name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', country: 'the Netherlands' },
    'en-US': { name: 'English', nativeName: 'English', aliases: ['en'], flag: '🇺🇸', country: 'the United States' },
    fi: { name: 'Finnish', nativeName: 'Suomeksi', flag: '🇫🇮', country: 'Finland' },
    fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷', country: 'France' },
    de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', country: 'Germany' },
    el: { name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', country: 'Greece' },
    he: { name: 'Hebrew', nativeName: 'עברית', direction: 'rtl', flag: '🇮🇱', country: 'Israel' },
    hu: { name: 'Hungarian', nativeName: 'Magyar', flag: '🇭🇺', country: 'Hungary' },
    it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', country: 'Italy' },
    ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', country: 'Japan' },
    ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷', country: 'South Korea' },
    pl: { name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', country: 'Poland' },
    'pt-PT': {
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      aliases: ['pt'],
      flag: '🇵🇹',
      country: 'Portugal',
    },
    'pt-BR': { name: 'Portuguese (Brazil)', nativeName: 'Português - Brasil', flag: '🇧🇷', country: 'Brazil' },
    ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', country: 'Russia' },
    es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', country: 'Spain' },
    sv: { name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', country: 'Sweden' },
    tr: { name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', country: 'Turkey' },
    uk: { name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', country: 'Ukraine' },
  };

  const LOCALE_DEFINITIONS = Object.freeze(
    Object.entries(LOCALES).map(([code, { country, ...locale }]) => ({
      code,
      direction: 'ltr',
      ...locale,
      flagLabel: `Flag of ${country}`,
    })),
  );

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {}),
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {}),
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
    return found || Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] || '';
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
    return value === undefined && lang !== DEFAULT_LOCALE ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts) : value;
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

  // Keeps code left to right inside right-to-left text: a block of code, and code in a sentence.
  const LTR_BLOCK_STYLE = 'direction:ltr;text-align:left;';
  const LTR_CODE_STYLE = `${LTR_BLOCK_STYLE}unicode-bidi:embed;display:inline-block;`;

  /**
   * Returns the CSS that keeps code in a sentence left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtl(locale) ? LTR_CODE_STYLE : '';
  }

  /**
   * Returns the CSS that keeps a block of code or English left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getLtrBlockStyle(locale) {
    return isRtl(locale) ? LTR_BLOCK_STYLE : '';
  }

  // Invisible marks: "the text up to the end mark runs left to right" or "runs the way its first letter does".
  const LTR_ISOLATE = '\u2066';
  const AUTO_ISOLATE = '\u2068';
  const END_ISOLATE = '\u2069';
  const LTR_MARK = '\u200E';

  /**
   * Says whether text has any Hebrew in it.
   *
   * @param {*} text Text.
   * @returns {boolean} True when it has.
   */
  const hasHebrew = (text) => /\p{Script=Hebrew}/u.test(String(text));

  /**
   * Sets a name, a number or other text apart from the sentence round it in a right-to-left locale, with invisible
   * marks, so that its brackets, signs and spaces stay in order: left to right when it has no Hebrew, otherwise the
   * way its first letter runs. Other languages get it back unchanged.
   *
   * @param {*} text Text or inline HTML.
   * @param {string} locale Locale code.
   * @returns {*} The same text, marked for a right-to-left locale.
   */
  function isolate(text, locale) {
    if (text === '' || !isRtl(locale)) {
      return text;
    }
    return `${hasHebrew(text) ? AUTO_ISOLATE : LTR_ISOLATE}${text}${END_ISOLATE}`;
  }

  /**
   * Sets a value apart from the sentence it goes in when it has English letters.
   *
   * @param {string} text Value.
   * @param {string} locale Locale code.
   * @returns {string} The value, marked for a right-to-left locale.
   */
  const isolateWords = (text, locale) => (/[a-z]/i.test(text) ? isolate(text, locale) : text);

  // Where code starts in escaped text: an option (--radius, also straight after a Hebrew letter), a command (!smartaoe),
  // a colour (#ff0000, not an entity), a multiplication (*0.5), a roll (<<8d6>>, [[8d6]]) or a caster's attribute (a{…}).
  const CODE_START = [
    '--(?=[a-z])',
    String.raw`(?<![\p{L}\p{N}])(?:!(?=[a-z])|a(?=&#123;))`,
    String.raw`(?<![\p{L}\p{N}&])#(?=[\da-fr])`,
    String.raw`[*](?=\d)`,
    '&lt;&lt;',
    '&#91;&#91;',
  ].join('|');

  // The rest of a word of code. A full stop or comma at its end, and quotes, belong to the sentence.
  const CODE_WORD = String.raw`(?:[\w:=|~/*…-]|[.,](?=\w)|&(?:[gl]t|amp|#(?!0?39;)\d+);)+`;

  // Code, with the English words and options after it (--aoeType|circle, float --radius|15ft).
  const CODE_IN_TEXT = new RegExp(`(?:${CODE_START})${CODE_WORD}(?:,? (?=[a-z]|--)${CODE_WORD})*`, 'giu');

  // A number before an English word (20 ft) or another number (0–1), which right to left would turn round.
  const NUMBER_IN_TEXT = /(?<![\p{L}\p{N}.])\d+(?= [a-z]|–\d)/giu;

  /**
   * Keeps the commands, options and other code shown in a message or handout left to right, so a right-to-left
   * language does not move a command's "!" to its far end. Code that is left to right already is left alone, and other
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
    const marked = (text) =>
      text
        .replaceAll(NUMBER_IN_TEXT, `${LTR_MARK}$&`)
        .replaceAll(CODE_IN_TEXT, (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`);
    //only text is searched: a tag holds the commands of links
    const [start, ...rest] = html.split('<');
    let codeEnd = ''; //the closing tag of the code being passed over
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (codeEnd) {
        codeEnd = tag === codeEnd ? '' : codeEnd;
      } else if (tag.includes(LTR_BLOCK_STYLE)) {
        codeEnd = `/${tag.split(' ', 1)[0]}`;
      }
      return `<${tag}>${codeEnd ? text : marked(text)}`;
    });
    return marked(start) + parts.join('');
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   * In a right-to-left locale, values with English letters are set apart from the sentence (not an option's name after
   * "--", which keepCodeLtr keeps in one piece).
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

    return value.replaceAll(/(--)?\{(\w+)\}/g, (whole, dashes, k) => {
      if (!(k in vars)) {
        return whole;
      }
      const text = String(vars[k]);
      return dashes ? dashes + text : isolateWords(text, lang);
    });
  }

  // ————— SETTINGS AND NOTICES IN STATE —————
  // state.SmartAoE holds the AoE links (links.js) plus the GM's settings (config) and one-off notices (notices).

  /**
   * Checks whether a value is a plain object.
   *
   * @param {*} value - Value to test.
   * @returns {boolean} True for a non-null, non-array object.
   */
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  /**
   * Converts a value to trimmed text, treating null and undefined as empty.
   *
   * @param {*} value - Value to convert.
   * @returns {string} Trimmed string.
   */
  const toText = (value) => (value === null || value === undefined ? '' : String(value).trim());

  /**
   * Parses an on/off style value.
   *
   * @param {*} raw - Raw input.
   * @returns {boolean|null} The value, or null when it is not a yes/no word.
   */
  const parseBoolean = function (raw) {
    if (typeof raw === 'boolean') return raw;
    const text = toText(raw).toLowerCase();
    if (['on', 'true', 'yes', '1'].includes(text)) return true;
    if (['off', 'false', 'no', '0'].includes(text)) return false;
    return null;
  };

  /**
   * Checks a setting value.
   *
   * @param {string} key - Setting name.
   * @param {*} raw - Value given.
   * @returns {{ok: boolean, value?: *}} The checked value.
   */
  const validateConfigValue = function (key, raw) {
    const entry = SETTINGS.find(([k]) => k === key);
    if (!entry) return { ok: false };
    const kind = entry[1];
    if (kind === 'boolean') {
      const b = parseBoolean(raw);
      return b === null ? { ok: false } : { ok: true, value: b };
    }
    if (kind === 'locale') {
      const locale = normalizeLocale(toText(raw));
      return locale ? { ok: true, value: locale } : { ok: false };
    }
    const text = toText(raw).toLowerCase();
    const found = kind.find((o) => o.toLowerCase() === text);
    return found ? { ok: true, value: found } : { ok: false };
  };

  /**
   * Fills in missing or broken settings with their defaults.
   *
   * @param {object} config - Stored settings.
   * @returns {object} Settings.
   */
  const mergeConfig = function (config) {
    const out = { ...DEFAULT_CONFIG };
    if (isRecord(config)) {
      for (const [key] of SETTINGS) {
        if (key in config) {
          const checked = validateConfigValue(key, config[key]);
          if (checked.ok) out[key] = checked.value;
        }
      }
    }
    return out;
  };

  /**
   * Returns SmartAoE's state, adding the settings and notices when they are missing. The AoE links are left to
   * checkInstall (links.js), which owns their schema.
   *
   * @returns {object} state.SmartAoE.
   */
  const getState = function () {
    if (!isRecord(state[scriptName])) state[scriptName] = { links: [] };
    const s = state[scriptName];
    if (!Array.isArray(s.links)) s.links = [];
    s.config = mergeConfig(s.config);
    if (!isRecord(s.notices)) s.notices = {};
    return s;
  };

  /**
   * Returns the settings.
   *
   * @returns {object} Settings.
   */
  const getConfig = () => getState().config;

  /**
   * Changes one setting.
   *
   * @param {string} key - Setting name.
   * @param {*} raw - Value.
   * @returns {{ok: boolean, value?: *}} The result.
   */
  const setConfigValue = function (key, raw) {
    const checked = validateConfigValue(key, raw);
    if (checked.ok) getConfig()[key] = checked.value;
    return checked;
  };

  /** Puts every setting back to its default. */
  const resetConfig = function () {
    getState().config = { ...DEFAULT_CONFIG };
  };

  /**
   * Reads a One-Click useroption: an unticked checkbox comes through as an empty value, which means off.
   *
   * @param {string} key - Setting name.
   * @param {*} raw - Value from globalconfig.
   * @returns {*} Value for setConfigValue.
   */
  const useroptionValue = function (key, raw) {
    const entry = SETTINGS.find(([k]) => k === key);
    return entry?.[1] === 'boolean' && toText(raw) === '' ? false : raw;
  };

  /**
   * Applies the One-Click useroptions that changed since they were last applied, so a GM's later chat changes are not
   * overwritten at every restart.
   */
  const applyGlobalConfig = function () {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) return;
    const branch = globalconfig[scriptName.toLowerCase()] || globalconfig[scriptName];
    if (!isRecord(branch)) return;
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
  };

  // ————— TRANSLATED TEXT —————
  // Text in the GM's chosen language (setting `language`), with helpers to escape it for chat and handouts.

  /**
   * Escapes HTML special characters.
   *
   * @param {*} text - Text to escape.
   * @returns {string} Escaped text.
   */
  const escapeHtml = function (text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  };

  /**
   * Returns translated text in the Mod's language.
   *
   * @param {string} key - Translation key.
   * @param {object} [vars] - Values for {placeholders}.
   * @returns {string} Text.
   */
  const tr = (key, vars = {}) => t(key, getConfig().language, vars);

  /**
   * Returns translated text as HTML: the values are escaped first, then **bold** becomes <strong>.
   *
   * @param {string} key - Translation key.
   * @param {object} [vars] - Values.
   * @returns {string} HTML.
   */
  const rich = function (key, vars = {}) {
    const safe = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, escapeHtml(v)]));
    return escapeHtml(tr(key, safe))
      .replaceAll('&amp;', '&')
      .replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  };

  /**
   * Adds the text direction of the Mod's language to a box's style. It goes last, because it has to win over the box's
   * own text-align.
   *
   * @param {string} style - CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  const directed = function (style) {
    const direction = getDirectionStyle(getConfig().language);
    return direction ? `${style};${direction}` : style;
  };

  /**
   * Sets a name or other text apart from the text round it, in a right-to-left language (see isolate in i18n.js).
   *
   * @param {*} text - Text or inline HTML.
   * @returns {*} The text, marked when needed.
   */
  const setApart = (text) => isolate(text, getConfig().language);

  /**
   * Keeps the commands and options in a message left to right, in a right-to-left language.
   *
   * @param {string} html - Trusted HTML.
   * @returns {string} HTML.
   */
  const codeLtr = (html) => keepCodeLtr(html, getConfig().language);

  /**
   * Makes text safe inside a Roll20 query (?{Label|…}): drops the characters that end or split one.
   *
   * @param {*} text - Text.
   * @returns {string} Query-safe text.
   */
  const queryText = (text) =>
    String(text ?? '')
      .replaceAll(/[|,{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();

  // ————— CHAT CARDS AND MESSAGES (house style) —————
  // The same layout as MidNiteShadow7's other Mods (reference: GMEyesOnly src/chat.js), with SmartAoE's accent.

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

  // Aligned buttons (house rule, 2026-12-09; Blood and Honor's method, commits 0fb6754b, 48d4fe63 and 528f21ca): every
  // button in a grid or a column of rows has the same width and height and lines up with its neighbours. Each button
  // is a one-cell table of a set height inside a cell of a fixed width: labels wrap instead of widening a button and
  // are never cut short; the height comes from the longest label, worked out once for the whole card, so a wrapped
  // label does not leave the other buttons shorter; and a row made taller by its label (a long setting name) does not
  // stretch the button. The cell draws the button, so Roll20's rewriting of handout links cannot spoil it. Every
  // button table and cell sets border:none, because Roll20's handout styles frame every table and cell.

  // Usable width of a chat card's body; the usual character width at the buttons' font size (lower-case letters and
  // digits, measured in Roll20, rounded up); and the border and padding around a button's text. Used to guess how
  // many lines a label needs.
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
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs (escaped when drawn).
   * @param {{primary?: boolean, title?: string, hrefHtml?: string}} [options] Main colour, a tooltip, and a trusted
   *   href that replaces the command (for an ability call written with HTML entities).
   * @returns {{label: string, command: string, primary: boolean, title: string, hrefHtml: string}} Button.
   */
  function button(label, command, options = {}) {
    return {
      label: String(label),
      command,
      primary: Boolean(options.primary),
      title: options.title || '',
      hrefHtml: options.hrefHtml || '',
    };
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima Nova at 12.3 px, measured in the
   * browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    //CJK, Hangul, compatibility ideographs and full-width forms
    if (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(c)) {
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
   * Guesses how many lines a label takes in a button whose text area is `room` pixels wide, wrapping between words
   * as the browser does (and inside a word that is longer than a line).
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
    const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
    return Math.max(1, ...lines);
  }

  /**
   * The height, in lines, for every button of a card: the most any of its grids needs, so the whole card's buttons
   * are one height.
   *
   * @param {Array<{buttons: Array<object|null|undefined>, columns?: number, widthPx?: number}>} grids The card's grids
   *   (by columns) and columns of rows (by button width).
   * @returns {number} Lines, at least 1.
   */
  function cardButtonLines(grids) {
    return Math.max(1, ...grids.map((g) => buttonLines(g.buttons, g.widthPx ?? CHAT_BODY_PX / g.columns)));
  }

  /**
   * The height, in lines, for the buttons of label/button rows (their values in the fixed-width column).
   *
   * @param {Array<[string, object]>} rows Label text and a button from button().
   * @returns {number} Lines, at least 1.
   */
  function rowsButtonLines(rows) {
    return buttonLines(
      rows.map(([, b]) => b),
      VALUE_BUTTON_PX,
    );
  }

  /**
   * Draws one button: a fixed-width cell holding a one-cell table of a set height.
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
    const title = b.title ? ` title="${escapeHtml(b.title)}"` : '';
    const href = b.hrefHtml || escapeHtml(b.command);
    const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a wrapped label does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${href}"${title} style="${anchor}">${setApart(escapeHtml(b.label))}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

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
   * Builds a styled chat card.
   *
   * @param {string} title Header text (escaped).
   * @param {string} body Body HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
    const html = [
      `<div style="${directed(CHAT_CARD_STYLE)}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
    return codeLtr(html);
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
    return codeLtr(`<div style="${directed(style)}">${html}</div>`);
  }

  /**
   * Describes a primary (accent) button for buildButtonGrid or buildButtonRows.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command or link the button runs.
   * @param {object} [options] As button().
   * @returns {object} Button.
   */
  function buildButton(label, command, options = {}) {
    return button(label, command, { ...options, primary: true });
  }

  /**
   * Describes a secondary (dark) button for buildButtonGrid or buildButtonRows.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command or link the button runs.
   * @param {object} [options] As button().
   * @returns {object} Button.
   */
  function buildSecondaryButton(label, command, options = {}) {
    return button(label, command, { ...options, primary: false });
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single button left over on the last row takes
   * the whole row; other short rows keep the column widths.
   *
   * @param {Array<object|null|undefined|string>} buttons Buttons from button(); empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {number} [lines] Height in lines (from cardButtonLines, so a whole card shares one height); worked out
   *   from these labels when left out.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, lines = 0) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const height = lines || buttonLines(list, CHAT_BODY_PX / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines: height, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines: height, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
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
   * Builds rows of a label and a button, such as the settings card, as one table: every button sits in the same
   * fixed-width column at the right-hand edge with one height, and a long value wraps inside its button.
   *
   * @param {Array<[string, object]>} rows Label text (escaped) and a button from button().
   * @param {number} [lines] Height in lines (from cardButtonLines); worked out from these labels when left out.
   * @returns {string} HTML table, or an empty string when there are no rows.
   */
  function buildButtonRows(rows, lines = 0) {
    if (rows.length === 0) {
      return '';
    }
    const layout = { lines: lines || rowsButtonLines(rows), width: `${VALUE_BUTTON_PX}px` };
    const body = rows
      .map(
        ([label, b]) =>
          `<tr><td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${escapeHtml(label)}</td>` +
          `${buttonCell(b, layout)}</tr>`,
      )
      .join('');
    return `<table style="${BUTTON_TABLE_STYLE}">${body}</table>`;
  }

  /**
   * Escapes text for a chat message: HTML characters, plus square brackets, because sendChat would try to roll a
   * literal [[formula]] and crash the sandbox.
   *
   * @param {*} text - Text.
   * @returns {string} Safe HTML text.
   */
  function chatText(text) {
    return escapeHtml(text).replaceAll('[', '&#91;').replaceAll(']', '&#93;');
  }

  /**
   * Builds an error box: light red with dark text, so it reads in both themes.
   *
   * @param {string} message - What went wrong (plain text).
   * @returns {string} HTML.
   */
  function buildErrorBox(message) {
    const style = [
      `background:${COLOR_ERROR_BG}`,
      `color:${COLOR_ERROR_TEXT}`,
      `border:1px solid ${COLOR_ERROR_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    return codeLtr(`<div style="${directed(style)}">${chatText(message)}</div>`);
  }

  /**
   * Sends a one-line message to the caller of a command: whispered when whisperString is a /w prefix, public when it
   * is empty (as the command's other output).
   *
   * @param {string} whisperString - '/w "name"', '/w gm' or ''.
   * @param {string} text - Plain text.
   * @returns {void}
   */
  function sayLine(whisperString, text) {
    sendChat(scriptName, `${whisperString} ${buildLine(chatText(text))}`.trim(), null, { noarchive: true });
  }

  /**
   * Sends an error box to the caller of a command (see sayLine).
   *
   * @param {string} whisperString - '/w "name"', '/w gm' or ''.
   * @param {string} text - Plain text.
   * @returns {void}
   */
  function sayError(whisperString, text) {
    sendChat(scriptName, `${whisperString} ${buildErrorBox(text)}`.trim(), null, { noarchive: true });
  }

  // ————— OBSERVERS (PUBLIC HOOKS) —————
  //---------------------------------------------------------------------------------------
  // Handles registering token change events for other api scripts
  //---------------------------------------------------------------------------------------

  const observers = {
    tokenChange: [],
  };

  /**
   * Registers a handler that other API scripts can use to be told when SmartAoE changes a token. Exposed publicly as
   * ObserveTokenChange.
   * Non-function arguments are silently ignored.
   *
   * @param {Function} handler - Callback invoked as handler(obj, prev) on each token change.
   */
  const observeTokenChange = function (handler) {
    if (handler && _.isFunction(handler)) {
      observers.tokenChange.push(handler);
    }
  };

  /**
   * Copies a token's properties as they are now, to pass to observers as the previous state. The JSON round trip goes
   * through Roll20's own toJSON, which structuredClone would not call, and gives a plain object of the properties.
   *
   * @param {object} tok - Roll20 graphic (token).
   * @returns {object} Its properties.
   */
  const tokenSnapshot = (tok) => JSON.parse(JSON.stringify(tok));

  /**
   * Calls every handler registered for the given event with the changed object and its previous state.
   * Exceptions thrown by a handler are caught and logged so one bad observer cannot break the others.
   *
   * @param {string} event - Observer event key (currently only 'tokenChange').
   * @param {object} obj - Roll20 graphic (token) that changed.
   * @param {object} prev - Previous attribute values of the token.
   */
  const notifyObservers = function (event, obj, prev) {
    _.each(observers[event], function (handler) {
      try {
        handler(obj, prev);
      } catch (e) {
        log(`SmartAoE: An observer threw and exception in handler: ${handler}`);
      }
    });
  };
  //---------------------------------------------------------------------------------------
  //---------------------------------------------------------------------------------------

  // ————— DAMAGE & MARKERS —————

  /**
   * Deletes a graphic from the board if it still exists.
   *
   * @param {string} tokID - Roll20 graphic ID.
   */
  const removeToken = function (tokID) {
    const tok = getObj('graphic', tokID);

    if (tok) {
      tok.remove();
    }
  };

  /**
   * Takes damage from the bars in order: each bar goes no lower than 0, and only damage left over moves to the next.
   *
   * @param {number[]} currentHP - Each bar's value.
   * @param {number} damage - The damage (0 or more).
   * @param {number} barCount - How many bars take damage.
   * @returns {number[]} The new values of the bars that changed, in order.
   */
  const damageBars = function (currentHP, damage, barCount) {
    const newHP = [];
    let remaining = damage;
    for (let i = 0; i < currentHP.length; i++) {
      newHP.push(Math.max(currentHP[i] - remaining, 0));
      if (remaining <= currentHP[i] || barCount <= i + 1) {
        break;
      }
      remaining -= currentHP[i];
    }
    return newHP;
  };

  /**
   * Heals the first bar up to its max, then moves only the leftover healing to the next bar. A bar already above its
   * max (e.g. temp HP) is left as it is rather than reduced to max.
   *
   * @param {number[]} currentHP - Each bar's value.
   * @param {number[]} maxHP - Each bar's max.
   * @param {number} heal - The healing (more than 0).
   * @returns {{newHP: number[], amountHealed: number}} The new values of the bars that changed, and the total healed.
   */
  const healBars = function (currentHP, maxHP, heal) {
    const newHP = [];
    let remainingHeal = heal;
    let amountHealed = 0;
    for (let i = 0; i < currentHP.length; i++) {
      if (i > 0 && remainingHeal <= 0) {
        break;
      }
      const healed = Math.min(remainingHeal, Math.max(maxHP[i] - currentHP[i], 0));
      newHP.push(currentHP[i] + healed);
      amountHealed += healed;
      remainingHeal -= healed;
    }
    return { newHP, amountHealed };
  };

  /**
   * Applies damage (or healing, if negative) to a token's bar(s), cascading leftover damage or healing to the next bar;
   * damage never goes below 0 and healing never goes above max. Adds or removes the 0 HP marker, optionally removes
   * the token at 0 HP, and otherwise updates the bars and notifies observers.
   *
   * @param {string} tokID - Roll20 graphic (token) ID.
   * @param {string} name - Name to show in the result message.
   * @param {Array<number|string>} bar - Bar numbers (1-3) to apply to, in order.
   * @param {Array<number|string>} damageArr - Damage amounts to add together (negative heals).
   * @param {string} zeroHPmarker - Status marker(s) for 0 HP (comma-separated); also recorded via
   *   rememberZeroHPMarkers.
   * @param {boolean} [removeAtZero=false] - Remove the token when its last bar reaches 0.
   * @returns {string} Summary such as "Applied 12 damage to Goblin" or "Healed Goblin by 5".
   */
  const applyDamage = function (tokID, name, bar, damageArr, zeroHPmarker, removeAtZero = false) {
    let returnString;
    rememberZeroHPMarkers(zeroHPmarker); //before the marker is added, so observers can recognise it
    const tok = getObj('graphic', tokID);
    const currentHP = [];
    const maxHP = [];
    let newHP;

    //Multiple bar values may be present. bar is an array of 1 to 3 elements. Damage will apply to them in order, cascading down if more damage remains.
    if (bar.length > 0) {
      bar.forEach((b) => {
        currentHP.push(Number.parseInt(tok.get(`bar${b}_value`)) || 0);
        maxHP.push(Number.parseInt(tok.get(`bar${b}_max`)) || 99999);
      });
    } else {
      currentHP.push(0);
      maxHP.push(0);
    }

    const damage = damageArr.map((e) => Number.parseInt(e)).reduce((a, b) => a + b, 0);

    if (damage >= 0) {
      newHP = damageBars(currentHP, damage, bar.length);
      returnString = tr('messages.damageApplied', { amount: damage, name });
    } else {
      const healed = healBars(currentHP, maxHP, Math.abs(damage));
      newHP = healed.newHP;
      //newHP and maxHP are arrays, so compare bar by bar (newHP===maxHP was never true)
      const atMax = newHP.every((hp, idx) => hp >= maxHP[idx]);
      const amount = healed.amountHealed;
      returnString = tr(atMax ? 'messages.healedMax' : 'messages.healed', { name, amount });
    }

    if (zeroHPmarker && newHP[bar.length - 1] === 0) {
      addStatusMarkers(tokID, zeroHPmarker);
    } else if (zeroHPmarker && newHP[bar.length - 1] > 0) {
      removeStatusMarkers(tokID, zeroHPmarker);
    }

    //newHP is an array; like the zeroHPmarker check above, test the last bar (newHP===0 was never true)
    if (removeAtZero && newHP[bar.length - 1] === 0) {
      removeToken(tokID);
    } else {
      //grab the previous token settings before setting new ones
      const prevTok = tokenSnapshot(tok);
      //set new tok settings
      newHP.forEach((hp, idx) => {
        tok.set(`bar${bar[idx]}_value`, hp);
      });
      //trigger tokenChange event for other api scripts
      notifyObservers('tokenChange', tok, prevTok);
    }

    return returnString;
  };

  //0 HP marker tags (--zeroHPmarker) used this session. Kept after an AoE is deleted (e.g. --instant AoEs are
  //removed before their damage is applied) so other scripts can tell SmartAoE's 0 HP markers apart.
  const knownZeroHPMarkers = new Set();
  /**
   * Records 0 HP marker tags used this session in knownZeroHPMarkers, so other scripts (via the public ZeroHPMarkers
   * accessor) can recognise SmartAoE's markers even after the AoE is deleted.
   *
   * @param {string} markerString - Comma-separated status markers.
   */
  const rememberZeroHPMarkers = function (markerString) {
    splitStatusMarkers(markerString).forEach((m) => knownZeroHPMarkers.add(markerTag(m)));
  };

  //Splits a statusmarkers string into trimmed, non-empty entries
  /**
   * Splits a statusmarkers string into trimmed, non-empty entries.
   *
   * @param {string} markerString - Comma-separated status markers (falsy is treated as empty).
   * @returns {string[]} Marker entries.
   */
  const splitStatusMarkers = function (markerString) {
    return (markerString || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '');
  };

  //Marker tag without its optional @number badge, e.g. "red@2" -> "red", "Down::123@1" -> "Down::123"
  /**
   * Strips the optional @number badge from a marker, e.g. "red@2" becomes "red".
   *
   * @param {string} marker - Status marker entry.
   * @returns {string} Marker tag without the badge.
   */
  const markerTag = function (marker) {
    return marker.replace(/@\d+$/, '');
  };

  /**
   * Adds status markers to a token, skipping any whose tag is already present (badges ignored) and duplicates within
   * the input. Notifies observers only if the markers actually changed.
   *
   * @param {string} tokID - Roll20 graphic (token) ID.
   * @param {string} markerString - Comma-separated markers to add.
   */
  const addStatusMarkers = function (tokID, markerString) {
    if (!markerString) {
      return;
    }

    const tok = getObj('graphic', tokID);
    if (!tok) {
      return;
    }
    const currentMarkers = splitStatusMarkers(tok.get('statusmarkers'));
    const currentTags = new Set(currentMarkers.map(markerTag));

    //we don't want to duplicate statusmarkers, so compare whole marker tags (ignoring any @number badge).
    //Filtering avoids the skipped entries of splicing inside forEach, and substring matches such as "red" in "red@2".
    const newMarkers = splitStatusMarkers(markerString).filter((m, idx, arr) => {
      return !currentTags.has(markerTag(m)) && arr.findIndex((x) => markerTag(x) === markerTag(m)) === idx;
    });
    if (newMarkers.length === 0) {
      return;
    }

    //grab the previous token settings before setting new ones
    const prevTok = tokenSnapshot(tok);
    //set new tok settings (no stray leading/trailing commas)
    tok.set('statusmarkers', currentMarkers.concat(newMarkers).join(','));
    //trigger tokenChange event for other api scripts
    notifyObservers('tokenChange', tok, prevTok);
  };

  /**
   * Removes status markers from a token by tag (so "red" also removes "red@2"). Notifies observers only if
   * something was removed.
   *
   * @param {string} tokID - Roll20 graphic (token) ID.
   * @param {string} markerString - Comma-separated markers to remove.
   */
  const removeStatusMarkers = function (tokID, markerString) {
    if (!markerString) {
      return;
    }
    const tok = getObj('graphic', tokID);
    if (!tok) {
      return;
    }
    const allMarkers = splitStatusMarkers(tok.get('statusmarkers'));

    //compare whole marker tags so "red@2" is removed by "red", and spaces after commas are ignored
    const tagsToRemove = new Set(splitStatusMarkers(markerString).map(markerTag));
    const currentMarkers = allMarkers.filter((m) => !tagsToRemove.has(markerTag(m)));
    if (currentMarkers.length === allMarkers.length) {
      return;
    }

    //grab the previous token settings before setting new ones
    const prevTok = tokenSnapshot(tok);
    //set new tok settings
    tok.set('statusmarkers', currentMarkers.join(','));
    //trigger tokenChange event for other api scripts
    notifyObservers('tokenChange', tok, prevTok);
  };

  /**
   * Applies a simple arithmetic rule such as "*0.5", "/2", "+5" or "-10" to a value. Multiplication and division
   * are rounded down. Used for save, resistance, vulnerability and immunity adjustments.
   *
   * @param {number} val - Value to adjust.
   * @param {string} rule - Operator followed by a number; whitespace is ignored.
   * @returns {number} Adjusted value.
   */
  const applyMathRule = function (val, rule) {
    //rule should look like "*2", "-10", "/2", etc.
    rule = rule.replaceAll(/\s+/g, '');

    const operator = rule.substring(0, 1);
    const operand = Number.parseFloat(rule.replace(operator, ''));

    let retVal = val; //unknown operator: leave the value unchanged
    switch (operator) {
      case '*':
        retVal = Math.floor(val * operand);
        break;
      case '/':
        retVal = Math.floor(val / operand);
        break;
      case '+':
        retVal = val + operand;
        break;
      case '-':
        retVal = val - operand;
        break;
    }
    return retVal;
  };

  // ————— BASIC TYPES —————

  /**
   * Constructor for a simple 2D point. Use with new.
   *
   * @param {number} x - X coordinate.
   * @param {number} y - Y coordinate.
   */
  const pt = function (x, y) {
    this.x = x;
    this.y = y;
  };

  /**
   * Normalises a Roll20 library image URL to its 'thumb' size so the API can use it in createObj. Adds a random
   * cache-busting query string if the URL has none.
   *
   * @param {string} imgsrc - Image URL.
   * @returns {string|undefined} The cleaned thumb URL, or undefined if the URL is not a Roll20 library image.
   */
  const getCleanImgsrc = function (imgsrc) {
    const parts = splitImgsrc(imgsrc);
    if (parts) {
      return parts.base + 'thumb' + parts.rest + (parts.query || `?${Math.round(Math.random() * 9999999)}`);
    }
    return undefined;
  };

  const IMAGE_SIZES = ['thumb', 'med', 'original', 'max'];

  /**
   * Splits a Roll20 library image URL round its size word (the last thumb, med, original or max after "/images/"), as
   * the regex /(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/ did, without its backtracking.
   *
   * @param {string} imgsrc - Image URL.
   * @returns {{base:string, size:string, rest:string, query:string}|null} The parts, or null if it is not a library
   *   image URL.
   */
  const splitImgsrc = function (imgsrc) {
    const images = imgsrc.indexOf('/images/');
    if (images === -1) {
      return null;
    }
    //every place a size word starts after "/images/", latest first (the regex's greedy first group)
    const starts = [];
    for (const word of IMAGE_SIZES) {
      for (let at = imgsrc.indexOf(word, images + 8); at !== -1; at = imgsrc.indexOf(word, at + 1)) {
        starts.push({ at, word });
      }
    }
    starts.sort((a, b) => b.at - a.at);
    for (const { at, word } of starts) {
      //after the size word: anything but "?", then optionally one "?" and at least one more character
      const tail = imgsrc.slice(at + word.length);
      const q = tail.indexOf('?');
      if (q === -1) {
        return { base: imgsrc.slice(0, at), size: word, rest: tail, query: '' };
      }
      if (q < tail.length - 1 && !tail.includes('?', q + 1)) {
        return { base: imgsrc.slice(0, at), size: word, rest: tail.slice(0, q), query: tail.slice(q) };
      }
    }
    return null;
  };

  // ————— GEOMETRY —————

  /**
   * Wraps an angle in degrees into the range [0, 360).
   *
   * @param {number} deg - Angle in degrees (may be negative or above 360).
   * @returns {number} Equivalent angle in [0, 360).
   */
  const normalizeTo360deg = function (deg) {
    deg = deg % 360;
    if (deg < 0) {
      deg += 360;
    }
    return deg;
  };

  /**
   * Projects a point at a given distance and bearing from an origin, used to place a line's end point when the AoE
   * has a fixed length. Pixel coordinates; bearing in degrees, 0 = straight up, increasing clockwise (Roll20 y grows
   * downward).
   *
   * @param {pt} oPt - Origin point in pixels.
   * @param {number} rad - Distance from the origin in pixels.
   * @param {number} angle - Bearing in degrees; must be in [0, 360) or nothing is returned.
   * @returns {pt|undefined} The projected point, or undefined if angle is outside [0, 360).
   */
  const getNewControlPt = function (oPt, rad, angle) {
    const deg2rad = Math.PI / 180;
    let smallAngle;
    let retPt;
    angle = normalizeTo360deg(angle); //angles outside 0-360 used to return undefined

    if (angle === 0) {
      retPt = new pt(oPt.x, oPt.y - rad);
    } else if (angle > 0 && angle < 90) {
      smallAngle = angle * deg2rad;
      retPt = new pt(oPt.x + rad * Math.sin(smallAngle), oPt.y - rad * Math.cos(smallAngle));
    } else if (angle === 90) {
      retPt = new pt(oPt.x + rad, oPt.y);
    } else if (angle > 90 && angle < 180) {
      smallAngle = angle * deg2rad - 90 * deg2rad;
      retPt = new pt(oPt.x + rad * Math.cos(smallAngle), oPt.y + rad * Math.sin(smallAngle));
    } else if (angle === 180) {
      retPt = new pt(oPt.x, oPt.y + rad);
    } else if (angle > 180 && angle < 270) {
      smallAngle = angle * deg2rad - 180 * deg2rad;
      retPt = new pt(oPt.x - rad * Math.sin(smallAngle), oPt.y + rad * Math.cos(smallAngle));
    } else if (angle === 270) {
      retPt = new pt(oPt.x - rad, oPt.y);
    } else if (angle > 270 && angle < 360) {
      smallAngle = angle * deg2rad - 270 * deg2rad;
      retPt = new pt(oPt.x - rad * Math.cos(smallAngle), oPt.y - rad * Math.sin(smallAngle));
    }

    return retPt;
  };

  /**
   * The bearing from one point to another in radians, 0 = straight up, increasing clockwise (Roll20 y grows
   * downward). The angle from the horizontal is added to or taken from 90 degrees (right) or 270 (left) depending on
   * the quadrant. The points must differ.
   *
   * @param {{x:number, y:number}} oPt - From.
   * @param {{x:number, y:number}} cPt - To.
   * @returns {number} Bearing in radians in [0, 2 pi).
   */
  const bearingRadians = function (oPt, cPt) {
    const deg2rad = Math.PI / 180;
    const down = cPt.y > oPt.y;
    if (cPt.x === oPt.x) {
      return (down ? 180 : 0) * deg2rad; //straight down or up
    }
    const smallAngle = Math.atan(Math.abs(cPt.y - oPt.y) / Math.abs(cPt.x - oPt.x));
    const right = cPt.x > oPt.x;
    const sign = right === down ? 1 : -1;
    return (right ? 90 : 270) * deg2rad + sign * smallAngle;
  };

  /**
   * Returns the bearing from the origin point to the control point, used as the AoE direction. Degrees, 0 = straight
   * up, increasing clockwise (Roll20 y grows downward).
   *
   * @param {{x:number, y:number}} oPt - Origin point in pixels.
   * @param {{x:number, y:number}} cPt - Control point in pixels.
   * @returns {number} Bearing in degrees in [0, 360); NaN if the two points coincide.
   */
  const getAngle2ControlToken = function (oPt, cPt) {
    if (cPt.x === oPt.x && cPt.y === oPt.y) {
      return 0; //same point: no direction, treat as straight up (was NaN)
    }
    return bearingRadians(oPt, cPt) / (Math.PI / 180); //angle expressed in degrees
  };

  /**
   * Snaps a pixel point to the centre of the grid cell that contains it and expresses that centre in grid units (cell
   * index minus 0.5, so the first cell's centre is 0.5). A cell is 70 * pageGridIncrement pixels wide.
   *
   * @param {{x:number, y:number}} Pt - Point in pixels.
   * @param {number} pageGridIncrement - Page snapping_increment (cells per 70px unit).
   * @returns {pt} Centre of the containing cell, in grid units.
   */
  const convertPtPixels2Units = function (Pt, pageGridIncrement) {
    const closestCellX = Math.ceil(Pt.x / (70 * pageGridIncrement)) * 70 * pageGridIncrement - 35 * pageGridIncrement;
    const closestCellY = Math.ceil(Pt.y / (70 * pageGridIncrement)) * 70 * pageGridIncrement - 35 * pageGridIncrement;

    const newX = closestCellX / (70 * pageGridIncrement);
    const newY = closestCellY / (70 * pageGridIncrement);

    const PtInUnits = new pt(newX, newY);
    return PtInUnits;
  };

  /**
   * Converts parallel arrays of x and y coordinates from grid units to pixels (multiplies by 70 * pageGridIncrement).
   *
   * @param {{xVals:number[], yVals:number[]}} obj - Coordinates in grid units.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{xVals:number[], yVals:number[]}} New object with coordinates in pixels.
   */
  const convertLocationsArrUnits2Pixels = function (obj, pageGridIncrement) {
    const newX = obj.xVals.map((val) => val * 70 * pageGridIncrement);
    const newY = obj.yVals.map((val) => val * 70 * pageGridIncrement);
    return { xVals: newX, yVals: newY };
  };

  /**
   * One Bresenham walk along a line's major axis, one cell at a time, stepping the minor axis when the error says so.
   *
   * @param {number} startA - Start on the major axis.
   * @param {number} startB - Start on the minor axis.
   * @param {number} endA - End on the major axis (not less than startA).
   * @param {number} majorDelta - Length along the major axis (positive).
   * @param {number} minorDelta - Length along the minor axis (positive).
   * @param {boolean} sameSign - Whether both axes move the same way (the minor axis then steps +1, else -1).
   * @param {boolean} strict - Keep the minor axis while the error is below 0 (x-dominant) rather than at most 0.
   * @returns {number[][]} The cells as [major, minor] pairs, the start included.
   */
  const walkMajorAxis = function (startA, startB, endA, majorDelta, minorDelta, sameSign, strict) {
    const cells = [[startA, startB]];
    const minorStep = sameSign ? 1 : -1;
    let a = startA;
    let b = startB;
    let err = 2 * minorDelta - majorDelta;
    while (a < endA) {
      a += 1;
      const keep = strict ? err < 0 : err <= 0;
      if (keep) {
        err += 2 * minorDelta;
      } else {
        b += minorStep;
        err += 2 * (minorDelta - majorDelta);
      }
      cells.push([a, b]);
    }
    return cells;
  };

  /**
   * Rasterises a line AoE onto the grid using Bresenham's algorithm, stepping one cell at a time between the two end
   * cells, then converts the result to pixels. Inputs are in grid units (as returned by convertPtPixels2Units) so the
   * output is the pixel centre of each covered cell.
   *
   * @param {number} x1 - Start x in grid units.
   * @param {number} y1 - Start y in grid units.
   * @param {number} x2 - End x in grid units.
   * @param {number} y2 - End y in grid units.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the cells the line passes through.
   */
  const getLineLocations = function (x1, y1, x2, y2, pageGridIncrement) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dx1 = Math.abs(dx);
    const dy1 = Math.abs(dy);
    const sameSign = (dx < 0 && dy < 0) || (dx > 0 && dy > 0);
    let lineCoords;
    if (dy1 <= dx1) {
      // The line is X-axis dominant, drawn left to right
      const [sx, sy, ex] = dx >= 0 ? [x1, y1, x2] : [x2, y2, x1];
      const cells = walkMajorAxis(sx, sy, ex, dx1, dy1, sameSign, true);
      lineCoords = { xVals: cells.map((c) => c[0]), yVals: cells.map((c) => c[1]) };
    } else {
      // The line is Y-axis dominant, drawn top to bottom
      const [sx, sy, ey] = dy >= 0 ? [x1, y1, y2] : [x2, y2, y1];
      const cells = walkMajorAxis(sy, sx, ey, dy1, dx1, sameSign, false);
      lineCoords = { xVals: cells.map((c) => c[1]), yVals: cells.map((c) => c[0]) };
    }
    return convertLocationsArrUnits2Pixels(lineCoords, pageGridIncrement);
  };

  /**
   * Distance between two points in pixels. By default this is straight-line (Euclidean); with calcType 'PF' it
   * applies Pathfinder diagonal rules (every other diagonal counts 1.5 squares), rounded down to whole scale units
   * and converted back to pixels.
   *
   * @param {{x:number, y:number}} pt1 - First point in pixels.
   * @param {{x:number, y:number}} pt2 - Second point in pixels.
   * @param {string} [calcType='Euclidean'] - 'Euclidean' or 'PF'.
   * @param {number} [gridIncrement=-999] - Page snapping_increment; required for 'PF'.
   * @param {number} [scaleNumber=-999] - Page scale_number (units per cell); required for 'PF'.
   * @returns {number} Distance in pixels.
   */
  const distBetweenPts = function (pt1, pt2, calcType = 'Euclidean', gridIncrement = -999, scaleNumber = -999) {
    let distPx; //distance in Pixels
    let distUnits; //distance in units (gridded maps only)
    if (calcType === 'PF' && gridIncrement !== -999 && scaleNumber !== -999) {
      //using 'Pathfinder' distance rules, where every other diagonal unit counts as 1.5 units.
      //..or using 5e diagonal rules where each diag only counts 1 square.
      //..5e is special due to how t is constructed. We use Euclidean distance to determine if in cone, but we can display in 5e units.
      //Only compatible with gridded maps
      //convert from pixels to units, do the funky pathfinder math, then convert back to pixels
      const dX = (Math.abs(pt1.x - pt2.x) * scaleNumber) / 70 / gridIncrement;
      const dY = (Math.abs(pt1.y - pt2.y) * scaleNumber) / 70 / gridIncrement;
      const maxDelta = Math.max(dX, dY);
      const minDelta = Math.min(dX, dY);
      let minFloor1pt5Delta;
      if (calcType === 'PF') {
        //every other diagonal counts as 1.5 squares
        minFloor1pt5Delta = Math.floor(1.5 * minDelta);
      }

      //convert dist back to pixels
      distUnits = Math.floor((maxDelta - minDelta + minFloor1pt5Delta) / scaleNumber) * scaleNumber;
      distPx = (distUnits * 70 * gridIncrement) / scaleNumber;
      //floor( ( maxDelta-minDelta + minFloor1pt5Delta ) /5  )*5

      //  [[ floor((([[{abs((@{position-x}-@{target|Target|position-x})*5/70),abs((@{position-y}-@{target|Target|position-y})*5/70)}kh1]]-
      //  [[{abs((@{position-x}-@{target|Target|position-x})*5/70),abs((@{position-y}-@{target|Target|position-y})*5/70)}kl1]])+
      //  floor(1.5*([[{abs((@{position-x}-@{target|Target|position-x})*5/70),abs((@{position-y}-@{target|Target|position-y})*5/70)}kl1]])))/5)*5]]
    } else {
      //default Pythagorean theorem
      distPx = Math.sqrt(Math.pow(pt1.x - pt2.x, 2) + Math.pow(pt1.y - pt2.y, 2));
    }

    return distPx;
  };

  /**
   * Calculates the area of a simple polygon with the shoelace formula. Vertices must already be ordered (clockwise or
   * anticlockwise); the polygon is closed automatically.
   *
   * @param {pt[]} vertices - Ordered polygon vertices.
   * @returns {number} Absolute area in square pixels (or the squared units of the input).
   */
  function calcPolygonArea(vertices) {
    //vertices is an array of pts
    //NOTE: vertices must be in clockwise or counter-clockwise order for this to work!!!
    let total = 0;

    for (let i = 0, l = vertices.length; i < l; i++) {
      const addX = vertices[i].x;
      const addY = vertices[i == vertices.length - 1 ? 0 : i + 1].y;
      const subX = vertices[i == vertices.length - 1 ? 0 : i + 1].x;
      const subY = vertices[i].y;

      total += addX * addY * 0.5;
      total -= subX * subY * 0.5;
    }

    return Math.abs(total);
  }

  /**
   * Calculates the overlap area of two axis-aligned rectangles, used to work out how much of a token a grid-cell path
   * covers.
   *
   * @param {pt[]} rect1 - Corners in the order [UL, UR, LR, LL] (as from getCellCoords).
   * @param {pt[]} rect2 - Corners in the same order.
   * @returns {number} Overlap area in square pixels, 0 if they do not overlap.
   */
  const calcRectangleOverlapArea = function (rect1, rect2) {
    //rect 1&2 are arrays of pts [UL, UR, LR, LL], in that order!
    const x_overlap = Math.max(0, Math.min(rect1[1].x, rect2[1].x) - Math.max(rect1[0].x, rect2[0].x));
    const y_overlap = Math.max(0, Math.min(rect1[3].y, rect2[3].y) - Math.max(rect1[0].y, rect2[0].y));
    return x_overlap * y_overlap;
  };

  /**
   * Tests whether two axis-aligned rectangles overlap or touch. Pixel coordinates, y grows downward.
   *
   * @param {{x:number, y:number}} topLeft1 - Upper-left corner of the first rectangle.
   * @param {{x:number, y:number}} bottomRight1 - Lower-right corner of the first rectangle.
   * @param {{x:number, y:number}} topLeft2 - Upper-left corner of the second rectangle.
   * @param {{x:number, y:number}} bottomRight2 - Lower-right corner of the second rectangle.
   * @returns {boolean} True if the rectangles overlap or share an edge.
   */
  const rectanglesOverlap = function (topLeft1, bottomRight1, topLeft2, bottomRight2) {
    if (topLeft1.x > bottomRight2.x || topLeft2.x > bottomRight1.x) {
      return false;
    }
    if (topLeft1.y > bottomRight2.y || topLeft2.y > bottomRight1.y) {
      return false;
    }
    return true;
  };

  //adapted from https://stackoverflow.com/posts/63436180/revisions
  /**
   * Tests whether a point lies inside a polygon using ray casting. Points on a vertex or an edge count as inside.
   * Adapted from https://stackoverflow.com/posts/63436180/revisions.
   *
   * @param {{x:number, y:number}} P - Point to test.
   * @param {{x:number, y:number}[]} polygon - Polygon vertices in order (closing vertex optional).
   * @returns {boolean} True if inside or on the boundary.
   */
  const isPointInPolygon = function (P, polygon) {
    let inside = false;
    for (let i = polygon.length - 1, j = 0; j < polygon.length; i = j, j++) {
      const verdict = edgeVerdict(P, polygon[i], polygon[j]);
      if (verdict === 'on') return true;
      if (verdict === 'cross') inside = !inside;
    }
    return inside;
  };

  //*******************************************************************************************************************************
  /* The following is an alternative to the isPointInPolygon function, which appears to be more sensitive to floating point errors
  //*******************************************************************************************************************************
  *
  *       
  *       
  *       
  *       
  */
  //
  /**
   * Squares a number.
   *
   * @param {number} x - Value to square.
   * @returns {number} x * x.
   */
  function sqr(x) {
    return x * x;
  }
  /**
   * Squared Euclidean distance between two points (avoids a square root).
   *
   * @param {{x:number, y:number}} v - First point.
   * @param {{x:number, y:number}} w - Second point.
   * @returns {number} Squared distance.
   */
  function distSquared(v, w) {
    return sqr(v.x - w.x) + sqr(v.y - w.y);
  }
  /**
   * Squared distance from a point to the nearest point on a line segment.
   *
   * @param {{x:number, y:number}} P - Point to test.
   * @param {{x:number, y:number}} endPt1 - First end of the segment.
   * @param {{x:number, y:number}} endPt2 - Second end of the segment.
   * @returns {number} Squared distance to the segment.
   */
  function distToSegmentSquared(P, endPt1, endPt2) {
    const l2 = distSquared(endPt1, endPt2);
    if (l2 === 0) return distSquared(P, endPt1);
    let t = ((P.x - endPt1.x) * (endPt2.x - endPt1.x) + (P.y - endPt1.y) * (endPt2.y - endPt1.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return distSquared(P, { x: endPt1.x + t * (endPt2.x - endPt1.x), y: endPt1.y + t * (endPt2.y - endPt1.y) });
  }
  /**
   * Distance from a point to the nearest point on a line segment.
   *
   * @param {{x:number, y:number}} P - Point to test.
   * @param {{x:number, y:number}} endPt1 - First end of the segment.
   * @param {{x:number, y:number}} endPt2 - Second end of the segment.
   * @returns {number} Distance to the segment.
   */
  function distToSegment(P, endPt1, endPt2) {
    return Math.sqrt(distToSegmentSquared(P, endPt1, endPt2));
  }
  /**
   * Tests whether a point is inside a wall polygon, treating anything within 0.1px of an edge as inside. More
   * tolerant of floating-point error than isPointInPolygon alone.
   *
   * @param {{x:number, y:number}} P - Point to test, in pixels.
   * @param {{x:number, y:number}[]} polygon - Closed polygon (first vertex repeated at the end).
   * @returns {boolean} True if on an edge or inside.
   */
  const isPointInWall = function (P, polygon) {
    //first, look for cases where P lies on one of line segments of the polygon
    for (let i = 0; i < polygon.length - 1; i += 1) {
      const a = polygon[i];
      const b = polygon[i + 1];

      if (distToSegment(P, a, b) < 0.1) {
        return true;
      }
    }
    //If not on a line segment, use normal algorithm
    return isPointInPolygon(P, polygon);
  };

  /** Whether p lies between a and b, inclusive, in either order. */
  const between = (p, a, b) => (p >= a && p <= b) || (p <= a && p >= b);

  /**
   * How a point relates to one polygon edge A-B for the ray-casting test: on the edge (or a corner), crossed by the
   * point's ray, or neither. A ray through a vertex is treated as passing a little lower.
   *
   * @param {{x:number, y:number}} P - The point.
   * @param {{x:number, y:number}} A - Edge start.
   * @param {{x:number, y:number}} B - Edge end.
   * @returns {string} 'on', 'cross' or 'none'.
   */
  const edgeVerdict = function (P, A, B) {
    // corner cases
    if ((P.x === A.x && P.y === A.y) || (P.x === B.x && P.y === B.y)) return 'on';
    if (A.y === B.y && P.y === A.y && between(P.x, A.x, B.x)) return 'on';
    // only edges whose vertical range holds P count, less the "ray passes a vertex" cases
    if (!between(P.y, A.y, B.y)) return 'none';
    if ((P.y === A.y && B.y >= A.y) || (P.y === B.y && A.y >= B.y)) return 'none';
    // calc cross product `PA X PB`, P lays on left side of AB if c > 0
    const c = (A.x - P.x) * (B.y - P.y) - (B.x - P.x) * (A.y - P.y);
    if (c === 0) return 'on';
    return A.y < B.y === c > 0 ? 'cross' : 'none';
  };

  /**
   * Tests whether a point lies within a cone AoE. Angles are in degrees, 0 = straight up, increasing clockwise;
   * distances in pixels. A 3% tolerance is applied to the radius, and a point at the origin always counts as inside.
   * For flat (5e) cones the limit is the straight outer edge rather than the arc.
   *
   * @param {{x:number, y:number}} p - Point to test.
   * @param {{x:number, y:number}} oPt - Cone origin.
   * @param {object} cone - rad (length in pixels), coneDirection (centre-line bearing in degrees), coneWidth (full
   *   angle in degrees) and isFlatCone (true for a 5e-style triangular cone).
   * @returns {boolean} True if the point is inside the cone.
   */
  const isPointInCone = function (p, oPt, cone) {
    const { rad, coneDirection, coneWidth, isFlatCone } = cone;
    const deg2rad = Math.PI / 180;
    const startAngle = deg2rad * Math.floor(normalizeTo360deg(coneDirection - coneWidth / 2)); //round down to nearest degree to account for flotaing pt errors
    let endAngle = deg2rad * Math.ceil(normalizeTo360deg(coneDirection + coneWidth / 2)); //round down to nearest degree to account for flotaing pt errors
    const centerAngle = deg2rad * normalizeTo360deg(coneDirection);
    let criticalDist;

    //special case: Angle calcs will fail when the pt to check is same as origin point - count this as in the cone.
    if (Math.round(p.x) === Math.round(oPt.x) && Math.round(p.y) === Math.round(oPt.y)) {
      return true;
    }

    // Calculate polar co-ordinates
    const polarRadius = distBetweenPts(oPt, p);
    const pAngle = bearingRadians(oPt, p); //the angle between the cone origin and the test pt

    //2nd test angle: Add 360deg to pAngle (to handle cases where startAngle is a negative value and endAngle is positive)
    const pAngle360 = pAngle + 360 * deg2rad;
    if (endAngle < startAngle) {
      endAngle = endAngle + 360 * deg2rad;
    }

    if (isFlatCone) {
      //for 5e-style cones. Basically a triangle (no rounded outer face)
      //angle between the point and the cone's centre line, the short way round (e.g. 350deg and 10deg are 20deg apart)
      const diff = Math.abs(pAngle - centerAngle);
      const dTheta = Math.min(diff, 2 * Math.PI - diff);
      criticalDist = rad / Math.cos(dTheta);
    } else {
      //compare to full radius cone
      criticalDist = rad;
    }

    const err = 1.03;
    //test pAngle and pAngle360 against start/end Angles
    //        (pAngle360*err >= startAngle) && (pAngle360 <= endAngle*err) && (polarRadius <= criticalDist*err) ) {
    return (
      (pAngle >= startAngle && pAngle <= endAngle && polarRadius <= criticalDist * err) ||
      (pAngle360 >= startAngle && pAngle360 <= endAngle && polarRadius <= criticalDist * err)
    );
  };

  // Returns intersection of two line segments.
  /**
   * Finds the point where two line segments cross, used to clip grid cells against AoE edges.
   *
   * @param {{x:number, y:number}} p0 - Segment 1 start.
   * @param {{x:number, y:number}} p1 - Segment 1 end.
   * @param {{x:number, y:number}} p2 - Segment 2 start.
   * @param {{x:number, y:number}} p3 - Segment 2 end.
   * @returns {{x:number, y:number}|null} The intersection, or null if the segments do not cross (parallel or
   *   overlapping segments also give null).
   */
  const getIntersectionPt = function (p0, p1, p2, p3) {
    const s1_x = p1.x - p0.x;
    const s1_y = p1.y - p0.y;
    const s2_x = p3.x - p2.x;
    const s2_y = p3.y - p2.y;

    const s = (-s1_y * (p0.x - p2.x) + s1_x * (p0.y - p2.y)) / (-s2_x * s1_y + s1_x * s2_y);
    const t = (s2_x * (p0.y - p2.y) - s2_y * (p0.x - p2.x)) / (-s2_x * s1_y + s1_x * s2_y);

    if (s >= 0 && s <= 1 && t >= 0 && t <= 1) {
      // intersection at one point
      return { x: p0.x + t * s1_x, y: p0.y + t * s1_y };
    }
    // No intersection
    return null;
  };

  /**
   * Projects the end of a cone side from the origin at a given angle and length, rounded to whole pixels. Angle in
   * radians, 0 = straight up, increasing clockwise (Roll20 y grows downward).
   *
   * @param {{x:number, y:number}} oPt - Cone origin in pixels.
   * @param {number} rad - Length in pixels.
   * @param {number} theta - Bearing in radians.
   * @returns {pt} The end point.
   */
  const getConeEndPt = function (oPt, rad, theta) {
    const deg2rad = Math.PI / 180;
    //change in "normal" polar coord conversion due to 0deg being straight up and positive Y being "down"
    const x = Math.round(oPt.x + rad * Math.sin(theta));
    const y = Math.round(oPt.y + rad * Math.cos(theta + deg2rad * 180));
    return new pt(x, y);
  };

  /**
   * Returns the three vertices of a cone: the origin and the ends of its two sides. For a 5e cone the sides are
   * lengthened by z so the flat outer edge sits at the right distance.
   *
   * @param {string} aoeType - AoE type; '5econe' uses the flat-cone geometry.
   * @param {pt} oPt - Cone origin in pixels.
   * @param {number} coneDirection - Centre-line bearing in degrees (0 = up, clockwise).
   * @param {number} coneWidth - Full cone angle in degrees.
   * @param {number} rad - Cone length in pixels.
   * @param {number} z - Extra side length in pixels for 5e cones (0 otherwise).
   * @returns {pt[]} [origin, trailing-side end, leading-side end].
   */
  const getConeEndPts2 = function (aoeType, oPt, coneDirection, coneWidth, rad, z) {
    const deg2rad = Math.PI / 180;
    coneDirection = normalizeTo360deg(coneDirection);
    const th1 = deg2rad * (coneDirection - coneWidth / 2); //angle of trailing cone side
    const th2 = deg2rad * (coneDirection + coneWidth / 2); //angle of leading cone side
    const sideLength = aoeType === '5econe' ? rad + z : rad; //a 5e cone's sides reach past rad to its flat end
    return [oPt, getConeEndPt(oPt, sideLength, th1), getConeEndPt(oPt, sideLength, th2)];
  };

  /**
   * Projects a 5e cone side end relative to a local origin at (rad, rad), for building the cone outline path inside
   * its own bounding box. Not rounded. Angle in radians, 0 = straight up, clockwise.
   *
   * @param {number} rad - Side length in pixels; also the local origin offset.
   * @param {number} theta - Bearing in radians.
   * @returns {pt} The end point in path-local pixel coordinates.
   */
  const get5eConePathPt = function (rad, theta) {
    const deg2rad = Math.PI / 180;
    //change in "normal" polar coord conversion due to 0deg being straight up and positive Y being "down"
    const x = rad + rad * Math.sin(theta);
    const y = rad + rad * Math.cos(theta + deg2rad * 180);
    return new pt(x, y);
  };

  //clockwise ordering of corner points of cell
  /**
   * Returns the corners of a rectangle centred on (i, j), in clockwise order starting at the upper-left, with the
   * first corner repeated to close the shape. Used for grid cells and token footprints.
   *
   * @param {number} i - Centre x in pixels.
   * @param {number} j - Centre y in pixels.
   * @param {number} width - Width in pixels.
   * @param {number} [height=-999] - Height in pixels; defaults to width (a square).
   * @returns {pt[]} [UL, UR, LR, LL, UL].
   */
  const getCellCoords = function (i, j, width, height = -999) {
    if (height === -999) {
      height = width;
    }
    const ptUL = new pt(i - width / 2, j - height / 2);
    const ptUR = new pt(i + width / 2, j - height / 2);
    const ptLR = new pt(i + width / 2, j + height / 2);
    const ptLL = new pt(i - width / 2, j + height / 2);
    const ptUL2 = new pt(i - width / 2, j - height / 2);

    const points = [ptUL, ptUR, ptLR, ptLL, ptUL2]; //note the repeat of ptUL to close the cell
    return points;
  };

  //returns the grid corner that is the farthest away from the origin pt
  /**
   * Returns whichever of the given points is farthest (Euclidean) from the origin. Used for Pathfinder distance
   * checks on grid cells.
   *
   * @param {{x:number, y:number}} oPt - Origin point.
   * @param {pt[]} cornerPts - Candidate points (e.g. a cell's corners).
   * @returns {pt} The farthest point.
   */
  const getFarthestCorner = function (oPt, cornerPts) {
    let maxDist = -999999;
    let farthestPt;
    cornerPts.forEach((pt) => {
      const d = distBetweenPts(oPt, pt);
      if (d > maxDist) {
        maxDist = d;
        farthestPt = pt;
      }
    });
    return farthestPt;
  };

  /**
   * Appends a point to an array only if no point with the same x and y is already there. Mutates arr.
   *
   * @param {{x:number, y:number}[]} arr - Array to add to.
   * @param {{x:number, y:number}} obj - Point to add.
   * @returns {number} 1 if added, 0 if it was a duplicate.
   */
  const pushUniquePtToArray = function (arr, obj) {
    const index = arr.findIndex((e) => e.x === obj.x && e.y === obj.y);
    if (index === -1) {
      arr.push(obj);
      return 1;
    } else {
      return 0;
    }
  };

  /**
   * Appends a value to an array only if it is not already present (strict equality). Mutates arr.
   *
   * @param {Array} arr - Array to add to.
   * @param {*} element - Value to add.
   * @returns {number} 1 if added, 0 if it was a duplicate.
   */
  const pushUniqueElementToArray = function (arr, element) {
    const index = arr.indexOf(element);
    if (index === -1) {
      arr.push(element);
      return 1;
    } else {
      return 0;
    }
  };

  /**
   * Orders Roll20 path IDs by the distance of each path's centre from a point, nearest first. IDs of paths that no
   * longer exist are dropped.
   *
   * @param {string[]} pathsArr - Roll20 path object IDs.
   * @param {{x:number, y:number}} oPt - Reference point in pixels.
   * @returns {string[]} The surviving IDs, sorted by distance.
   */
  const sortPathsByDistanceToOrigin = function (pathsArr, oPt) {
    let tempPath;
    let tempPt;
    let dist;

    //populate temp array of objects with pathIDs & dist
    const pathDistID = [];
    pathsArr.forEach((pathID) => {
      tempPath = getObj('path', pathID);
      if (!tempPath) {
        return; //path no longer exists
      }
      tempPt = new pt(tempPath.get('left'), tempPath.get('top'));
      dist = distBetweenPts(tempPt, oPt);
      pathDistID.push({ id: pathID, dist: dist });
    });

    //sort temp array by dist
    pathDistID.sort((a, b) => a.dist - b.dist);

    //copy the sorted xy coords to a return array
    const retArr = pathDistID.map((e) => e.id);
    return retArr;
  };

  /**
   * Sorts points by angle around their centroid so they form a non-self-intersecting polygon (needed before
   * calcPolygonArea). Uses atan2 ascending, which is clockwise on screen because Roll20 y grows downward.
   *
   * @param {{x:number, y:number}[]} ptsArr - Points to sort.
   * @returns {{x:number, y:number}[]} New array of plain {x, y} objects in clockwise order.
   */
  const sortPtsClockwise = function (ptsArr) {
    const center = ptsArr.reduce(
      (acc, { x, y }) => {
        acc.x += x / ptsArr.length;
        acc.y += y / ptsArr.length;
        return acc;
      },
      { x: 0, y: 0 },
    );

    // Add an angle property to each point using tan(angle) = y/x
    const angles = ptsArr.map(({ x, y }) => {
      return { x, y, angle: (Math.atan2(y - center.y, x - center.x) * 180) / Math.PI };
    });

    // Sort your points by angle
    angles.sort((a, b) => a.angle - b.angle);

    //copy the sorted xy coords to a return array
    const retArr = angles.map((pt) => {
      return { x: pt.x, y: pt.y };
    });
    return retArr;
  };

  /**
   * Finds the grid-cell centre nearest to a point, searching only centres within one cell (70 * pageGridIncrement px)
   * on each axis.
   *
   * @param {{x:number, y:number}} testPt - Point in pixels.
   * @param {pt[]} ptArray - Candidate grid-cell centres in pixels.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {pt|undefined} The nearest centre, or undefined if none is within one cell.
   */
  const getClosestGridPt = function (testPt, ptArray, pageGridIncrement) {
    //first, filter out points in the master array that are farther than 1 unit away
    const arr = ptArray.filter((pt) => {
      if (
        pt.x <= testPt.x + 70 * pageGridIncrement &&
        pt.x >= testPt.x - 70 * pageGridIncrement &&
        pt.y <= testPt.y + 70 * pageGridIncrement &&
        pt.y >= testPt.y - 70 * pageGridIncrement
      ) {
        return true;
      }
    });

    let minDist = 99999;
    let d, idx;
    arr.forEach((pt, i) => {
      d = distBetweenPts(pt, testPt);
      if (d < minDist) {
        minDist = d;
        idx = i;
      }
    });
    return arr[idx];
  };

  //function taken from https://stackoverflow.com/questions/37224912/circle-line-segment-collision/37225895
  /**
   * Finds where a line segment crosses a circle's circumference. Adapted from
   * https://stackoverflow.com/questions/37224912/circle-line-segment-collision/37225895.
   *
   * @param {{x:number, y:number}} pt1 - Segment start.
   * @param {{x:number, y:number}} pt2 - Segment end.
   * @param {{x:number, y:number}} centerPt - Circle centre.
   * @param {number} rad - Circle radius (same units as the points).
   * @returns {{x:number, y:number}[]} Zero, one or two intersection points lying on the segment.
   */
  const getLineCircleIntersections = function (pt1, pt2, centerPt, rad) {
    let b, c, d, u1, u2, ret, retP1, retP2, v1, v2;

    const circle = {
      radius: rad,
      center: centerPt,
    };

    const line = {
      p1: pt1,
      p2: pt2,
    };

    v1 = {};
    v2 = {};
    v1.x = line.p2.x - line.p1.x;
    v1.y = line.p2.y - line.p1.y;
    v2.x = line.p1.x - circle.center.x;
    v2.y = line.p1.y - circle.center.y;
    b = v1.x * v2.x + v1.y * v2.y;
    c = 2 * (v1.x * v1.x + v1.y * v1.y);
    b *= -2;
    d = Math.sqrt(b * b - 2 * c * (v2.x * v2.x + v2.y * v2.y - circle.radius * circle.radius));
    if (Number.isNaN(d)) {
      // no intercept
      return [];
    }
    u1 = (b - d) / c; // these represent the unit distance of point one and two on the line
    u2 = (b + d) / c;
    retP1 = {}; // return points
    retP2 = {};
    ret = []; // return array
    if (u1 <= 1 && u1 >= 0) {
      // add point if on the line segment
      retP1.x = line.p1.x + v1.x * u1;
      retP1.y = line.p1.y + v1.y * u1;
      ret[0] = retP1;
    }
    if (u2 <= 1 && u2 >= 0) {
      // second add point if on the line segment
      retP2.x = line.p1.x + v1.x * u2;
      retP2.y = line.p1.y + v1.y * u2;
      ret[ret.length] = retP2;
    }
    return ret;
  };

  /**
   * Tests whether a point is within a circle, flooring the distance to the nearest pixel to absorb floating-point
   * error.
   *
   * @param {{x:number, y:number}} pt - Point to test, in pixels.
   * @param {{x:number, y:number}} centerPt - Circle centre, in pixels.
   * @param {number} rad - Radius in pixels.
   * @returns {boolean} True if inside or on the circle.
   */
  const isPointInCircle = function (pt, centerPt, rad) {
    const d = Math.floor(distBetweenPts(pt, centerPt)); //rounded down to nearest pixel to account for floating point errors
    return d <= rad;
  };

  /**
   * Grid-cell bounds of a search box: the centres of the cells nearest its two corners.
   *
   * @param {pt} minPt - Upper-left corner of the box, in pixels.
   * @param {pt} maxPt - Lower-right corner of the box, in pixels.
   * @param {pt[]} pageGridCenters - Every grid-cell centre on the page.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{minX:number, maxX:number, minY:number, maxY:number}} Centre coordinates of the outermost cells.
   */
  const getGridBounds = function (minPt, maxPt, pageGridCenters, pageGridIncrement) {
    return {
      minX: getClosestGridPt(minPt, pageGridCenters, pageGridIncrement).x,
      maxX: getClosestGridPt(maxPt, pageGridCenters, pageGridIncrement).x,
      minY: getClosestGridPt(minPt, pageGridCenters, pageGridIncrement).y,
      maxY: getClosestGridPt(maxPt, pageGridCenters, pageGridIncrement).y,
    };
  };

  /**
   * Grid-cell bounds of the box around an AoE origin, widened by the origin offset on each axis so it covers the whole
   * AoE (circles, squares and cones).
   *
   * @param {pt} oPt - AoE origin (already including any offset from the token centre).
   * @param {number} radX - Horizontal half-size of the AoE, in pixels.
   * @param {number} radY - Vertical half-size of the AoE, in pixels.
   * @param {number} offsetX - Horizontal origin offset, in pixels.
   * @param {number} offsetY - Vertical origin offset, in pixels.
   * @param {pt[]} pageGridCenters - Every grid-cell centre on the page.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{minX:number, maxX:number, minY:number, maxY:number}} Centre coordinates of the outermost cells.
   */
  const getOriginGridBounds = function (oPt, radX, radY, offsetX, offsetY, pageGridCenters, pageGridIncrement) {
    const searchX = radX + Math.abs(offsetX || 0);
    const searchY = radY + Math.abs(offsetY || 0);
    return getGridBounds(
      new pt(oPt.x - searchX, oPt.y - searchY),
      new pt(oPt.x + searchX, oPt.y + searchY),
      pageGridCenters,
      pageGridIncrement,
    );
  };

  /**
   * Works out which grid cells inside the given bounds an AoE covers. This is the shared engine behind the circle,
   * square, wall and cone shapes, which differ only in the tests they pass in:
   *  - a cell whose four corners are all inside is kept;
   *  - otherwise the points where the AoE's edge crosses each side of the cell (top, right, bottom, left) are added to
   *    the cell, plus any AoE vertices inside the cell. With fewer than two such points the cell is dropped (unless
   *    keepUncrossed keeps it); otherwise the cell is clipped to the AoE and kept if the covered area is at least
   *    minGridArea of a cell.
   *
   * @param {object} shape - The AoE's tests.
   * @param {function(pt):boolean} shape.isCornerInside - Whether a cell corner is inside the AoE.
   * @param {function(pt):boolean} [shape.isPointInside=shape.isCornerInside] - Whether a clipped point is kept.
   * @param {function(pt, pt):pt[]} shape.edgeCrossings - Where the AoE's edge crosses the cell side from a to b.
   *   (called with the side index as a third argument).
   * @param {pt[]} [shape.vertices=[]] - AoE corner points to add when they fall inside a cell.
   * @param {function(pt[]):boolean} [shape.keepUncrossed] - For a partly covered cell with fewer than two crossing
   *   points: return true to keep it anyway (gets the cell's corner points). Used for circles smaller than a cell.
   * @param {pt} [shape.farFrom] - If given, each cell records its corner farthest from this point (PF distances).
   * @param {{minX:number, maxX:number, minY:number, maxY:number}} bounds - Centres of the outermost cells to test.
   * @param {number} minGridArea - Minimum covered fraction of a cell (0-1).
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{center:pt, farthestCorner:(pt|undefined)}[]} The covered cells.
   */
  const getCoveredCells = function (shape, bounds, minGridArea, pageGridIncrement) {
    const cellSize = 70 * pageGridIncrement;
    const minArea = minGridArea * 70 * 70 * pageGridIncrement * pageGridIncrement;
    const covered = [];

    //columns, then rows, as the shapes always did (the order of the returned cells is kept)
    for (let i = bounds.minX; i <= bounds.maxX; i = i + cellSize) {
      for (let j = bounds.minY; j <= bounds.maxY; j = j + cellSize) {
        const corners = getCellCoords(i, j, cellSize); //[UL, UR, LR, LL, UL] (UL repeated to close the cell)
        const cell = {
          center: new pt(i, j),
          farthestCorner: shape.farFrom ? getFarthestCorner(shape.farFrom, corners) : undefined,
        };

        if (isCellCovered(shape, corners, minArea)) {
          covered.push(cell);
        }
      }
    }
    return covered;
  };

  /**
   * Whether the AoE covers a cell: wholly, or enough of it (the cell clipped to the AoE has at least minArea). A cell
   * the AoE crosses fewer than twice is kept only when shape.keepUncrossed says so.
   *
   * @param {object} shape - As for getCoveredCells.
   * @param {pt[]} corners - The cell's corners [UL, UR, LR, LL, UL].
   * @param {number} minArea - The area in pixels that must be covered.
   * @returns {boolean} True when the cell is covered.
   */
  const isCellCovered = function (shape, corners, minArea) {
    if (corners.slice(0, 4).every((c) => shape.isCornerInside(c))) {
      return true; //fully inside
    }
    //partly covered (or not at all): collect the AoE edge crossings on each side of the cell
    let points = corners.slice();
    let numAddedPts = 0;
    for (let side = 0; side < 4; side++) {
      const sideCrossings = [];
      shape.edgeCrossings(corners[side], corners[side + 1], side).forEach((p) => {
        if (p) pushUniquePtToArray(sideCrossings, p);
      });
      sideCrossings.forEach((p) => points.push(p));
      numAddedPts += sideCrossings.length;
    }
    //and the AoE's own corners that sit inside this cell
    (shape.vertices || []).forEach((v) => {
      if (isPointInPolygon(v, corners)) {
        numAddedPts += pushUniquePtToArray(points, v); //1 if added, 0 if already there
      }
    });
    points = sortPtsClockwise(points);
    if (numAddedPts < 2) {
      //must have two crossing points to calculate an area
      return Boolean(shape.keepUncrossed?.(corners));
    }
    //clip the cell to the AoE, then measure what is left
    const isPointInside = shape.isPointInside || shape.isCornerInside;
    points = sortPtsClockwise(points.filter((p) => isPointInside(p)));
    return calcPolygonArea(points) >= minArea;
  };

  /**
   * Crossing points of the cell side a-b with each of the given straight AoE edges.
   *
   * @param {pt} a - Start of the cell side.
   * @param {pt} b - End of the cell side.
   * @param {pt[][]} edges - AoE edges as [start, end] pairs.
   * @returns {Array<pt|null>} One entry per edge (null where they don't cross).
   */
  const getSegmentCrossings = function (a, b, edges) {
    return edges.map(([p, q]) => getIntersectionPt(a, b, p, q));
  };

  /**
   * Turns a list of covered cells into the {xVals, yVals} lists of cell centres that the path drawing uses.
   *
   * @param {{center:pt}[]} cells - Covered cells, in order.
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the cells.
   */
  const cellsToCoords = function (cells) {
    return {
      xVals: cells.map((c) => c.center.x),
      yVals: cells.map((c) => c.center.y),
    };
  };

  /**
   * Works out which grid cells a circle AoE covers. Cells fully inside are kept; partly covered cells are clipped to
   * the circle and kept if the covered area is at least minGridArea of a cell. A circle smaller than a cell that sits
   * inside it keeps that cell. For 'PFcircle', cells must also pass a Pathfinder distance check (cell centre, or
   * farthest corner if forceIntersection). All values in pixels.
   *
   * @param {object} area - The page: pageGridCenters (every grid-cell centre), pageGridIncrement, pageScaleNumber (for
   *   PF distances), and offsetX and offsetY (the origin's offset from the token centre, which widens the search box).
   * @param {object} circle - aoeType ('circle' or 'PFcircle'), minGridArea (minimum covered fraction of a cell, 0-1),
   *   rad (radius in pixels) and forceIntersection (for 'PFcircle', test the farthest corner instead of the centre).
   * @param {pt} oPt - Circle centre.
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
   */
  const getCircleLocations = function (area, circle, oPt) {
    const { pageGridCenters, pageGridIncrement, pageScaleNumber, offsetX, offsetY } = area;
    const { aoeType, minGridArea, rad, forceIntersection } = circle;
    const cellArea = 70 * 70 * pageGridIncrement * pageGridIncrement;
    const bounds = getOriginGridBounds(oPt, rad, rad, offsetX, offsetY, pageGridCenters, pageGridIncrement);
    let cells = getCoveredCells(
      {
        isCornerInside: (p) => isPointInCircle(p, oPt, rad),
        edgeCrossings: (a, b) => getLineCircleIntersections(a, b, oPt, rad),
        //a circle smaller than a cell can sit inside it without crossing an edge: keep that cell if enough is covered
        keepUncrossed: (corners) =>
          oPt.x - rad >= corners[0].x &&
          oPt.x + rad <= corners[2].x &&
          oPt.y - rad >= corners[0].y &&
          oPt.y + rad <= corners[2].y &&
          Math.PI * rad * rad >= minGridArea * cellArea,
        farFrom: oPt,
      },
      bounds,
      minGridArea,
      pageGridIncrement,
    );

    if (aoeType === 'PFcircle') {
      //one last check to see if the grid square satisfies PF-style distance rules (every other diag counts as 2sq)
      cells = cells.filter((c) => {
        const testPt = forceIntersection ? c.farthestCorner : c.center;
        return distBetweenPts(oPt, testPt, 'PF', pageGridIncrement, pageScaleNumber) <= rad;
      });
    }
    return cellsToCoords(cells);
  };

  /**
   * Works out which grid cells a wall AoE (a rotated rectangle from getWallParams) covers. Cells fully inside are
   * kept; partly covered cells are clipped against the wall polygon and kept if the covered area is at least
   * minGridArea of a cell. All values in pixels.
   *
   * @param {pt[]} pageGridCenters - Every grid-cell centre on the page.
   * @param {number} minGridArea - Minimum covered fraction of a cell (0-1).
   * @param {object} wallParams - From getWallParams: corners pt1-pt4 and extreme points pMinX, pMaxX, pMinY, pMaxY.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
   */
  const getWallLocations = function (pageGridCenters, minGridArea, wallParams, pageGridIncrement) {
    const wallAoEPolygon = [wallParams.pt1, wallParams.pt2, wallParams.pt3, wallParams.pt4, wallParams.pt1];
    const wallEdges = [0, 1, 2, 3].map((k) => [wallAoEPolygon[k], wallAoEPolygon[k + 1]]);
    const bounds = {
      minX: getClosestGridPt(wallParams.pMinX, pageGridCenters, pageGridIncrement).x,
      maxX: getClosestGridPt(wallParams.pMaxX, pageGridCenters, pageGridIncrement).x,
      minY: getClosestGridPt(wallParams.pMinY, pageGridCenters, pageGridIncrement).y,
      maxY: getClosestGridPt(wallParams.pMaxY, pageGridCenters, pageGridIncrement).y,
    };
    const cells = getCoveredCells(
      {
        isCornerInside: (p) => isPointInPolygon(p, wallAoEPolygon),
        isPointInside: (p) => isPointInWall(p, wallAoEPolygon), //tolerant of floating-point error on the edges
        edgeCrossings: (a, b) => getSegmentCrossings(a, b, wallEdges),
        vertices: wallAoEPolygon.slice(0, 4),
      },
      bounds,
      minGridArea,
      pageGridIncrement,
    );
    return cellsToCoords(cells);
  };

  /**
   * Works out which grid cells a square AoE covers. The square is centred on the origin with half-width rad, widened
   * by the offsets on each side. Cells fully inside are kept; partly covered cells are clipped and kept if the
   * covered area is at least minGridArea of a cell. All values in pixels.
   *
   * @param {pt[]} pageGridCenters - Every grid-cell centre on the page.
   * @param {number} minGridArea - Minimum covered fraction of a cell (0-1).
   * @param {pt} oPt - Square centre.
   * @param {number} rad - Half the side length in pixels.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @param {number} offsetX - Horizontal widening, in pixels (also widens the search box).
   * @param {number} offsetY - Vertical widening, in pixels.
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
   */
  const getSquareLocations = function (pageGridCenters, minGridArea, oPt, rad, pageGridIncrement, offsetX, offsetY) {
    const squareAoEPolygon = [
      new pt(oPt.x - rad - offsetX, oPt.y - rad - offsetY),
      new pt(oPt.x + rad + offsetX, oPt.y - rad - offsetY),
      new pt(oPt.x + rad + offsetX, oPt.y + rad + offsetY),
      new pt(oPt.x - rad - offsetX, oPt.y + rad + offsetY),
      new pt(oPt.x - rad - offsetX, oPt.y - rad - offsetY),
    ];
    //a horizontal cell side can only cross the square's vertical edges, and a vertical side its horizontal edges
    const verticalEdges = [
      [squareAoEPolygon[1], squareAoEPolygon[2]],
      [squareAoEPolygon[3], squareAoEPolygon[4]],
    ];
    const horizontalEdges = [
      [squareAoEPolygon[0], squareAoEPolygon[1]],
      [squareAoEPolygon[2], squareAoEPolygon[3]],
    ];
    const bounds = getOriginGridBounds(oPt, rad, rad, offsetX, offsetY, pageGridCenters, pageGridIncrement);
    const cells = getCoveredCells(
      {
        isCornerInside: (p) => isPointInPolygon(p, squareAoEPolygon),
        edgeCrossings: (a, b, side) => getSegmentCrossings(a, b, side % 2 === 0 ? verticalEdges : horizontalEdges),
        vertices: squareAoEPolygon.slice(0, 4),
      },
      bounds,
      minGridArea,
      pageGridIncrement,
    );
    return cellsToCoords(cells);
  };

  /**
   * Works out which grid cells a cone covers. Supports 'cone' (round-ended), '5econe' (flat-ended triangle, 53deg)
   * and 'PFcone' (round-ended, then filtered by Pathfinder distance to each cell's farthest corner). Cells fully
   * inside are kept; partly covered cells are clipped to the cone and kept if the covered area is at least
   * minGridArea of a cell. All values in pixels.
   *
   * @param {object} area - The page, as for getCircleLocations.
   * @param {object} cone - aoeType ('cone', '5econe' or 'PFcone'), minGridArea (minimum covered fraction of a cell,
   *   0-1), coneDirection (centre-line bearing in degrees, 0 = up, clockwise), coneWidth (full angle in degrees) and
   *   rad (length in pixels).
   * @param {pt} oPt - Cone origin.
   * @param {{width:number, height:number}} oSize - Origin token size in pixels (pads the search box for round cones).
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
   */
  const getConeLocations = function (area, cone, oPt, oSize) {
    const { pageGridCenters, pageGridIncrement, pageScaleNumber, offsetX, offsetY } = area;
    const { aoeType, minGridArea, coneDirection, coneWidth, rad } = cone;
    const isFlatCone = aoeType === '5econe';
    let bbRadX;
    let bbRadY;
    let coneEndPts; //[origin, trailing-side end, leading-side end]

    if (isFlatCone) {
      const z = rad / (2 * Math.sin(Math.atan(0.5))) - rad;
      coneEndPts = getConeEndPts2(aoeType, oPt, coneDirection, coneWidth, rad, z);
      const sizeX = Math.max(
        Math.abs(coneEndPts[0].x - coneEndPts[1].x),
        Math.abs(coneEndPts[1].x - coneEndPts[2].x),
        Math.abs(coneEndPts[2].x - coneEndPts[0].x),
      );
      const sizeY = Math.max(
        Math.abs(coneEndPts[0].y - coneEndPts[1].y),
        Math.abs(coneEndPts[1].y - coneEndPts[2].y),
        Math.abs(coneEndPts[2].y - coneEndPts[0].y),
      );
      //Extend the bounding box by 1.5 times
      bbRadX = Math.ceil((sizeX * 1.5) / (70 * pageGridIncrement)) * 70 * pageGridIncrement;
      bbRadY = Math.ceil((sizeY * 1.5) / (70 * pageGridIncrement)) * 70 * pageGridIncrement;
    } else {
      coneEndPts = getConeEndPts2(aoeType, oPt, coneDirection, coneWidth, rad, 0);
      bbRadX = rad + oSize.width / 2;
      bbRadY = rad + oSize.height / 2;
    }

    const inCone = (p) => isPointInCone(p, oPt, { rad, coneDirection, coneWidth, isFlatCone });
    const coneSides = [
      [oPt, coneEndPts[1]],
      [oPt, coneEndPts[2]],
    ];
    const flatEnd = [[coneEndPts[1], coneEndPts[2]]];

    //where a cell side crosses the cone: its two straight sides, then the flat end (5e) or the arc (round cones)
    const edgeCrossings = (a, b) => {
      const crossings = getSegmentCrossings(a, b, coneSides);
      if (isFlatCone) {
        return crossings.concat(getSegmentCrossings(a, b, flatEnd));
      }
      if (coneWidth !== 360) {
        return crossings.concat(getLineCircleIntersections(a, b, oPt, rad).filter(inCone));
      }
      return crossings; //a full circle has no arc ends to clip against
    };

    const bounds = getOriginGridBounds(oPt, bbRadX, bbRadY, offsetX, offsetY, pageGridCenters, pageGridIncrement);
    let cells = getCoveredCells(
      { isCornerInside: inCone, edgeCrossings, vertices: coneEndPts, farFrom: oPt },
      bounds,
      minGridArea,
      pageGridIncrement,
    );

    if (aoeType === 'PFcone') {
      //one last check to see if the grid square satisfies PF-style distance rules (every other diag counts as 2sq)
      cells = cells.filter(
        (c) => distBetweenPts(oPt, c.farthestCorner, 'PF', pageGridIncrement, pageScaleNumber) <= rad,
      );
    }
    return cellsToCoords(cells);
  };

  //The following finds the intersection of the control line with the origin token (always thru center of token)
  //      then finds the closest possiblePt (corners or faces) to that intersection pt
  /**
   * Where the line from a point to a box's centre crosses the box's edge. The sides are tried left, right, top,
   * bottom, and the last crossing found wins.
   *
   * @param {{x:number, y:number}} cPt - The point.
   * @param {number} minX - Left edge.
   * @param {number} minY - Top edge.
   * @param {number} maxX - Right edge.
   * @param {number} maxY - Bottom edge.
   * @returns {{x:number, y:number}|undefined} The crossing; the point itself when it is the centre.
   */
  const boxCrossing = function (cPt, minX, minY, maxX, maxY) {
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    // edge case when finding midpoint intersection: m = 0/0 = NaN
    if (cPt.x === midX && cPt.y === midY) {
      return { x: cPt.x, y: cPt.y };
    }
    const m = (midY - cPt.y) / (midX - cPt.x);
    const inX = (x) => minX <= x && x <= maxX;
    const inY = (y) => minY <= y && y <= maxY;
    const candidates = [
      cPt.x <= midX && { x: minX, y: m * (minX - cPt.x) + cPt.y }, // "left" side
      cPt.x >= midX && { x: maxX, y: m * (maxX - cPt.x) + cPt.y }, // "right" side
      cPt.y <= midY && { x: (minY - cPt.y) / m + cPt.x, y: minY }, // "top" side
      cPt.y >= midY && { x: (maxY - cPt.y) / m + cPt.x, y: maxY }, // "bottom" side
    ];
    return candidates.findLast((c) => c && inX(c.x) && inY(c.y));
  };

  /**
   * For 'nearest' origin modes: finds where the line from the control point to the token's centre crosses the token's
   * bounding box, then returns the candidate origin point closest to that crossing. Pixels.
   *
   * @param {{x:number, y:number}} cPt - Control point.
   * @param {number} minX - Left edge of the origin token.
   * @param {number} minY - Top edge of the origin token.
   * @param {number} maxX - Right edge of the origin token.
   * @param {number} maxY - Bottom edge of the origin token.
   * @param {{x:number, y:number}[]} possiblePts - Candidate origins (from getPossibleOriginPts).
   * @returns {{x:number, y:number}} The chosen origin point.
   */
  const getNearestOriginPt = function (cPt, minX, minY, maxX, maxY, possiblePts) {
    //no edge crossing found (floating-point edge case): use the control point
    const intersectPt = boxCrossing(cPt, minX, minY, maxX, maxY) || { x: cPt.x, y: cPt.y };

    //Now, find the nearest "possiblePt" to this intersection pt
    let minDist = 99999;
    let nearestPt;
    possiblePts.forEach((possible, i) => {
      const dist = distBetweenPts(intersectPt, possible);
      if (dist < minDist || i === 0) {
        nearestPt = possible;
        minDist = dist;
      }
    });
    return nearestPt;
  };

  /**
   * Lists candidate origin points around the edge of a token: its grid corners, plus half-cell face midpoints when
   * allowFaces is true. Pixels.
   *
   * @param {{x:number, y:number}} oPt - Token centre.
   * @param {number} height - Token height in pixels.
   * @param {number} width - Token width in pixels.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @param {boolean} [allowFaces=false] - Also include points every half cell.
   * @returns {{x:number, y:number}[]} Unique edge points sorted clockwise.
   */
  const getPossibleOriginPts = function (oPt, height, width, pageGridIncrement, allowFaces = false) {
    //gets all the corner points and 1/2 grid width faces around an origin pt
    let allPts = [];

    let incr;
    if (allowFaces) {
      incr = 35 * pageGridIncrement;
    } else {
      incr = 70 * pageGridIncrement;
    }

    for (let i = oPt.x - width / 2; i <= oPt.x + width / 2; i += incr) {
      pushUniquePtToArray(allPts, { x: i, y: oPt.y - height / 2 });
      pushUniquePtToArray(allPts, { x: i, y: oPt.y + height / 2 });
    }
    for (let j = oPt.y - height / 2; j <= oPt.y + height / 2; j += incr) {
      pushUniquePtToArray(allPts, { x: oPt.x - width / 2, y: j });
      pushUniquePtToArray(allPts, { x: oPt.x + width / 2, y: j });
    }
    //sort the points clockwise
    allPts = sortPtsClockwise(allPts);
    return allPts;
  };

  // ————— UTILITIES —————

  /** A problem to tell the person who sent the command, word for word: thrown on purpose, so no stack trace is logged. */
  class ChatError extends Error {}

  /**
   * Checks whether a value is a finite number (excludes NaN, Infinity and numeric strings).
   *
   * @param {*} value - Value to test.
   * @returns {boolean} True if value is a finite number.
   */
  const isNumber = function isNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
  };

  //Jukebox function taken from Kurt J.'s Scriptcards script'
  /**
   * Starts playing the jukebox track with the given title. Whispers an error to chat if no such track exists.
   * Adapted from Kurt J.'s ScriptCards script.
   *
   * @param {string} trackname - Title of the Roll20 jukebox track.
   * @param {string} whisperString - Whisper prefix (e.g. '/w gm') used for the error message.
   */
  const playJukeboxTrack = function (trackname, whisperString) {
    const track = findObjs({ type: 'jukeboxtrack', title: trackname })[0];
    if (track) {
      track.set('softstop', false);
      track.set('playing', true);
    } else {
      sayError(whisperString, tr('errors.jukebox', { name: trackname }));
    }
  };

  /**
   * Adds a custom entry to, or removes a SmartAoE entry from, the Campaign turn order and writes it back to Campaign().
   * Added turns are inserted directly after the current turn and, when linked, tagged with a smartaoeid so they can
   * be removed when the control token is deleted.
   *
   * @param {string} operation - 'add' or 'remove'; anything else is a no-op.
   * @param {string} turnName - Custom name shown in the turn tracker (add only).
   * @param {number|string} turnValue - Initial turn value 'pr' (add only).
   * @param {string} turnFormula - Turn tracker formula applied each round (add only).
   * @param {string} controlTokID - Control token id stored as smartaoeid (add) or used to find the turn to remove
   *   (remove).
   * @param {string} pageID - Page id stored on the turn entry (add only).
   * @param {boolean} [linkToToken=true] - Whether to tag the added turn with smartaoeid so it is removed with the
   *   control token.
   */
  const modifyTurnTracker = function (
    operation,
    turnName,
    turnValue,
    turnFormula,
    controlTokID,
    pageID,
    linkToToken = true,
  ) {
    let turnOrder;
    if (Campaign().get('turnorder') !== '') {
      turnOrder = JSON.parse(Campaign().get('turnorder'));
    } else {
      turnOrder = [];
    }

    switch (operation) {
      case 'add': {
        //Add custom turn immediately after the current turn.
        //      NOTE: we add an additional parameter "smartaoeid". This is to allow removal of the turn when the controlTok is deleted
        //      We could have used the normal "id" parameter, but the turn tracker won't allow us to override the name if we do so. Defaulting to the name of the controlTok rather than the AoE effect name
        let newTurn;
        if (linkToToken) {
          newTurn = {
            id: '-1',
            pr: turnValue,
            custom: turnName,
            _pageid: pageID,
            formula: turnFormula,
            smartaoeid: controlTokID,
          };
        } else {
          newTurn = { id: '-1', pr: turnValue, custom: turnName, _pageid: pageID, formula: turnFormula };
        }
        turnOrder.splice(1, 0, newTurn);
        Campaign().set('turnorder', JSON.stringify(turnOrder));
        break;
      }
      case 'remove': {
        const turnIndex = turnOrder.findIndex((t) => t.smartaoeid === controlTokID);
        if (turnIndex > -1) {
          turnOrder.splice(turnIndex, 1);
          Campaign().set('turnorder', JSON.stringify(turnOrder));
        }
        break;
      }
    }
  };

  /**
   * Splits text wherever a run of whitespace is followed by a flag such as `--`, dropping the whitespace and the flag.
   * The same as `text.split(/\s+--/)`, without the regex's backtracking on long runs of spaces.
   *
   * @param {string} text - Text to split.
   * @param {string} flag - Flag that starts each new part, e.g. '--' or '--args'.
   * @returns {string[]} The parts, the first being any text before the first flag.
   */
  const splitBeforeFlag = function (text, flag) {
    const parts = [];
    let start = 0;
    let at = text.indexOf(flag);
    while (at !== -1) {
      let space = at;
      while (space > start && /\s/.test(text[space - 1])) {
        space -= 1;
      }
      if (space < at) {
        parts.push(text.slice(start, space));
        start = at + flag.length;
        at = text.indexOf(flag, start);
      } else {
        at = text.indexOf(flag, at + 1);
      }
    }
    parts.push(text.slice(start));
    return parts;
  };

  /**
   * Replaces each `{{…}}` on one line with its contents padded by a space, as `replaceAll(/\{\{(.*?)\}\}/g, ' $1 ')`
   * does, without the regex's backtracking.
   *
   * @param {string} text - Text such as a !smartaoe command.
   * @returns {string} The text with the double braces taken away.
   */
  const unwrapDoubleBraces = function (text) {
    let out = '';
    let pos = 0;
    let open = text.indexOf('{{');
    while (open !== -1) {
      const close = text.indexOf('}}', open + 2);
      if (close === -1) {
        break;
      }
      const newline = text.indexOf('\n', open + 2);
      if (newline !== -1 && newline < close) {
        open = text.indexOf('{{', open + 1);
        continue;
      }
      out += `${text.slice(pos, open)} ${text.slice(open + 2, close)} `;
      pos = close + 2;
      open = text.indexOf('{{', pos);
    }
    return out + text.slice(pos);
  };

  /**
   * The size of a page's grid squares, in units of 70 pixels. A page with no grid has a snapping_increment of 0; it is
   * treated as having 70 pixel squares, because stepping across it 0 pixels at a time would never end.
   *
   * @param {object} page - Roll20 page.
   * @returns {number} The snapping increment, always more than 0.
   */
  const gridIncrementOf = function (page) {
    const increment = Number(page.get('snapping_increment'));
    return increment > 0 ? increment : 1;
  };

  // ————— AOE LINKS (STATE) —————

  /**
   * Expands a hex colour (#rgb, #rgba, #rrggbb or #rrggbbaa) to the full 8-digit #rrggbbaa form.
   *
   * @param {string} htmlstring - Hex colour string, with or without '#'.
   * @param {string} [defaultAlpha='ff'] - Alpha to append when the input has none.
   * @returns {string} Colour in '#rrggbbaa' form (other lengths are returned unchanged with '#').
   */
  const toFullColor = function (htmlstring, defaultAlpha = 'ff') {
    let s = htmlstring.toLowerCase().replaceAll(/[^0-9a-f]/g, ''); //strip every non-hex character (was the first only)
    switch (s.length) {
      case 3:
        s = `${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}${defaultAlpha}`;
        break;
      case 4:
        s = `${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
        break;
      case 6:
        s = `${s}${defaultAlpha}`;
        break;
    }
    return `#${s}`;
  };

  /**
   * Empties SmartAoE's links: every AoE in the campaign is unlinked (paths and control tokens are left on the board).
   * Used on first install, when the stored schema is unknown, and by !smartclearcache.
   */
  const resetLinks = function () {
    const old = state[scriptName] || {};
    state[scriptName] = {
      version: schemaVersion,
      links: [],
    };
    //the GM's settings and one-off notices are not part of the links, so they survive a reset
    if (old.config) state[scriptName].config = old.config;
    if (old.notices) state[scriptName].notices = old.notices;
  };

  /**
   * Writes recalculated path ids, origin index and bounding box back to an existing AoE link in state.
   *
   * @param {number} linkIndex - Index of the link in state[scriptName].links.
   * @param {string[]} pathIDs - Ids of the AoE's current Roll20 paths (copied).
   * @param {number} originIndex - Index into the link's originPts of the active origin.
   * @param {pt[]} boundingBox - Corner points [UL, UR, LR, LL] of the affected grid area.
   */
  const updateAoELink = function (linkIndex, pathIDs, originIndex, boundingBox) {
    //clear old paths from memory

    state[scriptName].links[linkIndex].pathIDs = pathIDs.map((x) => x);
    state[scriptName].links[linkIndex].originIndex = originIndex;
    state[scriptName].links[linkIndex].boundingBox = boundingBox;
  };

  /** The link keys copied unchanged from the options, in the order they are stored (saved state keeps this order). */
  const LINK_KEYS_HEAD = [
    'controlTokName',
    'aoeType',
    'coneWidth',
    'aoeFloat',
    'instant',
    'forceIntersection',
    'aoeColor',
    'aoeOutlineColor',
    'gridColor',
    'radius',
    'wallWidth',
    'fxType',
    'minGridArea',
    'minTokArea',
    'pageID',
    'originTokID',
    'controlTokID',
  ];
  const LINK_KEYS_TAIL = [
    'saveFormula',
    'saveName',
    'ignoreAttr',
    'ignoreVal',
    'DC',
    'noSave',
    'damageBar',
    'autoApply',
    'damageFormula1',
    'damageFormula2',
    'damageBase1',
    'damageBase2',
    'damageType1',
    'damageType2',
    'rollDamage1',
    'rollDamage2',
    'damageSaveRule',
    'resistanceRule',
    'vulnerableRule',
    'immunityRule',
    'resistAttrs',
    'vulnerableAttrs',
    'immunityAttrs',
    'conditionPass',
    'conditionFail',
    'zeroHPmarker',
    'removeAtZero',
    'hideNames',
    'spawnSound',
    'moveSound',
    'triggerSound',
    'deleteSound',
    'cardParameters',
    'whisperString',
    'whisperAll',
    'whisperResults',
    'outlineOnly',
    'aoeLayer',
    'casterCondition',
    'casterConditionOnFail',
    'affectsCaster',
    'blockedBy',
  ];

  /**
   * Creates a new AoE link record from the parsed !smartaoe options and saves it to state[scriptName].links.
   * Also records the zero-HP markers via rememberZeroHPMarkers.
   *
   * @param {object} o - The AoE options (see options.js), plus controlTokID, originPt (the starting origin, stored
   *   as originPts[0]), originTokID, pathID (the first drawn path), pageID and whisperString.
   * @returns {object} The new link object.
   */
  const makeAoELink = function (o) {
    const link = {};
    LINK_KEYS_HEAD.forEach((key) => {
      link[key] = o[key];
    });
    link.boundingBox = []; //will be array of pts [UL, UR, LR, LL], defined by the min/max x/y of the affected grid squares
    link.originType = o.originType;
    link.originPts = [o.originPt];
    link.originIndex = 0;
    link.pathIDs = [o.pathID];
    LINK_KEYS_TAIL.forEach((key) => {
      link[key] = o[key];
    });

    state[scriptName].links.push(link);
    rememberZeroHPMarkers(o.zeroHPmarker);
    return link;
  };

  //Return object containing arrays of {[linkObj], [indices]} from state object, given tokenID or pathID based on searchType. Returns undefined if none found.
  //normally an AoEControlToken id is passed, but a potential target token_id can also be passed (fromTarget=true) to find all AoE's that overlap the target's square
  /**
   * Finds AoE links in state. Normally matches links whose control or origin token is the given id. With fromTarget,
   * treats the id as a target token and returns the links on its page whose grid squares cover at least minTokArea of
   * the token.
   * Grid-square paths that no longer exist are skipped.
   *
   * @param {string} ID - Control/origin token id, or a target token id when fromTarget is true.
   * @param {boolean} [fromTarget=false] - Search by area overlap with the target token instead of by id.
   * @returns {{links:object[], indices:number[]}|undefined} Matching links and their indices in state, or undefined
   *   if none are found.
   */
  const getAoELinks = function (ID, fromTarget = false) {
    const linkObjs = [];
    const indices = [];

    if (fromTarget) {
      const tok = getObj('graphic', ID);
      if (!tok) {
        return undefined;
      }
      const tokX = tok.get('left');
      const tokY = tok.get('top');
      const tokWidth = tok.get('width');
      const tokHeight = tok.get('height');
      const tokArea = tokWidth * tokHeight;
      const tokCorners = getCellCoords(tokX, tokY, tokWidth, tokHeight);
      const pageID = tok.get('_pageid');
      const page = getObj('page', pageID);
      if (!page) {
        return undefined;
      }
      const pageGridIncrement = gridIncrementOf(page);

      state[scriptName].links.forEach((link, index) => {
        if (link.pageID === pageID) {
          let totalOverlapArea = 0;
          (link.pathIDs || []).forEach((pid) => {
            const path = getObj('path', pid);

            //skip paths that no longer exist (deleted by hand, page copied, etc.). A stale AoE used to
            //throw "Cannot read properties of undefined (reading 'get')" and break every Trigger-Target
            //only check grid squares, not the outer AoE boundary path
            if (path && path.get('width') * path.get('height') <= 4900 * pageGridIncrement) {
              const gridSq = getCellCoords(path.get('left'), path.get('top'), path.get('width'), path.get('height'));
              const overlapArea = calcRectangleOverlapArea(gridSq, tokCorners);
              totalOverlapArea += overlapArea;
            }
          });
          if (totalOverlapArea >= link.minTokArea * tokArea) {
            linkObjs.push(link);
            indices.push(index);
          }
        }
      });
    } else {
      state[scriptName].links.forEach((link, index) => {
        if (link.controlTokID === ID || link.originTokID === ID) {
          linkObjs.push(link);
          indices.push(index);
        }
      });
    }

    if (linkObjs.length > 0) {
      const retVal = {
        links: linkObjs,
        indices: indices,
      };
      return retVal;
    } else {
      return undefined;
    }
  };

  // ————— TOKENS & PATHS —————

  /**
   * Shows the requested side of a multi-sided control token: a 1-based number, or a non-number for a random side.
   * -999 (no --controlTokSide) leaves the token as it is.
   *
   * @param {object} baseObj - The token's properties (currentSide and imgsrc are set).
   * @param {number|string} currentSideNew - The side asked for.
   * @param {string} whisperString - Whisper prefix for the error.
   * @returns {boolean} False when the token has no such side (the reason is whispered).
   */
  const chooseSide = function (baseObj, currentSideNew, whisperString) {
    if (!Object.hasOwn(baseObj, 'sides')) {
      return true;
    }
    const sidesArr = baseObj['sides'].split('|');
    if (currentSideNew === -999 || sidesArr[0] === '') {
      return true;
    }
    //check for random side; currentSide is 1-based for the user
    const side = Number.isNaN(Number(currentSideNew))
      ? randomInteger(sidesArr.length) - 1
      : Number.parseInt(currentSideNew) - 1;
    //set the current side, if it exists (was "> 0 ||", which let any number through and failed on a missing side)
    if (side < 0 || side > sidesArr.length - 1) {
      sayError(whisperString, tr('errors.noControlSide', { side: side + 1, count: sidesArr.length }));
      return false;
    }
    baseObj['currentSide'] = side;
    baseObj['imgsrc'] = getCleanImgsrc(sidesArr[side]); //URL of the image
    return true;
  };

  /**
   * Creates one or two control tokens on the objects layer from a default-token JSON, at the given position and size,
   * optionally setting tooltip and side.
   * Whispers an error and returns early if the image is not in a Roll20 library or the requested side is invalid.
   *
   * @param {object} spawn - What to create:
   * @param {string} spawn.who - Player name used in error whispers.
   * @param {string} spawn.tokenJSON - Default token JSON of the control token character.
   * @param {string} spawn.pageID - Page to create the token(s) on.
   * @param {number} spawn.spawnX - Left (centre x) in pixels.
   * @param {number} spawn.spawnY - Top (centre y) in pixels.
   * @param {number} spawn.size - Width and height in pixels.
   * @param {string} spawn.controlledby - Comma-separated player ids that control the token.
   * @param {boolean} spawn.isDrawing - Whether the token is marked as a drawing.
   * @param {number|string} spawn.currentSideNew - 1-based side to show, a non-number for a random side, or -999 to
   *   leave unchanged.
   * @param {string} spawn.tooltip - Tooltip text; '' for none.
   * @param {number} [spawn.numSpawns=1] - Number of tokens to create (1 or 2).
   * @returns {Promise<object[]|undefined>} The created Roll20 graphic (token) objects, or undefined on error.
   */
  const spawnTokenAtXY = async function ({
    who,
    tokenJSON,
    pageID,
    spawnX,
    spawnY,
    size,
    controlledby,
    isDrawing,
    currentSideNew,
    tooltip,
    numSpawns = 1,
  }) {
    let controlTok;
    let controlTok2;
    const controlToks = [];
    const whisperString = `/w "${who}"`;

    try {
      const baseObj = JSON.parse(tokenJSON);

      //set token properties
      baseObj.pageid = pageID;
      baseObj.left = spawnX;
      baseObj.top = spawnY;
      baseObj.width = size;
      baseObj.height = size;
      baseObj.controlledby = controlledby;
      baseObj.isdrawing = isDrawing;
      baseObj.layer = 'objects';

      if (tooltip !== '') {
        baseObj.tooltip = tooltip;
        baseObj.show_tooltip = true;
      }

      baseObj.imgsrc = getCleanImgsrc(baseObj.imgsrc); //ensure that we're using the thumb.png

      //image must exist in personal Roll20 image library
      if (baseObj.imgsrc === undefined) {
        sayError(whisperString, tr('errors.noImage', { name: baseObj.name }));
        return;
      }

      if (!chooseSide(baseObj, currentSideNew, whisperString)) {
        return; //(previously returned an unrelated shared variable)
      }

      controlTok = await createObj('graphic', baseObj);
      controlToks.push(controlTok);
      if (numSpawns === 2) {
        controlTok2 = await createObj('graphic', baseObj);
        controlToks.push(controlTok2);
      }
      return controlToks;
    } catch (err) {
      sayError(whisperString, tr('errors.unexpected', { message: err.message }));
    }
  };

  /**
   * Builds the Roll20 path JSON for a D&D 5e flat cone (a triangle from the origin), adding invisible corner points
   * so the path's bounding box stays square and centred on the origin.
   *
   * @param {number} rad - Cone length in pixels.
   * @param {number} z - Extra radius so the cone's far corners fit (rad/(2*sin(atan(0.5))) - rad).
   * @param {number} coneWidth - Cone angle in degrees.
   * @param {number} coneDirection - Direction in degrees (0 = up, clockwise).
   * @returns {string} Path JSON string for createObj('path').
   */
  const build5eCone = function (rad, z, coneWidth, coneDirection) {
    let pointsJSON = '';
    const deg2rad = Math.PI / 180;
    //see above for details of what "z" is

    const ptOrigin = new pt(rad + z, rad + z);
    const ptUL = new pt(0, 0);
    const ptUR = new pt(2 * (rad + z), 0);
    const ptLR = new pt(2 * (rad + z), 2 * (rad + z));
    const ptLL = new pt(0, 2 * (rad + z));

    //normalize rotation to 360deg and find defining angles (converted to radians)

    coneDirection = normalizeTo360deg(coneDirection);

    //define "cone" angles (in degrees)
    const th1 = deg2rad * (coneDirection - coneWidth / 2); //angle of trailing cone side
    const th2 = deg2rad * (coneDirection + coneWidth / 2); //angle of leading cone side

    //a 5e cone is defined by the orgin and two pts
    const pt1 = get5eConePathPt(rad + z, th1);
    const pt2 = get5eConePathPt(rad + z, th2);

    //start path at the origin pt, connect to pts 1&2, then back to origin
    pointsJSON = `[["M",${ptOrigin.x},${ptOrigin.y}],["L",${pt1.x},${pt1.y}],["L",${pt2.x},${pt2.y}],["L",${ptOrigin.x},${ptOrigin.y}],`;
    //add "phantom" single points to path corresponding to the four corners to keep the size computations correct
    pointsJSON =
      pointsJSON +
      `["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}],["M",${ptUR.x},${ptUR.y}],["L",${ptUR.x},${ptUR.y}],["M",${ptLR.x},${ptLR.y}],["L",${ptLR.x},${ptLR.y}],["M",${ptLL.x},${ptLL.y}],["L",${ptLL.x},${ptLL.y}],["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}]]`;

    return pointsJSON;
  };

  /**
   * Converts degrees to radians.
   *
   * @param {number} degrees - Angle in degrees.
   * @returns {number} Angle in radians.
   */
  const degreesToRadians = function (degrees) {
    const pi = Math.PI;
    return degrees * (pi / 180);
  };

  //cx, cy = coordinates of the center of rotation
  /**
   * Rotates a point around a centre by the given angle. Changes the passed point in place and also returns it.
   *
   * @param {number} cX - X of the centre of rotation.
   * @param {number} cY - Y of the centre of rotation.
   * @param {number} angle - Rotation in radians.
   * @param {{x:number, y:number}} p - Point to rotate (changed in place).
   * @returns {{x:number, y:number}} The same, rotated, point.
   */
  const rotatePoint = function (cX, cY, angle, p) {
    let s, c, newX, newY;
    s = Math.sin(angle);
    c = Math.cos(angle);

    // translate point back to origin:
    p.x -= cX;
    p.y -= cY;

    // rotate point
    newX = p.x * c - p.y * s;
    newY = p.x * s + p.y * c;

    // translate point back:
    p.x = newX + cX;
    p.y = newY + cY;

    return p;
  };

  /**
   * Works out the geometry of a rectangular wall AoE that runs from the origin towards the control token: its rotated
   * corners, centre, circumscribing box size, extreme points, and a slightly enlarged polygon for hit tests.
   *
   * @param {pt} originPtPx - Wall origin in pixels.
   * @param {pt} controlPtPx - Control token position in pixels; sets the wall angle (and length when variable).
   * @param {number|string} radius - Wall length in pixels, or 'variable' to use the origin-to-control distance.
   * @param {number} wallWidth - Wall thickness in pixels.
   * @returns {object} {width, angle, radius, pt1..pt4, pMinX, pMaxX, pMinY, pMaxY, pCenter, widthBB, heightBB,
   *   expandedPolygon}.
   */
  const getWallParams = function (originPtPx, controlPtPx, radius, wallWidth) {
    let rad = radius;
    if (radius === 'variable') {
      rad = distBetweenPts(originPtPx, controlPtPx);
    }

    const wallAngle = getAngle2ControlToken(originPtPx, controlPtPx);
    const wallAngleRad = degreesToRadians(wallAngle);

    //get map coords of wall boundary, rotated around the originPt
    //first, get unrotated rectangle corner and center points
    const pt1_0 = new pt(originPtPx.x, originPtPx.y - wallWidth / 2);
    const pt2_0 = new pt(originPtPx.x + rad, originPtPx.y - wallWidth / 2);
    const pt3_0 = new pt(originPtPx.x + rad, originPtPx.y + wallWidth / 2);
    const pt4_0 = new pt(originPtPx.x, originPtPx.y + wallWidth / 2);
    const pCenter_0 = new pt(originPtPx.x + rad / 2, originPtPx.y);

    //then rotate these points around the originPt
    const pt1 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt1_0);
    const pt2 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt2_0);
    const pt3 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt3_0);
    const pt4 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt4_0);
    const pCenter = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pCenter_0);

    //now, get dimensions of the rectangle circumscribing the rotated wall rectangle
    const minX = Math.min(pt1.x, pt2.x, pt3.x, pt4.x);
    const maxX = Math.max(pt1.x, pt2.x, pt3.x, pt4.x);
    const minY = Math.min(pt1.y, pt2.y, pt3.y, pt4.y);
    const maxY = Math.max(pt1.y, pt2.y, pt3.y, pt4.y);
    const widthBB = maxX - minX;
    const heightBB = maxY - minY;

    //find pts with minX, maxX, minY, MaxY
    const ptsArr = [pt1, pt2, pt3, pt4];
    const pMinX = ptsArr.reduce(function (prev, curr) {
      return prev.x < curr.x ? prev : curr;
    }, pt1);
    const pMaxX = ptsArr.reduce(function (prev, curr) {
      return prev.x > curr.x ? prev : curr;
    }, pt1);
    const pMinY = ptsArr.reduce(function (prev, curr) {
      return prev.y < curr.y ? prev : curr;
    }, pt1);
    const pMaxY = ptsArr.reduce(function (prev, curr) {
      return prev.y > curr.y ? prev : curr;
    }, pt1);

    //here we are going to create a new polygon that is s (10px) wider on each side.
    //      This is to help overcome the floating point error issues with the isPointInPolygon function
    const s = 10;
    let tempPt1 = { x: pt1_0.x - s, y: pt1_0.y - s };
    let tempPt2 = { x: pt2_0.x + s, y: pt2_0.y - s };
    let tempPt3 = { x: pt3_0.x + s, y: pt3_0.y + s };
    let tempPt4 = { x: pt4_0.x - s, y: pt4_0.y + s };
    tempPt1 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt1);
    tempPt2 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt2);
    tempPt3 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt3);
    tempPt4 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt4);
    const expandedPolygon = [tempPt1, tempPt2, tempPt3, tempPt4, tempPt1];

    return {
      width: wallWidth,
      angle: wallAngle,
      radius: rad,
      pt1: pt1, //the corner pts
      pt2: pt2,
      pt3: pt3,
      pt4: pt4,
      pMinX: pMinX, //corner pt with smallest X value
      pMaxX: pMaxX, //corner pt with largest X value
      pMinY: pMinY, //corner pt with smallest Y value
      pMaxY: pMaxY, //corner pt with largest Y value
      pCenter: pCenter, //the geometric center of the rotated wall
      widthBB: widthBB, //the width of the rectangle circumscribing the wall
      heightBB: heightBB, //the height of the rectangle circumscribing the wall
      expandedPolygon: expandedPolygon, //a rectangle that is s (10px) wider on each side. This polygon is rotated already
    };
  };

  //The bounding box of the path will be a square with side lengths equal to the diagonal of the wall rectangle
  /**
   * Builds the Roll20 path JSON for a wall: a closed rectangle through the four corner points from getWallParams.
   *
   * @param {object} wallParams - Result of getWallParams (uses pt1..pt4).
   * @returns {string} Path JSON string for createObj('path').
   */
  const buildWallPath = function (wallParams) {
    const pt1 = wallParams.pt1;
    const pt2 = wallParams.pt2;
    const pt3 = wallParams.pt3;
    const pt4 = wallParams.pt4;
    //Full rectangle (5 pts - wraps back around to pt1 again)
    const wallPointsJSON = `[["M",${pt1.x},${pt1.y}],["L",${pt2.x},${pt2.y}],["L",${pt3.x},${pt3.y}],["L",${pt4.x},${pt4.y}],["L",${pt1.x},${pt1.y}]]`;

    return wallPointsJSON;
  };

  /**
   * Builds the Roll20 path JSON for a closed square with sides of 2*rad, starting at the local origin (0,0).
   *
   * @param {number} rad - Half the side length in pixels.
   * @returns {string} Path JSON string for createObj('path').
   */
  const buildSquarePath = function (rad) {
    const ptUL = new pt(0, 0);
    const ptUR = new pt(2 * rad, 0);
    const ptLR = new pt(2 * rad, 2 * rad);
    const ptLL = new pt(0, 2 * rad);

    //Full square
    const squarePointsJSON = `[["M",${ptUL.x},${ptUL.y}],["L",${ptUR.x},${ptUR.y}],["L",${ptLR.x},${ptLR.y}],["L",${ptLL.x},${ptLL.y}],["L",${ptUL.x},${ptUL.y}]]`;

    return squarePointsJSON;
  };

  //Circle building portion of function is modified from TheAaron's "dlcircle" script
  /**
   * Builds the Roll20 path JSON for a circle (coneWidth 360) or a round-ended cone of the given angle, inside a 2*rad
   * square. Cones get invisible corner points to keep the bounding box square.
   * Circle code is adapted from TheAaron's dlcircle script.
   *
   * @param {number} rad - Radius in pixels.
   * @param {number} coneWidth - Cone angle in degrees; 360 draws a full circle.
   * @param {number} coneDirection - Cone direction in degrees (0 = up, clockwise); ignored for circles.
   * @returns {string} Path JSON string for createObj('path').
   */
  const buildCirclePath = function (rad, coneWidth, coneDirection) {
    let circlePoints;
    let steps, stepSize;
    const deg2rad = Math.PI / 180;

    steps = Math.min(Math.max(Math.round((Math.PI * 2 * Math.sqrt((2 * rad * rad) / 2)) / 35), 4), 20);

    const at = (theta) => ({ x: Math.cos(theta) * rad, y: Math.sin(theta) * rad });

    if (coneWidth === 360) {
      //Build a full circle
      stepSize = Math.PI / (2 * steps);

      let acc = [[], [], [], []];
      let th = 0;
      _.times(steps + 1, () => {
        const pt = at(th);
        acc[0].push([pt.x, pt.y]);
        acc[1].push([-pt.x, pt.y]);
        acc[2].push([-pt.x, -pt.y]);
        acc[3].push([pt.x, -pt.y]);
        th += stepSize;
      });
      const [first, second, third, fourth] = acc;
      second.reverse();
      fourth.reverse();
      acc = first.concat(second.slice(1), third.slice(1), fourth.slice(1));

      //Some js wizardry from TheAaron with the array map function. I couldn't make it work without returning the outer (1st & last) square brackets
      //So, we will take this string, strip the last "]", then append the grid points to the path
      circlePoints = JSON.stringify(acc.map((v, i) => [i ? 'L' : 'M', rad + v[0], rad + v[1]]));
      circlePoints = circlePoints.substring(0, circlePoints.length - 1);
    } else {
      //build a cone instead
      steps = 50;
      stepSize = deg2rad * (coneWidth / steps);

      const oX = rad;
      const oY = rad;
      let x, y;
      const startAngle = deg2rad * (coneDirection - coneWidth / 2);
      const endAngle = deg2rad * (coneDirection + coneWidth / 2);
      const ptUL = new pt(0, 0);
      const ptUR = new pt(2 * rad, 0);
      const ptLR = new pt(2 * rad, 2 * rad);
      const ptLL = new pt(0, 2 * rad);

      //start path at the origin pt
      circlePoints = `[["M",${oX},${oY}],`;

      //for loop takes into account cumulative floating point precision error
      for (let th = startAngle; th < endAngle + Number.EPSILON * steps; th += stepSize) {
        //change in "normal" polar coord conversion due to 0deg being straight up and positive Y being "down"
        x = oX + oX * Math.sin(th);
        y = oY + oY * Math.cos(th + deg2rad * 180);
        circlePoints = circlePoints + `["L",${x},${y}],`;
      }

      //connect back to the origin pt
      circlePoints = circlePoints + `["L",${oX},${oY}],`;
      //add "phantom" single points to path corresponding to the four corners to keep the size computations correct
      circlePoints =
        circlePoints +
        `["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}],["M",${ptUR.x},${ptUR.y}],["L",${ptUR.x},${ptUR.y}],["M",${ptLR.x},${ptLR.y}],["L",${ptLR.x},${ptLR.y}],["M",${ptLL.x},${ptLL.y}],["L",${ptLL.x},${ptLL.y}],["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}]`;
    }

    return circlePoints + ']';
  };

  /**
   * Removes the Roll20 path objects with the given ids from the board, skipping any that no longer exist. Does not
   * change the link stored in state.
   *
   * @param {string[]} pathIDs - Ids of the paths to remove.
   * @returns {Promise<void>} Resolves once all removals have been requested.
   */
  async function deleteLinkedPaths(pathIDs) {
    //delete the linked paths and clear the pathIDs array from the state object
    //uses its own variable: it used to overwrite the shared "path" that AoE creation was still using
    pathIDs.forEach((pathID) => {
      const oldPath = getObj('path', pathID);
      if (oldPath) {
        oldPath.remove();
      }
    });
  }

  /**
   * Creates a Roll20 path object on the given page with the supplied geometry and styling. Side effect: adds a new
   * path to the tabletop.
   *
   * @param {object} spec - The path:
   * @param {string} spec.pathstring - Roll20 path data (JSON-encoded array of SVG-like commands, e.g.
   *   [["M",x,y],["L",x,y]]).
   * @param {string} spec.pageID - ID of the page to draw on.
   * @param {string} spec.layer - Layer name ('objects', 'map', 'gmlayer', 'walls').
   * @param {string} spec.fillColor - Fill colour (hex or 'transparent').
   * @param {string} spec.strokeColor - Stroke colour (hex or 'transparent').
   * @param {number} spec.strokeWidth - Stroke width in pixels.
   * @param {number} spec.height - Bounding-box height in pixels.
   * @param {number} spec.width - Bounding-box width in pixels.
   * @param {number} spec.left - X of the path centre in pixels.
   * @param {number} spec.top - Y of the path centre in pixels.
   * @returns {object} The created Roll20 path object.
   */
  const createPath = function ({
    pathstring,
    pageID,
    layer,
    fillColor,
    strokeColor,
    strokeWidth,
    height,
    width,
    left,
    top,
  }) {
    const path = createObj('path', {
      pageid: pageID,
      path: pathstring,
      fill: fillColor,
      stroke: strokeColor,
      layer: layer,
      stroke_width: strokeWidth,
      width: width,
      height: height,
      left: left,
      top: top,
    });
    return path;
  };

  // ————— WALLS —————
  // `--blockedBy|walls` stops an AoE at dynamic lighting walls (pathv2 in Jumpgate, path in Legacy, on the walls
  // layer) and at closed doors and windows. Doors and windows are placed by x and -y (y measured upwards), with two
  // handles relative to that point. The wall geometry matches TokenController's.

  const WALL_CURVE_SEGMENTS = 8;
  const WALL_ELLIPSE_SEGMENTS = 16;

  /**
   * Converts points relative to a drawing's bounding box into page pixels, scaling and rotating them about the
   * drawing's centre.
   *
   * @param {number[][]} points - Points in the drawing's own coordinates.
   * @param {object} box - { width, height, cx, cy, scaleX, scaleY, rotation }.
   * @returns {{x:number, y:number}[]} Page points.
   */
  const placeWallPoints = function (points, box) {
    const angle = ((Number(box.rotation) || 0) * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return points.map(([x, y]) => {
      const lx = (x - box.width / 2) * (box.scaleX || 1);
      const ly = (y - box.height / 2) * (box.scaleY || 1);
      return { x: box.cx + lx * cos - ly * sin, y: box.cy + lx * sin + ly * cos };
    });
  };

  /**
   * Parses JSON, returning null when it is not valid.
   *
   * @param {string} text - JSON text.
   * @returns {*} Parsed value, or null.
   */
  const parseWallJson = function (text) {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  /**
   * The outline of a Jumpgate pathv2 in its own coordinates: its points, or a rectangle or ellipse filling its box.
   *
   * @param {string} shape - The pathv2's shape ('rec', 'eli', or anything else for its points).
   * @param {number[][]} local - Its points, moved so the smallest x and y are 0.
   * @param {number} width - Width of its box.
   * @param {number} height - Height of its box.
   * @returns {number[][]} The outline's points.
   */
  const pathv2Ring = function (shape, local, width, height) {
    if (shape === 'rec') {
      return [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
        [0, 0],
      ];
    }
    if (shape === 'eli') {
      const ring = [];
      for (let i = 0; i <= WALL_ELLIPSE_SEGMENTS; i++) {
        const a = (i / WALL_ELLIPSE_SEGMENTS) * Math.PI * 2;
        ring.push([width / 2 + (Math.cos(a) * width) / 2, height / 2 + (Math.sin(a) * height) / 2]);
      }
      return ring;
    }
    return local;
  };

  /**
   * Reads a Jumpgate pathv2 wall (points, shape, x, y, rotation) in page pixels.
   *
   * @param {object} wall - Roll20 pathv2 on the walls layer.
   * @returns {{x:number, y:number}[][]} Its one line, or none when it has fewer than two points.
   */
  const pathv2Lines = function (wall) {
    const raw = (parseWallJson(wall.get('points')) || [])
      .filter((p) => Array.isArray(p) && p.length >= 2)
      .map(([x, y]) => [Number(x), Number(y)]);
    if (raw.length < 2) return [];
    const minX = Math.min(...raw.map((p) => p[0]));
    const minY = Math.min(...raw.map((p) => p[1]));
    const local = raw.map(([x, y]) => [x - minX, y - minY]);
    const width = Math.max(...local.map((p) => p[0]));
    const height = Math.max(...local.map((p) => p[1]));
    const box = {
      width,
      height,
      cx: Number(wall.get('x')) || 0,
      cy: Number(wall.get('y')) || 0,
      rotation: wall.get('rotation'),
    };
    return [placeWallPoints(pathv2Ring(wall.get('shape'), local, width, height), box)];
  };

  /**
   * Samples a Bezier curve at WALL_CURVE_SEGMENTS steps, given its weighted points at each t.
   *
   * @param {Function} weights - t => [[weight, point], ...].
   * @returns {number[][]} The sampled points (not including the start).
   */
  const bezierPoints = function (weights) {
    const points = [];
    for (let i = 1; i <= WALL_CURVE_SEGMENTS; i++) {
      const w = weights(i / WALL_CURVE_SEGMENTS);
      points.push([w.reduce((sum, [k, p]) => sum + k * p[0], 0), w.reduce((sum, [k, p]) => sum + k * p[1], 0)]);
    }
    return points;
  };

  /**
   * The points a Legacy path command adds to the current line: L (or a repeated M) one point, Q and C a sampled curve
   * from the previous point.
   *
   * @param {string} type - The command letter.
   * @param {number[]} n - Its numbers.
   * @param {number[]|undefined} prev - The line's last point.
   * @returns {number[][]} The points to add.
   */
  const commandPoints = function (type, n, prev) {
    if (type === 'L' || type === 'M') {
      return [[n[0], n[1]]];
    }
    if (type === 'Q' && prev) {
      const c = [n[0], n[1]];
      const e = [n[2], n[3]];
      return bezierPoints((t) => [
        [(1 - t) ** 2, prev],
        [2 * (1 - t) * t, c],
        [t * t, e],
      ]);
    }
    if (type === 'C' && prev) {
      const c1 = [n[0], n[1]];
      const c2 = [n[2], n[3]];
      const e = [n[4], n[5]];
      return bezierPoints((t) => [
        [(1 - t) ** 3, prev],
        [3 * (1 - t) ** 2 * t, c1],
        [3 * (1 - t) * t * t, c2],
        [t ** 3, e],
      ]);
    }
    return [];
  };

  /**
   * Reads a Legacy path wall (_path commands M, L, Q and C, placed by left/top and scaled by scaleX/scaleY) in page
   * pixels. An M after anything but another M starts a new line.
   *
   * @param {object} wall - Roll20 path on the walls layer.
   * @param {object} page - Roll20 page (for paths that use mapWidth/mapHeight).
   * @returns {{x:number, y:number}[][]} Its lines.
   */
  const legacyPathLines = function (wall, page) {
    const text = String(wall.get('_path') || '')
      .replaceAll('mapWidth', String((Number(page?.get('width')) || 0) * 70))
      .replaceAll('mapHeight', String((Number(page?.get('height')) || 0) * 70));
    const commands = parseWallJson(text);
    if (!Array.isArray(commands)) return [];
    const lines = [];
    let line = [];
    let prevType = null;
    for (const cmd of commands.filter(Array.isArray)) {
      const [type, ...args] = cmd;
      const n = args.map(Number);
      if (type === 'M' && prevType !== 'M') {
        if (line.length > 0) lines.push(line);
        line = [[n[0], n[1]]];
      } else {
        line.push(...commandPoints(type, n, line.at(-1)));
      }
      prevType = type;
    }
    if (line.length > 0) lines.push(line);
    const box = {
      width: Number(wall.get('width')) || 0,
      height: Number(wall.get('height')) || 0,
      cx: Number(wall.get('left')) || 0,
      cy: Number(wall.get('top')) || 0,
      scaleX: Number(wall.get('scaleX')) || 1,
      scaleY: Number(wall.get('scaleY')) || 1,
      rotation: wall.get('rotation'),
    };
    return lines.map((l) => placeWallPoints(l, box));
  };

  /**
   * Reads the lines of a wall drawing in page pixels: a Jumpgate pathv2 (points, shape, x, y, rotation) or a Legacy
   * path (_path commands M, L, Q and C, placed by left/top and scaled by scaleX/scaleY).
   *
   * @param {object} wall - Roll20 path or pathv2 on the walls layer.
   * @param {object} page - Roll20 page (for Legacy paths that use mapWidth/mapHeight).
   * @returns {{x:number, y:number}[][]} Lines, each a list of points.
   */
  const wallLines = function (wall, page) {
    return wall.get('_type') === 'pathv2' ? pathv2Lines(wall) : legacyPathLines(wall, page);
  };

  /**
   * Returns the segments of every barrier on a page: walls of any kind (wall, one-way, transparent) and closed doors
   * and windows. Open doors and windows let an AoE through.
   *
   * @param {string} pageID - Page id.
   * @returns {{a:{x:number, y:number}, b:{x:number, y:number}}[]} Barrier segments in pixels.
   */
  const getBarrierSegments = function (pageID) {
    const page = getObj('page', pageID);
    const segments = [];
    for (const type of ['pathv2', 'path']) {
      for (const wall of findObjs({ _type: type, _pageid: pageID, layer: 'walls' })) {
        wallLines(wall, page).forEach((line) => {
          for (let i = 1; i < line.length; i++) {
            segments.push({ a: line[i - 1], b: line[i] });
          }
        });
      }
    }
    for (const type of ['door', 'window']) {
      findObjs({ _type: type, _pageid: pageID }).forEach((portal) => {
        const segment = portalSegment(portal);
        if (segment) segments.push(segment);
      });
    }
    return segments;
  };

  /**
   * The segment a closed door or window blocks, between its two handles. Doors and windows are placed by x and -y.
   *
   * @param {object} portal - Roll20 door or window.
   * @returns {{a:{x:number, y:number}, b:{x:number, y:number}}|undefined} The segment, or undefined when it is open
   *   or has no handles.
   */
  const portalSegment = function (portal) {
    if (portal.get('isOpen') === true) return undefined;
    let handles = portal.get('path');
    if (typeof handles === 'string') handles = parseWallJson(handles);
    if (!handles?.handle0 || !handles.handle1) return undefined;
    const x = Number(portal.get('x')) || 0;
    const y = Number(portal.get('y')) || 0;
    const end = (h) => ({ x: x + (Number(h.x) || 0), y: -(y + (Number(h.y) || 0)) });
    return { a: end(handles.handle0), b: end(handles.handle1) };
  };

  /**
   * Returns true when a straight line between two points touches or crosses any barrier.
   *
   * @param {{x:number, y:number}} from - Start point.
   * @param {{x:number, y:number}} to - End point.
   * @param {object[]} segments - From getBarrierSegments.
   * @returns {boolean} True when blocked.
   */
  const isLineBlocked = function (from, to, segments) {
    return segments.some((s) => getIntersectionPt(from, to, s.a, s.b) !== null);
  };

  /**
   * Removes the grid cells an AoE cannot reach past walls and closed doors.
   *
   * 'line' keeps a cell when a straight line from the point of origin reaches it unblocked, as D&D 5e rules it. The
   * cell's centre and four points near its corners are tried, so a cell seen through a doorway counts. 'spread'
   * also lets the effect flow round corners from cell to cell, as the 2014 Fireball does, as long as the distance
   * travelled is no more than the AoE's reach.
   *
   * @param {{xVals:number[], yVals:number[]}} locations - Cell centres from getPathLocations.
   * @param {string} mode - 'line' or 'spread'.
   * @param {pt} originPt - Point of origin, in pixels.
   * @param {pt} casterPt - Centre of the origin token. The origin is nudged 1 px towards it, so an origin on the
   *   caster's edge is not blocked by a wall the caster stands against.
   * @param {string} pageID - Page id.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{xVals:number[], yVals:number[]}} The cells left.
   */
  const filterLocationsByWalls = function (locations, mode, originPt, casterPt, pageID, pageGridIncrement) {
    const segments = getBarrierSegments(pageID);
    if (segments.length === 0 || !locations || locations.xVals.length === 0) return locations;

    const origin = nudgeTowards(originPt, casterPt);
    const half = 35 * pageGridIncrement;
    const inset = half * 0.8;
    const samples = [
      [0, 0],
      [-inset, -inset],
      [inset, -inset],
      [-inset, inset],
      [inset, inset],
    ];
    const cells = locations.xVals.map((x, i) => ({ x, y: locations.yVals[i] }));
    const seen = (c) => samples.some(([dx, dy]) => !isLineBlocked(origin, { x: c.x + dx, y: c.y + dy }, segments));

    const kept = new Set();
    const distance = new Map();
    for (const c of cells.filter(seen)) {
      kept.add(cellKey(c));
      distance.set(cellKey(c), Math.hypot(c.x - origin.x, c.y - origin.y));
    }
    if (mode === 'spread') {
      spreadRoundCorners(cells, { kept, distance }, origin, segments, 2 * half);
    }

    const left = cells.filter((c) => kept.has(cellKey(c)));
    return { xVals: left.map((c) => c.x), yVals: left.map((c) => c.y) };
  };

  /** A cell's key, by its rounded centre. */
  const cellKey = (c) => `${Math.round(c.x)},${Math.round(c.y)}`;

  /** The eight neighbouring cells, as steps in x and y. */
  const NEIGHBOURS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  /**
   * Moves the point of origin 1 px towards the caster's centre, so an origin on the caster's edge is not blocked by a
   * wall the caster stands against.
   *
   * @param {pt} originPt - Point of origin.
   * @param {pt} casterPt - Centre of the origin token.
   * @returns {{x:number, y:number}} The nudged origin.
   */
  const nudgeTowards = function (originPt, casterPt) {
    const toCaster = Math.hypot(casterPt.x - originPt.x, casterPt.y - originPt.y);
    if (toCaster <= 1) {
      return { x: originPt.x, y: originPt.y };
    }
    return {
      x: originPt.x + (casterPt.x - originPt.x) / toCaster,
      y: originPt.y + (casterPt.y - originPt.y) / toCaster,
    };
  };

  /**
   * Lets an effect flow from the cells the origin can see to their neighbours, round corners, as long as the distance
   * travelled is no more than the AoE's reach (its farthest cell).
   *
   * @param {{x:number, y:number}[]} cells - The AoE's cells.
   * @param {{kept: Set<string>, distance: Map<string, number>}} reached - Cells kept so far and how far each is
   *   (both added to).
   * @param {{x:number, y:number}} origin - Point of origin.
   * @param {object[]} segments - From getBarrierSegments.
   * @param {number} step - One cell in pixels.
   */
  const spreadRoundCorners = function (cells, reached, origin, segments, step) {
    const { kept, distance } = reached;
    const reach = Math.max(...cells.map((c) => Math.hypot(c.x - origin.x, c.y - origin.y)));
    const byKey = new Map(cells.map((c) => [cellKey(c), c]));
    const queue = cells.filter((c) => kept.has(cellKey(c)));
    while (queue.length > 0) {
      queue.sort((p, q) => distance.get(cellKey(p)) - distance.get(cellKey(q)));
      const c = queue.shift();
      for (const [dx, dy] of NEIGHBOURS) {
        const next = byKey.get(cellKey({ x: c.x + dx * step, y: c.y + dy * step }));
        if (!next || isLineBlocked(c, next, segments)) continue;
        const d = distance.get(cellKey(c)) + step * Math.hypot(dx, dy);
        const k = cellKey(next);
        if (d <= reach + 1 && (!distance.has(k) || d < distance.get(k))) {
          distance.set(k, d);
          kept.add(k);
          queue.push(next);
        }
      }
    }
  };

  /**
   * Works out the grid cells covered by an AoE link by building the page's grid-cell centres and calling the
   * shape-specific function for link.aoeType (cone types, square, wall, circle types, otherwise line). For a
   * fixed-radius line the control point is first moved to the set length along the same bearing. Pixels throughout.
   *
   * @param {object} link - AoE link from state (aoeType, radius, coneWidth, minGridArea, aoeFloat, forceIntersection,
   *   pageID, ...).
   * @param {object} oTok - Roll20 graphic for the origin token.
   * @param {pt} originPtPx - Origin point.
   * @param {pt} controlPtPx - Control point.
   * @param {object} ctx - offsetX and offsetY (the origin's offset from the token centre), gridIncrement (page
   *   snapping_increment), scale (page scale_number) and wallParams (from getWallParams; needed only for walls).
   * @returns {{xVals:number[], yVals:number[]}|undefined} Pixel centres of the covered cells.
   */
  const getPathLocations = function (link, oTok, originPtPx, controlPtPx, ctx) {
    const page = getObj('page', link.pageID);
    if (!page) {
      return undefined;
    }
    const { offsetX, offsetY, gridIncrement: pageGridIncrement, scale: pageScaleNumber, wallParams } = ctx;
    const pageGridCenters = gridCentres(page, pageGridIncrement);
    const area = { pageGridCenters, pageGridIncrement, pageScaleNumber, offsetX, offsetY };
    const { aoeType, minGridArea } = link;

    switch (aoeType) {
      case '5econe':
      case 'PFcone':
      case 'cone': {
        //use pt in pixels for cones (higher resolution needed)
        const coneDirection = getAngle2ControlToken(originPtPx, controlPtPx);
        const rad = link.radius === 'variable' ? distBetweenPts(originPtPx, controlPtPx) : link.radius;
        const cone = { aoeType, minGridArea, coneDirection, coneWidth: link.coneWidth, rad };
        return getConeLocations(area, cone, originPtPx, { width: oTok.get('width'), height: oTok.get('height') });
      }
      case 'square': {
        let rad = link.radius;
        if (link.radius === 'variable' && !link.aoeFloat) {
          rad = Math.max(Math.abs(originPtPx.x - controlPtPx.x), Math.abs(originPtPx.y - controlPtPx.y));
        }
        return getSquareLocations(pageGridCenters, minGridArea, originPtPx, rad, pageGridIncrement, offsetX, offsetY);
      }
      case 'wall':
        //wallParams were worked out by the caller, radius included
        return getWallLocations(pageGridCenters, minGridArea, wallParams, pageGridIncrement);
      case 'PFcircle':
      case 'circle': {
        let rad = link.radius;
        if (link.radius === 'variable' && !link.aoeFloat) {
          rad = distBetweenPts(originPtPx, controlPtPx);
        }
        const circle = { aoeType, minGridArea, rad, forceIntersection: link.forceIntersection };
        return getCircleLocations(area, circle, originPtPx);
      }
      default:
        // 'line' is the default
        return lineLocations(link, originPtPx, controlPtPx, pageGridIncrement);
    }
  };

  /**
   * Every grid-cell centre on a page and a page's width and height beyond it on each side, in pixels.
   *
   * @param {object} page - Roll20 page.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {pt[]} The centres, column by column.
   */
  const gridCentres = function (page, pageGridIncrement) {
    const pageWidth = page.get('width');
    const pageHeight = page.get('height');
    const centres = [];
    for (let i = 0 - pageWidth; i < 2 * pageWidth * (1 / pageGridIncrement); i++) {
      for (let j = 0 - pageHeight; j < 2 * pageHeight * (1 / pageGridIncrement); j++) {
        centres.push(
          new pt(
            35 * pageGridIncrement + i * 70 * pageGridIncrement,
            35 * pageGridIncrement + j * 70 * pageGridIncrement,
          ),
        );
      }
    }
    return centres;
  };

  /**
   * The cells a line covers. With a fixed length the control point is first moved to that length along the same
   * bearing (the origin stays where it is).
   *
   * @param {object} link - The AoE link (radius).
   * @param {pt} originPtPx - Origin point.
   * @param {pt} controlPtPx - Control point.
   * @param {number} pageGridIncrement - Page snapping_increment.
   * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
   */
  const lineLocations = function (link, originPtPx, controlPtPx, pageGridIncrement) {
    const originPtU = convertPtPixels2Units(originPtPx, pageGridIncrement);
    let endPx = controlPtPx;
    if (link.radius !== 'variable') {
      endPx = getNewControlPt(originPtPx, link.radius, getAngle2ControlToken(originPtPx, controlPtPx));
    }
    const controlPtU = convertPtPixels2Units(endPx, pageGridIncrement);
    return getLineLocations(originPtU.x, originPtU.y, controlPtU.x, controlPtU.y, pageGridIncrement);
  };

  /**
   * Finds the index of a point in an array of points by exact x/y equality.
   * Used to record which candidate origin point an AoE is currently using.
   *
   * @param {pt[]} arr - Array of points to search.
   * @param {pt} pt - Point to look for.
   * @returns {number} Index of the first matching point, or -1 if not found.
   */
  const getIndexFromPtArray = function (arr, pt) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].x === pt.x && arr[i].y === pt.y) {
        return i;
      }
    }
    return -1;
  };

  // ————— MAP UPDATES —————

  /** Floating AoEs of these shapes are centred on the control token rather than the caster. */
  const CENTRED_ON_CONTROL = new Set(['square', 'circle', 'PFcircle']);

  /**
   * Finds where an AoE starts. A floating circle or square starts at its control token. With recalcNearest a cone, or
   * a wall that does not snap to intersections, with --originType|nearest starts at the corner (or face) of the caster
   * nearest the control token; the offset from the caster's centre is then kept in ctx. Without recalcNearest the
   * origin stored in the link is reused.
   *
   * @param {object} link - The AoE link (its originPts and originIndex may be updated).
   * @param {object} oTok - The origin (caster) token.
   * @param {pt} controlPtPx - The control token's centre.
   * @param {boolean} recalcNearest - Whether to pick the origin again.
   * @param {object} ctx - Shared across the links: offsetX, offsetY, gridIncrement and scale (set from the page).
   * @returns {pt} The origin in pixels.
   */
  const findAoEOrigin = function (link, oTok, controlPtPx, recalcNearest, ctx) {
    let originPtPx = new pt(oTok.get('left'), oTok.get('top'));
    if (link.aoeFloat === true && CENTRED_ON_CONTROL.has(link.aoeType)) {
      originPtPx.x = controlPtPx.x;
      originPtPx.y = controlPtPx.y;
    }
    const page = getObj('page', link.pageID);
    if (!page) {
      return originPtPx;
    }
    ctx.gridIncrement = gridIncrementOf(page);
    ctx.scale = page.get('scale_number');
    if (!recalcNearest) {
      //use the originPt found in state object link
      return link.originPts[link.originIndex];
    }
    const nearest =
      /nearest/i.exec(link.originType) &&
      (/cone/i.exec(link.aoeType) || (/wall/i.exec(link.aoeType) && link.forceIntersection === false));
    if (!nearest) {
      link.originPts = [originPtPx];
      link.originIndex = 0;
      return originPtPx;
    }
    const oWidth = oTok.get('width');
    const oHeight = oTok.get('height');
    const possibleOrigins = getPossibleOriginPts(
      originPtPx,
      oHeight,
      oWidth,
      ctx.gridIncrement,
      /face/i.exec(link.originType),
    );
    link.originPts = possibleOrigins.map((x) => x);
    const oX = originPtPx.x;
    const oY = originPtPx.y;
    originPtPx = getNearestOriginPt(
      controlPtPx,
      oX - oWidth / 2,
      oY - oHeight / 2,
      oX + oWidth / 2,
      oY + oHeight / 2,
      possibleOrigins,
    );
    link.originIndex = getIndexFromPtArray(possibleOrigins, originPtPx);
    ctx.offsetX = originPtPx.x - oX;
    ctx.offsetY = originPtPx.y - oY;
    return originPtPx;
  };

  /**
   * The corner points [UL, UR, LR, LL] of the grid squares an AoE covers.
   *
   * @param {{xVals: number[], yVals: number[]}} locations - Centres of the squares.
   * @param {number} gridIncrement - Page snapping increment.
   * @returns {pt[]} The bounding box.
   */
  const boundingBoxOf = function (locations, gridIncrement) {
    const half = 35 * gridIncrement;
    const left = Math.min(...locations.xVals) - half;
    const right = Math.max(...locations.xVals) + half;
    const top = Math.min(...locations.yVals) - half;
    const bottom = Math.max(...locations.yVals) + half;
    return [new pt(left, top), new pt(right, top), new pt(right, bottom), new pt(left, bottom)];
  };

  /**
   * Draws the grid squares an AoE covers (cut off at walls with --blockedBy) and records their bounding box.
   *
   * @param {object} link - The AoE link (its boundingBox is set).
   * @param {object} oTok - The origin token.
   * @param {pt} originPtPx - The AoE's origin.
   * @param {pt} controlPtPx - The control token's centre.
   * @param {object} wallParams - From getWallParams, for a wall.
   * @param {object} ctx - offsetX, offsetY, gridIncrement and scale.
   * @returns {string[]} The new squares' path ids.
   */
  const drawSquares = function (link, oTok, originPtPx, controlPtPx, wallParams, ctx) {
    //This function returns the coords of the grid area paths (the individual squares)
    let pathLocations = getPathLocations(link, oTok, originPtPx, controlPtPx, { ...ctx, wallParams });
    //cut the AoE off at walls and closed doors (--blockedBy|walls)
    if (link.blockedBy === 'line' || link.blockedBy === 'spread') {
      pathLocations = filterLocationsByWalls(
        pathLocations,
        link.blockedBy,
        originPtPx,
        new pt(oTok.get('left'), oTok.get('top')),
        link.pageID,
        ctx.gridIncrement,
      );
    }
    link.boundingBox = boundingBoxOf(pathLocations, ctx.gridIncrement);

    const square = 70 * ctx.gridIncrement;
    return pathLocations.xVals.map((x, p) =>
      createPath({
        pathstring: buildSquarePath(35 * ctx.gridIncrement),
        pageID: link.pageID,
        layer: link.aoeLayer,
        fillColor: link.aoeColor,
        strokeColor: link.gridColor,
        strokeWidth: 2,
        height: square,
        width: square,
        left: x,
        top: pathLocations.yVals[p],
      }).get('_id'),
    );
  };

  /**
   * The AoE's radius: the distance to the control token for a variable radius, else the fixed one.
   *
   * @param {object} link - The AoE link.
   * @param {pt} originPtPx - The AoE's origin.
   * @param {pt} controlPtPx - The control token's centre.
   * @returns {number} The radius in pixels.
   */
  const radiusOf = (link, originPtPx, controlPtPx) =>
    link.radius === 'variable' ? distBetweenPts(originPtPx, controlPtPx) : link.radius;

  /**
   * Works out the path that outlines an AoE's true shape.
   *
   * @param {object} link - The AoE link.
   * @param {pt} originPtPx - The AoE's origin.
   * @param {pt} controlPtPx - The control token's centre.
   * @param {object} wallParams - From getWallParams, for a wall.
   * @returns {{pathstring: string, height: number, width: number, left: number, top: number}|undefined} The outline,
   *   or undefined for a line (which has none).
   */
  const outlineOf = function (link, originPtPx, controlPtPx, wallParams) {
    switch (link.aoeType) {
      case '5econe': {
        const rad = radiusOf(link, originPtPx, controlPtPx);
        const z = rad / (2 * Math.sin(Math.atan(0.5))) - rad;
        const pathstring = build5eCone(rad, z, 53.14, getAngle2ControlToken(originPtPx, controlPtPx));
        return { pathstring, height: rad * 2, width: rad * 2, left: originPtPx.x - z, top: originPtPx.y - z };
      }
      case 'cone':
      case 'PFcone': {
        const coneDirection = getAngle2ControlToken(originPtPx, controlPtPx);
        const rad = radiusOf(link, originPtPx, controlPtPx);
        const pathstring = buildCirclePath(rad, link.coneWidth, coneDirection);
        return { pathstring, height: rad * 2, width: rad * 2, left: originPtPx.x, top: originPtPx.y };
      }
      case 'square': {
        let rad = link.radius;
        if (link.radius === 'variable' && !link.aoeFloat) {
          rad = Math.max(Math.abs(originPtPx.x - controlPtPx.x), Math.abs(originPtPx.y - controlPtPx.y));
        }
        return {
          pathstring: buildSquarePath(rad),
          height: rad * 2,
          width: rad * 2,
          left: originPtPx.x,
          top: originPtPx.y,
        };
      }
      case 'circle':
      case 'PFcircle': {
        const rad = radiusOf(link, originPtPx, controlPtPx);
        const pathstring = buildCirclePath(rad, 360, 0);
        return { pathstring, height: rad * 2, width: rad * 2, left: originPtPx.x, top: originPtPx.y };
      }
      case 'wall':
        return {
          pathstring: buildWallPath(wallParams),
          height: wallParams.heightBB,
          width: wallParams.widthBB,
          left: wallParams.pCenter.x,
          top: wallParams.pCenter.y,
        };
      default:
        return undefined;
    }
  };

  /**
   * Redraws every AoE in the given link set: deletes the old grid-square and outline paths, recalculates the origin
   * point (optionally re-picking the nearest corner/face), creates new Roll20 paths for the affected cells and the true
   * outline, then saves the new path IDs, origin index and bounding box to state via updateAoELink.
   *
   * @param {{links: object[], indices: number[]}} aoeLinks - Links (and their state indices) returned by getAoELinks.
   * @param {boolean} [recalcNearest=true] - Re-compute candidate origin points and pick the nearest; false reuses the
   *   stored originIndex.
   * @param {number} [offsetX=0] - X offset (px) of the origin from the origin token centre; overwritten when the
   *   nearest origin is recalculated.
   * @param {number} [offsetY=0] - Y offset (px) of the origin from the origin token centre; overwritten when the
   *   nearest origin is recalculated.
   * @returns {Promise<void>} Resolves once all paths have been created and state updated.
   */
  async function updateMapWithAoE(aoeLinks, recalcNearest = true, offsetX = 0, offsetY = 0) {
    //the offsets (and the page's grid, if a link's page is missing) carry from one link to the next
    const ctx = { offsetX, offsetY, gridIncrement: undefined, scale: undefined };
    aoeLinks.links.forEach((link, a) => {
      const oTok = getObj('graphic', link.originTokID);
      const cTok = getObj('graphic', link.controlTokID);
      //the control pt of the effect (in pixels) - this may be different than the control token center
      const controlPtPx = new pt(cTok.get('left'), cTok.get('top'));

      //physically delete existing paths
      deleteLinkedPaths(link.pathIDs);
      const originPtPx = findAoEOrigin(link, oTok, controlPtPx, recalcNearest, ctx);

      //walls are pre-calculated once, for both the grid area paths and the outline path
      const wallParams =
        link.aoeType === 'wall' ? getWallParams(originPtPx, controlPtPx, link.radius, link.wallWidth) : undefined;
      const newPaths =
        link.outlineOnly === false ? drawSquares(link, oTok, originPtPx, controlPtPx, wallParams, ctx) : [];

      //create a path with the true outline of the AoE
      const outline = outlineOf(link, originPtPx, controlPtPx, wallParams);
      if (outline) {
        const path = createPath({
          ...outline,
          pageID: link.pageID,
          layer: link.aoeLayer,
          fillColor: 'transparent',
          strokeColor: link.aoeOutlineColor,
          strokeWidth: 3,
        });
        newPaths.push(path.get('_id'));
      }

      //Update the State object with new paths, originIndex, and bounding box array
      updateAoELink(aoeLinks.indices[a], newPaths, link.originIndex, link.boundingBox);
    });
  }

  /**
   * The grid line nearest a position along one side of the page. Halfway between two lines gives the lower one, and a
   * position off the page gives the line at that edge.
   *
   * @param {number} position - Position in pixels.
   * @param {number} pageSize - The page's width or height in pixels.
   * @param {number} square - Size of a grid square in pixels.
   * @returns {number} The grid line's position in pixels.
   */
  const nearestGridLine = function (position, pageSize, square) {
    const line = Math.ceil(position / square - 0.5);
    return Math.min(Math.max(line, 0), Math.floor(pageSize / square)) * square;
  };

  /**
   * Moves a token to the nearest grid intersection on its page, then notifies observers of the change.
   * Used for floating AoEs whose control token must sit on grid lines (forceIntersection).
   *
   * @param {object} tok - Roll20 graphic (token) to snap; its left/top are updated.
   */
  const snapToIntersection = function (tok) {
    const pageID = tok.get('_pageid');
    const page = getObj('page', pageID);
    const square = 70 * gridIncrementOf(page);
    const newPt = new pt(
      nearestGridLine(tok.get('left'), page.get('width') * 70, square),
      nearestGridLine(tok.get('top'), page.get('height') * 70, square),
    );

    //grab the previous token settings before setting new ones
    const prevTok = tokenSnapshot(tok);
    //set new tok settings
    tok.set({ left: newPt.x, top: newPt.y });
    //trigger tokenChange event for other api scripts
    notifyObservers('tokenChange', tok, prevTok);
  };

  // ————— EVENT HANDLERS —————
  //Move DL path to remain under source token

  /**
   * Removes AoEs that lost a token without SmartAoE being told, such as a control token deleted while the API sandbox
   * was stopped. What is left of each goes, as it would have when the token was deleted: its drawing, turn and
   * remaining control tokens.
   *
   * @param {object[]} stale - Links whose control or origin token no longer exists.
   */
  const removeStaleLinks = function (stale) {
    //out of state first, so that removing a control token below does not find its link again
    state[scriptName].links = state[scriptName].links.filter((link) => !stale.includes(link));
    stale.forEach((link) => {
      deleteLinkedPaths(link.pathIDs || []);
      modifyTurnTracker('remove', '', '', '', link.controlTokID, '');
      if (link.controlTokID !== link.originTokID) {
        removeToken(link.controlTokID);
      }
      //a wall's origin is a second control token, not the caster
      if (link.aoeType === 'wall') {
        removeToken(link.originTokID);
      }
    });
    log(`${scriptName}: removed ${stale.length} AoE(s) whose control or origin token no longer exists.`);
  };

  /**
   * As getAoELinks, but only gives AoEs that still have both their tokens, and removes any found that do not.
   *
   * @param {string} ID - Control/origin token id, or a target token id when fromTarget is true.
   * @param {boolean} [fromTarget=false] - Search by area overlap with the target token instead of by id.
   * @returns {{links:object[], indices:number[]}|undefined} As getAoELinks.
   */
  const getLiveAoELinks = function (ID, fromTarget = false) {
    const found = getAoELinks(ID, fromTarget);
    const stale = (found?.links ?? []).filter(
      (link) => !getObj('graphic', link.controlTokID) || !getObj('graphic', link.originTokID),
    );
    if (stale.length === 0) {
      return found;
    }
    removeStaleLinks(stale);
    return getAoELinks(ID, fromTarget);
  };

  /**
   * 'change:graphic' handler. When a token linked to an AoE is moved, optionally snaps it to a grid intersection,
   * plays the move sound and redraws the linked AoE(s) via updateMapWithAoE. Ignores changes that do not alter
   * left/top.
   *
   * @param {object} obj - Roll20 graphic (token) after the change.
   * @param {object} prev - Previous attribute values of the graphic (plain object).
   * @returns {Promise<void>}
   */
  async function smartAoE_handleTokenChange(obj, prev) {
    let whisperString;
    //find all paths linked to token, returns an array of aoeLinks objects or undefined
    //aoeLinks object looks like {links:[{aoeType, originTokID, controlTokID, pathIDs[], pageID}], indices:[]}

    //only trigger when token is moved
    if (obj.get('left') === prev.left && obj.get('top') === prev.top) {
      return;
    }

    const tokID = obj.get('id');
    const aoeLinks = getLiveAoELinks(tokID);

    //potentially force the AoEControlToken to snap to grid intersection for floating AoE squares
    let tempLinks = [];
    if (aoeLinks) {
      tempLinks = aoeLinks.links.filter((link) => {
        return (
          link.forceIntersection &&
          (link.controlTokID === tokID || (link.originTokID === tokID && obj.get('name') === 'AoEControlToken'))
        );
      });
    }

    if (tempLinks.length > 0) {
      snapToIntersection(obj);
    }

    if (aoeLinks && obj) {
      //optional sound fx during move
      const trackName = aoeLinks.links[0].moveSound;
      if (trackName !== '') {
        whisperString = aoeLinks.links[0].whisperString || '';
        playJukeboxTrack(trackName, whisperString);
      }
      updateMapWithAoE(aoeLinks);
    }
  }

  /**
   * Tears down every AoE linked to a token: removes any turn-tracker entry for it, deletes the linked paths,
   * splices the links out of state, removes associated control tokens (and the second token spawned for walls),
   * and plays the delete sound.
   *
   * @param {object} obj - Roll20 graphic (token) being removed; may be an origin or control token.
   */
  const deleteAoELinksAndControlToks = function (obj) {
    const controlToks = [];
    const tokID = obj['id'];

    //Possibly remove a value from the turn tracker
    modifyTurnTracker('remove', '', '', '', tokID, '');

    const aoeLinks = getAoELinks(obj.get('id'));

    if (aoeLinks) {
      //aoeLinks.indices.forEach((index) => {
      for (let i = aoeLinks.indices.length - 1; i > -1; i--) {
        //delete the linked paths and clear the the associated links arrays from the state object
        const stateLinkIndex = aoeLinks.indices[i];
        deleteLinkedPaths(state[scriptName].links[stateLinkIndex].pathIDs);

        //If deleted token is a source token, remove all control tokens associated with that source token
        if (tokID === aoeLinks.links[i].originTokID && tokID !== aoeLinks.links[i].controlTokID) {
          controlToks.push(aoeLinks.links[i].controlTokID);
        }

        //for walls (for which we spawned *two* controlToks), delete the "origin tok" also
        if (aoeLinks.links[i].aoeType.match(/wall/i)) {
          controlToks.push(aoeLinks.links[i].originTokID);
        }

        state[scriptName].links.splice(stateLinkIndex, 1);
      }
      controlToks.forEach((id) => {
        removeToken(id);
      });
      const trackName = aoeLinks.links[0].deleteSound;
      if (trackName !== '') {
        const whisperString = aoeLinks.links[0].whisperString || '';
        playJukeboxTrack(trackName, whisperString);
      }
    }
  };

  /**
   * 'destroy:graphic' handler. Cleans up any AoE links, paths and control tokens tied to the deleted token.
   *
   * @param {object} obj - Roll20 graphic (token) that was destroyed.
   */
  const smartAoE_handleRemoveToken = function (obj) {
    deleteAoELinksAndControlToks(obj);
  };

  // ————— SPELL TEMPLATES —————
  // Ready-made AoE shapes for common area spells and attacks from the D&D 5e Player's Handbooks (2014 and 2024) and
  // Tasha's Cauldron of Everything. Only names, shapes and sizes are stored, never rules text: the GM adds the save,
  // damage and markers for their own game with extra --parameters (see the Help handout).

  /**
   * The templates. `size` is in feet: a number, or { 2014, 2024 } when the editions differ. `lasting` marks an area
   * that stays and affects creatures that enter it or start their turn in it (trigger it with Trigger-Target);
   * other templates are removed once triggered. `fx` is a Roll20 effect drawn on each square.
   */
  const SPELL_TEMPLATES = [
    // Cantrips and traits
    { key: 'swordBurst', name: 'Sword Burst', books: ['tce'], shape: 'emanation', size: 5, fx: 'burst-magic' },
    { key: 'wordOfRadiance', name: 'Word of Radiance', books: ['2024'], shape: 'emanation', size: 5, fx: 'burst-holy' },
    {
      key: 'breathCone',
      name: 'Dragonborn Breath Weapon (cone)',
      books: ['2014', '2024'],
      shape: 'cone',
      size: 15,
      fx: 'burn-fire',
    },
    {
      key: 'breathLine',
      name: 'Dragonborn Breath Weapon (line)',
      books: ['2014', '2024'],
      shape: 'line',
      size: 30,
      fx: 'burn-fire',
    },
    // Level 1
    { key: 'burningHands', name: 'Burning Hands', books: ['2014', '2024'], shape: 'cone', size: 15, fx: 'burn-fire' },
    { key: 'colorSpray', name: 'Color Spray', books: ['2014', '2024'], shape: 'cone', size: 15, fx: 'burst-magic' },
    { key: 'thunderwave', name: 'Thunderwave', books: ['2014', '2024'], shape: 'cube', size: 15, fx: 'burst-smoke' },
    { key: 'faerieFire', name: 'Faerie Fire', books: ['2014', '2024'], shape: 'cube', size: 20, fx: 'glow-magic' },
    {
      key: 'entangle',
      name: 'Entangle',
      books: ['2014', '2024'],
      shape: 'cube',
      size: 20,
      fx: 'burst-slime',
      lasting: true,
    },
    {
      key: 'grease',
      name: 'Grease',
      books: ['2014', '2024'],
      shape: 'cube',
      size: 10,
      fx: 'burst-slime',
      lasting: true,
    },
    {
      key: 'fogCloud',
      name: 'Fog Cloud',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-smoke',
      lasting: true,
    },
    {
      key: 'sleep',
      name: 'Sleep',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: { 2014: 20, 2024: 5 },
      fx: 'glow-charm',
    },
    {
      key: 'armsOfHadar',
      name: 'Arms of Hadar',
      books: ['2014', '2024'],
      shape: 'emanation',
      size: 10,
      fx: 'burst-death',
    },
    // Level 2
    { key: 'shatter', name: 'Shatter', books: ['2014', '2024'], shape: 'sphere', size: 10, fx: 'explode-magic' },
    {
      key: 'darkness',
      name: 'Darkness',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 15,
      fx: 'burst-smoke',
      lasting: true,
    },
    {
      key: 'silence',
      name: 'Silence',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'glow-magic',
      lasting: true,
    },
    {
      key: 'spikeGrowth',
      name: 'Spike Growth',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-blood',
      lasting: true,
    },
    { key: 'web', name: 'Web', books: ['2014', '2024'], shape: 'cube', size: 20, fx: 'burst-smoke', lasting: true },
    {
      key: 'cloudOfDaggers',
      name: 'Cloud of Daggers',
      books: ['2014', '2024'],
      shape: 'cube',
      size: 5,
      fx: 'burst-blood',
      lasting: true,
    },
    {
      key: 'moonbeam',
      name: 'Moonbeam',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 5,
      fx: 'glow-holy',
      lasting: true,
    },
    {
      key: 'gustOfWind',
      name: 'Gust of Wind',
      books: ['2014', '2024'],
      shape: 'wideLine',
      size: 60,
      width: 10,
      fx: 'burst-smoke',
      lasting: true,
    },
    {
      key: 'calmEmotions',
      name: 'Calm Emotions',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'glow-charm',
    },
    { key: 'dragonsBreath', name: "Dragon's Breath", books: ['2024'], shape: 'cone', size: 15, fx: 'burn-fire' },
    {
      key: 'causticBrew',
      name: "Tasha's Caustic Brew",
      books: ['tce'],
      shape: 'line',
      size: 30,
      fx: 'burn-acid',
    },
    // Level 3
    { key: 'fireball', name: 'Fireball', books: ['2014', '2024'], shape: 'sphere', size: 20, fx: 'burst-fire' },
    {
      key: 'lightningBolt',
      name: 'Lightning Bolt',
      books: ['2014', '2024'],
      shape: 'line',
      size: 100,
      fx: 'burn-holy',
    },
    {
      key: 'hypnoticPattern',
      name: 'Hypnotic Pattern',
      books: ['2014', '2024'],
      shape: 'cube',
      size: 30,
      fx: 'glow-charm',
    },
    { key: 'fear', name: 'Fear', books: ['2014', '2024'], shape: 'cone', size: 30, fx: 'burst-death' },
    { key: 'slow', name: 'Slow', books: ['2014', '2024'], shape: 'cube', size: 40, fx: 'glow-magic' },
    {
      key: 'stinkingCloud',
      name: 'Stinking Cloud',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-slime',
      lasting: true,
    },
    {
      key: 'spiritGuardians',
      name: 'Spirit Guardians',
      books: ['2014', '2024'],
      shape: 'emanation',
      size: 15,
      fx: 'glow-holy',
      lasting: true,
    },
    {
      key: 'sleetStorm',
      name: 'Sleet Storm',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 40,
      fx: 'burst-frost',
      lasting: true,
    },
    {
      key: 'hungerOfHadar',
      name: 'Hunger of Hadar',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-death',
      lasting: true,
    },
    {
      key: 'callLightning',
      name: 'Call Lightning',
      books: ['2014'],
      shape: 'sphere',
      size: 5,
      fx: 'burst-holy',
      lasting: true,
    },
    { key: 'conjureBarrage', name: 'Conjure Barrage', books: ['2014'], shape: 'cone', size: 60, fx: 'burst-blood' },
    {
      key: 'spiritShroud',
      name: 'Spirit Shroud',
      books: ['tce'],
      shape: 'emanation',
      size: 10,
      fx: 'glow-death',
      lasting: true,
    },
    {
      key: 'eldritchCannonFlame',
      name: 'Eldritch Cannon: Flamethrower',
      books: ['tce'],
      shape: 'cone',
      size: 15,
      fx: 'burn-fire',
    },
    {
      key: 'eldritchCannonDetonate',
      name: 'Explosive Cannon: Detonate',
      books: ['tce'],
      shape: 'sphere',
      size: 20,
      fx: 'explode-fire',
    },
    // Level 4
    { key: 'iceStorm', name: 'Ice Storm', books: ['2014', '2024'], shape: 'sphere', size: 20, fx: 'burst-frost' },
    {
      key: 'blackTentacles',
      name: "Evard's Black Tentacles",
      books: ['2014', '2024'],
      shape: 'cube',
      size: 20,
      fx: 'burst-death',
      lasting: true,
    },
    { key: 'confusion', name: 'Confusion', books: ['2014', '2024'], shape: 'sphere', size: 10, fx: 'glow-charm' },
    { key: 'vitriolicSphere', name: 'Vitriolic Sphere', books: ['2024'], shape: 'sphere', size: 20, fx: 'burst-acid' },
    { key: 'synapticStatic', name: 'Synaptic Static', books: ['2024'], shape: 'sphere', size: 20, fx: 'explode-magic' },
    // Level 5
    {
      key: 'cloudkill',
      name: 'Cloudkill',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-slime',
      lasting: true,
    },
    { key: 'coneOfCold', name: 'Cone of Cold', books: ['2014', '2024'], shape: 'cone', size: 60, fx: 'burn-frost' },
    {
      key: 'insectPlague',
      name: 'Insect Plague',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-blood',
      lasting: true,
    },
    {
      key: 'flameStrike',
      name: 'Flame Strike',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 10,
      fx: 'explode-fire',
    },
    {
      key: 'massCureWounds',
      name: 'Mass Cure Wounds',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 30,
      fx: 'glow-holy',
    },
    {
      key: 'destructiveWave',
      name: 'Destructive Wave',
      books: ['2014', '2024'],
      shape: 'emanation',
      size: 30,
      fx: 'nova-holy',
    },
    { key: 'conjureVolley', name: 'Conjure Volley', books: ['2014'], shape: 'sphere', size: 40, fx: 'burst-blood' },
    {
      key: 'jallarzisStorm',
      name: "Jallarzi's Storm of Radiance",
      books: ['2024'],
      shape: 'sphere',
      size: 10,
      fx: 'glow-holy',
      lasting: true,
    },
    {
      key: 'yolandesPresence',
      name: "Yolande's Regal Presence",
      books: ['2024'],
      shape: 'emanation',
      size: 10,
      fx: 'glow-charm',
      lasting: true,
    },
    // Level 6 and higher
    {
      key: 'circleOfDeath',
      name: 'Circle of Death',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 60,
      fx: 'burst-death',
    },
    { key: 'sunbeam', name: 'Sunbeam', books: ['2014', '2024'], shape: 'line', size: 60, fx: 'burn-holy' },
    {
      key: 'prismaticSpray',
      name: 'Prismatic Spray',
      books: ['2014', '2024'],
      shape: 'cone',
      size: 60,
      fx: 'burst-magic',
    },
    {
      key: 'incendiaryCloud',
      name: 'Incendiary Cloud',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 20,
      fx: 'burst-fire',
      lasting: true,
    },
    { key: 'sunburst', name: 'Sunburst', books: ['2014', '2024'], shape: 'sphere', size: 60, fx: 'nova-holy' },
    {
      key: 'earthquake',
      name: 'Earthquake',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 100,
      fx: 'burst-smoke',
      lasting: true,
    },
    {
      key: 'meteorSwarm',
      name: 'Meteor Swarm',
      books: ['2014', '2024'],
      shape: 'sphere',
      size: 40,
      fx: 'explode-fire',
    },
  ];

  /**
   * Finds a template by its key (case-insensitive), or by its name with spaces and punctuation ignored.
   *
   * @param {string} text - Key or name.
   * @returns {object|undefined} The template.
   */
  const findSpellTemplate = function (text) {
    const plain = (s) =>
      String(s ?? '')
        .toLowerCase()
        .replaceAll(/[^a-z0-9]/g, '');
    const wanted = plain(text);
    if (!wanted) return undefined;
    return SPELL_TEMPLATES.find((s) => plain(s.key) === wanted || plain(s.name) === wanted);
  };

  /**
   * The templates a rules edition offers: those in its Player's Handbook, plus Tasha's.
   *
   * @param {string} rules - '2014' or '2024'.
   * @returns {object[]} Templates, in list order.
   */
  const spellsForRules = (rules) => SPELL_TEMPLATES.filter((s) => s.books.includes(rules) || s.books.includes('tce'));

  /**
   * A template's size in feet under a rules edition.
   *
   * @param {object} spell - Template.
   * @param {string} rules - '2014' or '2024'.
   * @returns {number} Size in feet.
   */
  const spellSize = (spell, rules) =>
    typeof spell.size === 'number' ? spell.size : (spell.size[rules] ?? spell.size['2024']);

  /**
   * The grid rule for a shape: 2024 rules count a square that is at least half covered; the 2014 DMG gives that rule
   * for circular areas only, so other 2014 shapes keep SmartAoE's default.
   *
   * @param {string} shape - Template shape.
   * @param {string} rules - '2014' or '2024'.
   * @returns {string[]} `--minGridArea` lines (none for the default).
   */
  const gridRuleLines = function (shape, rules) {
    const round = shape === 'sphere' || shape === 'emanation';
    return rules === '2024' || round ? ['--minGridArea|0.5'] : [];
  };

  /** The `!smartaoe` lines that draw each shape, before the grid rule and effect. */
  const SHAPE_LINES = {
    sphere: (size) => ['--aoeType|circle, float', `--radius|${size}ft`],
    cube: (size) => ['--aoeType|square, float', `--radius|${size / 2}ft`],
    cone: (size) => ['--aoeType|5econe', `--radius|${size}ft`, '--origin|nearest, face'],
    line: (size) => ['--aoeType|line', `--radius|${size}ft`],
    wideLine: (size, spell) => ['--aoeType|wall', `--width|${spell.width}ft`],
    emanation: (size) => [
      '--aoeType|circle, float',
      '--controlTokName|self',
      `--radius|${size}ft`,
      '--forceIntersection|0',
    ],
  };

  /**
   * Builds the `!smartaoe` parameter lines for a template: shape, size, grid rule, effect, card title, and
   * `--instant` for an area that does not last.
   *
   * @param {object} spell - Template.
   * @param {string} rules - '2014' or '2024'.
   * @returns {string[]} Parameter lines such as '--radius|20ft'.
   */
  const spellParameterLines = function (spell, rules) {
    const size = spellSize(spell, rules);
    return [
      ...SHAPE_LINES[spell.shape](size, spell),
      ...gridRuleLines(spell.shape, rules),
      `--fx|${spell.fx}`,
      `--title|${spell.name}`,
      ...(spell.lasting ? [] : ['--instant|true']),
    ];
  };

  /**
   * Builds the full `!smartaoe {{ … }}` command for a template, with the GM's extra parameters after it (later
   * parameters win, so an extra --radius or --fx replaces the template's).
   *
   * @param {object} spell - Template.
   * @param {string} rules - '2014' or '2024'.
   * @param {string} [extra=''] - More parameters, such as '--dc|15 --saveFormula|5eDEX'.
   * @returns {string} The command.
   */
  const spellCommand = function (spell, rules, extra = '') {
    const lines = spellParameterLines(spell, rules).map((l) => `  ${l}`);
    const more = String(extra).trim();
    return ['!smartaoe {{', ...lines, ...(more ? [`  ${more}`] : []), '}}'].join('\n');
  };

  // ————— HELP HANDOUT —————
  // The GM-only Help & Reference handout, in the house style (reference: GMEyesOnly src/handouts.js and
  // src/journals.js) and the GM's language.

  /**
   * The Help handout's name in a language, such as "SmartAoE — Help & Reference".
   *
   * @param {string} [lang] - Locale (default: the Language setting).
   * @returns {string} Name.
   */
  const handoutName = (lang = getConfig().language) => `${scriptName} — ${t('handout.subtitle', lang)}`;

  /**
   * Finds the Help handout under its name in any language, or the English name it always had, so switching the
   * language renames it rather than making another.
   *
   * @returns {object|undefined} The Roll20 handout.
   */
  const findHelpHandout = function () {
    const names = new Set([HANDOUT_HELP_NAME, ...LOCALE_DEFINITIONS.map((locale) => handoutName(locale.code))]);
    return findObjs({ _type: 'handout' }).find((h) => names.has(h.get('name')));
  };

  /** Chat commands for the help handout: [command, text key]. Keep in step with COMMAND_HANDLERS and the README. */
  const HANDOUT_COMMANDS = [
    [`${COMMAND} {{ --param|value … }}`, 'create'],
    [`${COMMAND} menu`, 'menu'],
    [`${COMMAND} spells [2014|2024|tce|all|macro]`, 'spells'],
    [`${COMMAND} spell <name> [--param|value …]`, 'spell'],
    [`${COMMAND} set [<setting> <value>]`, 'set'],
    [`${COMMAND} help`, 'help'],
    ['!smarttrigger [controlTokenID]', 'trigger'],
    ['!smartquery <tokenID>', 'query'],
    ['!smartrotateorigin cw|ccw', 'rotate'],
    ['!smartremove', 'remove'],
    ['!smartclearcache', 'clearCache'],
    ['!smarthelp', 'help'],
    ['!smartapply --args|…', 'apply'],
  ];

  /** `!smartaoe` parameters for the help handout, grouped: group key → text key → parameter. */
  const HANDOUT_PARAMS = {
    shape: {
      aoeType: '--aoeType',
      radius: '--radius',
      width: '--width',
      origin: '--origin',
      offset: '--offset',
      forceIntersection: '--forceIntersection',
      minArea: '--minGridArea / --minTokArea',
      instant: '--instant',
      affectsCaster: '--affectsCaster',
      blockedBy: '--blockedBy',
      aoeLayer: '--aoeLayer',
      ids: '--selectedID / --playerID',
    },
    control: {
      controlTokName: '--controlTokName',
      controlTokSize: '--controlTokSize / --controlTokSide',
      isDrawing: '--isDrawing / --tooltip',
      aoeColor: '--aoeColor / --aoeOutlineColor',
      gridColor: '--gridColor / --outlineOnly',
      fx: '--fx',
      sounds: '--spawnSound / --moveSound / --triggerSound / --deleteSound',
      turnorder: '--turnorder',
    },
    saves: {
      dc: '--dc / --saveFormula',
      noSave: '--noSave / --ignore',
      damageFormula: '--damageFormula1 / --damageFormula2',
      damageType: '--damageType1 / --damageType2',
      damageSaveRule: '--damageSaveRule',
      bar: '--bar / --autoApply',
      defences: '--resistAttr / --vulnerableAttr / --immunityAttr',
      rules: '--resistanceRule / --vulnerableRule',
      resource: '--resource',
      conditions: '--conditionFail / --conditionPass',
      zeroHP: '--zeroHPmarker / --removeAtZero',
      casterCondition: '--casterCondition',
    },
    card: {
      cardText: '--title / --leftSub / --rightSub / --desc',
      hideNames: '--hideNames',
      whisper: '--whisperAll / --whisperResults',
      chatAvatars: '--chatAvatarsEnabled',
      styling: '--titleCardBackground …',
    },
  };

  /** Example macros for the help handout: [title key, macro text]. */
  const HANDOUT_EXAMPLES = [
    ['cube', '!smartaoe {{\n  --aoeType|square, float\n  --radius|10ft\n}}'],
    ['cone', '!smartaoe {{\n  --aoeType|5econe\n  --radius|30ft\n  --minGridArea|0.25\n  --origin|nearest, face\n}}'],
    [
      'fireball',
      '!smartaoe {{\n  --aoeType|circle, float\n  --radius|20ft\n  --dc|@{selected|spell_save_dc}\n  --saveFormula|5eDEX\n  --damageFormula1|[[8d6]]\n  --damageType1|fire\n  --zeroHPmarker|dead\n  --fx|burst-fire\n}}',
    ],
    [
      'healing',
      '!smartaoe {{\n  --aoeType|circle, float\n  --radius|15ft\n  --noSave|true\n  --damageFormula1|-10\n  --autoApply|true\n}}',
    ],
  ];

  /**
   * Inline styles for the help handout (house layout: dark slate with light text, so it reads the same in Roll20's
   * light and dark themes; SmartAoE's orange accent). Roll20 strips <style> blocks, so every element sets its own.
   */
  const HANDOUT_STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;font-size:13px;line-height:1.5;`,
    header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
    h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
    subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
    h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
    h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1.05em;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    li: `color:${COLOR_TEXT};margin:3px 0;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    code: 'font-family:monospace;color:#ffd58a;',
    pre: `font-family:monospace;color:#ffd58a;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};padding:6px;white-space:pre-wrap;margin:4px 0 10px 0;`,
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  };

  /**
   * Escapes text for handout HTML, including the characters Roll20 reads as attribute, ability and query syntax.
   *
   * @param {*} text - Value to escape.
   * @returns {string} HTML-safe text.
   */
  const escapeHandoutHtml = function (text) {
    return String(text ?? '').replaceAll(
      /[&<>"'{}|@]/g,
      (ch) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
          '{': '&#123;',
          '}': '&#125;',
          '|': '&#124;',
          '@': '&#64;',
        })[ch],
    );
  };

  /**
   * Builds a handout table.
   *
   * @param {string[]}   headings - Column headings (plain text).
   * @param {string[][]} rows     - Cell HTML per row.
   * @param {string} [lang]       - Locale, for the headings' direction.
   * @returns {string} Table HTML.
   */
  const handoutTable = function (headings, rows, lang = getConfig().language) {
    const S = HANDOUT_STYLE;
    const head = headings
      .map((h) => `<th style="${S.th}${getDirectionStyle(lang)}">${escapeHandoutHtml(h)}</th>`)
      .join('');
    const cell = (c) => `<td style="${S.td}">${c}</td>`;
    const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
    return `<table style="${S.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  };

  /**
   * Wraps text as inline code in the handout.
   *
   * @param {string} text - Plain text.
   * @param {string} [lang] - Locale.
   * @returns {string} HTML.
   */
  const handoutCode = function (text, lang = getConfig().language) {
    return `<span style="${HANDOUT_STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHandoutHtml(text)}</span>`;
  };

  /**
   * Escapes text for the handout, showing the parts in `backticks` as inline code that doesn't break across lines
   * and **bold** as bold.
   *
   * @param {string} text - Plain text with optional `code` spans.
   * @param {string} [lang] - Locale.
   * @returns {string} HTML.
   */
  const handoutText = function (text, lang = getConfig().language) {
    return String(text ?? '')
      .split('`')
      .map((part, i) =>
        i % 2 === 1
          ? `<span style="${HANDOUT_STYLE.code}white-space:nowrap;${getCodeDirectionStyle(lang)}">${escapeHandoutHtml(part)}</span>`
          : escapeHandoutHtml(part).replaceAll(/\*\*([^*]+)\*\*/g, '<b>$1</b>'),
      )
      .join('');
  };

  /**
   * Escapes the text of a handout table's cell. In a right-to-left language, text with no Hebrew (true, #RRGGBB) stays
   * left to right.
   *
   * @param {string} text - Plain text.
   * @param {string} lang - Locale.
   * @returns {string} HTML.
   */
  const cellText = (text, lang) => {
    const html = escapeHandoutHtml(text);
    if (hasHebrew(text) || !isRtl(lang)) return html;
    return `<span style="${getCodeDirectionStyle(lang)}">${html}</span>`;
  };

  /**
   * Builds the handout's header: the title and a line of small print. The Mod's icon is the handout's journal avatar,
   * which Roll20 shows above the notes and in the Journal list, so the header does not repeat it.
   *
   * @param {string} title - Title text.
   * @param {string} subtitle - Small print.
   * @returns {string} HTML.
   */
  const handoutHeader = function (title, subtitle) {
    const S = HANDOUT_STYLE;
    return `<div style="${S.header}"><h1 style="${S.h1}">${escapeHandoutHtml(title)}</h1><p style="${S.subtitle}">${escapeHandoutHtml(subtitle)}</p></div>`;
  };

  // One width for every language button (room for a flag and "pt-BR"), after the button style so it wins.
  const LOCALE_BUTTON_LAYOUT =
    'display:block;width:6.4em;box-sizing:border-box;margin:1px 0;text-align:center;white-space:nowrap;';

  /**
   * Builds a flag image for a locale (Roll20 on Windows shows emoji flags as letter pairs).
   *
   * @param {object} locale - Locale metadata.
   * @returns {string} HTML.
   */
  const buildLocaleFlag = function (locale) {
    const codepoints = Array.from(String(locale.flag || '').trim())
      .map((c) => c.codePointAt(0).toString(16))
      .join('-');
    if (!codepoints) return '';
    const label = escapeHandoutHtml(locale.flagLabel || locale.name);
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  };

  /**
   * Builds the first cell of a Languages table row: the flag and code as a button that switches the Mod to that
   * language. The language in use is a primary button; the others are secondary ones. Every one has the same width
   * and border, so the column of buttons lines up whatever the code's length.
   *
   * @param {object} locale - Locale metadata.
   * @param {string} current - Locale code in use.
   * @returns {string} HTML anchor.
   */
  const buildLocaleButton = function (locale, current) {
    const style = locale.code === current ? HANDOUT_STYLE.btn : HANDOUT_STYLE.btnDark;
    //the flag and code stay left to right, or the flag's margin ends up on its far side
    const direction = isRtl(current) ? 'direction:ltr;' : '';
    const command = `${COMMAND} set language ${locale.code}`;
    return `<a href="${escapeHandoutHtml(command)}" style="${style}${LOCALE_BUTTON_LAYOUT}${direction}">${buildLocaleFlag(locale)}${escapeHandoutHtml(locale.code)}</a>`;
  };

  const shapeInWords = (spell, rules, lang) =>
    t(`spells.shapes.${spell.shape}`, lang, { size: spellSize(spell, rules), width: spell.width ?? '' });

  /**
   * A spell template's shape in words, such as "20-ft radius".
   *
   * @param {object} spell - Template.
   * @param {string} rules - '2014' or '2024'.
   * @param {string} lang - Locale.
   * @returns {string} Text.
   */
  const spellShapeText = (spell, rules, lang) =>
    isRtl(lang)
      ? shapeInWords(spell, rules, lang).replaceAll(/\d{1,4} ft/g, (size) => isolate(size, lang))
      : shapeInWords(spell, rules, lang);

  /**
   * Builds the spell templates section: how to use them, the command one template makes, and a table of every
   * template.
   *
   * @param {string} lang - Locale.
   * @param {string} rules - The spellRules setting.
   * @returns {string} HTML.
   */
  const buildSpellsSection = function (lang, rules) {
    const S = HANDOUT_STYLE;
    const usage = (tRaw('handout.spells.usage', lang) || []).map(
      (x) => `<li style="${S.li}">${handoutText(x, lang)}</li>`,
    );
    const rows = SPELL_TEMPLATES.map((spell) => {
      const sizes = typeof spell.size === 'number' ? '' : ` (2014: ${spell.size['2014']} ft)`;
      return [
        cellText(`${spell.name}${spell.lasting ? ' ⟳' : ''}`, lang),
        escapeHandoutHtml(spellShapeText(spell, '2024', lang) + sizes),
        escapeHandoutHtml(spell.books.map((b) => t(`spells.books.${b}`, lang)).join(', ')),
        handoutCode(`${COMMAND} spell ${spell.key}`, lang),
      ];
    });
    return (
      `<p style="${S.p}">${handoutText(t('handout.spells.intro', lang), lang)}</p>` +
      `<ul>${usage.join('')}</ul>` +
      `<pre style="${S.pre}${getLtrBlockStyle(lang)}">${escapeHandoutHtml(spellCommand(findSpellTemplate('fireball'), rules))}</pre>` +
      handoutTable(
        ['colSpell', 'colShape', 'colBooks', 'colCommand'].map((k) => t(`handout.spells.${k}`, lang)),
        rows,
      )
    );
  };

  /**
   * Generates the help handout HTML.
   *
   * @param {string} [locale] - Locale code (default: the language setting).
   * @returns {string} Handout notes HTML.
   */
  const buildHandoutHtml = function (locale = getConfig().language) {
    const lang = getLocale(locale);
    const S = HANDOUT_STYLE;
    const tx = (key, vars) => t(`handout.${key}`, lang, vars);
    const p = (key) => `<p style="${S.p}">${handoutText(tx(key), lang)}</p>`;
    const li = (x) => `<li style="${S.li}">${handoutText(x, lang)}</li>`;
    const list = (key, tag = 'ul') => {
      const items = (tRaw('handout.' + key, lang) || []).map(li).join('');
      return `<${tag}>${items}</${tag}>`;
    };
    const h3 = (text) => `<h3 style="${S.h3}">${escapeHandoutHtml(text)}</h3>`;
    const section = (key, body) => `<h2 style="${S.h2}">${escapeHandoutHtml(tx(key + '.heading'))}</h2>${body}`;
    const pairs = (key) => tRaw(`handout.${key}`, lang) || [];

    const commands = handoutTable(
      [tx('commands.colCommand'), tx('commands.colDesc')],
      HANDOUT_COMMANDS.map(([cmd, key]) => [handoutCode(cmd, lang), handoutText(tx('commands.' + key), lang)]),
    );
    const params =
      p('params.intro') +
      Object.entries(HANDOUT_PARAMS)
        .map(
          ([group, rows]) =>
            h3(tx('params.groups.' + group)) +
            handoutTable(
              [tx('params.colParameter'), tx('params.colValues'), tx('params.colDefault')],
              Object.entries(rows).map(([key, name]) => [
                handoutCode(name, lang),
                cellText(tx('params.rows.' + key + '.values'), lang),
                cellText(tx('params.rows.' + key + '.def'), lang),
              ]),
            ),
        )
        .join('');
    const examples = HANDOUT_EXAMPLES.map(
      ([key, macro]) =>
        h3(tx('examples.' + key)) + `<pre style="${S.pre}${getLtrBlockStyle(lang)}">${escapeHandoutHtml(macro)}</pre>`,
    ).join('');
    const grid =
      p('grid.intro') +
      handoutTable(
        [tx('grid.colRules'), tx('grid.colSettings')],
        pairs('grid.rows').map(([rules, settings]) => [handoutText(rules, lang), handoutText(settings, lang)]),
      ) +
      p('grid.ruling') +
      p('grid.size') +
      p('grid.note');
    const tips = `<ul>${pairs('tips.rows')
      .map(([title, text]) => `<li style="${S.li}"><b>${escapeHandoutHtml(title)}:</b> ${handoutText(text, lang)}</li>`)
      .join('')}</ul>`;
    const settings =
      p('settings.intro') +
      handoutTable(
        [tx('settings.colKey'), tx('settings.colName'), tx('settings.colDesc')],
        SETTINGS.map(([key]) => [
          handoutCode(key, lang),
          escapeHandoutHtml(t(`settings.${key}.label`, lang)),
          escapeHandoutHtml(t(`settings.${key}.desc`, lang)),
        ]),
      );
    const languages =
      `<p style="${S.p}">${handoutText(tx('languages.body'), lang)} ${handoutText(tx('languages.switch'), lang)}</p>` +
      handoutTable(
        [tx('languages.colCode'), tx('languages.colName'), tx('languages.colNative')],
        LOCALE_DEFINITIONS.map((l) => [
          buildLocaleButton(l, lang),
          escapeHandoutHtml(l.name),
          escapeHandoutHtml(l.nativeName || l.name),
        ]),
      );
    const { original, maintainer } = AUTHOR_LINKS;
    const credits =
      `<p style="${S.p}">${escapeHandoutHtml(tx('credits.original'))} <a href="${original.profile}" style="${S.link}">${escapeHandoutHtml(original.name)}</a></p>` +
      `<p style="${S.p}">${escapeHandoutHtml(tx('credits.maintainer'))} <a href="${maintainer.profile}" style="${S.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${S.link}">GitHub</a></p>`;

    const html = [
      `<div style="${S.outer}${getDirectionStyle(lang)}">`,
      handoutHeader(scriptName, `${tx('versionLabel')} ${version} • ${tx('subtitle')}`),
      section('overview', p('overview.body')),
      section('quickStart', list('quickStart.steps', 'ol')),
      section('spells', buildSpellsSection(lang, getConfig().spellRules)),
      section('commands', commands),
      section('params', params),
      section('examples', examples),
      section('grid', grid),
      section('integration', p('integration.body')),
      section('tips', tips),
      section('settings', settings),
      section('languages', languages),
      section('credits', credits),
      `<div style="${S.footer}">${scriptName} ${version} • ${escapeHandoutHtml(tx('footer'))}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, lang);
  };

  /**
   * Creates the GM-only help handout, or rewrites its notes when it already exists. It keeps the Mod's icon as its
   * journal avatar. Extra handouts with the same name are left alone (only the first is updated).
   *
   * @returns {object|undefined} The Roll20 handout, or undefined if it could not be written.
   */
  const installHandout = function () {
    try {
      const handout =
        findHelpHandout() ||
        createObj('handout', {
          name: handoutName(),
          inplayerjournals: '',
          controlledby: '',
          ...(HANDOUT_ICON ? { avatar: HANDOUT_ICON } : {}),
        });
      if (!handout) return undefined;
      handout.set({ name: handoutName(), inplayerjournals: '', controlledby: '' });
      if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
      }
      handout.set('notes', buildHandoutHtml());
      return handout;
    } catch (err) {
      log(`${scriptName}: could not update the help handout: ${err?.message || err}`);
      return undefined;
    }
  };

  /**
   * Identifies who sent a chat command, for whispering replies back to them.
   *
   * @param {object} msg - Roll20 chat message.
   * @param {string} [fallback=''] - Whisper prefix to use when the player can't be found (e.g. '/w gm').
   * @returns {{who:(string|undefined), whisperString:string}} The player's display name and '/w "name"' prefix.
   */
  const getCaller = function (msg, fallback = '') {
    const player = getObj('player', msg.playerid);
    const who = player ? player.get('_displayname') : undefined;
    return { who, whisperString: who === undefined ? fallback : `/w "${who}"` };
  };

  // ————— CHAT COMMANDS —————
  //Finds the token to trigger from the chat selection. In Jumpgate the AoE squares can sit on top of the
  //control token, so clicking it may select one of the squares instead: map a selected AoE square back to
  //its link's control token. Returns undefined when nothing usable is selected.

  /**
   * Picks the token to trigger from the chat selection. If an AoE grid square (path) is selected instead, as can
   * happen in Jumpgate where squares sit over the control token, it maps the path back to its link's control token.
   *
   * @param {object[]} selected - msg.selected entries ({_type, _id}).
   * @returns {object|undefined} Roll20 graphic to trigger, or undefined if nothing usable is selected.
   */
  const findTriggerToken = function (selected) {
    if (!selected || selected.length === 0) {
      return undefined;
    }
    for (const sel of selected) {
      if (sel._type === 'graphic') {
        const g = getObj('graphic', sel._id);
        if (g) {
          return g;
        }
      } else if (sel._type === 'path') {
        const link = state[scriptName].links.find((l) => (l.pathIDs || []).includes(sel._id));
        if (link) {
          const ctl = getObj('graphic', link.controlTokID);
          if (ctl) {
            return ctl;
          }
        }
      }
    }
    return undefined;
  };

  /**
   * Handles `!smartremove [tokenID]`. Deletes the AoE links, paths and control tokens for the given token, or the
   * first selected token if no ID is passed; whispers an error if neither is available.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleRemoveCommand = async function (msg) {
    let tok;

    const { whisperString } = getCaller(msg);
    let tokID;

    const args = msg.content.split(/\s+/);

    if (args.length > 1) {
      tokID = args[1];
    } else if (msg.selected) {
      tokID = msg.selected[0]._id;
    } else {
      sayError(whisperString, tr('errors.selectToken'));
      return;
    }

    tok = getObj('graphic', tokID);
    if (!tok) {
      sayError(whisperString, tr('errors.noToken', { id: tokID }));
      return;
    }
    deleteAoELinksAndControlToks(tok);
  };

  /**
   * Handles `!smartquery [targetTokenID]`. Finds every AoE that covers the target token (or the first selected
   * token) and sends `!smarttrigger controlTokenID targetTokenID` for each one, so the target alone is resolved.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleQueryCommand = async function (msg) {
    const { whisperString } = getCaller(msg);
    let targetTok;
    let targetTokID;

    const args = msg.content.split(/\s+/);

    if (args.length > 1) {
      targetTokID = args[1];
    } else if (msg.selected && msg.selected.length > 0) {
      targetTokID = msg.selected[0]._id;
    } else {
      sayError(whisperString, tr('errors.selectToken'));
      return;
    }
    targetTok = getObj('graphic', targetTokID);

    if (targetTok) {
      const aoeLinks = getLiveAoELinks(targetTokID, true);

      if (aoeLinks) {
        aoeLinks.links.forEach((link) => {
          sendChat('', `!smarttrigger ${link.controlTokID} ${targetTok.get('_id')}`);
        });
      }
    } else {
      sayError(whisperString, tr('errors.noToken', { id: targetTokID }));
    }
  };

  /**
   * Handles the chat-card button command `!smartapply
   * --args|tokenID|"name"|bars|damage|marker|zeroHPmarker|removeAtZero|gmWhisper|whisperString`.
   * Restores %apostrophe%/%backtick% escapes and %% as ::, applies the damage via applyDamage, adds the condition
   * marker, and reports the result in chat (GM whisper if gmWhisper is true). "n/a" means no marker; damage is
   * "/"-separated.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleApplyCommand = async function (msg) {
    //Before parsing, Un-replace any temporary special character replacements made when the button event text was created
    let args = splitBeforeFlag(msg.content.replaceAll('%apostrophe%', "'").replaceAll('%backtick%', '`'), '--args');
    if (args.length > 1) {
      args = args[1].split(/\|/);
    }
    log(args);
    let damageMsg = '';

    const tokenID = args[1];
    const name = args[2];
    const bar = args[3].split(',').map((b) => b.trim());
    const damageArr = args[4].split('/').map((e) => Number.parseInt(e));
    const marker = args[5].replaceAll('%%', '::').replace('n/a', '') || ''; //not all commands will include status marker(s)
    const zeroHPmarker = args[6].replaceAll('%%', '::').replace('n/a', '') || ''; //not all commands will include seroHPmarker(s)
    const removeAtZero = args[7].includes('true');
    const gmWhisper = args[8].includes('true');
    const whisperString = args[9];

    const token = getObj('graphic', tokenID);
    if (token) {
      damageMsg = applyDamage(tokenID, name, bar, damageArr, zeroHPmarker, removeAtZero);

      sayLine(gmWhisper ? '/w gm' : whisperString, damageMsg);

      if (marker) {
        addStatusMarkers(tokenID, marker);
      }
    } else {
      sayError(whisperString, tr('errors.noTokenMaybeDeleted', { id: tokenID }));
    }
  };

  /**
   * Handles `!smartpinggm tokenID` and `!smartpingall tokenID`. Pings the token's location and moves the view there,
   * for all players (pingall) or only the caller (pinggm).
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handlePingCommand = async function (msg) {
    const { whisperString } = getCaller(msg);

    const args = msg.content.split(/\s+/);
    //the chat card buttons pass the token id; typed by hand, the selected token is pinged
    const tokenID = args[1] || msg.selected?.[0]?._id;
    if (tokenID === undefined) {
      sayError(whisperString, tr('errors.selectTokenToPing'));
      return;
    }

    const token = getObj('graphic', tokenID);
    if (token) {
      const page = getObj('page', token.get('_pageid'));
      if (msg.content.includes('smartpingall')) {
        sendPing(token.get('left'), token.get('top'), page.get('_id'), msg.playerid, true);
      } else {
        sendPing(token.get('left'), token.get('top'), page.get('_id'), msg.playerid, true, msg.playerid);
      }
    } else {
      sayError(whisperString, tr('errors.noTokenMaybeDeleted', { id: tokenID }));
    }
  };

  /**
   * Handles `!smartrotateorigin cw|ccw` with a token selected. Moves each linked non-floating AoE (or wall) to the
   * next or previous candidate origin point and redraws it. "ccw" rotates counter-clockwise; anything else rotates
   * clockwise.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleRotateOriginCommand = async function (msg) {
    const { whisperString } = getCaller(msg);
    const cmd = msg.content.split(/\s+/);
    if (cmd.length <= 1) {
      return;
    }
    const tok = msg.selected?.[0] ? getObj('graphic', msg.selected[0]._id) : undefined;
    if (!tok) {
      sayError(whisperString, tr('errors.selectTokenToRotate'));
      return;
    }
    //"ccw" rotates the originPt counter-clockwise; anything else clockwise
    const direction = /ccw/i.exec(cmd[1]) ? -1 : 1;
    const aoeLinks = getLiveAoELinks(tok.get('id'));
    if (!aoeLinks) {
      return;
    }
    //for each link associated with selected token (could be originTok or controlTok)
    aoeLinks.links.forEach((link, a) => {
      //if floating AoE, rotating the origin point has no meaning (unless it is a wall, lol)
      if (link.aoeFloat !== false && !/wall/i.exec(link.aoeType)) {
        return;
      }
      //find new index (recycle through array of potential originPts)
      const count = link.originPts.length;
      link.originIndex = (((link.originIndex + direction) % count) + count) % count;

      const oTok = getObj('graphic', link.originTokID);
      const offsetX = link.originPts[link.originIndex].x - oTok.get('left');
      const offsetY = link.originPts[link.originIndex].y - oTok.get('top');
      //Re-draw this AoE only (it used to redraw every linked AoE with this one's offsets)
      updateMapWithAoE({ links: [link], indices: [aoeLinks.indices[a]] }, false, offsetX, offsetY);
    });
  };

  // ————— SAVES & INLINE ROLLS —————

  const saveList = {
    '5estr': {
      name: 'STR Save',
      formula:
        '[[d20 + ([[d0 + @{strength_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_str_save}*@{npc}) [NPC]]]',
    },
    '5edex': {
      name: 'DEX Save',
      formula:
        '[[d20 + ([[d0 + @{dexterity_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_dex_save}*@{npc}) [NPC]]]',
    },
    '5econ': {
      name: 'CON Save',
      formula:
        '[[d20 + ([[d0 + @{constitution_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_con_save}*@{npc}) [NPC]]]',
    },
    '5eint': {
      name: 'INT Save',
      formula:
        '[[d20 + ([[d0 + @{intelligence_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_int_save}*@{npc}) [NPC]]]',
    },
    '5ewis': {
      name: 'WIS Save',
      formula: '[[d20 + ([[d0 + @{wisdom_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_wis_save}*@{npc}) [NPC]]]',
    },
    '5echa': {
      name: 'CHA Save',
      formula:
        '[[d20 + ([[d0 + @{charisma_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_cha_save}*@{npc}) [NPC]]]',
    },
    pf1fort: {
      name: 'FORT Save',
      formula: '[[1d20+@{fortitude}[MOD]+(@{saves_condition})[CONDITION]+@{rollmod_save}[QUERY]]]',
    },
    pf1ref: {
      name: 'REF Save',
      formula: '[[1d20+@{reflex}[MOD]+(@{saves_condition})[CONDITION]+@{rollmod_save}[QUERY]]]',
    },
    pf1will: {
      name: 'WILL Save',
      formula: '[[1d20+@{will}[MOD]+(@{saves_condition})[CONDITION]+@{rollmod_save}[QUERY]]]',
    },
    pf2fort: {
      name: 'FORT Save',
      formula:
        '[[1d20cs20cf1 + [@{saving_throws_fortitude_proficiency_display}] (@{saving_throws_fortitude})[@{text_modifier}] + (@{query_roll_bonus})[@{text_bonus}]]]',
    },
    pf2ref: {
      name: 'REF Save',
      formula:
        '[[1d20cs20cf1 + [@{saving_throws_reflex_proficiency_display}] (@{saving_throws_reflex})[@{text_modifier}] + (@{query_roll_bonus})[@{text_bonus}]]]',
    },
    pf2will: {
      name: 'WILL Save',
      formula:
        '[[1d20cs20cf1 + [@{saving_throws_will_proficiency_display}] (@{saving_throws_will})[@{text_modifier}] + (@{query_roll_bonus})[@{text_bonus}]]]',
    },
    pfcfort: {
      name: 'FORT Save',
      formula:
        '[[1d20+@{total-Fort}[tot]+@{Fort-ability-mod}[mod]+@{Fort-trait}[trait]+@{Fort-resist}[res]+@{Fort-misc-mod}[misc]+@{saves-cond}[cond]+@{buff_Fort-total}[buff1]+@{buff_saves-total}[buff2]]]',
    },
    pfcref: {
      name: 'REF Save',
      formula:
        '[[1d20+@{total-Ref}[tot]+@{Ref-ability-mod}[mod]+@{Ref-trait}[trait]+@{Ref-resist}[res]+@{Ref-misc-mod}[misc]+@{saves-cond}[cond]+@{buff_Ref-total}[buff1]+@{buff_saves-total}[buff2]]]',
    },
    pfcwill: {
      name: 'WILL Save',
      formula:
        '[[1d20+@{total-Will}[tot]+@{Will-ability-mod}[mod]+@{Will-trait}[trait]+@{Will-resist}[res]+@{Will-misc-mod}[misc]+@{saves-cond}[cond]+@{buff_Will-total}[buff1]+@{buff_saves-total}[buff2]]]',
    },
    custom: {
      name: '',
      formula: '',
    },
  };
  /**
   * Escapes characters that Roll20 chat would otherwise read as HTML, roll or macro syntax, replacing them with HTML
   * entities.
   *
   * @param {string} str - Text to escape.
   * @param {boolean} [weak] - If true, leave '<' and '>' unescaped.
   * @returns {string} The escaped text.
   */
  const htmlReplace = (str, weak) => {
    const entities = {
      '<': 'lt',
      '>': 'gt',
      "'": '#39',
      '@': '#64',
      '{': '#123',
      '|': '#124',
      '}': '#125',
      '[': '#91',
      '"': 'quot',
      ']': '#93',
      '*': '#42',
      '&': 'amp',
    };
    const regExp = /[<>'"@{|}[*&\]]/g;
    return str.replace(regExp, (c) => '&' + entities[c] + ';');
  };

  /**
   * Renders a rolled expression as a Roll20-style inline-roll span showing the total, with a hover tooltip of the
   * formula and dice. The border colour marks a crit (green), fumble (red) or both (blue).
   *
   * @param {object} roll - Inline roll from msg.inlinerolls (needs expression and results).
   * @param {boolean} hideformula - If true, omit the tooltip so the formula is hidden.
   * @returns {string} HTML <span> for the inline roll.
   */
  const makeInlineroll = (roll, hideformula) => {
    const boundary = (results) => {
      switch (detectCritical(results)) {
        case 'crit':
          return ';border:2px solid #3FB315';
        case 'mixed':
          return ';border:2px solid #4A57ED';
        case 'fumble':
          return ';border:2px solid #B31515';
        default:
          return '';
      }
    };
    const background = 'background-color: #FEF68E';
    return (
      '<span ' +
      `class="showtip tipsy" title="Rolling ${htmlReplace(roll.expression)} = ${rollToText(roll.results)}" ` +
      `style="display:inline-block;min-width:1em;color:#000000;font-size:1.2em;font-weight:bold;padding:0 3px;vertical-align:middle;${background}; ` +
      `cursor:${'help'}${boundary(roll.results)}">${roll.results.total || '0'}</span>`
    );
  };
  /**
   * Recursively converts a Roll20 roll result tree into tooltip text, wrapping individual dice in crit/fumble styled
   * spans.
   *
   * @param {object} roll - Roll20 roll result node (type 'R' dice, 'M' math, 'V' roll set, 'G' group).
   * @returns {string} Text/HTML describing the roll; '' for unknown node types.
   */
  const rollToText = (roll) => {
    switch (roll.type) {
      case 'R': {
        const c = roll.mods?.customCrit || [
            {
              comp: '==',
              point: roll.sides,
            },
          ],
          f = roll.mods?.customFumble || [
            {
              comp: '==',
              point: 1,
            },
          ],
          styledRolls = roll.results.map((r) => {
            let style = '';
            if (rollIsCrit(r.v, c[0].comp, c[0].point)) {
              style = ' critsuccess';
            } else if (rollIsCrit(r.v, f[0].comp, f[0].point)) {
              style = ' critfail';
            }
            return `<span class='basicdiceroll${style}'>${r.v}</span>`;
          });
        return `(${styledRolls.join('+')})`;
      }
      case 'M':
        return roll.expr
          .toString()
          .replaceAll(/([+-])/g, '$1 ')
          .replaceAll('*', '&' + 'ast' + ';');
      case 'V':
        return roll.rolls.map(rollToText).join(' ');
      case 'G':
        return `'(${roll.rolls.map((a) => a.map(rollToText).join(' ')).join(' ')})`;
      default:
        return '';
    }
  };
  /**
   * Recursively checks a Roll20 roll result tree for critical successes and fumbles, honouring custom crit/fumble
   * ranges (cs/cf).
   *
   * @param {object} roll - Roll20 roll result node.
   * @returns {('crit'|'fumble'|'mixed'|false)} 'mixed' if both occur, 'crit' or 'fumble' if only one does, otherwise
   *   false.
   */
  const detectCritical = (roll) => {
    let s = [];
    if (roll.type === 'V') s = (roll.rolls || []).map(detectCritical);
    if (roll.type === 'G') s = (roll.rolls || []).flat(Infinity).map(detectCritical);
    if (roll.type === 'R') {
      const crit = roll.mods?.customCrit || [
        {
          comp: '==',
          point: roll.sides || 0,
        },
      ];
      const fumble = roll.mods?.customFumble || [
        {
          comp: '==',
          point: 1,
        },
      ];
      if (roll.results.some((r) => rollIsCrit(r.v, crit[0].comp, crit[0].point))) s.push('crit');
      if (roll.results.some((r) => rollIsCrit(r.v, fumble[0].comp, fumble[0].point))) s.push('fumble');
    }
    const c = s.includes('crit'),
      f = s.includes('fumble'),
      m = s.includes('mixed') || (c && f);
    if (m) return 'mixed';
    if (c) return 'crit';
    return f ? 'fumble' : false;
  };
  /**
   * Compares one die value against a crit/fumble threshold.
   *
   * @param {number} value - Die result.
   * @param {string} comp - Comparison operator: '==', '<=' or '>='.
   * @param {number} point - Threshold value.
   * @returns {boolean|undefined} Result of the comparison; undefined for an unknown operator.
   */
  const rollIsCrit = (value, comp, point) => {
    switch (comp) {
      case '==':
        return value == point;
      case '<=':
        return value <= point;
      case '>=':
        return value >= point;
    }
  };

  // ————— ROLL PARSING —————
  //returns character object for given name

  /**
   * Looks up a character in the journal by name (case-insensitive). Used to find the character whose default
   * token is spawned as the AoE control token.
   *
   * @param {string} charName - Character name to find.
   * @returns {object|undefined} First matching Roll20 character, or undefined if none.
   */
  const getCharacterFromName = function (charName) {
    const character = findObjs(
      {
        _type: 'character',
        name: charName,
      },
      { caseInsensitive: true },
    )[0];
    return character;
  };

  //libInline HTML-encodes roll expressions (e.g. "*" -> "&#42;", "{" -> "&#123;", "<" -> "&#xFF1C;").
  //Decode them all before re-rolling, otherwise [[2*13d6]] was re-rolled as [[2&#42;13d6]] = 2.
  /**
   * Decodes the HTML entities libInline puts into roll expressions (e.g. &#42; for *) so the expression can be
   * re-rolled correctly; without this [[2*13d6]] would be re-rolled as [[2&#42;13d6]].
   *
   * @param {string} expr - Encoded inline-roll expression (falsy values are treated as an empty string).
   * @returns {string} Decoded expression.
   */
  const codePointText = (whole, code) => (code <= 0x10ffff ? String.fromCodePoint(code) : whole);

  const decodeInlineExpression = function (expr) {
    return String(expr || '')
      .replaceAll(/&#x([0-9a-f]+);/gi, (whole, hex) => codePointText(whole, Number.parseInt(hex, 16)))
      .replaceAll(/&#(\d+);/g, (whole, dec) => codePointText(whole, Number.parseInt(dec, 10)))
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&quot;', '"')
      .replaceAll('&amp;', '&')
      .replaceAll('\uFF1C', '<'); //fullwidth <
  };

  /**
   * Replaces each $[[n]] placeholder in a string with that roll's total from libInline data, and collects the
   * roll objects that were used.
   *
   * A placeholder with no roll data means the message lost its inline rolls on the way, which happens when another
   * Mod such as SelectManager's !forselected sends the command on with sendChat. That is thrown as a message for the
   * caller rather than crashing on the missing total.
   *
   * @param {string} [str] - Text containing $[[n]] placeholders (missing when an argument has no "|value").
   * @param {object[]} parsedInlines - Inline roll data from libInline.getRollData.
   * @returns {{text: string, inlines: object[]}} Substituted text and the inline rolls it referenced.
   * @throws {string} When a placeholder has no matching inline roll.
   */
  const substituteInlineRolls = function (str, parsedInlines) {
    let index;
    const inlineArr = [];
    const reg = /\$\[\[\d+\]\]/g;

    str = str === undefined || str === null ? '' : String(str);
    const foundInlines = str.match(reg) || [];

    foundInlines.forEach((inline) => {
      index = inline.replace(/\$\[\[/, '').replace(/\]\]/, '');
      if (parsedInlines[index]?.total === undefined) {
        //Square brackets are sent as entities: sendChat would try to roll a literal [[formula]] and crash the sandbox
        throw new ChatError(tr('errors.inlineRoll', { index: Number(index) + 1 }));
      }
      str = str.replace(inline, parsedInlines[index].total);
      inlineArr.push(parsedInlines[index]);
    });
    return { text: str, inlines: inlineArr };
  };

  /**
   * Parses a !smartaoe chat message into "--cmd|value" arguments, flattening {{ }} wrappers and <br/> line breaks and
   * substituting inline-roll totals. Mutates msg.content as a side effect.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {{cmd: string, params: string, inlines: object[]}[]} One entry per argument; cmd is lower-cased.
   */
  const parseArgs = function (msg) {
    msg.content = unwrapDoubleBraces(msg.content.replaceAll('<br/>\n', ' '));

    const parsedInlines = libInline.getRollData(msg) || [];

    //Check for inline rolls
    let args = splitBeforeFlag(msg.content, '--');
    args.shift();
    args = args.map((arg) => {
      const cmds = arg.split('|');
      const retVals = substituteInlineRolls(cmds[1], parsedInlines);

      return {
        cmd: cmds.shift().toLowerCase().trim(),
        params: retVals.text,
        inlines: retVals.inlines,
      };
    });
    return args;
  };

  /**
   * Turns a value read from a character sheet into text. Beacon sheets can return numbers, booleans (true/false
   * become '1'/'0' so they work in roll formulas) and arrays (joined with commas).
   *
   * @param {*} value - Value from getSheetItem or an attribute's 'current'.
   * @returns {string} The value as text ('' when missing).
   */
  const sheetValueToString = function (value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? '1' : '0';
    if (Array.isArray(value)) return value.map(sheetValueToString).join(',');
    if (typeof value === 'object') return '';
    return String(value);
  };

  /**
   * Reads a character sheet item with getSheetItem, which also sees Beacon (e.g. D&D 2024) computed properties that
   * findObjs and getAttrByName miss. Tries the name as given, then the Beacon custom-attribute form "user.<name>"
   * only if the sheet has no such item: an item that exists but is empty (e.g. an NPC with no resistances) stops
   * there, because Roll20 logs an error to the API console for every missing user.* attribute.
   *
   * @param {string} charID - Roll20 character ID.
   * @param {string} attrName - Attribute or computed property name.
   * @param {string} [type='current'] - 'current' or 'max'.
   * @returns {Promise<{name: string, value: *}|undefined>} The name that matched and its value, or undefined if
   *   getSheetItem is unavailable or nothing matched (or the value is empty).
   */
  const getSheetValue = async function (charID, attrName, type = 'current') {
    if (typeof getSheetItem !== 'function') return undefined;
    for (const name of [attrName, `user.${attrName}`]) {
      let value;
      try {
        value = await getSheetItem(charID, name, type);
      } catch (err) {
        continue; //not found on this sheet; try the next name
      }
      if (value === '') return undefined;
      if (value !== null && value !== undefined) return { name, value };
    }
    return undefined;
  };

  /**
   * Reads one value of a character's attribute: the legacy attribute object if there is one (case-insensitive name),
   * otherwise the sheet item (Beacon sheets). An empty legacy attribute doesn't hide a sheet item: Beacon characters
   * can carry leftover legacy attributes (e.g. from a 2014 sheet or another mod) with the same name.
   *
   * @param {string} charID - Roll20 character ID.
   * @param {string} attrName - Attribute name.
   * @param {string} [type='current'] - 'current' or 'max'.
   * @returns {Promise<{attr: object|undefined, sheetName: string|undefined, raw: string}|undefined>} The legacy
   *   attribute or the sheet item name that matched, and the value as text; undefined if neither exists.
   */
  const readCharacterValue = async function (charID, attrName, type = 'current') {
    const attr = findObjs(
      {
        _type: 'attribute',
        name: attrName,
        _characterid: charID,
      },
      { caseInsensitive: true },
    )[0];
    const legacyRaw = attr ? sheetValueToString(attr.get(type)) : '';
    if (attr && legacyRaw !== '') return { attr, sheetName: undefined, raw: legacyRaw };
    const sheetValue = await getSheetValue(charID, attrName, type);
    if (sheetValue) return { attr: undefined, sheetName: sheetValue.name, raw: sheetValueToString(sheetValue.value) };
    if (attr) return { attr, sheetName: undefined, raw: legacyRaw };
    return undefined;
  };

  //replaceAttributes and processTokenRolls modified from Jakob's group-check script
  /**
   * Recursively expands @{attribute} references in a roll formula using the given character's attribute values.
   * Reads through getSheetItem first (works for legacy and Beacon sheets), then getAttrByName (legacy sheet
   * defaults). Missing attributes become empty strings.
   *
   * @param {string} formula - Roll formula containing @{attrName} references.
   * @param {string} charID - Roll20 character ID to read attributes from.
   * @returns {Promise<string>} Formula with all attribute references replaced.
   */
  const replaceAttributes = async function (formula, charID) {
    const myGetAttrByName = async (attrName) => {
      const sheetValue = await getSheetValue(charID, attrName);
      if (sheetValue) return sheetValueToString(sheetValue.value);
      return sheetValueToString(getAttrByName(charID, attrName));
    };

    //a pass replaces every reference; repeat while values themselves contain references
    while (/@{(.*?)}/.test(formula)) {
      const names = [...new Set([...formula.matchAll(/@{(.*?)}/g)].map((m) => m[1]))];
      const values = {};
      for (const name of names) values[name] = await myGetAttrByName(name);
      formula = formula.replaceAll(/@{(.*?)}/g, (_, attrName) => values[attrName]);
    }
    return formula;
  };

  /**
   * Sorts target entries by layer name in descending order, so "objects" targets come before "gmlayer" ones
   * (keeps hidden-name numbering from leaking GM-layer targets). Sorts in place.
   *
   * @param {object[]} tokenRolls - Target entries from processTokenRolls (each with a layer property).
   * @returns {object[]} The same array, sorted.
   */
  const sortTokenRollsByLayer = function (tokenRolls) {
    //sorts in descending order ("objects", then "gmlayer")
    tokenRolls.sort((a, b) => {
      const layerA = a.layer.toLowerCase(),
        layerB = b.layer.toLowerCase();

      if (layerA > layerB) {
        return -1;
      }
      if (layerA < layerB) {
        return 1;
      }
      return 0;
    });
    return tokenRolls;
  };

  /**
   * Removes the damage types that only apply to nonmagical attacks from a resistance, vulnerability or immunity list
   * (e.g. 2014 stat blocks' "bludgeoning, piercing, and slashing from nonmagical attacks that aren't silvered"). AoEs
   * are treated as magical, as for Magic Resistance, so these mustn't match a bludgeoning AoE.
   *
   * @param {string} text - Lower-cased damage type list.
   * @returns {string} The list without the nonmagical damage types.
   */
  const removeNonmagicalDamage = function (text) {
    //"bludgeoning, piercing, and slashing", "bludgeoning or piercing", ...
    const physical = String.raw`(?:(?:bludgeoning|piercing|slashing)(?:\s*,\s*(?:and\s+|or\s+)?|\s+(?:and|or)\s+)?)+`;
    return text
      .replaceAll(new RegExp(String.raw`${physical}\s*(?:damage\s+)?from\s+non-?magical[^;]*`, 'g'), '')
      .replaceAll(new RegExp(String.raw`non-?magical\s+${physical}[^;]*`, 'g'), '');
  };

  /**
   * Checks a Beacon (D&D 2024) sheet's "store" attribute for an enabled Magic Resistance feature. Only feature names
   * are checked: the whole store also holds item and spell text, which can mention magic resistance.
   *
   * @param {*} store - The current value of the character's "store" attribute (an object on Beacon sheets).
   * @returns {boolean} True if the sheet has an enabled feature named Magic Resistance.
   */
  const hasBeaconMagicResistance = function (store) {
    let data = store;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch (err) {
        return false;
      }
    }
    const integrants = data?.integrants?.integrants;
    if (!integrants || typeof integrants !== 'object') return false;
    return Object.values(integrants).some(
      (item) =>
        item &&
        item._enabled !== false &&
        typeof item.name === 'string' &&
        item.name.toLowerCase().includes('magic resistance'),
    );
  };

  /**
   * Builds the saving-throw entry for one target token: reads its resistances, vulnerabilities and immunities from the
   * link's configured attributes, detects Magic Resistance (roll twice), and expands the save formula with the
   * character's attributes ([[0]] when the AoE has no save). Attributes not found as legacy attribute objects are
   * read from the sheet with getSheetItem (Beacon sheets); Magic Resistance is read from a Beacon sheet's features.
   *
   * @param {object} token - Roll20 graphic (token) hit by the AoE.
   * @param {object} link - AoE link from state.
   * @returns {Promise<object|null>} Target entry (pic, name, layer, saveName, DC, roll2x, formula, id, RVI strings),
   *   or null if the token has no character.
   */
  const processTokenRolls = async function (token, link) {
    const charID = token.get('represents'),
      character = getObj('character', charID),
      displayName = token.get('name');
    const tokenPic = token.get('imgsrc').replace(/(?:max|original|med)\.png/, 'thumb.png');
    const layer = token.get('layer');

    const attrs = findObjs(
      {
        _type: 'attribute',
        _characterid: charID,
      },
      { caseInsensitive: true },
    );

    let resistances = '';
    let vulnerabilities = '';
    let immunities = '';
    let roll2x = false;

    /**
     * Joins the lower-cased values of the named attributes: legacy attribute objects where they have a value,
     * otherwise the sheet item of that name (an empty leftover legacy attribute must not hide a Beacon sheet's value).
     *
     * @param {string[]} attrNames - Attribute names configured on the link (e.g. resistAttrs).
     * @returns {Promise<string>} The values joined, '' when none are found.
     */
    const readDamageAttrs = async (attrNames) => {
      const values = [];
      for (const attrName of attrNames) {
        const legacyValues = (attrs || [])
          .filter((att) => att.get('name') === attrName)
          .map((e) => sheetValueToString(e.get('current')).toLowerCase())
          .filter((v) => v !== '');
        if (legacyValues.length > 0) {
          values.push(...legacyValues);
        } else {
          const sheetValue = await getSheetValue(charID, attrName);
          if (sheetValue) values.push(sheetValueToString(sheetValue.value).toLowerCase());
        }
      }
      return values.map(removeNonmagicalDamage).join('');
    };

    if (!character) return null;

    resistances = await readDamageAttrs(link.resistAttrs);
    vulnerabilities = await readDamageAttrs(link.vulnerableAttrs);
    immunities = await readDamageAttrs(link.immunityAttrs);

    if (attrs) {
      //Magic Resistance (likely 5e-only)
      const tempAttrs = attrs.filter((att) => {
        const current = att.get('current');
        if (att.get('name') === 'store') return hasBeaconMagicResistance(current);
        return sheetValueToString(current).toLowerCase().includes('magic resist');
      });
      if (tempAttrs.length > 0) {
        roll2x = true;
      }
    }

    let computedFormula;
    if (link.noSave === true) {
      computedFormula = '[[0]]';
    } else {
      computedFormula = await replaceAttributes(link.saveFormula, charID);
    }

    return {
      pic: tokenPic,
      name: displayName,
      layer: layer,
      //"roll2": (ro === "roll2"),
      saveName: link.saveName,
      DC: link.DC,
      //"damage": damage,
      roll2x: roll2x,
      formula: computedFormula,
      id: token.id,
      resistances: resistances,
      vulnerabilities: vulnerabilities,
      immunities: immunities,
    };
  };

  // Format inline rolls
  /**
   * Recursively sums the raw dice values in a Roll20 roll result, ignoring dropped dice and non-dice terms.
   *
   * @param {object} roll - Roll20 roll result node (type V, G or R).
   * @returns {number} Sum of kept dice results (0 for other node types).
   */
  const extractDiceRoll = (roll) => {
    if (roll.type === 'V' && roll.rolls) {
      return roll.rolls.map(extractDiceRoll).reduce((m, x) => m + x, 0);
    }
    if (roll.type === 'G' && roll.rolls) {
      return roll.rolls
        .flat(Infinity)
        .map(extractDiceRoll)
        .reduce((m, x) => m + x, 0);
    }
    if (roll.type === 'R') {
      return roll.results
        .filter((x) => x.v && !x.d)
        .map((x) => x.v)
        .reduce((m, x) => m + x, 0);
    } else {
      return 0;
    }
  };

  /**
   * Copies roll results from sendChat callback messages into the matching rows (damage rolls or targets), adding
   * result_n (totals), raw_n (dice only) and styled_n (inline-roll HTML) for each line n of the rolled text.
   *
   * @param {object[][]} messages - Message arrays returned by sendChat callbacks, one per row.
   * @param {object[]} rows - Rows to populate, in the same order (mutated).
   * @returns {object[]} The populated rows.
   */
  const attachRollResults = function (messages, rows) {
    messages.forEach((msgList, j) => {
      const inlinerollData = (msgList[0].inlinerolls || []).map((roll) => {
        return {
          raw: extractDiceRoll(roll.results),
          result: roll.results.total || 0,
          styled: makeInlineroll(roll), //convert to variable later
        };
      });
      msgList[0].content.split('<br>').forEach((str, n) => {
        rows[j][`result_${n + 1}`] = [];
        rows[j][`raw_${n + 1}`] = [];
        rows[j][`styled_${n + 1}`] = str.replaceAll(/\$\[\[(\d+)\]\]/g, (_, number) => {
          rows[j][`result_${n + 1}`].push(inlinerollData[Number.parseInt(number)].result);
          rows[j][`raw_${n + 1}`].push(inlinerollData[Number.parseInt(number)].raw);
          return inlinerollData[Number.parseInt(number)].styled;
        });
      });
    });
    return rows;
  };

  //this was modified from Jakob's group-check api script

  // ————— !smartaoe OPTIONS —————
  // Every --option of !smartaoe, its default, and how its value is read. The table replaces one long switch: each
  // entry gets the options object being built, the option's text and the context of the command.

  /**
   * The options of a new AoE before any --option is read.
   *
   * @returns {object} Default options; cardParameters is a fresh copy of the default chat card style.
   */
  const aoeDefaults = () => ({
    whisperAll: false,
    whisperResults: false,
    selectedID: undefined,
    playerID: undefined, //which player called the script. Will determine who gets whispered results
    radius: 'variable', //maximum radius, in pixels
    wallWidth: 70,
    originType: 'center', //"nearest" corner/face, "center"
    aoeType: 'line',
    offsetX: 0,
    offsetY: 0,
    forceIntersection: undefined,
    coneWidth: undefined,
    minGridArea: 0.01, //from 0 to 1, minimum fraction of grid cell to be "counted" as within AoE (ignored for lines)
    minTokArea: 0.01, //from 0 to 1, minimum fraction of token area in order to be "counted" as within AoE
    fxType: '',
    controlTokName: defaultControlTokName,
    controlTokSize: 1,
    controlTokSide: -999,
    aoeColor: '#ff000050',
    aoeOutlineColor: '#ff0000',
    gridColor: '#000000',
    instant: false,
    isDrawing: false,
    ignoreAttr: '',
    ignoreVal: '',
    outlineOnly: false,
    blockedBy: 'none', //'none', 'line' (stops at walls) or 'spread' (also flows round corners)
    aoeLayer: 'objects',
    DC: 0,
    noSave: false,
    saveFormula: '',
    saveName: '',
    damageFormula1: 'damageFormula1',
    damageFormula2: 'damageFormula2',
    rollDamage1: false,
    rollDamage2: false,
    damageBase1: 0,
    damageBase2: 0,
    damageType1: '',
    damageType2: '',
    damageBar: [1],
    conditionFail: '',
    conditionPass: '',
    zeroHPmarker: '',
    removeAtZero: false,
    autoApply: false,
    aoeFloat: false,
    tooltip: '',
    damageSaveRule: '*0.5',
    resistanceRule: '*0.5',
    vulnerableRule: '*2',
    immunityRule: '*0',
    resistAttrs: ['npc_resistances'],
    vulnerableAttrs: ['npc_vulnerabilities'],
    immunityAttrs: ['npc_immunities'],
    convertRadius: '', //unit to convert the radius from ("u" or a page unit such as "ft"), or '' for pixels
    convertWidth: '', //the same for the wall width
    hideNames: false,
    getFillColor: false,
    getOutlineColor: false,
    resourceName: '',
    resourceCost: 0,
    resourceAlias: '',
    resourceLimit: '',
    spawnSound: '',
    moveSound: '',
    triggerSound: '',
    deleteSound: '',
    turnName: '',
    turnValue: 0,
    turnFormula: 0,
    linkTurnToToken: true,
    casterCondition: '',
    casterConditionOnFail: false,
    affectsCaster: false,
    cardParameters: { ...defaultParameters },
  });

  /** Whether an option's text means yes. */
  const isYes = (param) => _.contains(['true', 'yes', '1'], param.toLowerCase());

  /** Whether an option's text means no. */
  const isNo = (param) => _.contains(['false', 'no', '0'], param.toLowerCase());

  /** A comma list without spaces round the commas (as the statusmarkers property needs). */
  const markerList = (param) =>
    param
      .split(',')
      .map((s) => s.trim())
      .join(',');

  /** A comma list as an array of trimmed names. */
  const nameList = (param) => param.split(',').map((s) => s.trim());

  /** A rule such as "* 0.5" without its spaces. */
  const rule = (param) => param.replaceAll(/\s+/g, '');

  /** A <<formula>> written for SmartAoE to roll, turned into a Roll20 inline roll: "<<1d20 +a{dodge}>>" → "[[1d20+@{dodge}]]". */
  const customFormula = (param) =>
    param.replaceAll('<<', '[[').replaceAll('>>', ']]').replaceAll('a{', '@{').replaceAll(/\s+/g, '');

  /** Reads a number with an optional unit ("30ft", "6u") into a value and the unit to convert from. */
  const sizeWithUnit = (valueKey, unitKey) => (o, param) => {
    o[valueKey] = Number.parseFloat(param);
    //if not an empty string, we will use page settings to convert radius to "u" or other map-defined units
    const unit = param.match(/[a-z]+/gi);
    if (unit !== null) {
      o[unitKey] = unit[0];
    }
  };

  /** Sets an option to the text as given. */
  const text = (key) => (o, param) => {
    o[key] = param;
  };

  /** Sets a chat card style setting to the text as given. */
  const cardText = (key) => (o, param) => {
    o.cardParameters[key] = param;
  };

  /** Sets an option to true when the text means yes, and leaves it alone otherwise. */
  const onlyYes = (key) => (o, param) => {
    if (isYes(param)) {
      o[key] = true;
    }
  };

  /** Sets an option to whether the text means yes. */
  const yesNo = (key) => (o, param) => {
    o[key] = isYes(param);
  };

  /**
   * Reads a cone --aoeType: a 5e cone, a Pathfinder cone, or a cone with its width in degrees (90 when none is given).
   *
   * @param {object} o - Options being built.
   * @param {string} w - The option text in lower case.
   * @param {string} param - Option text, e.g. "cone, 60".
   * @param {object} ctx - Command context (whisperString).
   */
  const readConeType = (o, w, param, ctx) => {
    if (w.includes('5econe')) {
      o.aoeType = '5econe';
      o.coneWidth = 53.14;
    } else if (w.includes('pfcone')) {
      o.aoeType = 'PFcone';
      o.coneWidth = 90;
    } else {
      o.aoeType = 'cone';
      const tempType = param.split(',').map((layer) => layer.trim());
      //a plain "cone" is a 90deg cone; only a width that is given but unreadable is worth a warning
      o.coneWidth = tempType.length > 1 && tempType[1] !== '' ? Number.parseFloat(tempType[1]) : 90;
      if (!isNumber(o.coneWidth)) {
        sayLine(ctx.whisperString, tr('messages.coneWidth'));
        o.coneWidth = 90;
      }
    }
  };

  /**
   * Reads --aoeType: the shape, and for a circle or square whether it floats (is placed by its control token).
   *
   * @param {object} o - AoE options.
   * @param {string} param - The value as written, e.g. "circle, float" or "cone, 60".
   * @param {object} ctx - Includes whisperString.
   */
  const readAoeType = (o, param, ctx) => {
    const w = param.toLowerCase();
    if (w.includes('circle') || w.includes('sq')) {
      if (w.includes('circle')) {
        o.aoeType = w.includes('pfcircle') ? 'PFcircle' : 'circle';
      } else {
        o.aoeType = 'square';
      }
      if (w.includes('float')) {
        o.aoeFloat = true;
      }
    } else if (w.includes('cone')) {
      readConeType(o, w, param, ctx);
    } else if (w.includes('wall')) {
      o.aoeType = 'wall';
      o.aoeFloat = true;
      o.originType = 'nearest,face';
    } else {
      //default
      o.aoeType = 'line';
    }
  };

  /**
   * Reads a fill or outline colour: an HTML colour, or "player" for the caller's colour (looked up later when another
   * Mod called SmartAoE).
   *
   * @param {string} key - 'aoeColor' or 'aoeOutlineColor'.
   * @param {string} laterFlag - Option that asks for the player's colour once --playerID is known.
   * @returns {Function} The option reader.
   */
  const playerColour = (key, laterFlag) => (o, param, ctx) => {
    //user passed an html color
    if (param.includes('#')) {
      o[key] = toFullColor(param.split('#')[1]);
    } else if (param.includes('player') && 'API' !== ctx.msg.playerid) {
      if (ctx.player) {
        //player was obtained from msg.playerid. Will fail when called from API
        o[key] = ctx.player.get('color') + '50';
      } else {
        sayLine(ctx.whisperString, tr('messages.playerColour', { key }));
      }
    } else if ('API' === ctx.msg.playerid) {
      //attempt to get player color later in the script (after all args have been parsed - user should have passed a playerID)
      o[laterFlag] = true;
    }
  };

  /**
   * Reads --damageFormula1 or 2: a <<formula>> for SmartAoE to roll, an inline roll, or a fixed number.
   *
   * @param {number} n - 1 or 2.
   * @returns {Function} The option reader.
   */
  const damageFormula = (n) => (o, param, ctx) => {
    const d = param.toLowerCase();
    if (d.includes('<<')) {
      //custom formula, user-defined: "<<(8+?{Cast at what level?|3,0|4,1})d6>>" becomes something like "[[(8+1)d6]]"
      o[`damageFormula${n}`] = customFormula(param);
      o[`rollDamage${n}`] = true;
    } else if (ctx.inlines[0] === undefined) {
      o[`damageBase${n}`] = Number.parseInt(d);
    } else {
      o[`damageFormula${n}`] = `[[${decodeInlineExpression(ctx.inlines[0].expression)}]]`;
      o[`rollDamage${n}`] = true;
    }
  };

  /** Reads --resource|attrName, cost, alias, limit. */
  const readResource = (o, param, ctx) => {
    const r = param.split(',');
    o.resourceName = r[0].trim();
    if (r.length > 1) {
      o.resourceCost = Number.parseFloat(r[1].trim());
      if (!isNumber(o.resourceCost)) {
        ctx.errors.push(tr('errors.resourceCost', { value: r[1] }));
      }
    } else {
      o.resourceCost = 1;
    }
    o.resourceAlias = r.length > 2 && r[2].trim() !== '' ? r[2].trim() : o.resourceName;
    //a limit makes the resource count up (uses so far, e.g. 2024 sheet *_slots_expended) instead of down
    o.resourceLimit = r.length > 3 ? r[3].trim() : '';
  };

  /** Reads --turnorder|name, value, formula, linked. */
  const readTurnOrder = (o, param, ctx) => {
    const t = nameList(param);
    o.turnName = t[0];
    if (t.length > 1) {
      if (Number.isNaN(Number.parseInt(t[1]))) {
        ctx.errors.push(tr('errors.turnValue'));
      } else {
        o.turnValue = Number.parseInt(t[1]);
      }
    }
    if (t.length > 2) {
      if (Number.isNaN(Number.parseInt(t[2]))) {
        ctx.errors.push(tr('errors.turnFormula'));
      } else {
        o.turnFormula = Number.parseInt(t[2]);
      }
    }
    if (t.length > 3) {
      o.linkTurnToToken = !isNo(t[3]);
    }
  };

  /** Reads --blockedBy|walls, "walls, spread" or none. */
  const readBlockedBy = (o, param, ctx) => {
    const words = nameList(param.toLowerCase());
    if (_.contains(['none', 'off', 'false', 'no', '0'], words[0])) {
      o.blockedBy = 'none';
    } else if (words[0].startsWith('wall')) {
      o.blockedBy = words.includes('spread') ? 'spread' : 'line';
    } else {
      ctx.errors.push(tr('errors.blockedBy'));
    }
  };

  /** Reads --aoeLayer: the objects, GM or map layer. */
  const readLayer = (o, param, ctx) => {
    if (/obj|tok/i.test(param)) {
      o.aoeLayer = 'objects';
    } else if (/gm/i.test(param)) {
      o.aoeLayer = 'gmlayer';
    } else if (/map/i.test(param)) {
      o.aoeLayer = 'map';
    } else {
      ctx.errors.push(tr('errors.layer'));
    }
  };

  /** Reads --saveFormula: a named save (5eDEX …) or a formula of the GM's own. */
  const readSaveFormula = (o, param) => {
    const s = param.toLowerCase();
    if (Object.hasOwn(saveList, s)) {
      o.saveFormula = saveList[s].formula;
      o.saveName = saveList[s].name;
    } else {
      //custom formula, user-defined: "<<1d20 +a{dodge}[DODGE]>>" becomes "[[1d20+@{dodge}[DODGE]]]"
      o.saveFormula = customFormula(param);
    }
  };

  const CARD_TEXT_OPTIONS = [
    'title',
    'leftsub',
    'rightsub',
    'titlecardbackground',
    'titlefontface',
    'titlefontcolor',
    'titlefontsize',
    'titlefontlineheight',
    'subtitlefontface',
    'subtitlefontcolor',
    'subtitlefontsize',
    'bodyfontface',
    'bodyfontsize',
    'tablebgcolor',
    'tableborder',
    'tableborderradius',
    'tableshadow',
    'titlecardbottomborder',
    'evenrowbackground',
    'oddrowbackground',
    'evenrowfontcolor',
    'oddrowfontcolor',
  ];

  const describe = (o, param) => {
    o.cardParameters.descriptiontext = param.replaceAll(/%(.*?)%/g, '<$1>');
  };

  const hideNames = onlyYes('hideNames');

  /** How each lower-cased --option is read. */
  const OPTION_READERS = {
    selectedid: text('selectedID'),
    playerid: text('playerID'),
    radius: sizeWithUnit('radius', 'convertRadius'),
    width: sizeWithUnit('wallWidth', 'convertWidth'),
    controltokname: text('controlTokName'),
    controltoksize: (o, param) => {
      o.controlTokSize = Number.parseFloat(param);
    },
    controltokside: text('controlTokSide'),
    aoetype: readAoeType,
    origin: text('originType'),
    offset: (o, param) => {
      const direction = param.split(',');
      o.offsetX = Number.parseFloat(direction[0]); //converted to pixels later
      o.offsetY = Number.parseFloat(direction[1]);
    },
    forceintersection: (o, param) => {
      if (isYes(param)) {
        o.forceIntersection = true;
        o.isDrawing = true;
      } else if (isNo(param)) {
        o.forceIntersection = false;
      }
    },
    mingridarea: (o, param) => {
      o.minGridArea = Number.parseFloat(param);
    },
    mintokarea: (o, param) => {
      o.minTokArea = Number.parseFloat(param);
    },
    fx: text('fxType'),
    aoecolor: playerColour('aoeColor', 'getFillColor'),
    aoeoutlinecolor: playerColour('aoeOutlineColor', 'getOutlineColor'),
    gridcolor: (o, param) => {
      if (param.includes('#')) {
        o.gridColor = toFullColor(param.split('#')[1]);
      }
    },
    instant: yesNo('instant'),
    isdrawing: (o, param) => {
      if (o.aoeFloat || isYes(param)) {
        o.isDrawing = true;
      }
    },
    ignore: (o, param) => {
      const ig = nameList(param);
      if (ig.length < 2) {
        throw new ChatError(tr('errors.ignore'));
      }
      o.ignoreAttr = ig[0];
      o.ignoreVal = ig[1];
    },
    dc: (o, param) => {
      o.DC = Number.parseInt(param);
    },
    nosave: (o, param) => {
      if (isYes(param)) {
        o.noSave = true;
        o.DC = 999999;
      }
    },
    saveformula: readSaveFormula,
    bar: (o, param) => {
      o.damageBar = param.split(',').map((b) => Number.parseInt(b.trim()));
    },
    autoapply: onlyYes('autoApply'),
    damageformula1: damageFormula(1),
    damageformula2: damageFormula(2),
    damagetype1: text('damageType1'),
    damagetype2: text('damageType2'),
    conditionfail: (o, param) => {
      o.conditionFail = markerList(param);
    },
    conditionpass: (o, param) => {
      o.conditionPass = markerList(param);
    },
    zerohpmarker: (o, param) => {
      o.zeroHPmarker = markerList(param);
    },
    removeatzero: onlyYes('removeAtZero'),
    resistattr: (o, param) => {
      o.resistAttrs = nameList(param);
    },
    vulnerableattr: (o, param) => {
      o.vulnerableAttrs = nameList(param);
    },
    immunityattr: (o, param) => {
      o.immunityAttrs = nameList(param);
    },
    damagesaverule: (o, param) => {
      o.damageSaveRule = rule(param);
    },
    resistancerule: (o, param) => {
      o.resistanceRule = rule(param);
    },
    vulnerablerule: (o, param) => {
      o.vulnerableRule = rule(param);
    },
    hidename: hideNames,
    hidenames: hideNames,
    desc: describe,
    description: describe,
    ...Object.fromEntries(CARD_TEXT_OPTIONS.map((key) => [key, cardText(key)])),
    chatavatarsenabled: (o, param) => {
      o.cardParameters.leftmargin = isYes(param) ? '-42px' : '-12px';
    },
    resource: readResource,
    spawnsound: text('spawnSound'),
    movesound: text('moveSound'),
    triggersound: text('triggerSound'),
    deletesound: text('deleteSound'),
    whisperall: yesNo('whisperAll'),
    whisperresults: yesNo('whisperResults'),
    turnorder: readTurnOrder,
    tooltip: text('tooltip'),
    blockedby: readBlockedBy,
    outlineonly: yesNo('outlineOnly'),
    aoelayer: readLayer,
    castercondition: (o, param) => {
      const c = nameList(param);
      o.casterCondition = c[0];
      if (c.length > 1) {
        o.casterConditionOnFail = /onfail/i.test(param);
      }
    },
    affectscaster: yesNo('affectsCaster'),
  };

  /**
   * Reads every --option of a !smartaoe command into an options object.
   *
   * @param {{cmd:string, params:string, inlines:object[]}[]} args - Arguments from parseArgs.
   * @param {object} ctx - Command context: msg, player (the caller, for --aoeColor|player) and whisperString.
   * @returns {{options: object, errors: string[]}} The options, and any problems to report before going on.
   */
  const readAoeOptions = function (args, ctx) {
    const options = aoeDefaults();
    const errors = [];
    for (const arg of args) {
      const option = arg.cmd.toLowerCase().trim();
      const reader = Object.hasOwn(OPTION_READERS, option) ? OPTION_READERS[option] : undefined;
      if (reader) {
        reader(options, arg.params.trim(), { ...ctx, inlines: arg.inlines, errors });
      } else {
        errors.push(tr('errors.unknownParameter', { name: option }));
      }
    }
    return { options, errors };
  };

  // ————— !smartaoe —————

  /**
   * Converts an `--offset` value from grid squares to pixels. On a token bigger than one square the offset is
   * measured from the token's edge, so half the token's size is added in the offset's direction.
   *
   * @param {number} offset - Offset in grid squares (may be negative).
   * @param {number} size - Origin token width or height in pixels.
   * @param {number} gridIncrement - Page snapping increment.
   * @returns {number} Offset in pixels.
   */
  const offsetToPixels = function (offset, size, gridIncrement) {
    const px = offset * 70 * gridIncrement;
    if (size <= 70 * gridIncrement || offset === 0) return px;
    return offset > 0 ? px + size / 2 : px - size / 2;
  };

  /**
   * Finds the caster (origin) token and who controls the AoE: from the selection or --selectedID when a player sends
   * the command, or from --selectedID and --playerID when another Mod does. Whispers the reason when it cannot.
   *
   * @param {object} msg - Roll20 chat message.
   * @param {object} o - AoE options (may be given the player's colours).
   * @param {object} caller - who and whisperString from getCaller.
   * @returns {{oTok: object, who: string, controlledby: string}|undefined} The caster, or undefined.
   */
  const findOrigin = function (msg, o, caller) {
    const { who, whisperString } = caller;
    //a selection may hold drawings too (such as an earlier AoE's template): the caster is the first token in it
    const selectedToken = (msg.selected || []).find((s) => s._type === 'graphic');
    if (o.selectedID === undefined && selectedToken === undefined) {
      sayError(whisperString, tr('errors.selectCaster'));
      return undefined;
    }
    if ('API' === msg.playerid) {
      //SmartAoE WAS CALLED BY ANOTHER API SCRIPT
      if (o.playerID === undefined || o.selectedID === undefined) {
        sayError('', tr('errors.apiNeedsIds'));
        return undefined;
      }
      const p = getObj('player', o.playerID);
      if (o.getFillColor) {
        o.aoeColor = p.get('color') + '50';
      }
      if (o.getOutlineColor) {
        o.aoeOutlineColor = p.get('color');
      }
      return { oTok: getObj('graphic', o.selectedID), who: p.get('_displayname'), controlledby: o.playerID };
    }

    //SmartAoE WAS CALLED DIRECTLY BY A PLAYER VIA CHAT. Get values from msg *IF* they weren't explicitly passed
    let oTok = getObj('graphic', o.selectedID === undefined ? selectedToken._id : o.selectedID);
    //controlledby decides who can move the control token
    const controlledby = o.playerID === undefined ? msg.playerid : o.playerID;
    if (oTok === undefined) {
      //may have passed the character_id instead of token_id. Attempt to get oTok from the player page
      oTok = findObjs({ _pageid: Campaign().get('playerpageid'), _type: 'graphic', represents: o.selectedID })[0];
      if (oTok === undefined) {
        sayError('', tr('errors.noOrigin'));
        return undefined;
      }
    }
    return { oTok, who, controlledby };
  };

  /**
   * The --resourceLimit to use. 2024 (Beacon) spell slots count the slots used, so lvlN_slots_expended with no limit
   * uses the sheet's slot total.
   *
   * @param {string} charID - Caster's character id.
   * @param {object} resource - The resource as readCharacterValue found it.
   * @param {object} o - AoE options (resourceName, resourceLimit).
   * @returns {Promise<string>} The limit as written, '' for none.
   */
  const defaultResourceLimit = async function (charID, resource, o) {
    //2014 sheets keep lvlN_slots_expended as a legacy attribute holding the slots left, so they still count down
    const slotMatch = resource.sheetName && /^lvl(\d)_slots_expended$/i.exec(o.resourceName);
    if (o.resourceLimit === '' && slotMatch) {
      const slotTotalName = `lvl${slotMatch[1]}_slots_total`;
      if (await readCharacterValue(charID, slotTotalName)) return slotTotalName;
    }
    return o.resourceLimit;
  };

  /**
   * Reads the limit of a resource that counts up: a number, "max" (the resource's own max) or another attribute.
   *
   * @param {string} charID - Caster's character id.
   * @param {object} resource - The resource as readCharacterValue found it.
   * @param {object} o - AoE options (resourceName, resourceLimit, resourceAlias).
   * @param {Function} whisperResource - Whispers the caller.
   * @returns {Promise<{ok: boolean, limit: (number|undefined)}>} ok is false when the limit cannot be read.
   */
  const readResourceLimit = async function (charID, resource, o, whisperResource) {
    const resourceLimit = await defaultResourceLimit(charID, resource, o);
    if (resourceLimit === '') {
      return { ok: true, limit: undefined };
    }
    let rawLimit = resourceLimit;
    if (!isNumber(Number(resourceLimit))) {
      const ownName = resource.attr ? resource.attr.get('name') : resource.sheetName;
      const limitValue =
        resourceLimit.toLowerCase() === 'max'
          ? await readCharacterValue(charID, ownName, 'max')
          : await readCharacterValue(charID, resourceLimit);
      rawLimit = limitValue ? limitValue.raw : undefined;
    }
    const limit = Number.parseFloat(rawLimit);
    if (!isNumber(limit)) {
      const shown = rawLimit ? ` (${rawLimit})` : '';
      whisperResource(tr('errors.resourceLimit', { alias: o.resourceAlias, limit: resourceLimit, shown }), true);
      return { ok: false, limit: undefined };
    }
    return { ok: true, limit };
  };

  /**
   * Writes a resource's new value: to the legacy attribute, or to the sheet item on Beacon sheets.
   *
   * @param {string} charID - Caster's character id.
   * @param {object} resource - The resource as readCharacterValue found it.
   * @param {number} newVal - The new value.
   * @param {object} o - AoE options (resourceName, resourceAlias).
   * @param {Function} whisperResource - Whispers the caller.
   * @returns {Promise<boolean>} False when the sheet would not take it.
   */
  const writeResource = async function (charID, resource, newVal, o, whisperResource) {
    if (resource.attr) {
      resource.attr.set('current', newVal);
      return true;
    }
    try {
      await setSheetItem(charID, resource.sheetName, newVal, 'current', { allowThrow: true });
      return true;
    } catch (err) {
      whisperResource(tr('errors.resourceWrite', { alias: o.resourceAlias, name: o.resourceName }), true);
      log(`${scriptName}: setSheetItem failed for ${o.resourceName}: ${err?.message ? err.message : err}`);
      return false;
    }
  };

  /**
   * Works out what the caster's --resource (a spell slot, ki and so on) costs, counting down to 0 or, with a limit,
   * up to it. Spends nothing. Whispers the reason when there is not enough.
   *
   * @param {object} oTok - Caster token.
   * @param {object} o - AoE options.
   * @param {Function} whisperResource - Whispers the caller.
   * @returns {Promise<object|undefined>} charID, resource, newVal and the spent message; empty when there is nothing to
   *   spend, undefined when the AoE must not be made.
   */
  const priceResource = async function (oTok, o, whisperResource) {
    if (o.resourceName === '') {
      return {};
    }
    const oChar = getObj('character', oTok.get('represents'));
    if (!oChar) {
      return {};
    }
    const charID = oChar.get('_id');
    //legacy attribute object, or a sheet item on Beacon sheets (e.g. D&D 2024)
    const resource = await readCharacterValue(charID, o.resourceName);
    if (!resource) {
      whisperResource(tr('errors.resourceMissing', { name: o.resourceName }), true);
      return undefined;
    }
    const current = Number.parseFloat(resource.raw);
    if (!isNumber(current)) {
      whisperResource(tr('errors.resourceNotNumber', { name: o.resourceName, value: resource.raw }), true);
      return undefined;
    }
    const { ok, limit } = await readResourceLimit(charID, resource, o, whisperResource);
    if (!ok) {
      return undefined;
    }

    const alias = o.resourceAlias;
    const countsUp = limit !== undefined;
    const newVal = countsUp ? current + o.resourceCost : current - o.resourceCost;
    if (countsUp && newVal > limit) {
      whisperResource(tr('errors.notEnoughUp', { alias, current, limit, cost: o.resourceCost }), true);
      return undefined;
    }
    if (!countsUp && newVal < 0) {
      whisperResource(tr('errors.notEnoughDown', { alias, current, cost: o.resourceCost }), true);
      return undefined;
    }
    const spent = countsUp
      ? tr('messages.resourceSpentUp', { alias, cost: o.resourceCost, value: newVal, limit })
      : tr('messages.resourceSpentDown', { alias, cost: o.resourceCost, value: newVal });
    return { charID, resource, newVal, spent };
  };

  /** The spend that is running or waiting for each character's resource, so two spends never overlap. */
  const resourceQueues = new Map();

  /**
   * Runs a resource's look-and-spend once every earlier one for the same resource has finished, so two AoEs cast at
   * the same moment cannot both take the last use: the second sees what the first left.
   *
   * @param {string} key - Character id and resource name.
   * @param {Function} run - Resolves to the spend's result.
   * @returns {Promise<boolean>} What run resolved to.
   */
  const queueResource = function (key, run) {
    const result = (resourceQueues.get(key) ?? Promise.resolve()).then(run);
    const settled = result.catch(() => false);
    resourceQueues.set(key, settled);
    settled.then(() => {
      if (resourceQueues.get(key) === settled) resourceQueues.delete(key);
    });
    return result;
  };

  /**
   * Makes the resource functions for one AoE.
   *
   * @param {object} oTok - Caster token.
   * @param {object} o - AoE options.
   * @param {string} whisperString - Whisper prefix for the caller.
   * @returns {{check: Function, spend: Function}} Both resolve to false when the AoE must not be made (the reason is
   *   whispered). check spends nothing; spend looks at the value again, in case it has changed since, and waits for
   *   any other spend of the same resource to finish first.
   */
  const resourceFor = function (oTok, o, whisperString) {
    const whisperResource = (msgText, isError = false) => (isError ? sayError : sayLine)(whisperString, msgText);
    const price = () => priceResource(oTok, o, whisperResource);
    return {
      check: async () => (await price()) !== undefined,
      spend: () =>
        queueResource(`${oTok.get('represents')}|${o.resourceName.toLowerCase()}`, async () => {
          const cost = await price();
          if (cost?.resource === undefined) {
            return cost !== undefined; //nothing to spend, or not enough
          }
          if (!(await writeResource(cost.charID, cost.resource, cost.newVal, o, whisperResource))) {
            return false;
          }
          whisperResource(cost.spent);
          return true;
        }),
    };
  };

  /**
   * Converts a radius or wall width written with a unit ("6u", "30ft") into pixels using the page's grid and scale.
   *
   * @param {number} value - The number as written.
   * @param {string} unit - Its unit, or '' when it is already in pixels.
   * @param {number} gridIncrement - Page snapping increment (0 on a gridless map).
   * @param {number} scale - Page scale number (units per square).
   * @param {string} whisperString - Whisper prefix, for the gridless "u" warning.
   * @returns {number} The value in pixels.
   */
  const toPixels = function (value, unit, gridIncrement, scale, whisperString) {
    if (unit === '') {
      return value;
    }
    if (gridIncrement !== 0) {
      return unit === 'u' ? value * 70 * gridIncrement : (value * 70 * gridIncrement) / scale;
    }
    //gridless map, only use page settings
    if (unit === 'u') {
      sayLine(whisperString, tr('messages.gridlessUnits'));
      return value;
    }
    return (value * 70) / scale;
  };

  /**
   * Decides --forceIntersection when the command did not: an even-width wall, and a floating circle or square bigger
   * than one square, snap their control tokens to grid intersections.
   *
   * @param {object} o - AoE options (changed in place).
   * @param {number} gridIncrement - Page snapping increment.
   */
  const defaultForceIntersection = function (o, gridIncrement) {
    if (o.forceIntersection !== undefined) {
      return;
    }
    if (o.aoeType === 'wall') {
      //If wall width is even number of squares, ControlToks should snap to intersection
      const wallWidthSquares = o.wallWidth / (70 * gridIncrement);
      o.forceIntersection = wallWidthSquares % 2 === 0;
      if (o.forceIntersection) {
        o.isDrawing = true;
      }
    } else if (
      o.aoeFloat === true &&
      ['circle', 'PFcircle', 'square'].includes(o.aoeType) &&
      o.radius > 35 / gridIncrement
    ) {
      o.forceIntersection = true;
      o.isDrawing = true;
    }
  };

  /**
   * Draws the first square of the AoE under the control token and sends the tokens to the back, so the AoE squares
   * drawn later sit under them.
   *
   * @param {object[]} controlToks - Control token(s); a wall has two.
   * @param {object} oTok - Caster token.
   * @param {object} o - AoE options.
   * @param {string} pageID - Page id.
   * @param {number} gridIncrement - Page snapping increment.
   * @returns {object|undefined} The path, or undefined when Roll20 did not make it.
   */
  const drawFirstSquare = function (controlToks, oTok, o, pageID, gridIncrement) {
    const square = 70 * gridIncrement;
    const path = createPath({
      pathstring: buildSquarePath(35 * gridIncrement),
      pageID,
      layer: o.aoeLayer,
      fillColor: o.aoeColor,
      strokeColor: o.gridColor,
      strokeWidth: 2,
      height: square,
      width: square,
      left: controlToks[0].get('left'),
      top: controlToks[0].get('top'),
    });
    if (!path) {
      return undefined;
    }
    controlToks.forEach((tok) => toBack(tok));
    //a control token bigger than a square (the caster itself, or a large one) covers the caster already
    if (controlToks[0].get('width') <= square && oTok.get('_id') !== controlToks[0].get('_id')) {
      toBack(oTok);
    }
    toBack(path);
    return path;
  };

  /**
   * Records the AoE in state and draws it at once when the caster is its own control token (--controlTokName|self).
   *
   * @param {object} oTok - Caster token.
   * @param {object} o - AoE options.
   * @param {object} ctx - pageID, gridIncrement, whisperString and spend (pays for the AoE).
   * @returns {Promise<boolean>} False when the AoE was not made (the reason is whispered).
   */
  const createSelfAoE = async function (oTok, o, ctx) {
    const controlTok = getObj('graphic', oTok.get('_id'));
    const path = drawFirstSquare([controlTok], oTok, o, ctx.pageID, ctx.gridIncrement);
    if (!path) {
      sayError(ctx.whisperString, tr('errors.createFailed'));
      return false;
    }
    if (!(await ctx.spend())) {
      path.remove();
      return false;
    }
    //Possibly add a value to the turn tracker (only now that the AoE has been drawn)
    if (o.turnName !== '') {
      modifyTurnTracker('add', o.turnName, o.turnValue, o.turnFormula, oTok.get('_id'), ctx.pageID, o.linkTurnToToken);
    }
    makeAoELink({
      ...o,
      controlTokID: controlTok.get('_id'),
      originPt: new pt(oTok.get('left'), oTok.get('top')),
      originTokID: oTok.get('_id'),
      pathID: path.get('_id'),
      pageID: controlTok.get('_pageid'),
      whisperString: ctx.whisperString,
    });
    //Immediately trigger a "change:graphic" event on the origin/controlTok to generate the AoE
    smartAoE_handleTokenChange(controlTok, controlTok);
    return true;
  };

  /**
   * Spawns the control token(s) from the --controlTokName character's default token, draws the first square and
   * records the AoE in state. A wall gets two control tokens, the second being its origin.
   *
   * @param {object} defaultToken - The character's default token (JSON text).
   * @param {object} origin - The caster: oTok, who and controlledby.
   * @param {object} o - AoE options.
   * @param {object} ctx - pageID, gridIncrement, whisperString, spend (pays for the AoE) and the spawn point (spawnX,
   *   spawnY).
   * @returns {Promise<boolean>} False when the AoE was not made (the reason is whispered).
   */
  const spawnControlAoE = async function (defaultToken, origin, o, ctx) {
    let { spawnX, spawnY } = ctx;
    let numSpawns = 1;
    if (o.aoeType === 'wall') {
      numSpawns = 2;
      if (o.forceIntersection === true) {
        //for even width walls that snap to intersections, we will pre-snap them to the lower right corner
        spawnX = spawnX + 35 * ctx.gridIncrement;
        spawnY = spawnY + 35 * ctx.gridIncrement;
      }
    }

    const controlToks = await spawnTokenAtXY({
      who: origin.who,
      tokenJSON: defaultToken,
      pageID: ctx.pageID,
      spawnX,
      spawnY,
      size: o.controlTokSize,
      controlledby: origin.controlledby,
      isDrawing: o.isDrawing,
      currentSideNew: o.controlTokSide,
      tooltip: o.tooltip,
      numSpawns,
    });
    if (!controlToks || controlToks.length === 0) {
      return false; //spawnTokenAtXY has already whispered the reason
    }

    const removeControlToks = () => controlToks.forEach((tok) => removeToken(tok.get('_id')));
    const path = drawFirstSquare(controlToks, origin.oTok, o, ctx.pageID, ctx.gridIncrement);
    if (!path) {
      removeControlToks();
      sayError(ctx.whisperString, tr('errors.createFailed'));
      return false;
    }
    if (!(await ctx.spend())) {
      path.remove();
      removeControlToks();
      return false;
    }
    //Possibly add a value to the turn tracker (only now that the AoE has been drawn)
    if (o.turnName !== '') {
      const turnTokID = controlToks[0].get('_id');
      modifyTurnTracker('add', o.turnName, o.turnValue, o.turnFormula, turnTokID, ctx.pageID, o.linkTurnToToken);
    }

    //a wall's origin is the second control token spawned
    const originTok = controlToks.length > 1 ? controlToks[1] : origin.oTok;
    makeAoELink({
      ...o,
      controlTokID: controlToks[0].get('_id'),
      originPt: new pt(originTok.get('left'), originTok.get('top')),
      originTokID: originTok.get('_id'),
      pathID: path.get('_id'),
      pageID: controlToks[0].get('_pageid'),
      whisperString: ctx.whisperString,
    });
    return true;
  };

  /**
   * Checks the options that do not depend on the page: the offset, and whether there is a save. With no --saveFormula
   * and no --noSave, each target used to send an empty roll that Roll20 never answers, so the AoE silently did
   * nothing when triggered; it is now treated as no save (full damage to every target), like --noSave|true.
   *
   * @param {object} o - AoE options (changed in place).
   * @param {string[]} errors - Problems found so far (added to).
   */
  const checkOptions = function (o, errors) {
    if (Number.isNaN(o.offsetX) || Number.isNaN(o.offsetY)) {
      errors.push(tr('errors.offsetNotNumber'));
    } else if (o.offsetX > 50 * 70 || o.offsetY > 50 * 70) {
      //In case the offset was entered in pixels
      errors.push(tr('errors.offsetRange'));
    }
    if (!o.noSave && o.saveFormula === '') {
      o.noSave = true;
      o.DC = 999999;
    }
  };

  /** Shapes whose fixed radius is measured from the caster's edge rather than its centre. */
  const FROM_CASTER_EDGE = new Set(['square', 'circle', 'PFcircle', 'line']);

  /**
   * Whether a point lies off the page.
   *
   * @param {object} page - Roll20 page.
   * @param {number} x - Left in pixels.
   * @param {number} y - Top in pixels.
   * @returns {boolean} True when the point is off the page.
   */
  const offPage = function (page, x, y) {
    const pageWidth = Number.parseInt(page.get('width')) * 70; //page size in pixels
    const pageHeight = Number.parseInt(page.get('height')) * 70;
    return x < 0 || x > pageWidth || y < 0 || y > pageHeight;
  };

  /**
   * Whether --controlTokName|self can be used: only a floating circle or square with a radius in numbers.
   *
   * @param {object} o - AoE options.
   * @returns {boolean} True when the AoE may use the caster as its control token.
   */
  const selfAllowed = (o) =>
    ['circle', 'PFcircle', 'square'].includes(o.aoeType) && o.aoeFloat === true && isNumber(o.radius);

  /**
   * Whether a character's default token can be used. One made by hand in the journal often has none: Roll20 then gives
   * '' or 'null'.
   *
   * @param {*} defaultToken - The character's default token (JSON text).
   * @returns {boolean} True when it holds a token's settings.
   */
  const isTokenJSON = function (defaultToken) {
    try {
      const token = JSON.parse(defaultToken);
      return token !== null && typeof token === 'object';
    } catch {
      return false;
    }
  };

  /**
   * Tells the GM how to give the control token's character a default token. A player who sent the command is told that
   * the GM knows. SmartAoE makes only its own character again, so only that one can be deleted to fix it.
   *
   * @param {string} name - The character's name.
   * @param {object} origin - The caster: who and controlledby.
   * @returns {void}
   */
  const reportNoDefaultToken = function (name, origin) {
    const steps = ['errors.noDefaultToken'];
    if (name.toLowerCase() === defaultControlTokName.toLowerCase()) steps.push('errors.remakeCharacter');
    steps.push('errors.setDefaultToken');
    sayError('/w gm', steps.map((key) => tr(key, { name })).join(' '));
    if (origin.who && !playerIsGM(origin.controlledby)) {
      sayError(`/w "${origin.who}"`, tr('errors.gmToldNoToken', { name }));
    }
  };

  /**
   * Converts the AoE's sizes to pixels for the caster's page, checks where the control token goes, and creates the AoE:
   * around the caster for --controlTokName|self, otherwise with a control token spawned from the named character.
   *
   * @param {object} origin - The caster: oTok, who and controlledby.
   * @param {object} o - AoE options (sizes are converted in place).
   * @param {string} whisperString - Whisper prefix for the caller.
   * @param {Function} spend - Pays for the AoE once it is drawn; resolves to false when that cannot be done.
   * @returns {Promise<boolean>} False when the AoE was not made (the reason is whispered).
   */
  const placeAoE = async function (origin, o, whisperString, spend) {
    const { oTok } = origin;
    const pageID = oTok.get('pageid');
    const thePage = getObj('page', pageID);
    const scale = thePage.get('scale_number');
    //0 on a gridless map: sizes are then read from the page's scale, and nothing snaps to intersections by default
    const snapping = Number(thePage.get('snapping_increment'));
    const gridIncrement = gridIncrementOf(thePage);

    //convert user input to pixels using current grid size & origin token size
    const spawnX = oTok.get('left') + offsetToPixels(o.offsetX, oTok.get('width'), gridIncrement);
    const spawnY = oTok.get('top') + offsetToPixels(o.offsetY, oTok.get('height'), gridIncrement);
    if (offPage(thePage, spawnX, spawnY)) {
      sayError(whisperString, tr('errors.offMap'));
      return false;
    }

    o.radius = toPixels(o.radius, o.convertRadius, snapping, scale, whisperString);
    o.wallWidth = toPixels(o.wallWidth, o.convertWidth, snapping, scale, whisperString);
    defaultForceIntersection(o, snapping);

    const isSelf = o.controlTokName.toLowerCase() === 'self';
    if (isSelf && !selfAllowed(o)) {
      sayError(whisperString, tr('errors.selfShape'));
      return false;
    }

    //a fixed radius is measured from the caster's edge, so a caster bigger than a square makes the AoE bigger
    if (o.radius !== 'variable' && (o.aoeFloat !== true || isSelf) && FROM_CASTER_EDGE.has(o.aoeType)) {
      o.radius = o.radius + oTok.get('width') / 2;
    }
    o.controlTokSize = o.controlTokSize * 70 * gridIncrement;

    const ctx = { pageID, gridIncrement, whisperString, spend, spawnX, spawnY };
    if (isSelf) {
      return createSelfAoE(oTok, o, ctx);
    }
    const spawnObj = getCharacterFromName(o.controlTokName);
    if (spawnObj === undefined) {
      sayError(whisperString, tr('errors.noControlCharacter', { name: o.controlTokName }));
      return false;
    }
    const defaultToken = await new Promise((resolve) => {
      spawnObj.get('_defaulttoken', resolve);
    });
    if (!isTokenJSON(defaultToken)) {
      reportNoDefaultToken(spawnObj.get('name'), origin);
      return false;
    }
    return spawnControlAoE(defaultToken, origin, o, ctx);
  };

  /**
   * Handles `!smartaoe {{ --param|value ... }}`. Reads the AoE definition, finds the caster token (selected or via
   * --selectedID/--playerID when called by another script), and checks any resource. It then spawns the control token(s)
   * from the controlTokName character's default token (or uses the caster for "self"), draws the first square, spends
   * the resource and stores the link in state. Also applies a caster condition and plays the spawn sound.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleCreateAoeCommand = async function (msg) {
    const caller = getCaller(msg);
    const { whisperString } = caller;
    const player = getObj('player', msg.playerid); //for --aoeColor|player
    const { options: o, errors } = readAoeOptions(parseArgs(msg), { msg, player, whisperString });

    const origin = findOrigin(msg, o, caller);
    if (!origin) {
      return;
    }
    const { oTok } = origin;
    checkOptions(o, errors);
    if (errors.length > 0) {
      sayError(whisperString, errors.join(' '));
      return;
    }

    //the resource is checked first but spent only once the AoE is drawn, so one that cannot be made costs nothing
    const resource = resourceFor(oTok, o, whisperString);
    if (!(await resource.check()) || !(await placeAoE(origin, o, whisperString, resource.spend))) {
      return;
    }

    if (o.casterCondition && !o.casterConditionOnFail) {
      addStatusMarkers(oTok.get('_id'), o.casterCondition);
    }
    //Possibly play sound fx when the control token is spawned
    if (o.spawnSound !== '') {
      playJukeboxTrack(o.spawnSound, whisperString);
    }
  };

  // ————— INSTALL —————

  /**
   * One preset AoE ability of the control token character.
   *
   * @param {string} name - Ability name.
   * @param {string[]} params - "parameter|value" of its !smartaoe macro.
   * @returns {Array} The ability as [name, macro action, token action?].
   */
  const preset = (name, params) => {
    const lines = params.map((p) => `  --${p}\n`).join('');
    return [name, `!smartaoe {{\n${lines}}}`, false];
  };

  /**
   * A preset AoE in several sizes.
   *
   * @param {string} suffix - The abilities' names after the size, such as "Square-Caster".
   * @param {number[]} sizes - Sizes in feet.
   * @param {Function} params - Gives the parameters for a size.
   * @returns {Array[]} Abilities.
   */
  const presets = (suffix, sizes, params) => sizes.map((ft) => preset(`${ft}ft-${suffix}`, params(ft)));

  const FX = 'fx|burn-fire';
  const HALF_SQUARE = 'minGridArea|0.5';
  const FROM_FACE = 'origin|nearest, face';
  const CENTRES = 'forceIntersection|0';
  const CORNERS = 'forceIntersection|1';

  /**
   * A shape cast at range, in every size, and the one whose size is set by moving its control token.
   *
   * @param {string} suffix - The abilities' names after the size.
   * @param {string} type - --aoeType.
   * @param {string[]} rest - Other parameters.
   * @returns {Array[]} Abilities.
   */
  const rangePresets = (suffix, type, rest) => [
    ...presets(suffix, [5, 10, 20, 30, 40], (ft) => [`aoeType|${type}, float`, `radius|${ft / 2}ft`, ...rest]),
    preset(`Variable-${suffix}`, [`aoeType|${type}`, ...rest]),
  ];

  /**
   * A shape centred on the caster.
   *
   * @param {string} suffix - The abilities' names between the size and "-Caster".
   * @param {number[]} sizes - Radii in feet.
   * @param {string} type - --aoeType.
   * @param {string[]} rest - Other parameters.
   * @returns {Array[]} Abilities.
   */
  const casterPresets = (suffix, sizes, type, rest) =>
    presets(`${suffix}-Caster`, sizes, (ft) => [
      `aoeType|${type}, float`,
      'controlTokName|self',
      `radius|${ft}ft`,
      ...rest,
    ]);

  /**
   * A line or cone from the caster.
   *
   * @param {string} suffix - The abilities' names after the size.
   * @param {number[]} sizes - Lengths in feet.
   * @param {string} type - --aoeType.
   * @param {string[]} rest - Other parameters.
   * @returns {Array[]} Abilities.
   */
  const aimedPresets = (suffix, sizes, type, rest) =>
    presets(suffix, sizes, (ft) => [`aoeType|${type}`, `radius|${ft}ft`, ...rest]);

  const ALL_SIZES = [5, 10, 15, 20, 30, 40];
  const CONE_SIZES = [15, 30, 60];
  const CASTER_CIRCLE = [HALF_SQUARE, CENTRES, FX];
  const CONE_5E = [FROM_FACE, 'minGridArea|0.25', FX];
  const CONE_PF = ['origin|nearest', CORNERS, 'minGridArea|0.50', FX];
  const CONE_ANY = 'cone, ?{Enter cone angle|90}'; //the user enters the angle
  const CONE_ANY_START = ['minGridArea|0.50', FROM_FACE];

  /**
   * Abilities given to the AoEControlToken character SmartAoE creates on first run: [name, macro action, token
   * action?]. The AoEGenerator macro links to the AoE ones by name.
   */
  const CONTROL_TOKEN_ABILITIES = [
    ['CW', '!smartrotateorigin cw', true],
    ['CCW', '!smartrotateorigin ccw', true],
    ['Trigger-ALL', '!smarttrigger', true],
    ['Trigger-Target', '!smartquery @{target|Choose a Target|token_id}', true],
    ...rangePresets('Square', 'square', [FX]),
    ...rangePresets('Circle', 'circle', [HALF_SQUARE, FX]),
    ...rangePresets('PF-Circle', 'PFcircle', [HALF_SQUARE, FX]),
    ...casterPresets('Square', [5, 10, 15, 20, 30], 'square', [CENTRES, FX]),
    ...casterPresets('Square', [40], 'square', [CENTRES]),
    ...casterPresets('Circle', ALL_SIZES, 'circle', CASTER_CIRCLE),
    ...casterPresets('PF-Circle', ALL_SIZES, 'PFcircle', CASTER_CIRCLE),
    ...aimedPresets('Line', [30, 60, 100], 'line', [FX]),
    preset('Variable-Line', ['aoeType|line', FX]),
    ...aimedPresets('5eCone', CONE_SIZES, '5econe', CONE_5E),
    preset('Variable-5eCone', ['aoeType|5econe', ...CONE_5E]),
    ...aimedPresets('PFCone', [15], 'PFcone', [FROM_FACE, CENTRES, 'minGridArea|0.50', FX]),
    ...aimedPresets('PFCone', [30, 60], 'PFcone', CONE_PF),
    preset('Variable-PFCone', ['aoeType|PFcone', ...CONE_PF]),
    ...aimedPresets('Cone', CONE_SIZES, CONE_ANY, [...CONE_ANY_START, CENTRES, FX]),
    preset('Variable-Cone', [`aoeType|${CONE_ANY}`, ...CONE_ANY_START, CORNERS, FX]),
  ];

  /** Stored schema versions that only need their version number updated (anything else is reset). */
  const UPGRADABLE_SCHEMAS = new Set([0.1, 'UpdateSchemaVersion']);

  /**
   * Creates the control token character (reticle default token plus CW/CCW/Trigger token actions and the preset AoE
   * abilities) when the journal has none, and tells the GM.
   *
   * @param {string} charName - The character's name.
   */
  const ensureControlTokenCharacter = function (charName) {
    const URL = 'https://s3.amazonaws.com/files.d20.io/images/219939338/Q-RiO5B4NhyaPGwc1YMz9w/max.png?1620037815'; //reticle image

    const controlTokenChars =
      findObjs(
        {
          _type: 'character',
          name: charName,
        },
        { caseInsensitive: true },
      ) || [];

    if (controlTokenChars.length === 0) {
      log(`====> From ${scriptName}: The default ${charName} character does not exist! Creating now.`);

      const charObj = {
        avatar: URL,
        name: charName,
        inplayerjournals: 'all',
        controlledby: 'all',
      };
      const newChar = createObj('character', charObj);
      if (newChar) {
        const charID = newChar.get('_id');
        const pageID = Campaign().get('playerpageid');

        //create/set the default token for the control token character
        const tokObj = {
          imgsrc: getCleanImgsrc(URL),
          represents: charID,
          name: charName,
          has_bright_light_vision: true, //UDL
          light_hassight: true, //LDL
          width: 70,
          height: 70,
          left: 100,
          top: 100,
          layer: 'objects',
          pageid: pageID,
        };

        const newTok = createObj('graphic', tokObj);
        if (newTok) {
          setDefaultTokenForCharacter(newChar, newTok);
          newTok.remove();
        }

        //create common abilities for the new character
        CONTROL_TOKEN_ABILITIES.forEach(([name, action, istokenaction]) => {
          createObj('ability', { characterid: charID, name, action, istokenaction });
        });

        log(`====> From ${scriptName}: Character (${charName}) was created.`);
        sayLine('/w gm', tr('messages.characterMade', { name: charName }));
      }
    }
  };

  /**
   * The AoE Generator macro's text: a whispered menu of plain shapes (squares, circles, lines and cones of set sizes)
   * that run the AoEControlToken character's abilities.
   *
   * @returns {string} Macro action text.
   */
  const buildGeneratorMacroText = function () {
    const arrow = `🏹`;
    const explosion = `💥`;
    return (
      `/w gm &{template:default}{{name=AoE Generator}} {{${arrow}${arrow}&nbsp;***CAST AT RANGE*** ${arrow}${arrow}&nbsp;\n` +
      `**_____Square / Cube______**&nbsp;\n` +
      `[5ft](~AoEControlToken|5ft-Square) [10ft](~AoEControlToken|10ft-Square) [20ft](~AoEControlToken|20ft-Square) [30ft](~AoEControlToken|30ft-Square) [40ft](~AoEControlToken|40ft-Square)\n` +
      `**_____Circle / Sphere______**&nbsp;\n` +
      `[5ft](~AoEControlToken|5ft-Circle) [10ft](~AoEControlToken|10ft-Circle) [20ft](~AoEControlToken|20ft-Circle) [30ft](~AoEControlToken|30ft-Circle) [40ft](~AoEControlToken|40ft-Circle)\n` +
      `**____PF Circle / Sphere____**&nbsp;\n` +
      `[5ft](~AoEControlToken|5ft-PF-Circle) [10ft](~AoEControlToken|10ft-PF-Circle) [20ft](~AoEControlToken|20ft-PF-Circle) [30ft](~AoEControlToken|30ft-PF-Circle) [40ft](~AoEControlToken|40ft-PF-Circle)\n` +
      `------------------------------------------\n` +
      `((${explosion})) ***FROM CASTER*** ((${explosion}))&nbsp;&nbsp;\n` +
      `**_____Square / Cube______**&nbsp;\n` +
      `[5ft](~AoEControlToken|5ft-Square-Caster) [10ft](~AoEControlToken|10ft-Square-Caster) [15ft](~AoEControlToken|15ft-Square-Caster) [20ft](~AoEControlToken|20ft-Square-Caster) [30ft](~AoEControlToken|30ft-Square-Caster)\n` +
      `[40ft](~AoEControlToken|40ft-Square-Caster) [Variable](~AoEControlToken|Variable-Square)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\n` +
      `**_____Circle / Sphere______**&nbsp;\n` +
      `[5ft](~AoEControlToken|5ft-Circle-Caster) [10ft](~AoEControlToken|10ft-Circle-Caster) [15ft](~AoEControlToken|15ft-Circle-Caster) [20ft](~AoEControlToken|20ft-Circle-Caster) [30ft](~AoEControlToken|30ft-Circle-Caster)\n` +
      `[40ft](~AoEControlToken|40ft-Circle-Caster) [Variable](~AoEControlToken|Variable-Circle)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\n` +
      `**____PF Circle / Sphere____**&nbsp;\n` +
      `[5ft](~AoEControlToken|5ft-PF-Circle-Caster) [10ft](~AoEControlToken|10ft-PF-Circle-Caster) [15ft](~AoEControlToken|15ft-PF-Circle-Caster) [20ft](~AoEControlToken|20ft-PF-Circle-Caster) [30ft](~AoEControlToken|30ft-PF-Circle-Caster)\n` +
      `[40ft](~AoEControlToken|40ft-PF-Circle-Caster) [Variable](~AoEControlToken|Variable-PF-Circle)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\n` +
      `**__________Line__________**&nbsp;\n` +
      `[30ft](~AoEControlToken|30ft-Line) [60ft](~AoEControlToken|60ft-Line) [100ft](~AoEControlToken|100ft-Line) [Variable](~AoEControlToken|Variable-Line)\n` +
      `**_______Cone (Query)______**\n` +
      `[15ft](~AoEControlToken|15ft-Cone) [30ft](~AoEControlToken|30ft-Cone) [60ft](~AoEControlToken|60ft-Cone) [Variable](~AoEControlToken|Variable-Cone)\n` +
      `**_________5e-Cone________**\n` +
      `[15ft](~AoEControlToken|15ft-5eCone) [30ft](~AoEControlToken|30ft-5eCone) [60ft](~AoEControlToken|60ft-5eCone) [Variable](~AoEControlToken|Variable-5eCone)\n` +
      `**_________PF-Cone________**\n` +
      `[15ft](~AoEControlToken|15ft-PFCone) [30ft](~AoEControlToken|30ft-PFCone) [60ft](~AoEControlToken|60ft-PFCone) [Variable](~AoEControlToken|Variable-PFCone)\n` +
      `}}`
    );
  };

  /**
   * Creates the GM's AoE Generator collections macro when there is none, and tells the GM.
   *
   * @param {string} macroName - The macro's name.
   */
  const ensureGeneratorMacro = function (macroName) {
    const menuMacros =
      findObjs(
        {
          _type: 'macro',
          name: macroName,
        },
        { caseInsensitive: true },
      ) || [];

    if (menuMacros.length === 0) {
      log(`====> From ${scriptName}: Creating collections macro: ${macroName}`);

      const actionText = buildGeneratorMacroText();

      const players = findObjs({ _type: 'player' }).filter((p) => playerIsGM(p.get('_id')));
      if (players.length === 0) {
        log(`====> From ${scriptName}: No GM found, so the collections macro (${macroName}) was not created.`);
        return;
      }
      const gmID = players[0].get('_id');

      const macro = createObj('macro', { playerid: gmID, name: macroName, visibleto: gmID, action: actionText });

      if (macro) {
        log(`====> From ${scriptName}: Collections macro (${macroName}) was created.`);
        sayLine('/w gm', tr('messages.macroMade', { name: macroName }));
      } else {
        log(`====> From ${scriptName}: Failed to create collections macro (${macroName}).`);
        sayError('/w gm', tr('messages.macroFailed', { name: macroName }));
      }
    }
  };

  /**
   * Runs on startup: logs the version, creates or resets state[scriptName] when the schema version changes, and sets
   * up the default helpers.
   * If missing, creates the 'AoEControlToken' character (reticle default token plus CW/CCW/Trigger token actions and
   * many preset AoE abilities) and the GM 'AoEGenerator' collections macro, and whispers the GM about what was
   * created. Errors are logged.
   *
   * @returns {Promise<void>} Resolves when setup is complete.
   */
  async function checkInstall() {
    log(scriptName + ' v' + version + ' initialized.');

    //delete state[scriptName];

    if (!_.has(state, scriptName) || state[scriptName].version !== schemaVersion) {
      log('  > Updating Schema to v' + schemaVersion + ' <');
      if (UPGRADABLE_SCHEMAS.has(state[scriptName]?.version)) {
        state[scriptName].version = schemaVersion;
      } else {
        resetLinks();
      }
    }

    //----------------------------------------------------------------------------------
    //  Check for existence of the default control token. Create it if it doesn't exist
    //  Also creates multiple abilities/token actions, plus a collections macro for calling up an AoE Generator chat menu
    //----------------------------------------------------------------------------------
    //declared outside the try block so the catch handler can name them (it threw a ReferenceError and hid the real error)
    const charName = defaultControlTokName;
    const macroName = 'AoEGenerator';
    try {
      ensureControlTokenCharacter(charName);
      ensureGeneratorMacro(macroName);
    } catch (err) {
      log(`Error creating character ${charName} and/or macro ${macroName}: ${err.message}`);
    }
  }

  // ————— MENU, SETTINGS, SPELL TEMPLATES AND HELP COMMANDS —————
  // `!smartaoe menu | spells | spell | set | help` (and `!smarthelp`). A `!smartaoe` with --parameters still creates
  // an AoE (create.js).

  /** Name of the GM macro that opens the spell templates menu. */
  const SPELL_MACRO_NAME = 'AoESpells';

  /** Lists the spell templates menu can show, besides a rules edition. */
  const SPELL_LISTS = new Set(['2014', '2024', 'tce', 'all']);

  /**
   * Sends a card to the caller of a command.
   *
   * @param {string} whisperString - '/w "name"', '/w gm' or ''.
   * @param {string} title - Card title.
   * @param {string[]} parts - Body HTML parts.
   * @returns {void}
   */
  const sayCard = function (whisperString, title, parts) {
    sendChat(scriptName, `${whisperString} ${buildCard(title, parts.join(''))}`.trim(), null, { noarchive: true });
  };

  /**
   * Whether the command came from a GM (or from another Mod).
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {boolean} True for a GM or the API.
   */
  const fromGM = (msg) => msg.playerid === 'API' || playerIsGM(msg.playerid);

  /**
   * The words after `!smartaoe` (or another command word).
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {string[]} Words, the sub-command first.
   */
  const commandWords = (msg) => msg.content.trim().split(/\s+/).slice(1);

  /**
   * A button that opens the Help handout, or runs `help` when the handout is missing.
   *
   * @returns {object} Button.
   */
  const helpButton = function () {
    const handout = findHelpHandout();
    const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
    return buildSecondaryButton(tr('buttons.help'), target);
  };

  /**
   * Sends the main menu: spell templates, the plain shapes macro, settings and help.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const sendMainMenu = function (msg) {
    const { whisperString } = getCaller(msg, '/w gm');
    const gm = fromGM(msg);
    const main = [
      buildButton(tr('buttons.spells'), `${COMMAND} spells`),
      buildSecondaryButton(tr('buttons.generator'), `${COMMAND} shapes`),
      helpButton(),
      gm ? buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`) : null,
    ];
    const tools = gm
      ? [
          buildSecondaryButton(tr('buttons.macro'), `${COMMAND} spells macro`),
          buildSecondaryButton(
            tr('buttons.clearCache'),
            `!smartclearcache ?{${queryText(tr('menu.clearConfirm'))}|NO}`,
          ),
        ]
      : [];
    //one height for every button of the card
    const lines = cardButtonLines([
      { buttons: main, columns: 2 },
      { buttons: tools, columns: 2 },
    ]);
    const parts = [`<div>${chatText(tr('menu.body'))}</div>`, buildButtonGrid(main, 2, lines)];
    if (gm) {
      parts.push(buildSectionLabel(tr('menu.tools')), buildButtonGrid(tools, 2, lines));
    }
    sayCard(whisperString, tr('titles.menu'), parts);
  };

  /**
   * Sends the settings menu (GM only).
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const sendSettingsMenu = function (msg) {
    const { whisperString } = getCaller(msg, '/w gm');
    const config = getConfig();
    const rows = SETTINGS.map(([key, kind]) => {
      const value = config[key];
      const label = tr(`settings.${key}.label`);
      const ask = (choices) => `${COMMAND} set ${key} ?{${queryText(label)}|${choices}}`;
      let control;
      if (kind === 'boolean') {
        control = buildSecondaryButton(
          tr(value ? 'values.on' : 'values.off'),
          `${COMMAND} set ${key} ${value ? 'off' : 'on'}`,
        );
      } else if (kind === 'locale') {
        const options = LOCALE_DEFINITIONS.map((l) => `${queryText(l.nativeName || l.name)},${l.code}`).join('|');
        control = buildSecondaryButton(value, ask(options));
      } else {
        const optionLabel = (o) => tr(`settings.${key}.options.${o}`);
        const options = kind.map((o) => `${queryText(optionLabel(o))},${o}`).join('|');
        control = buildSecondaryButton(optionLabel(value), ask(options));
      }
      return [label, control];
    });
    const footer = [buildButton(tr('buttons.menu'), `${COMMAND} menu`), helpButton()];
    //one height for every button of the card
    const lines = Math.max(rowsButtonLines(rows), cardButtonLines([{ buttons: footer, columns: 2 }]));
    sayCard(whisperString, tr('titles.settings'), [buildButtonRows(rows, lines), buildButtonGrid(footer, 2, lines)]);
  };

  /**
   * Handles `!smartaoe set [<setting> <value>]` (GM only): shows the settings, or changes one and shows them again.
   * Changing the language or the spell rules rebuilds the Help handout.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const handleSetCommand = function (msg) {
    const { whisperString } = getCaller(msg, '/w gm');
    if (!fromGM(msg)) {
      sayError(whisperString, tr('errors.gmOnly'));
      return;
    }
    const [, key, ...rest] = commandWords(msg);
    if (key === 'reset') {
      resetConfig();
      installHandout();
    } else if (key) {
      const value = rest.join(' ');
      if (!setConfigValue(key, value).ok) {
        sayError(whisperString, `${tr('errors.badSetting', { key, value })} ${tr('errors.badSettingHint')}`);
        return;
      }
      if (key === 'language' || key === 'spellRules') installHandout();
    }
    sendSettingsMenu(msg);
  };

  /**
   * Builds one spell template's button for the menu: its name (⟳ when it lasts) and its shape as the tooltip.
   *
   * @param {object} spell - Template.
   * @param {string} rules - '2014' or '2024'.
   * @returns {object} Button.
   */
  const spellButton = function (spell, rules) {
    return buildSecondaryButton(`${spell.name}${spell.lasting ? ' ⟳' : ''}`, `${COMMAND} spell ${spell.key}`, {
      title: spellShapeText(spell, rules, getConfig().language),
    });
  };

  /**
   * Sends the spell templates menu for a list: a rules edition (its Player's Handbook and Tasha's), Tasha's alone, or
   * every book.
   *
   * @param {object} msg - Roll20 chat message.
   * @param {string} [list] - '2014', '2024', 'tce' or 'all' (default: the spellRules setting).
   * @returns {void}
   */
  const sendSpellsMenu = function (msg, list) {
    const { whisperString } = getCaller(msg, '/w gm');
    const rules = getConfig().spellRules;
    const chosen = SPELL_LISTS.has(list) ? list : rules;
    let spells;
    if (chosen === 'all') spells = SPELL_TEMPLATES;
    else if (chosen === 'tce') spells = SPELL_TEMPLATES.filter((s) => s.books.includes('tce'));
    else spells = spellsForRules(chosen);
    const shownRules = SPELL_RULES_OPTIONS.includes(chosen) ? chosen : rules;
    const listName = chosen === 'tce' ? tr('spells.books.tce') : tr(`spells.lists.${chosen}`);
    const spellButtons = spells.map((s) => spellButton(s, shownRules));
    const listButtons = [
      buildSecondaryButton(tr('buttons.rules2024'), `${COMMAND} spells 2024`),
      buildSecondaryButton(tr('buttons.rules2014'), `${COMMAND} spells 2014`),
      buildSecondaryButton(tr('spells.books.tce'), `${COMMAND} spells tce`),
      buildSecondaryButton(tr('buttons.allBooks'), `${COMMAND} spells all`),
    ];
    const lines = cardButtonLines([
      { buttons: spellButtons, columns: 2 },
      { buttons: listButtons, columns: 4 },
    ]);
    sayCard(whisperString, tr('titles.spells'), [
      `<div>${chatText(tr('spells.intro'))}</div>`,
      buildNote(tr('spells.listFor', { list: listName })),
      buildButtonGrid(spellButtons, 2, lines),
      buildButtonGrid(listButtons, 4, lines),
    ]);
  };

  /**
   * Creates or updates the GM's AoESpells macro, which opens the spell templates menu.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const makeSpellMacro = function (msg) {
    const { whisperString } = getCaller(msg, '/w gm');
    if (!fromGM(msg)) {
      sayError(whisperString, tr('errors.gmOnly'));
      return;
    }
    const action = `${COMMAND} spells`;
    const existing = findObjs({ _type: 'macro', name: SPELL_MACRO_NAME })[0];
    if (existing) {
      existing.set('action', action);
      sayLine(whisperString, tr('spells.macroUpdated', { macro: SPELL_MACRO_NAME }));
      return;
    }
    const playerid =
      msg.playerid === 'API' ? findObjs({ _type: 'player' }).find((p) => playerIsGM(p.id))?.id : msg.playerid;
    if (!playerid) return;
    createObj('macro', { playerid, name: SPELL_MACRO_NAME, visibleto: playerid, action, istokenaction: true });
    sayLine(whisperString, tr('spells.macroMade', { macro: SPELL_MACRO_NAME }));
  };

  /**
   * Handles `!smartaoe spells [2014|2024|tce|all|macro]`.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const handleSpellsCommand = function (msg) {
    const [, list] = commandWords(msg);
    if (list?.toLowerCase() === 'macro') {
      makeSpellMacro(msg);
      return;
    }
    sendSpellsMenu(msg, list?.toLowerCase());
  };

  /**
   * Handles `!smartaoe spell <name> [--param|value …]`: creates the template's AoE for the selected token, with the
   * extra parameters after the template's own (so they can replace them).
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleSpellCommand = async function (msg) {
    const { whisperString } = getCaller(msg);
    const rest = msg.content.trim().replace(/^\S+\s+spell\s*/i, '');
    const flag = rest.indexOf('--');
    const name = (flag === -1 ? rest : rest.slice(0, flag)).trim();
    const extra = flag === -1 ? '' : rest.slice(flag);
    const spell = findSpellTemplate(name);
    if (!spell) {
      sayError(whisperString, tr('spells.unknown', { name }));
      return;
    }
    //one line: the parser only unwraps {{ }} that has no line breaks inside
    const params = spellParameterLines(spell, getConfig().spellRules).join(' ');
    await handleCreateAoeCommand({ ...msg, content: `${COMMAND} ${params} ${extra}`.trim() });
  };

  /**
   * Handles `!smartaoe help` and `!smarthelp`: rebuilds the help handout and whispers the caller a link to it.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const handleHelpCommand = function (msg) {
    const { whisperString } = getCaller(msg, '/w gm');
    const handout = installHandout();
    if (!handout) {
      sayError(whisperString, tr('messages.helpMissing'));
      return;
    }
    const link = `<a href="http://journal.roll20.net/handout/${handout.id}" style="color:${COLOR_ACCENT};background:${COLOR_CARD_BG_BOTTOM}">${chatText(tr('messages.helpLink'))}</a>`;
    sendChat(scriptName, `${whisperString} ${buildLine(link)}`.trim(), null, { noarchive: true });
  };

  /**
   * Handles `!smartclearcache`. Resets SmartAoE's links, unlinking every AoE in the campaign (existing paths and control
   * tokens are left on the board), and tells the caller. From the menu's button the GM must type YES first.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const handleClearCacheCommand = function (msg) {
    const { whisperString } = getCaller(msg);
    const [answer] = commandWords(msg);
    if (answer !== undefined && answer.toUpperCase() !== 'YES') return;
    resetLinks();
    sayLine(whisperString, tr('messages.cacheCleared'));
  };

  /** Character whose abilities draw the plain shapes (made at install, see install.js). */
  const SHAPES_CHARACTER = 'AoEControlToken';

  /**
   * The plain shapes menu: for each group, its shapes, and for each shape the sizes and the ability suffix (the
   * ability is "<size>-<suffix>", or "Variable-<variable>"). The same abilities as the AoEGenerator macro.
   */
  const SHAPE_GROUPS = [
    {
      label: 'atRange',
      shapes: [
        { label: 'square', suffix: 'Square', sizes: [5, 10, 20, 30, 40] },
        { label: 'circle', suffix: 'Circle', sizes: [5, 10, 20, 30, 40] },
        { label: 'pfCircle', suffix: 'PF-Circle', sizes: [5, 10, 20, 30, 40] },
      ],
    },
    {
      label: 'fromCaster',
      shapes: [
        { label: 'square', suffix: 'Square-Caster', sizes: [5, 10, 15, 20, 30, 40], variable: 'Square' },
        { label: 'circle', suffix: 'Circle-Caster', sizes: [5, 10, 15, 20, 30, 40], variable: 'Circle' },
        { label: 'pfCircle', suffix: 'PF-Circle-Caster', sizes: [5, 10, 15, 20, 30, 40], variable: 'PF-Circle' },
        { label: 'line', suffix: 'Line', sizes: [30, 60, 100], variable: 'Line' },
        { label: 'cone', suffix: 'Cone', sizes: [15, 30, 60], variable: 'Cone' },
        { label: 'cone5e', suffix: '5eCone', sizes: [15, 30, 60], variable: '5eCone' },
        { label: 'conePF', suffix: 'PFCone', sizes: [15, 30, 60], variable: 'PFCone' },
      ],
    },
  ];

  /**
   * Builds a button that runs one of the shapes character's abilities for the selected token.
   *
   * @param {string} label - Button text.
   * @param {string} ability - Ability name.
   * @returns {object} Button.
   */
  const shapeButton = function (label, ability) {
    //"!" then a line break then %{…}: Roll20 runs the ability when the button is clicked (as the macro's [x](~…) did)
    return buildSecondaryButton(label, '', { hrefHtml: `!&#13;&#37;{${SHAPES_CHARACTER}|${escapeHtml(ability)}}` });
  };

  /**
   * Handles `!smartaoe shapes`: whispers the menu of plain shapes, the same abilities as the AoEGenerator macro, as a
   * card of equal buttons.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {void}
   */
  const sendShapesMenu = function (msg) {
    const { whisperString } = getCaller(msg, '/w gm');
    const groups = SHAPE_GROUPS.map((group) => ({
      label: group.label,
      shapes: group.shapes.map((shape) => {
        const buttons = shape.sizes.map((size) =>
          shapeButton(tr('shapesMenu.size', { size }), `${size}ft-${shape.suffix}`),
        );
        if (shape.variable) buttons.push(shapeButton(tr('shapesMenu.variable'), `Variable-${shape.variable}`));
        return { label: shape.label, buttons };
      }),
    }));
    //one height for every button of the card
    const lines = cardButtonLines(groups.flatMap((g) => g.shapes.map((s) => ({ buttons: s.buttons, columns: 4 }))));
    const parts = [`<div>${chatText(tr('shapesMenu.body'))}</div>`];
    for (const group of groups) {
      parts.push(buildSectionLabel(tr(`shapesMenu.${group.label}`)));
      for (const shape of group.shapes) {
        parts.push(buildNote(tr(`shapesMenu.${shape.label}`)), buildButtonGrid(shape.buttons, 4, lines));
      }
    }
    sayCard(whisperString, tr('buttons.generator'), parts);
  };

  /** Sub-commands of `!smartaoe`, matched on the first word after it. */
  const SUB_COMMANDS = {
    menu: sendMainMenu,
    shapes: sendShapesMenu,
    spells: handleSpellsCommand,
    spell: handleSpellCommand,
    set: handleSetCommand,
    settings: handleSetCommand,
    help: handleHelpCommand,
  };

  /**
   * The `!smartaoe` sub-command a message asks for, if any.
   *
   * @param {string} content - Lower-cased message text.
   * @returns {Function|undefined} Its handler.
   */
  const findSubCommand = function (content) {
    const m = /^!smartaoe\s+([a-z]+)(?:\s|$)/.exec(content);
    return m && Object.hasOwn(SUB_COMMANDS, m[1]) ? SUB_COMMANDS[m[1]] : undefined;
  };

  // ————— WELCOME AND READY CARDS —————
  // The welcome card (first install) and the ready card (each sandbox start, when the GM turns on "Show the ready
  // message at load"). House pattern for every Mod (reference: GMEyesOnly src/ready.js): off by default; Menu, Help,
  // Settings and Hide-at-load buttons.

  /**
   * Builds the ready card's body.
   *
   * @returns {string} HTML.
   */
  const buildReadyBody = function () {
    return [
      `<div>${rich('ready.body', { version })}</div>`,
      buildButtonGrid(
        [
          buildButton(tr('buttons.menu'), `${COMMAND} menu`),
          helpButton(),
          buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
          buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`),
        ],
        2,
      ),
    ].join('');
  };

  /**
   * Builds the welcome card's body (first install only).
   *
   * @returns {string} HTML.
   */
  const buildWelcomeBody = function () {
    return [
      `<div>${rich('welcome.body', { version })}</div>`,
      buildButtonGrid(
        [
          buildButton(tr('buttons.menu'), `${COMMAND} menu`),
          buildButton(tr('buttons.spells'), `${COMMAND} spells`),
          helpButton(),
          buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        ],
        2,
      ),
      buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
    ].join('');
  };

  /**
   * Whispers the GM the welcome card on first install, or the ready card when the setting is on. Call once from the
   * ready handler, after the Help handout is made (so the Help button can open it).
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  const sendStartMessage = function () {
    const s = getState();
    let body = '';
    let sent = '';
    if (!s.notices.installed) {
      s.notices.installed = true;
      body = buildWelcomeBody();
      sent = 'welcome';
    } else if (getConfig().showReadyMessage) {
      body = buildReadyBody();
      sent = 'ready';
    }
    if (body) sendChat(scriptName, `/w gm ${buildCard(scriptName, body)}`, null, { noarchive: true });
    return sent;
  };

  // ————— CHAT CARD OUTPUT —————

  /**
   * The side a row of the card starts at: the right in a right-to-left language.
   *
   * @returns {string} 'left' or 'right'.
   */
  const startSide = () => (isRtl(getConfig().language) ? 'right' : 'left');

  /**
   * The direction of the card. It goes first in the card's style: the style settings may end in a semicolon, and
   * Roll20's chat drops what follows two of them.
   *
   * @returns {string} CSS, empty in a left-to-right language.
   */
  const cardDirection = () => getDirectionStyle(getConfig().language);

  /**
   * Builds the opening HTML of the chat card: the outer container and the title/subtitle header.
   * The subtitle is leftsub and rightsub joined by subtitleseperator, or whichever one is non-empty. Style
   * placeholders are filled from cardParameters.
   *
   * @param {object} cardParameters - Chat card style/content settings (title, leftsub, rightsub, subtitleseperator,
   *   colours, fonts).
   * @returns {string} HTML for the card header (outer divs are closed later by buildTableBody/buildGMOutput).
   */
  const buildTitle = function (cardParameters) {
    let subtitle = '';
    if (cardParameters.leftsub !== '' && cardParameters.rightsub !== '') {
      subtitle = cardParameters.leftsub + cardParameters.subtitleseperator + cardParameters.rightsub;
    }
    if (cardParameters.leftsub !== '' && cardParameters.rightsub === '') {
      subtitle = cardParameters.leftsub;
    }
    if (cardParameters.leftsub === '' && cardParameters.rightsub !== '') {
      subtitle = cardParameters.rightsub;
    }

    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px">`
      : '';
    let output =
      `<div style="${cardDirection()}margin-left:!{leftmargin};width:272px;background:!{tablebgcolor};color:!{oddrowfontcolor};border-radius:!{tableborderradius}">` +
      `<div style="display: table; border: !{tableborder}; background-color: !{tablebgcolor}; width: 270px; text-align: ${startSide()}; border-radius: !{tableborderradius}; border-collapse: separate; box-shadow: !{tableshadow}">` +
      `<div style="display: table-header-group; background-image: !{titlecardbackground}; border-bottom: !{titlecardbottomborder};">` +
      `<div style="display: table-row;">` +
      `<div style="display: table-cell; padding: 2px 2px; text-align: center; border-bottom: !{titlecardbottomborder}border-top-left-radius: !{tableborderradius};border-top-right-radius: !{tableborderradius};">` +
      `<span style="font-family: !{titlefontface}; font-style:normal; font-size: !{titlefontsize}; line-height: !{titlefontlineheight}; font-weight: bold; color: !{titlefontcolor}; text-shadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;">${icon}${setApart(cardParameters.title)}</span>` +
      `<br><span style="font-family: !{subtitlefontface}; font-variant: normal; font-size: !{subtitlefontsize}; font-style:normal; font-weight: bold; color: !{subtitlefontcolor}; ">${setApart(subtitle)}</span>` +
      `</div>` +
      `</div>` +
      `</div>`;
    output = replaceStyleInformation(output, cardParameters);
    return output;
  };

  //Inline roll for a plain-number damage formula. Roll20 can't start an inline roll with a negative number,
  //so healing amounts are written as "0 - n". Non-numeric values count as 0.
  /**
   * Turns a plain-number damage value into an inline-roll string. Negative (healing) values are written as '0 - n'
   * because Roll20 inline rolls cannot start with a negative number.
   *
   * @param {number} base - Flat damage amount; non-finite values are treated as 0.
   * @returns {string} Inline-roll string such as '[[5]]' or '[[0 - 5]]'.
   */
  const baseDamageFormula = function (base) {
    const n = Number.isFinite(base) ? base : 0;
    return n < 0 ? `[[0 - ${Math.abs(n)}]]` : `[[${n}]]`;
  };

  //Damage row(s) for the chat card: every damage roll with a non-zero result is shown, so formula 2
  //still appears when formula 1 is absent. Returns '' when there is no damage to show.
  /**
   * Builds the damage section of the chat card from the rolled damage results. Every roll with a non-zero result is
   * shown, so damage 2 still appears when damage 1 is absent.
   *
   * @param {object[]} damageRolls - Damage roll results, each with styled_1 (inline-roll HTML) and result_1 (array of
   *   totals).
   * @param {object} aoeLink - AoE link object from state; supplies damageType1/damageType2 and cardParameters.
   * @returns {string} HTML for the damage row, or '' when there is no damage to show.
   */
  const buildDamageRows = function (damageRolls, aoeLink) {
    const shown = damageRolls
      .map((r, idx) => {
        return {
          styled: r.styled_1,
          type: idx === 0 ? aoeLink.damageType1 : aoeLink.damageType2,
          value: r.result_1 ? r.result_1[0] : 0,
        };
      })
      .filter((r) => r.value);
    if (shown.length === 0) {
      return '';
    }
    const second = shown[1] || { styled: '', type: '' };
    return buildDamageRow(aoeLink.cardParameters, shown[0].styled, shown[0].type, second.styled, second.type);
  };

  /**
   * Builds a one-row HTML table showing one or two damage rolls with their damage types.
   *
   * @param {object} cardParameters - Chat card style settings used to fill placeholders.
   * @param {string} damRoll1 - Inline-roll HTML for the first damage roll.
   * @param {string} damType1 - Damage type label for the first roll.
   * @param {string} [damRoll2=''] - Inline-roll HTML for the second damage roll; omitted from the row when empty.
   * @param {string} [damType2=''] - Damage type label for the second roll.
   * @returns {string} HTML table for the damage row.
   */
  const buildDamageRow = function (cardParameters, damRoll1, damType1, damRoll2 = '', damType2 = '') {
    const damageCell = (roll, type) =>
      `<td style="width:270px;padding:3px;line-height: !{lineheight};width:100%;vertical-align:middle;text-align:center;font-weight:bold; font-size:!{bodyfontsize}; font-family: !{bodyfontface}">` +
      `<span>${escapeHtml(tr('card.dmg'))}</span>` +
      `${roll}` +
      `<span>${setApart(type)}</span>` +
      `</td>`;

    let rowData = damageCell(damRoll1, damType1);
    if (damRoll2 !== '') {
      rowData = rowData + damageCell(damRoll2, damType2);
    }

    let output =
      `<table style="width:270px; border-collapse:collapse; table-layout:fixed; width 270px; font-size:!{bodyfontsize}; font-family: !{bodyfontface}; border-bottom: 1px solid #4f6276;">` +
      `<tr style="background: !{tablebgcolor}; text-align:center">${rowData}</tr>` +
      `</table>`;

    output = replaceStyleInformation(output, cardParameters);
    return output;
  };

  /**
   * Colours for the next row of the saving-throw table, alternating odd/even rows via the shared row counter.
   *
   * @param {object} cardParameters - Chat card style settings, including odd/even row colours.
   * @returns {{rowBackground:string, fontColor:string}} Background and text colour for the row.
   */
  const nextRowColors = function (cardParameters) {
    cardCounters.rows += 1;
    return cardCounters.rows % 2 === 0
      ? { rowBackground: cardParameters.evenrowbackground, fontColor: cardParameters.evenrowfontcolor }
      : { rowBackground: cardParameters.oddrowbackground, fontColor: cardParameters.oddrowfontcolor };
  };

  /**
   * Builds the header row (Target / Roll / P/F? / Dam.) of the saving-throw table.
   * Increments the shared row counter to choose the odd/even row colours.
   *
   * @param {object} cardParameters - Chat card style settings, including odd/even row colours.
   * @returns {string} HTML <tr> for the save table header.
   */
  const buildSaveHeaderRow = function (cardParameters) {
    const { rowBackground, fontColor } = nextRowColors(cardParameters);

    let output =
      `<tr style="background: ${rowBackground}; color:${fontColor}; text-align:center;border-bottom: 1px solid #4f6276;">` +
      `<td style="width:128px;padding:3px;width:85%;vertical-align:middle;text-align:${startSide()};font-weight:bolder;">${escapeHtml(tr('card.target'))}</td>` +
      `<td style="width:42px;text-align:center;font-weight:bold;padding: 2px 2px">${escapeHtml(tr('card.roll'))}</td>` +
      `<td style="width:42px;text-align:center; font-weight:bold; padding: 2px 2px">${escapeHtml(tr('card.passFail'))}</td>` +
      `<td style="width:58px;font-weight:bold; padding: 2px 2px">${escapeHtml(tr('card.damage'))}</td>` +
      `</tr>`;
    output = replaceStyleInformation(output, cardParameters);
    return output;
  };

  /**
   * Wraps the GM-only save rows (e.g. tokens on the GM layer) in their own table for a separate whisper to the GM.
   * Closes the outer card divs opened by buildTitle.
   *
   * @param {string} saveRows - Concatenated HTML <tr> rows for GM-only targets.
   * @param {object} cardParameters - Chat card style settings used to fill placeholders.
   * @returns {string} HTML table for the GM whisper.
   */
  const buildGMOutput = function (saveRows, cardParameters) {
    let output =
      `<div style="${cardDirection()}margin-left:!{leftmargin};width:272px;background:!{tablebgcolor};color:!{oddrowfontcolor};border:!{tableborder}border-radius:!{tableborderradius}">` +
      `<table style="width:270px; border-collapse:collapse; table-layout:fixed; font-size:!{bodyfontsize}; font-family: !{bodyfontface}">` +
      `<tr>` +
      `<td style="width:128px;padding:3px;width:85%;vertical-align:middle;text-align:${startSide()};font-weight:bolder;"></td>` +
      `<td style="width:42px;text-align:center;font-weight:bold;padding: 2px 2px"></td>` +
      `<td style="width:42px;text-align:center; font-weight:bold; padding: 2px 2px"></td>` +
      `<td style="width:58px;font-weight:bold; padding: 2px 2px"></td>` +
      `</tr>` +
      `${saveRows}` +
      `</table></div></div>`;

    output = replaceStyleInformation(output, cardParameters);
    return output;
  };

  /**
   * Assembles the saving-throw table from the header row, the save rows and the description row, and closes the outer
   * card divs opened by buildTitle.
   *
   * @param {string} saveHeaderRow - HTML header row ('' to omit).
   * @param {string} saveRows - Concatenated HTML save rows ('' to omit).
   * @param {string} descRow - HTML description row ('' to omit).
   * @param {object} cardParameters - Chat card style settings used to fill placeholders.
   * @returns {string} HTML for the table body and card closing tags.
   */
  const buildTableBody = function (saveHeaderRow, saveRows, descRow, cardParameters) {
    let output =
      `<table style="width:270px; border-collapse:collapse; table-layout:fixed; font-size:!{bodyfontsize}; font-family: !{bodyfontface}">` +
      `${saveHeaderRow}` +
      `${saveRows}` +
      `${descRow}` +
      `</table></div></div>`;

    output = replaceStyleInformation(output, cardParameters);
    return output;
  };

  /**
   * Builds one target's row in the saving-throw table: token image (ping-pull link), name, save roll(s), a P/F badge
   * and the damage taken.
   * Unless damage is auto-applied, the P/F badge is a button that runs !smartapply with the damage details.
   * Increments the shared row counter for row colours.
   *
   * @param {object} target - The target, from processTokenRolls: pic, id, layer ('gmlayer' makes the ping GM-only and
   *   the damage message a GM whisper), styled_1 and styled_2 (save roll HTML) and roll2x (show the second roll).
   * @param {object} row - What happened: name (shown), success (passed its save), damage (amounts, joined with '/'),
   *   marker (status markers to apply, '::' separators) and RVI (resist/vulnerable/immune letters).
   * @param {object} aoeLink - The AoE: autoApply (no !smartapply link when damage was applied already), damageBar,
   *   zeroHPmarker, removeAtZero, cardParameters and whisperResults.
   * @param {string} whisperString - Whisper prefix passed to !smartapply.
   * @returns {{layer:string, output:string}} The token layer and the row HTML.
   */
  const buildSaveRow = function (target, row, aoeLink, whisperString) {
    const { pic: imageURL, id, layer, styled_1: saveInline1, styled_2: saveInline2, roll2x } = target;
    const { name, success, damage: dam, RVI } = row;
    const { autoApply, damageBar: bar, removeAtZero, cardParameters, whisperResults } = aoeLink;
    let markerString = row.marker;
    let zeroHPmarker = aoeLink.zeroHPmarker;
    let damString = dam.join('/');
    markerString = markerString.replaceAll('::', '%%');
    zeroHPmarker = zeroHPmarker.replaceAll('::', '%%');
    if (markerString === '') {
      markerString = 'n/a';
    }
    if (zeroHPmarker === '') {
      zeroHPmarker = 'n/a';
    }
    const gmWhisperDamageMsg = layer === 'gmlayer' || whisperResults ? 'true' : 'false';

    const removeAtZeroMsg = removeAtZero ? 'true' : 'false';
    const barString = bar.join(',');

    //replace some problem characters before creating the !smartapply button action text. These will get un-replaced when triggered
    const tempName = name.replaceAll("'", '%apostrophe%').replaceAll('`', '%backtick%');

    const applyDamLink = autoApply
      ? ''
      : ` href='!smartapply --args|${id}|"${tempName}"|${barString}|${damString}|${markerString}|${zeroHPmarker}|${removeAtZeroMsg}|${gmWhisperDamageMsg}|${whisperString}'`;
    damString = setApart(damString.replaceAll('/', ' / '));

    let RVI_output = '';
    if (RVI.length > 0) {
      RVI_output = `<span style="font-size: 10px; vertical-align: super">${RVI}</span>`;
    }

    const { rowBackground, fontColor } = nextRowColors(cardParameters);

    //P/F badge: green "P" for a pass, red "F" for a fail; a button for !smartapply unless damage was auto-applied.
    //The cell draws the button (house method), so every row's button fills the column with the same width and edges
    //whatever the translated word.
    const result = `<td style="text-align:center;vertical-align:middle;background:${success ? '#3FB315' : '#b50e0c'};border:1px solid #4f6276;padding:0"><a style="display:block;text-align:center;font-weight:bold;color:#ffffff;background:transparent;border:none;padding:2px;text-decoration:none;cursor:pointer"${applyDamLink}>${escapeHtml(tr(success ? 'card.pass' : 'card.fail'))}</a></td>`;

    //ping-pull for tokens on gm layer will only be visible to gm. Otherwise, all players see ping-pull
    const pingCmd = layer === 'gmlayer' ? '!smartpinggm' : '!smartpingall';

    let output =
      `<tr style="background: ${rowBackground}; color:${fontColor}">` +
      `<td style="padding:3px;height:25px">` +
      `<div style ="float:${startSide()};">` +
      `<a style="display:inline-block;vertical-align:middle;margin-right:4px;border-style:none;margin:0px;padding:0px;background: ${rowBackground}; cursor:pointer;" href="${pingCmd} ${id}">` +
      `<img style ="height:25px;width:25px;" src ="${imageURL}"></img>` +
      `</a>` +
      `</div>` +
      `<span style="vertical-align:middle;font-weight:bolder">${setApart(name)}</span>` +
      RVI_output +
      `</td>` +
      `<td style="text-align:center">` +
      `${saveInline1}${roll2x ? saveInline2 : ''}` +
      `</td>` +
      `${result}` +
      `<td style="text-align:center; font-weight:bold">${damString}</td>` +
      `</tr>`;

    output = replaceStyleInformation(output, cardParameters);

    return { layer: layer, output: output };
  };

  /**
   * Builds the description row shown at the bottom of the saving-throw table.
   *
   * @param {string} descText - Description text or HTML.
   * @param {object} cardParameters - Chat card style settings used to fill placeholders.
   * @returns {string} HTML for the description row.
   */
  const buildDescRow = function (descText, cardParameters) {
    //a description with no Hebrew keeps its own direction in a right-to-left card
    const direction = hasHebrew(descText) ? '' : getLtrBlockStyle(getConfig().language);
    let output =
      `<desc style="background: !{tablebgcolor}; border-bottom-left-radius: !{tableborderradius};border-bottom-right-radius: !{tableborderradius};">` +
      `<td colspan="4">` +
      `<div style="text-align:justify;text-justify:inter-word; margin:2px 2px 2px 2px;border-top: 1px solid #4f6276;${direction}">${descText}</div>` +
      `</td>` +
      `</desc>`;

    output = replaceStyleInformation(output, cardParameters);
    return output;
  };

  /**
   * Replaces every !{styleName} placeholder in an HTML string with the matching value from cardParameters.
   *
   * @param {string} outputLine - HTML containing !{...} placeholders.
   * @param {object} cardParmeters - Chat card style settings keyed by placeholder name.
   * @returns {string} HTML with the known placeholders filled in.
   */
  const replaceStyleInformation = function (outputLine, cardParmeters) {
    const styleList = [
      'tableborder',
      'tablebgcolor',
      'tableborderradius',
      'tableshadow',
      'titlecardbackground',
      'titlecardbottomborder',
      'titlefontsize',
      'titlefontlineheight',
      'titlefontcolor',
      'bodyfontsize',
      'subtitlefontsize',
      'subtitlefontcolor',
      'titlefontface',
      'bodyfontface',
      'subtitlefontface',
      'buttonbackground',
      'buttontextcolor',
      'buttonbordercolor',
      'dicefontcolor',
      'dicefontsize',
      'descriptiontext',
      'leftmargin',
      'oddrowfontcolor',
    ];

    for (const style of styleList) {
      outputLine = outputLine.replaceAll('!{' + style + '}', cardParmeters[style]);
    }
    return outputLine;
  };

  // ————— RESULTS OUTPUT —————
  //this was modified from Jakob's group-check api script

  //roll results arrive as arrays (one entry per inline roll in the line). Turn them into numbers before doing maths:
  //"[5] + 2" used to give "52", and a line with two rolls compared as NaN
  const lineTotal = (vals) => [vals].flat().reduce((sum, v) => sum + (Number(v) || 0), 0);
  const firstRoll = (vals) => Number([vals].flat()[0]) || 0;

  /**
   * The save roll that counts. With advantage (roll2x) the higher of the two counts and the other is greyed out.
   *
   * @param {object} o - The target's roll entry (its styled rolls may be greyed out).
   * @param {string[]} RVI - Letters for the card (gets 'A' with advantage).
   * @returns {number} The save roll.
   */
  const countedSaveRoll = function (o, RVI) {
    let saveRoll = firstRoll(o.result_1);
    if (o.roll2x) {
      RVI.push('A'); //rolling with advantage
      if (o.result_1[0] >= o.result_2[0]) {
        o.styled_2 = o.styled_2.replace('color:#000000', 'color:#999999');
      } else if (o.result_2[0] > o.result_1[0]) {
        saveRoll = firstRoll(o.result_2);
        o.styled_1 = o.styled_1.replace('color:#000000', 'color:#999999');
      }
    }
    return saveRoll;
  };

  /** The target lists checked for a damage type, the letter shown on the card, and the rule that applies. */
  const RVI_RULES = [
    ['vulnerabilities', 'V', 'vulnerableRule'],
    ['resistances', 'R', 'resistanceRule'],
    ['immunities', 'I', 'immunityRule'],
  ];

  /**
   * Applies the target's vulnerability, resistance and immunity (in that order) to one damage type.
   *
   * @param {number} damage - The damage rolled.
   * @param {string} damageType - The damage type (lower case), or '' for none.
   * @param {object} o - The target's roll entry.
   * @param {object} aoeLink - The AoE link (its rules).
   * @param {string[]} RVI - Letters for the card (added to).
   * @returns {number} The damage after the rules.
   */
  const applyRVI = function (damage, damageType, o, aoeLink, RVI) {
    if (damageType === '') {
      return damage;
    }
    let result = damage;
    RVI_RULES.forEach(([list, letter, rule]) => {
      if (o[list].includes(damageType)) {
        result = applyMathRule(result, aoeLink[rule]);
        pushUniqueElementToArray(RVI, letter);
      }
    });
    return result;
  };

  /**
   * Works out one target's result: its save, the damage of each type after resistances and the save rule, and the
   * pass or fail marker (applied now with --autoApply, and the damage too). Damage messages are added to the public
   * or GM list.
   *
   * @param {object} o - The target's roll entry.
   * @param {object[]} damageRolls - The rolled damage.
   * @param {object} aoeLink - The AoE link.
   * @param {object} out - publicDamage and gmDamage message lists, and whisperString.
   * @returns {{row: object, failed: boolean}} The card row and whether the save failed.
   */
  const resolveTarget = function (o, damageRolls, aoeLink, out) {
    const RVI = []; //Resistances, Vulnerabilities, Immunities
    const saveRoll = countedSaveRoll(o, RVI);
    const damages = [applyRVI(lineTotal(damageRolls[0].result_1), aoeLink.damageType1.toLowerCase(), o, aoeLink, RVI)];
    if (damageRolls.length > 1) {
      damages.push(applyRVI(lineTotal(damageRolls[1].result_1), aoeLink.damageType2.toLowerCase(), o, aoeLink, RVI));
    }

    const success = saveRoll >= o.DC;
    const thisDamage = success ? damages.map((d) => applyMathRule(d, aoeLink.damageSaveRule)) : damages;
    const marker = success ? aoeLink.conditionPass : aoeLink.conditionFail;
    if (marker && aoeLink.autoApply) {
      addStatusMarkers(o.id, marker);
    }

    let name = o.name; //override for ApplyDamage function
    if (aoeLink.hideNames) {
      cardCounters.targets += 1;
      name = tr('card.unnamed', { n: cardCounters.targets });
    }

    if (aoeLink.autoApply) {
      const damMsg = applyDamage(o.id, name, aoeLink.damageBar, thisDamage, aoeLink.zeroHPmarker, aoeLink.removeAtZero);
      if (damMsg !== '') {
        const toGM = o.layer === 'gmlayer' || aoeLink.whisperResults;
        (toGM ? out.gmDamage : out.publicDamage).push(damMsg);
      }
    }

    const row = buildSaveRow(
      o,
      { name, success, damage: thisDamage, marker, RVI: RVI.join(',') },
      aoeLink,
      out.whisperString,
    );
    return { row, failed: !success };
  };

  /**
   * Takes the rolled saving throws, works out each target's damage (save rule plus resistances, vulnerabilities and
   * immunities) and pass/fail markers, optionally auto-applies damage and markers, applies any caster condition, and
   * sends the public chat card plus GM-whispered rows and damage summaries.
   *
   * @param {object[][]} messages - sendChat callback messages for the save rolls, one per target.
   * @param {object[]} damageRolls - Formatted damage roll entries.
   * @param {object[]} tokenRolls - Target entries from processTokenRolls (mutated with roll results).
   * @param {object} aoeLink - AoE link from state.
   */
  const processFinalMessages = function (messages, damageRolls, tokenRolls, aoeLink) {
    const whisperString = aoeLink.whisperAll ? aoeLink.whisperString || '' : '';
    const out = { publicDamage: [], gmDamage: [], whisperString };

    attachRollResults(messages, tokenRolls);

    // Format rows of output
    const outputNew = buildTitle(aoeLink.cardParameters) + buildDamageRows(damageRolls, aoeLink);
    const saveHeaderRow = buildSaveHeaderRow(aoeLink.cardParameters);

    //Calculate damage and status markers based on individual saving throws
    const results = tokenRolls.map((o) => resolveTarget(o, damageRolls, aoeLink, out));
    const saveRolls = results.map((r) => r.row);

    //the caster's own marker goes on every time, or with "onFail" only when somebody failed their save
    if (aoeLink.casterCondition && (!aoeLink.casterConditionOnFail || results.some((r) => r.failed))) {
      addStatusMarkers(aoeLink.originTokID, aoeLink.casterCondition);
    }

    const toGM = (r) => r.layer === 'gmlayer' || aoeLink.whisperResults;
    const publicSaveRolls = saveRolls
      .filter((r) => !toGM(r))
      .map((e) => e.output)
      .join('');
    const gmSaveRolls = saveRolls
      .filter(toGM)
      .map((e) => e.output)
      .join('');

    const descRow = buildDescRow(aoeLink.cardParameters.descriptiontext, aoeLink.cardParameters);
    const publicOutput = outputNew + buildTableBody(saveHeaderRow, publicSaveRolls, descRow, aoeLink.cardParameters);

    //public output
    sendChat(scriptName, `${whisperString} ${publicOutput}`);
    if (out.publicDamage.length > 0) {
      sendChat(scriptName, `${whisperString} ${damageLines(out.publicDamage)}`.trim());
    }

    //GM output
    if (gmSaveRolls) {
      sendChat(scriptName, `/w gm ${buildGMOutput(gmSaveRolls, aoeLink.cardParameters)}`);
    }
    if (out.gmDamage.length > 0) {
      sendChat(scriptName, `/w gm ${damageLines(out.gmDamage)}`);
    }
  };

  /**
   * Posts a public chat message reporting an error that happened while processing rolls.
   *
   * @param {*} err - Error or message from the failed roll promise.
   */
  const sendErrorMessage = function (err) {
    sayError('', tr('errors.rollsFailed', { message: err?.message ?? err }));
  };

  /**
   * Formats rolled damage results, then either rolls every target's save (and continues in processFinalMessages) or,
   * if there are no targets, sends the damage-only chat card. Mutates damageRolls.
   *
   * @param {object[][]} messages - sendChat callback messages for the damage rolls.
   * @param {object[]} damageRolls - Damage roll entries ({formula}) to populate.
   * @param {object[]} tokenRolls - Target entries from processTokenRolls.
   * @param {object} aoeLink - AoE link from state (card parameters, whisper settings, etc.).
   */
  const processMessagesMaster = function (messages, damageRolls, tokenRolls, aoeLink) {
    //takes all the rolls that were processed thru the Roll20 die roller for all tokens and formats them.
    //   then, we will format the final chat output
    let whisperString = '';
    attachRollResults(messages, damageRolls);

    if (tokenRolls.length > 0) {
      Promise.all(
        tokenRolls.map(
          (o) =>
            new Promise((resolve) => {
              const rollText = o.roll2x ? `${o.formula}<br>${o.formula}` : o.formula;
              sendChat('', `${rollText}`, resolve);
            }),
        ),
      )
        .then(async (messages) => processFinalMessages(messages, damageRolls, tokenRolls, aoeLink))
        .catch((err) => sendErrorMessage(err));
    } else {
      let output = buildTitle(aoeLink.cardParameters);
      const damageOutput = buildDamageRows(damageRolls, aoeLink);

      if (damageOutput) {
        output = output + damageOutput;

        const descRow = buildDescRow(aoeLink.cardParameters.descriptiontext, aoeLink.cardParameters);
        output = output + buildTableBody('', '', descRow, aoeLink.cardParameters);

        if (aoeLink.whisperAll) {
          whisperString = aoeLink.whisperString;
        }
        sendChat(scriptName, `${whisperString} ${output}`);
      }
    }
  };

  /**
   * Builds the damage and healing lines posted after a results card as one-line messages.
   *
   * @param {string[]} lines - Plain-text lines.
   * @returns {string} HTML.
   */
  const damageLines = (lines) => buildLine(lines.map(chatText).join('<br>'));

  // ————— !smarttrigger —————

  /**
   * Whispers a short notice to the caller without archiving it.
   *
   * @param {string} whisperString - Whisper prefix for the caller.
   * @param {string} text - The notice.
   */
  const whisperNotice = (whisperString, text) => sayError(whisperString, text);

  /**
   * Reads `!smarttrigger [controlTokenID] [targetTokenID]`: the AoE's token (selected, or by id) and, for a single
   * target trigger, the target token. Whispers the reason when one cannot be found.
   *
   * @param {object} msg - Roll20 chat message.
   * @param {string} whisperString - Whisper prefix for the caller.
   * @returns {{tok: object, targetTok: (object|undefined)}|undefined} The tokens, or undefined.
   */
  const readTriggerTokens = function (msg, whisperString) {
    const args = msg.content.split(/\s+/);
    let tok;
    let targetTok;
    if (args.length === 1) {
      //no ids passed - standard trigger that affects all toks in range
      tok = findTriggerToken(msg.selected);
    } else {
      tok = getObj('graphic', args[1]);
      if (args[2]) {
        //target id passed, this is a trigger for a single target (e.g. effect that happens on the targets turn rather than one a caster's turn)
        targetTok = getObj('graphic', args[2]);
        if (!targetTok) {
          whisperNotice(whisperString, tr('errors.noToken', { id: args[2] }));
          return undefined;
        }
      }
      //"!smarttrigger <controlTokenID>" with no target triggers everything in range (it used to crash)
    }
    if (!tok) {
      whisperNotice(whisperString, tr('errors.selectControlToken'));
      return undefined;
    }
    return { tok, targetTok };
  };

  /**
   * Lists the tokens an AoE may hit: the single target, or every token on the page's objects or GM layer that
   * represents a character. Each comes with its centre, size, area and corners.
   *
   * @param {string} pageID - Page id.
   * @param {object|undefined} targetTok - The single target, if any.
   * @returns {object[]} The candidate tokens.
   */
  const candidateTokens = function (pageID, targetTok) {
    const toks = targetTok
      ? [targetTok]
      : findObjs({ _pageid: pageID, _type: 'graphic' }).filter(
          (t) => t.get('represents') !== '' && (t.get('layer') === 'objects' || t.get('layer') === 'gmlayer'),
        );
    return toks.map((t) => ({
      tok: t,
      center: new pt(t.get('left'), t.get('top')),
      width: t.get('width'),
      height: t.get('height'),
      area: t.get('width') * t.get('height'),
      corners: getCellCoords(t.get('left'), t.get('top'), t.get('width'), t.get('height')),
    }));
  };

  /**
   * The control tokens of every AoE in the campaign that are not creatures: a caster that is its own control token
   * (--controlTokName|self) can still be hit by another AoE, but another AoE's reticle cannot.
   *
   * @returns {Set<string>} Token ids.
   */
  const otherControlTokenIDs = function () {
    const links = state[scriptName]?.links ?? [];
    return new Set(links.filter((l) => l.controlTokID && l.controlTokID !== l.originTokID).map((l) => l.controlTokID));
  };

  /**
   * Picks the candidates this AoE may hit: not its control token or another AoE's control token, not ignored by --ignore (legacy attribute objects,
   * else the sheet item on Beacon sheets), not the caster unless --affectsCaster, and overlapping the AoE's bounding
   * box. Each gets its own overlap total, so two AoEs triggered together no longer add to each other's.
   *
   * @param {object[]} candidates - From candidateTokens.
   * @param {object} link - The AoE link.
   * @returns {Promise<object[]>} Copies of the candidates, with overlapArea 0.
   */
  const tokensInRange = async function (candidates, link) {
    const toks = [];
    const ignoreVal = link.ignoreVal.toString();
    const controlIDs = otherControlTokenIDs();
    for (const obj of candidates) {
      const represents = obj.tok.get('represents');
      if (!represents || obj.tok.get('name') === link.controlTokName || controlIDs.has(obj.tok.get('_id'))) continue;
      const ignoreValue = link.ignoreAttr !== '' ? await readCharacterValue(represents, link.ignoreAttr) : undefined;
      if (!ignoreValue || ignoreValue.raw !== ignoreVal) toks.push({ ...obj, overlapArea: 0 });
    }
    return toks.filter(
      (obj) =>
        (link.affectsCaster || obj.tok.get('_id') !== link.originTokID) &&
        rectanglesOverlap(obj.corners[0], obj.corners[2], link.boundingBox[0], link.boundingBox[2]),
    );
  };

  /**
   * Adds up how much of each token every grid square of the AoE covers, spawning the AoE's FX on each square (a
   * single target trigger spawns it on the target instead, and a beam fires once along a line).
   *
   * @param {object} link - The AoE link (its paths are sorted by distance to the origin).
   * @param {object[]} toks - Tokens in range (their overlapArea is added to).
   * @param {object} ctx - pageID, gridIncrement and targetTok.
   */
  const measureOverlap = function (link, toks, ctx) {
    const originPt = link.originPts[link.originIndex];
    link.pathIDs = sortPathsByDistanceToOrigin(link.pathIDs, originPt);
    const controlTok = getObj('graphic', link.controlTokID);
    const controlPt = new pt(controlTok.get('left'), controlTok.get('top'));

    //beam is a special fx, only fired once
    if (/beam/i.exec(link.fxType) && link.aoeType === 'line') {
      spawnFxBetweenPoints(originPt, controlPt, link.fxType, ctx.pageID);
    } else if (ctx.targetTok && link.fxType !== '') {
      //if a singeTarget trigger, only spawn fx at target location
      spawnFx(ctx.targetTok.get('left'), ctx.targetTok.get('top'), link.fxType, ctx.pageID);
    }

    link.pathIDs.forEach((pathID) => {
      const square = getObj('path', pathID);
      //only the grid squares count, not the AoE's outline
      if (!square || square.get('width') > 70 * ctx.gridIncrement) return;
      if (link.fxType !== '' && !ctx.targetTok) {
        spawnFx(square.get('left'), square.get('top'), link.fxType, ctx.pageID);
      }
      const squareRect = getCellCoords(square.get('left'), square.get('top'), square.get('width'));
      toks.forEach((obj) => {
        obj.overlapArea += calcRectangleOverlapArea(squareRect, obj.corners);
      });
    });
  };

  /**
   * The damage rolls for an AoE: formula 1 always, formula 2 when it is a roll or a number other than 0. Each may be
   * a roll or a plain number, independently (formula 2 used to be dropped unless both were rolls).
   *
   * @param {object} link - The AoE link.
   * @returns {{formula: string}[]} The rolls to send.
   */
  const damageRollsFor = function (link) {
    const damageRolls = [{ formula: link.rollDamage1 ? link.damageFormula1 : baseDamageFormula(link.damageBase1) }];
    if (link.rollDamage2) {
      damageRolls.push({ formula: link.damageFormula2 });
    } else if (Number.isFinite(link.damageBase2) && link.damageBase2 !== 0) {
      damageRolls.push({ formula: baseDamageFormula(link.damageBase2) });
    }
    return damageRolls;
  };

  /**
   * Rolls the save for every token the AoE covers by at least --minTokArea, sorted so GM-layer tokens come last (so
   * a hidden target's number gives nothing away when --hideNames is used).
   *
   * @param {object[]} toks - Tokens in range with their overlap totals.
   * @param {object} link - The AoE link.
   * @returns {Promise<object[]>} One roll entry per token hit.
   */
  const rollTargets = async function (toks, link) {
    const tokenRolls = [];
    for (const obj of toks) {
      const id = obj.tok.get('_id');
      if (obj.overlapArea >= link.minTokArea * obj.area && !tokenRolls.some((e) => e.id === id)) {
        const roll = await processTokenRolls(obj.tok, link);
        if (roll) tokenRolls.push(roll); //null when the token's character no longer exists
      }
    }
    return tokenRolls.length > 0 ? sortTokenRollsByLayer(tokenRolls) : tokenRolls;
  };

  /**
   * Resolves one AoE: finds the tokens it hits, spawns its FX, rolls damage and saves, and posts its own results card
   * (rolls and targets used to pile up across the AoEs of one trigger).
   *
   * @param {object} link - The AoE link.
   * @param {object[]} candidates - From candidateTokens.
   * @param {object} ctx - pageID, gridIncrement, targetTok and whisperString.
   * @returns {Promise<boolean>} False when the AoE has no squares yet, so was not triggered.
   */
  const triggerLink = async function (link, candidates, ctx) {
    //an AoE whose control token hasn't moved yet has no squares (or bounding box) to test against
    if (!link.boundingBox || link.boundingBox.length === 0) {
      whisperNotice(ctx.whisperString, tr('messages.moveFirst'));
      return false;
    }
    const toks = await tokensInRange(candidates, link);
    measureOverlap(link, toks, ctx);
    const damageRolls = damageRollsFor(link);
    const tokenRolls = await rollTargets(toks, link);

    Promise.all(damageRolls.map((o) => new Promise((resolve) => sendChat('', `${o.formula}`, resolve))))
      .then(async (messages) => processMessagesMaster(messages, damageRolls, tokenRolls, link))
      .catch((err) => sendErrorMessage(err));
    return true;
  };

  /**
   * Handles `!smarttrigger [controlTokenID] [targetTokenID]`. Resolves the AoE linked to the selected (or given) token:
   * finds character tokens covered by it (respecting ignore attributes, affectsCaster and minTokArea), spawns FX,
   * plays the trigger sound, rolls damage and saves, and continues in processMessagesMaster. With a target ID only that
   * token is resolved. Instant AoEs are deleted afterwards.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  const handleTriggerCommand = async function (msg) {
    const { whisperString } = getCaller(msg);
    const found = readTriggerTokens(msg, whisperString);
    if (!found) {
      return;
    }
    const { tok, targetTok } = found;

    resetCardCounters();
    const pageID = tok.get('pageid');
    const gridIncrement = gridIncrementOf(getObj('page', pageID));

    //find links associated with the aoeControlToken
    const aoeLinks = getLiveAoELinks(tok.get('id'));
    if (!aoeLinks) {
      whisperNotice(whisperString, tr('errors.notAnAoE'));
      return;
    }
    if (aoeLinks.indices.length === 0) {
      return;
    }

    const candidates = candidateTokens(pageID, targetTok);
    const trackName = aoeLinks.links[0].triggerSound;
    if (trackName !== '') {
      playJukeboxTrack(trackName, whisperString);
    }
    const ctx = { pageID, gridIncrement, targetTok, whisperString };
    //for each link associated with selected token (could be originTok or controlTok)
    const triggered = [];
    for (const link of aoeLinks.links) {
      if (await triggerLink(link, candidates, ctx)) triggered.push(link);
    }

    //if the AoE settings are set to instant, remove the AoE after triggering
    if (triggered.some((link) => link.instant)) {
      if (triggered.some((link) => tok.get('id') === link.originTokID)) {
        deleteAoELinksAndControlToks(tok);
      } else {
        tok.remove();
      }
    }
  };

  // saves, apply damage and markers, and post a results card. Requires libInline.
  //
  // AUTHORS:
  //  - David M. (djmoorehead): https://app.roll20.net/users/3987469 (original author, 0.x)
  //  - MidNiteShadow7: https://app.roll20.net/users/16506286/midniteshadow7 (1.x fixes and refactor)

  /* global on log state sendChat sendPing getObj findObjs createObj Campaign playerIsGM spawnFx spawnFxBetweenPoints toBack toFront getAttrByName getSheetItem setSheetItem setDefaultTokenForCharacter randomInteger _ libInline */

  /** Chat commands handled by SmartAoE, in the order they are checked. */
  const COMMAND_HANDLERS = [
    { match: (content) => content.indexOf('!smarthelp') === 0, run: handleHelpCommand },
    { match: (content) => content.indexOf('!smartclearcache') === 0, run: handleClearCacheCommand },
    { match: (content) => content.indexOf('!smartremove') === 0, run: handleRemoveCommand },
    { match: (content) => content.indexOf('!smartquery') === 0, run: handleQueryCommand },
    { match: (content) => content.indexOf('!smartapply') === 0, run: handleApplyCommand },
    { match: (content) => /^!smartping(gm|all)\b/.test(content), run: handlePingCommand },
    { match: (content) => content.indexOf('!smartrotateorigin') === 0, run: handleRotateOriginCommand },
    { match: (content) => content.indexOf('!smarttrigger') === 0, run: handleTriggerCommand },
    {
      match: (content) => findSubCommand(content) !== undefined,
      run: (msg) => findSubCommand(msg.content.toLowerCase())(msg),
    },
    { match: (content) => content.indexOf('!smartaoe') === 0, run: handleCreateAoeCommand },
  ];

  /**
   * 'chat:message' handler. Runs each COMMAND_HANDLERS entry whose matcher accepts the lower-cased content of an API
   * message. Errors are whispered to the caller; thrown non-Error values are sent as-is, and real errors also log a
   * stack trace to the API console.
   *
   * @param {object} msg - Roll20 chat message.
   * @returns {Promise<void>}
   */
  async function smartAoE_handleInput(msg) {
    if (msg.type !== 'api') return;
    const content = msg.content.toLowerCase();
    try {
      for (const { match, run } of COMMAND_HANDLERS) {
        if (match(content)) {
          await Promise.resolve(run(msg)); //some handlers are synchronous
          break; //one command per message
        }
      }
    } catch (err) {
      const { whisperString } = getCaller(msg);
      if (err instanceof ChatError) {
        sayError(whisperString, err.message); //a message for the caller, thrown on purpose
      } else if (err.message === undefined) {
        sayError(whisperString, String(err)); //sent err code via throw
      } else {
        sayError(whisperString, tr('errors.unexpected', { message: err.message }));
        log(`${scriptName} error: ${err.stack || err.message}`); //stack trace in the API console for diagnosis
      }
    }
  }

  // ————— BOOTSTRAP —————
  /**
   * Fills tokenMarkerURLs with a tag-to-image-URL lookup built from the campaign's token markers, used when
   * drawing markers in chat cards.
   */
  const populateTokenMarkerURLs = function () {
    // Retrieve list of token/status markers from the Campaign and create a URL lookup array based on name
    const tokenMarkers = JSON.parse(Campaign().get('token_markers'));

    tokenMarkers.forEach((marker) => {
      tokenMarkerURLs[marker.tag] = marker.url;
    });
  };

  /**
   * Registers SmartAoE's Roll20 event handlers: chat commands, token movement (redraws AoEs) and token deletion
   * (cleans up links).
   */
  const registerEventHandlers = function () {
    on('chat:message', smartAoE_handleInput);
    on('change:graphic', smartAoE_handleTokenChange);
    on('destroy:graphic', smartAoE_handleRemoveToken);
  };

  on('ready', () => {
    checkInstall();
    getState();
    applyGlobalConfig();
    installHandout();
    registerEventHandlers();
    populateTokenMarkerURLs();
    sendStartMessage();
  });

  // Public API for other Mods, published as globalThis.SmartAoE (the bundle itself is SmartAoEMod)
  globalThis.SmartAoE = {
    ObserveTokenChange: observeTokenChange,
    //Public: marker tags SmartAoE has used as --zeroHPmarker this session (e.g. so HealthColors doesn't add its own)
    ZeroHPMarkers: () => [...knownZeroHPMarkers],
  };
})();
