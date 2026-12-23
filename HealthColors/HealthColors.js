/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: HealthColors (One-Click: Aura/Tint HealthColors)
 * Script: HealthColors.js
 * Version: 2.6.1
 * Built: 2026-12-23T17:20:00.306Z
 */
const HealthColorsMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'HealthColors';
  const VERSION = '2.6.1';
  const UPDATED = '2026-12-23T17:20:00.306Z';

  /** State shape version: a different value wipes state.HealthColors on load. */
  const SCHEMA_VERSION = '1.1.0';

  /** The chat command word. */
  const COMMAND = '!aura';

  // Death Save Integration timing and limits.
  const DEATH_SAVE_POLL_INTERVAL_MS = 3000;
  const DEATH_SAVE_PROBE_BACKOFF_MS = 30000;
  const DEATH_SAVE_PROBE_MAX_ATTRS = 24;
  const DEATH_SAVE_PROBE_INFLIGHT_TIMEOUT_MS = 15000;

  /** Lowest Mod Script Sandbox version whose sheet-item API reads Beacon sheet values live. */
  const BEACON_SANDBOX_MIN_VERSION = 1.5;

  /** Name of the GM-only help handout HealthColors creates and keeps up to date. */
  const HANDOUT_NAME = `${SCRIPT_NAME} — Help & Reference`;
  // Journal icon (the handout's avatar): the plain HealthColors icon in Roll20's file store.
  // Roll20 keeps it as `.../max.webp?<number>`, so it is matched on its image path.
  // Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/506991608/0og22VUV242thmX-8wy8wQ/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  // Colour palette for chat cards, the menu and the Help handout. The house layout (every
  // MidNiteShadow7 Mod): dark slate backgrounds with light text, so everything reads the same in
  // Roll20's light and dark themes; each Mod has its own accent and button colour
  // (HealthColors: its long-standing steel blue).
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#76add6';
  const COLOR_BUTTON_BG = '#2e6f96';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';
  // A setting that is switched off: a secondary button with red-brown fill.
  const COLOR_OFF_BG = '#5a2a2a';
  const COLOR_OFF_BORDER = '#a84d4d';

  const AUTHOR_LINKS = {
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    },
  };

  // HealthColors text in Afrikaans.

  var localeAf = {
    common: {
      yes: 'Ja',
      no: 'Nee',
      off: 'Af',
      none: 'geen',
      on: 'aan',
      unnamedToken: '(naamlose token)',
      unnamed: '(naamloos)',
      any: '(enige)',
      missing: '(ontbreek)',
      notFound: '(nie gevind nie)',
      noneConfigured: '(niks opgestel nie)',
      characterNotFound: '(karakter nie gevind nie)',
      unknownCharacter: 'Onbekende karakter ({id})',
      fields: '{count} velde',
      tint: 'Tint',
      aura1: 'Aura 1',
      redX: 'Rooi X',
    },
    welcome: {
      body: '**HealthColors {version}** is gereed. Dit kleur tokens volgens gesondheid soos hul HP verander. Maak die menu oop om die gesondheidsbalk, aura of tint te kies en te bepaal wie wat hanteer saam met DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** is gereed.',
      hint: 'Om elke keer as die API-sandbox begin ’n kort gereedkaart te sien, skakel “{setting}” in die menu aan.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Hulp',
      hideReady: 'Versteek by laai',
      refreshAll: 'Verfris almal',
      updateSelected: 'Werk gekose by',
      postSettings: 'Plaas instellings',
      openHelp: 'Maak hulp oop',
      rebuildHelp: 'Herbou hulp',
      listFx: 'Lys effekte',
      syncSelected: 'Sinkroniseer gekose',
      markers: 'Merkers',
      heal: 'Genees',
      hurt: 'Beseer',
      dying: 'Sterwend',
      stable: 'Stabiel',
      open: 'Maak oop',
    },
    tips: {
      updateSelected: 'Kleur die gekose tokens nou weer in',
      refreshAll: 'Kleur elke token op die bladsy weer in',
      postSettings: 'Plaas ’n leesalleen-kopie van hierdie instellings in die spelklets',
      tint: 'Wissel tussen die Aura 1-ring en die token-tint',
      perc: '0 = nooit, 100 = altyd',
      names: 'Ja = wys altyd, Nee = versteek altyd, Af = los die token-instelling uit',
    },
    prompts: {
      healthBar: 'Gesondheidsbalk',
      palette: 'Palet',
      pcPercent: 'PC-persentasie',
      npcPercent: 'NPC-persentasie',
      setting: 'Instelling',
      radius: 'Radius in bladsy-eenhede',
      shape: 'Vorm',
      opacity: 'Ondeursigtigheid % (1-100)',
      healFx: 'Geneeseffek (hekskleur of effeknaam of default)',
      hurtFx: 'Beseringseffek (hekskleur of effeknaam of default)',
      deathSound: 'Jukebox-snit of None',
      successFields: 'Suksesvelde geskei deur kommas',
      failureFields: 'Mislukkingsvelde geskei deur kommas',
      dyingMarker: 'Sterwend-merker',
      stableMarker: 'Stabiel-merker',
      colour: 'Kleur (6-syfer heks)',
      language: 'Taal',
      ownerDeathSaves: 'Doodsreddings en 0 HP-merkers',
      ownerColours: 'Gesondheidskleure',
      ownerEffects: 'Beserings- en geneeseffekte',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors-instellings',
      sections: {
        owners: 'Wie hanteer wat',
        general: 'Algemeen',
        tracking: 'Volg en merkers',
        names: 'Naamplate',
        aura: 'Aura 1-ring',
        fx: 'Effekte en klank',
        deathSaves: 'Doodsredding-integrasie',
        reference: 'Verwysingswaardes (nie toegepas nie)',
      },
      rows: {
        enabled: 'Aangeskakel',
        healthBar: 'Gesondheidsbalk',
        colourWith: 'Kleur met',
        palette: 'Palet',
        showAtOrBelow: 'Wys by of onder HP %',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Volg ongekoppelde tokens',
        trackPcNpc: 'Volg PC’s / NPC’s',
        deadPcNpc: 'Dood-merker PC’s / NPC’s',
        pcs: 'PC’s',
        npcs: 'NPC’s',
        gmSees: 'GM sien',
        playersSee: 'Spelers sien',
        radius: 'Radius (eenhede)',
        shape: 'Vorm',
        opacity: 'Ondeursigtigheid %',
        lock: 'Sluit vir spelers',
        fx: 'Genees- / beseer-FX',
        healFx: 'Geneeseffek',
        hurtFx: 'Beseringseffek',
        deathSound: 'Doodsklank',
        fxList: 'Effeklys',
        successFields: 'Suksesvelde',
        failureFields: 'Mislukkingsvelde',
        dyingStable: 'Sterwend- / stabiel-merker',
        deadMarker: 'Dood-merker',
        tools: 'Gereedskap',
        aura1Colour: 'Aura 1-kleur',
        aura2RadiusShape: 'Aura 2-radius / -vorm',
        aura2Colour: 'Aura 2-kleur',
        language: 'Taal',
        showReady: 'Gereedboodskap by laai',
      },
      notes: {
        ownersShared: 'Gedeel met DeathTracker: as jy dit hier verander, verander dit daar ook.',
        ownersAlone: 'DeathTracker is nie geïnstalleer nie, so HealthColors hanteer dit tensy dit op Af gestel is.',
        tintOn: 'Tint-modus is aan: hierdie geld wanneer jy terugskakel na Aura 1.',
        deathSavesElsewhere:
          'Doodsreddings en 0 HP-merkers word deur {owner} hanteer, so hierdie instellings word nie gebruik nie.',
        sandbox:
          'Beacon-blaaie benodig Mod Script Sandbox v{version} vir lewendige doodsredding-sinkronisering (hierdie spel: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Doodsreddings en 0 HP-merkers',
        colours: 'Gesondheidskleure',
        effects: 'Beserings- en geneeseffekte',
      },
      off: 'Af',
      notInstalled: '{name} (nie geïnstalleer nie)',
      usage: 'Gebruik **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Jy moet ’n GM wees om hierdie opdrag te gebruik.',
      unknown: 'Onbekende opsie “{option}”. Tik **!aura** vir die menu.',
      updating: 'Werk tokens by…',
      barSet: 'Gesondheidsbalk op {bar} gestel. Verfris elke token…',
      barInvalid:
        'Ongeldige balk “{bar}”. Gebruik **!aura bar 1**, 2, 3 of 4 (balk 4 benodig Maximum Token Bubbles/Bars (maksimum token-borrels/-balke) op 4).',
      handoutRebuilt: 'Hulp-uitdeelstuk herbou.',
      handoutFailed: 'Kon nie die Hulp-uitdeelstuk skep nie. Kyk na die API-konsole.',
      stateReset: 'Alle instellings is terug op hul verstekwaardes.',
      notToken: '’n Skrip het HealthColors gevra om iets by te werk wat nie ’n token is nie.',
      setUsage: 'Gebruik **!aura set <setting> <value>**. Instellings: {settings}.',
      setUnknown: 'Onbekende instelling “{setting}”.',
      setDone: '{setting} is nou {value}.',
      setInvalid: 'Kan {setting} nie op “{value}” stel nie. Gebruik: {allowed}. Dit is steeds {current}.',
      languageSet: 'HealthColors praat nou {language}.',
      languageUnknown: 'Onbekende taal “{language}”. Gebruik een van hierdie kodes: {codes}.',
    },
    refresh: {
      start: 'Verfris {count} tokens…',
      done: 'Klaar met die verfris van tokens.',
      selectFirst: 'Kies eers een of meer tokens en druk dan **Werk gekose by** (of voer **!aura update** uit).',
      updated: '{count} token(s) bygewerk:',
    },
    install: {
      creatingHurt: 'Skep die verstek-beseringseffek (-DefaultHurt).',
      creatingHeal: 'Skep die verstek-geneeseffek (-DefaultHeal).',
      resetAll: 'Alles teruggestel: verstekwaardes herstel, verstekeffekte herbou en elke token verfris.',
    },
    oneClick: {
      title: 'One-Click-opsies',
      none: 'One-Click-opsies gelaai: geen instellings verander nie.',
      applied: 'One-Click-opsies toegepas:',
    },
    fx: {
      unknownHeal:
        'Onbekende geneeseffek “{name}”. Gebruik ’n hekskleur (bv. FDDC5C), ’n ingeboude effek soos glow-holy, of ’n pasgemaakte effeknaam of -id uit **!aura listfx**. “{current}” word behou.',
      unknownHurt:
        'Onbekende beseringseffek “{name}”. Gebruik ’n hekskleur (bv. FF0000), ’n ingeboude effek soos explode-blood, of ’n pasgemaakte effeknaam of -id uit **!aura listfx**. “{current}” word behou.',
      missingHeal:
        'Geneeseffek “{name}” is nie gevind nie. Herstel dit met **!aura heal <effect>** (sien **!aura listfx**); die verstek-geneeseffek speel intussen.',
      missingHurt:
        'Beseringseffek “{name}” is nie gevind nie. Herstel dit met **!aura hurt <effect>** (sien **!aura listfx**); die verstek-beseringseffek speel intussen.',
      missingUseHeal:
        'Geneeseffek “{name}” vir “{character}” is nie gevind nie. Herstel die USEHEAL-attribuut op daardie karakter; die verstek-geneeseffek speel intussen.',
      missingUseBlood:
        'Beseringseffek “{name}” vir “{character}” is nie gevind nie. Herstel die USEBLOOD-attribuut op daardie karakter; die verstek-beseringseffek speel intussen.',
      recreating: 'Herskep die verstek-beserings- en geneeseffekte.',
      list: {
        title: 'Genees- en beseringseffekte',
        current: 'Nou: genees **{heal}**, beseer **{hurt}**',
        colSet: 'Stel',
        colName: 'Pasgemaakte effek',
        colId: 'Id',
        empty: 'Nog geen pasgemaakte effekte in hierdie spel nie (maak hulle in die Effects-menu).',
        builtin: 'Ingeboude effekte heet tipe-kleur, byvoorbeeld glow-holy of explode-blood.',
        types: 'Tipes: {list}',
        colours: 'Kleure: {list}',
        howTo:
          'Stel een met **!aura heal <effect>** of **!aura hurt <effect>**; ’n 6-syfer hekskleur kleur eerder die verstekeffek.',
      },
    },
    deathSaves: {
      enabled: 'Doodsredding-integrasie is aan. Doodsredding-merkers volg nou outomaties die dopgehoude velde.',
      disabled: 'Doodsredding-integrasie is af.',
      markerMissingDying:
        'Sterwend-merker “{tag}” is nie ’n merker in hierdie spel nie, so dit sal nie wys nie. Voer **!aura deathsaves markers** uit vir die regte etikette, dan **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Stabiel-merker “{tag}” is nie ’n merker in hierdie spel nie, so dit sal nie wys nie. Voer **!aura deathsaves markers** uit vir die regte etikette, dan **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Doodsredding-integrasie is af. Skakel dit eers aan met **!aura deathsaves on**.',
      handledBy:
        'Doodsreddings word deur {owner} hanteer, nie HealthColors nie. Verander dit met **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Kies tokens en voer dan **!aura deathsaves sync** uit.',
      syncQueued:
        'Doodsredding-sinkronisering in die ry vir {synced} spelerkarakter(s). {npcs} NPC(’s) en {unlinked} ongekoppelde of ontbrekende keuse(s) oorgeslaan.',
      successSet: 'Doodsredding-suksesveld(e) gestel op “{fields}”.',
      failureSet: 'Doodsredding-mislukkingsveld(e) gestel op “{fields}”.',
      dyingDisabled: 'Sterwend-merker afgeskakel.',
      stableDisabled: 'Stabiel-merker afgeskakel.',
      dyingSet: 'Sterwend-merker gestel op “{tag}”.',
      stableSet: 'Stabiel-merker gestel op “{tag}”.',
      dyingSetMissing:
        'Sterwend-merker gestel op “{tag}”, maar dit is nie ’n merker in hierdie spel nie en sal nie wys nie. Voer **!aura deathsaves markers** uit om die presiese etiket te vind (pasgemaakte merkers lyk soos Name::id).',
      stableSetMissing:
        'Stabiel-merker gestel op “{tag}”, maar dit is nie ’n merker in hierdie spel nie en sal nie wys nie. Voer **!aura deathsaves markers** uit om die presiese etiket te vind (pasgemaakte merkers lyk soos Name::id).',
      usage:
        'Doodsreddings: gebruik on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync of debug.',
      markers: {
        title: 'Veldtogmerkers',
        intro: 'Gebruik die knoppies om die **sterwend**- of **stabiel**-merker te stel.',
        colMarker: 'Merker',
        colButtons: 'Stel as',
        colTag: 'Etiket',
        empty: 'Geen veldtogmerkers gevind nie.',
        noImage: '(geen)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: doodsreddings word nie as legacy-attribute gestoor nie (’n Beacon-blad soos D&D 2024).',
        'HealthColors lees dit deur die blad-item-API, wat net **lewendige** waardes gee op **Mod Script Sandbox v{version}** of later.',
      ],
      beaconOld: [
        'Hierdie spel loop op **Mod Script Sandbox {sandbox}**, so lesings gee bladverstekwaardes (dikwels alles 0) en die merkers sal NIE die blad volg nie.',
        'Skakel oor in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** en herbegin dan. Die API-konsole se beginbanier behoort dan **Sandbox [v1.5 …]** te lees.',
      ],
      beaconUnknown: [
        'Hierdie sandbox het nie sy weergawe gerapporteer nie, so kyk na die API-konsole se beginbanier:',
        '**Sandbox [v1.0 …]**: lesings gee bladverstekwaardes (dikwels alles 0) en die merkers sal NIE die blad volg nie. Skakel oor in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** en herbegin dan.',
        '**Sandbox [v1.5 …]**: alles is reg; ignoreer hierdie kennisgewing.',
      ],
      beaconOnce:
        'Word een keer per sandbox-begin gewys. **!aura deathsaves debug** wys hierdie besonderhede vir elke token.',
      unknown: 'onbekend',
    },
    debug: {
      title: 'Doodsredding-ontfouting',
      selectForDebug: 'Kies ’n token en voer dan **!aura deathsaves debug** uit.',
      token: 'Token',
      character: 'Karakter',
      isPlayer: 'Spelerkarakter',
      bar: 'Gesondheidsbalk',
      barValue: '{bar}: waarde “{value}”, maks “{max}”',
      on: 'Doodsredding-integrasie aan',
      successFields: 'Suksesvelde',
      failureFields: 'Mislukkingsvelde',
      resolved: 'Waardes gelees',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Blad-item-API (getSheetItem)',
      available: 'beskikbaar',
      notAvailable: 'nie beskikbaar nie',
      legacy: 'Legacy-attribute',
      legacyValue: '{total} altesaam; dopgehoude velde as legacy-attribute gestoor: {hits}/{watched}',
      markersNow: 'Merkers nou',
      beaconOld:
        'Doodsreddings is nie legacy-attribute op hierdie blad nie (Beacon) en hierdie spel loop op Mod Script Sandbox {sandbox}. Lewendige lees benodig v{version}: op v1.0 lees die waardes as bladverstekwaardes en die merkers sal nie die blad volg nie.',
      beaconUnknown:
        'Doodsreddings is nie legacy-attribute op hierdie blad nie (Beacon). Lewendige lees benodig Mod Script Sandbox v{version}; hierdie sandbox het nie sy weergawe gerapporteer nie, so kyk na die API-konsole se beginbanier.',
      beaconOk:
        'Doodsreddings is nie legacy-attribute op hierdie blad nie (Beacon); hulle word lewendig deur die blad-item-API gelees.',
      attrs: {
        selectFirst: 'Kies ’n token en voer dan **!aura deathsaves attrs [filter]** uit.',
        notLinked: 'Die gekose token is nie aan ’n karakter gekoppel nie.',
        none: 'Geen legacy-attribute op “{character}” wat by “{filter}” pas nie. Beacon-blaaie (soos D&D 2024) hou baie velde buite die legacy-attribute, so hulle verskyn nie hier nie.',
        header: '{character}: {count} attribu(u)t(e) wat by “{filter}” pas',
      },
      watch: {
        selectFirst: 'Kies tokens en voer dan **!aura deathsaves watch** uit (of watch reset of watch off).',
        noFields: 'Geen doodsredding-velde om dop te hou nie. Stel eers die sukses- en mislukkingsvelde.',
        disabled: 'Lewendige doodsredding-dophou afgeskakel vir {character}.',
        enabled: '{character}: lewendige dophou aan; beginwaardes aangeteken ({summary}).',
        reset: '{character}: beginwaardes weer aangeteken ({summary}).',
        noChange: '{character}: lewendige dophou aan, niks het verander nie ({summary}).',
        statusTitle: 'Doodsredding-dophou',
        configured: 'Dopgehoude velde',
        active: 'Karakters dopgehou',
        noneActive: 'Geen karakters word dopgehou nie.',
        newValue: '{field}: nuwe waarde “{value}”',
        registered: '{field}: nou teenwoordig as “{value}”',
        gone: '{field}: nie meer teenwoordig nie',
        cleared: '{field}: waarde skoongemaak (was “{value}”)',
        changed: '{field}: “{from}” → “{to}”',
      },
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal vir menu’s, boodskappe en die Hulp-uitdeelstuk.',
      },
      showReadyMessage: {
        label: 'Wys die gereedboodskap by laai',
        desc: 'Fluister die GM ’n kort kaart met Menu- en Hulp-knoppies elke keer as die API-sandbox begin.',
      },
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Hulp en verwysing',
      overview: {
        heading: 'Oorsig',
        body: 'HealthColors kleur elke token volgens sy gesondheid sodat almal in een oogopslag kan sien hoe erg dit beseer is. In **aura-modus** teken dit ’n Aura 1-gesondheidsring; in **tint-modus** kleur dit die hele token. Kleure skuif van gesond na beseer langs die gekose palet, word swart by 0 HP en blou bo maks-HP. Tik **!aura** vir die instellingsmenu. Hierdie uitdeelstuk is net vir die GM en word herbou elke keer as die skrip laai of ’n instelling verander.',
      },
      commands: {
        heading: 'Opdragte',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
        sections: {
          general: 'Algemeen',
          owners: 'Wie hanteer wat (gedeel met DeathTracker)',
          health: 'Gesondheid volg',
          aura: 'Aura 1-gesondheidsring (aura-modus)',
          reference: 'Verwysingswaardes (nie op tokens toegepas nie)',
          names: 'Naamplate',
          fx: 'Effekte en klank',
          deathSaves: 'Doodsredding-integrasie (opsioneel, net PC’s)',
        },
        menu: 'Maak die GM-instellingsmenu oop.',
        settings: 'Plaas ’n leesalleen-kopie van die instellings in die spelklets.',
        handout: 'Herbou hierdie Hulp-uitdeelstuk.',
        onOff:
          'Skakel HealthColors aan of af vir die hele spel. Af haal sy aura of tint van elke token af; aan sit die gesondheidskleure terug.',
        forceall:
          'Kleur elke token op die Objects-laag weer in. Terwyl HealthColors af is, haal dit eerder sy kleure van hulle af.',
        update: 'Kleur net die gekose tokens weer in.',
        reset: 'Stel alle instellings terug na hul verstekwaardes.',
        resetAll: 'Herstel die verstekwaardes, herbou die verstekeffekte en verfris elke token.',
        set: 'Verander ’n instelling, soos language of showReadyMessage.',
        ownerDeathSaves: 'Wie doodsreddings volg en die sterwend-, stabiel- en dood-merkers stel.',
        ownerColours: 'Wie tokens volgens gesondheid kleur (aura of tint).',
        ownerEffects: 'Wie die beserings- en geneeseffekte speel.',
        bar: 'Kies die tokenbalk wat HP hou. Balk 4 benodig Maximum Token Bubbles/Bars (maksimum token-borrels/-balke) op 4.',
        tint: 'Wissel tussen Aura 1-modus en tint-modus.',
        palette: 'Kies die gesondheidskleurpalet.',
        perc: 'HP % waarby of waaronder die kleur wys: 0 = nooit, 100 = altyd.',
        pcNpc: 'Volg gesondheid op spelerkarakter- of NPC-tokens.',
        dead: 'Voeg die dood-merker (Rooi X) by NPC’s of PC’s op 0 HP.',
        oneoff: 'Volg ook tokens wat nie aan ’n karakter gekoppel is nie.',
        size: 'Ringradius in bladsy-eenhede (gewoonlik voet) buite die token se rand. Verstek 0,35.',
        a1shape: 'Ringvorm: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border of Hex Border.',
        opacity: 'Ring se ondeursigtigheid in persent. 100 = solied.',
        lock: 'Keer (of laat toe) dat beherende spelers Aura 1 wysig.',
        a1tint: 'Aura 1-kleur verwysing (aura-modus kleur die ring volgens gesondheid).',
        a2size: 'Aura 2-radius verwysing.',
        a2shape: 'Aura 2-vorm verwysing (enige van die ses Roll20-vorms).',
        a2tint: 'Aura 2-kleur verwysing.',
        gmpc: 'GM sien PC-naamplate: Ja = altyd, Nee = nooit, Af = los die Roll20-instelling.',
        gmnpc: 'GM sien NPC-naamplate.',
        pcpc: 'Spelers sien PC-naamplate.',
        pcnpc: 'Spelers sien NPC-naamplate.',
        fx: 'Skakel die genees- en beseringsdeeltjie-effekte aan of af.',
        heal: 'Geneeseffek: ’n hekskleur, ’n ingeboude effek (glow-holy), ’n pasgemaakte effeknaam of -id, of default.',
        hurt: 'Beseringseffek: dieselfde soorte as genees (bv. explode-blood).',
        listfx: 'Lys pasgemaakte effekte met die knoppies Genees en Beseer, plus die ingeboude effekname.',
        resetFx: 'Herbou die -DefaultHeal- en -DefaultHurt-pasgemaakte effekte.',
        deadfx:
          'Jukebox-snit(te) om te speel wanneer ’n token sterf (skei met kommas vir ’n willekeurige een), of None.',
        dsOnOff: 'Skakel Doodsredding-integrasie aan of af.',
        dsSuccess: 'Suksesveldnaam/-name.',
        dsFailure: 'Mislukkingsveldnaam/-name.',
        dsDying: 'Merker vir ’n sterwende PC (verstek skull).',
        dsStable: 'Merker vir ’n stabiele PC (verstek green).',
        dsMarkers: 'Lys die spel se statusmerker-etikette.',
        dsSync: 'Kontroleer nou weer die doodsredding-merkers van die gekose tokens.',
        dsDebug: 'Diagnostiese verslag vir die gekose tokens.',
        dsWatch: 'Ontfout-dophouer vir die dopgehoude velde.',
        dsWatchStatus: 'Ontfouting: wys die dopgehoude velde en karakters.',
        dsAttrs: 'Ontfouting: lys die gekose karakter se legacy-attribute.',
      },
      shapes: {
        heading: 'Aura-vorms en voorkoms',
        intro: 'In aura-modus beheer HealthColors Aura 1 op elke gekleurde token en stel:',
        colSetting: 'Instelling',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
        radius: 'Radius',
        radiusDesc: 'Bladsy-eenhede buite die token se rand (voet op ’n standaard 5 ft-rooster).',
        shape: 'Vorm',
        shapeDesc:
          '**Auto** = Hex op heksrooster-bladsye wanneer die radius minstens een roostersel is, anders Circle. **Auto Border** = die buitelynweergawes. **Keep** = verander nooit die token se vorm nie. Of kies Circle, Square, Hex, Circle Border, Square Border of Hex Border. Randvorms teken ’n buitelyn sonder om die token self in te kleur. Tweewoordvorms kan met of sonder die spasie getik word.',
        opacity: 'Ondeursigtigheid',
        opacityDesc: 'Onder 100 wys die kaart deur die ring.',
        lock: 'Spelerslot',
        lockDesc: 'Keer dat beherende spelers Aura 1 wysig terwyl HealthColors dit bestuur.',
        after:
          'As jy enige hiervan verander, word elke token dadelik verfris. Handmatige Aura 1-veranderinge in aura-modus word teruggesit wanneer HP verander of die token gestoor word (gebruik Vorm **Keep** om self vorms te bestuur). Wanneer jy na tint-modus oorskakel, word Aura 1 skoongemaak, sy vorm teruggesit na Circle (tensy Keep) en kan spelers dit weer wysig. Aura 2 word nooit deur HealthColors aangeraak nie. Wanneer jy na aura-modus oorskakel, word die tint wat HealthColors gestel het, verwyder; daarna laat dit die token se tint met rus, sodat ’n tint wat jy of ’n ander Mod stel, bly.',
      },
      palettes: {
        heading: 'Kleurpalette',
        intro:
          'Kies met **!aura palette <name>**; elke token verfris dadelik. Kleure vloei glad van Hoog (100 % HP) deur Middel (50 %) na Laag (net bo 0).',
        colPalette: 'Palet',
        colHigh: 'Hoog (100 %)',
        colMid: 'Middel (50 %)',
        colLow: 'Laag (naby 0)',
        colDead: 'Dood (0 HP)',
        inUse: '(in gebruik)',
        above: 'Bo maks-HP (tydelike HP) is die kleur altyd blou:',
      },
      attributes: {
        heading: 'Attribuutverwysing',
        intro:
          'HealthColors voeg hierdie attribute by ’n karakter die eerste keer dat dit hom verwerk (USECOLOR as **YES**, die ander as **DEFAULT**). Wysig hulle op die Attributes and Abilities-oortjie om een karakter van die globale instellings te laat verskil.',
        colAttribute: 'Attribuut',
        colControls: 'Beheer',
        colValues: 'Waardes',
        useColor: 'Gesondheidskleur',
        useColorValues: 'YES = kleur hierdie karakter volgens gesondheid · NO = kleur nooit sy tokens nie.',
        useBlood: 'Beseringseffek',
        useBloodValues:
          'DEFAULT = globale beseringseffek · OFF of NO = glad geen HealthColors-effekte vir hierdie karakter nie · ’n hekskleur · een of meer effekname (ingebou of pasgemaak), geskei deur kommas.',
        useHeal: 'Geneeseffek',
        useHealValues:
          'DEFAULT = globale geneeseffek · OFF of NO = geen geneeseffek vir hierdie karakter nie · ’n hekskleur · een of meer effekname, geskei deur kommas.',
        after:
          '’n Lys soos splatter-blood, Bone Shards speel elke inskrywing. ’n Pasgemaakte effek wat nie meer bestaan nie, val terug op die verstekeffek, en die GM word een keer ingelig.',
      },
      integrations: {
        heading: 'Opsionele integrasies',
        detected: '(bespeur)',
        notInstalled: '(nie geïnstalleer nie)',
        on: '(aan)',
        off: '(af)',
        deathSaves: 'Doodsredding-integrasie',
        deathSavesBody:
          'By verstek af; skakel dit aan met **!aura deathsaves on**. Vir spelerkarakters op 0 HP wys dit **sterwend** (verstek skull), **stabiel** na 3 suksesse (verstek green) en **dood** na 3 mislukkings (Rooi X), en volg die dopgehoude doodsredding-velde outomaties. NPC’s hou die gewone dood-merker. Reëls in volgorde: 3 of meer mislukkings = dood, anders 3 of meer suksesse = stabiel, anders sterwend. Genesing bo 0 HP maak die merkers skoon.',
        deathSavesFields:
          'Dopgehoude velde: sukses {success}, mislukking {failure}. Vir ’n pasgemaakte merker soos Unconscious, kry sy presiese etiket uit **!aura deathsaves markers**. D&D 2024 (Beacon)-blaaie benodig Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Hierdie spel: {sandbox}.',
        tokenMod:
          'Wanneer TokenMod geïnstalleer is, luister HealthColors na sy tokenveranderinge, so HP wat met !token-mod gestel word, werk kleure, merkers en effekte by soos ’n handmatige wysiging.',
        smartAoe:
          'Wanneer SmartAoE geïnstalleer is, luister HealthColors na sy tokenveranderinge, so areaskade en -genesing kleur tokens weer in en werk dood-merkers by. As ’n AoE ’n zeroHPmarker gestel het, word SmartAoE se merker eerder gebruik: HealthColors voeg geen dood- (of sterwend-) merker by ’n token op 0 HP wat reeds ’n SmartAoE 0 HP-merker dra nie. Die doodsklank speel steeds.',
        deathTracker:
          'HealthColors en DeathTracker 1.0 of later kan albei doodsreddings volg met die sterwend-, stabiel- en dood-merkers, tokens volgens gesondheid kleur, en beserings- en geneeseffekte speel. Wie hanteer wat in die menu kies HealthColors, DeathTracker of Af vir elkeen, en DeathTracker se instellings wys dieselfde keuse: as jy dit in een van die Mods verander, verander dit vir albei. Aanvanklik hanteer DeathTracker doodsreddings en HealthColors die kleure en effekte; sonder DeathTracker hanteer HealthColors al drie. Die doodsklank en naamplate is altyd HealthColors s’n, en die bebloede merker altyd DeathTracker s’n.',
        attributeScripts: 'AlterBars, ChatSetAttr en ander attribuutskrippe',
        attributeScriptsBody:
          'Skrippe wat die HP-attribuut in plaas van die tokenbalk verander, word deur die attribuutluisteraar opgetel; niks hoef opgestel te word nie.',
        oneClick: 'One-Click-installeeropsies',
        oneClickBody:
          'Elke instelling kan vooraf in die One-Click-installeerdialoog gestel word. Waardes word by die eerste begin toegepas en elke keer as die dialoog gestoor word; !aura-veranderinge in die spel word tussen stoorbeurte behou.',
        api: 'Skrip-API',
        apiBody:
          'Ander skrippe kan HealthColors vra om ’n token weer in te kleur met HealthColors.update(token, prev), waar prev die token se vorige waardes is (of niks).',
      },
      tips: {
        heading: 'Wenke en probleemoplossing',
        items: [
          '**Aura-sigbaarheid:** die ringradius is in bladsy-eenhede vanaf die token se rand. Die verstekwaarde 0,35 kan subtiel lyk; verhoog dit (bv. 3) of gebruik ’n randvorm vir ’n sterker ring.',
          '**Handmatige veranderinge:** in aura-modus word handmatige Aura 1-kleur-, radius- of vormveranderinge teruggesit wanneer HP verander of die token gestoor word. Gebruik Vorm Keep om self vorms te bestuur, of tint-modus om Aura 1 vry te hou.',
          '**Auto-vorm:** Auto gebruik Hex op heksrooster-bladsye (vertikaal of horisontaal) sodra die radius minstens een roostersel is (bv. 5 ft), en anders Circle. Roll20 teken heks- en vierkantaura’s in hele roosterselle, so ’n klein radius wys min of niks met daardie vorms.',
          '**Opgegradeer van 2.3 of vroeër:** as Aura 1-vorm Keep wys, is die ou verstek Circle oorgeskakel sodat bestaande vorms nie verander word nie. Kies Auto of ’n ander vorm om HealthColors dit te laat bestuur.',
          '**Paletveranderinge:** as jy die palet, radius, vorm, ondeursigtigheid of spelerslot verander, word elke token dadelik verfris.',
          '**Eenmalige tokens:** skakel Volg ongekoppelde tokens aan om tokens te kleur wat nie aan ’n karakter gekoppel is nie.',
          '**Ontbrekende maks-HP:** ’n token sonder ’n maks in die gesondheidsbalk bly ongekleur totdat ’n maks gestel word.',
          '**Balk 4:** balk 4 werk net wanneer Game Settings → Maximum Token Bubbles/Bars (maksimum token-borrels/-balke) op 4 gestel is.',
          '**“Effek … is nie gevind nie”:** ’n pasgemaakte effek wat jy gekies het (die globale genees- of beseringseffek, of ’n karakter se USEBLOOD of USEHEAL) bestaan nie meer nie. Voer !aura listfx uit en kies ’n geldige effek; die verstekeffek speel intussen.',
          '**Effekkleure lyk verkeerd:** sommige sandbox- en blaaierkombinasies teken effekkleure onakkuraat. HealthColors werk sy verstekeffekte by en roep hulle volgens id op om kleure bestendig te hou; !aura reset-fx herbou hulle.',
          '**Doodsredding-merkers werk nie by nie:** op D&D 2024-blaaie, skakel die spel oor na Mod Script Sandbox v1.5. Gebruik !aura deathsaves debug op die token, en !aura deathsaves sync om weer te kontroleer.',
          '**Hierdie uitdeelstuk:** dit word herbou wanneer die skrip laai en na elke instellingsverandering. Voer !aura handout uit as dit soek raak.',
        ],
      },
      current: {
        heading: 'Huidige instellings',
        colSetting: 'Instelling',
        colValue: 'Waarde',
        enabled: 'Aangeskakel',
        healthBar: 'Gesondheidsbalk',
        mode: 'Modus',
        palette: 'Palet',
        perc: 'Wys by of onder HP % (PC / NPC)',
        track: 'Volg PC’s / NPC’s',
        dead: 'Dood-merker op PC’s / NPC’s',
        radius: 'Aura 1-radius (eenhede)',
        shape: 'Aura 1-vorm',
        opacity: 'Aura 1-ondeursigtigheid %',
        lock: 'Sluit Aura 1 (spelers)',
        oneOff: 'Volg ongekoppelde tokens',
        fx: 'Genees- / beseringseffekte',
        deathSound: 'Doodsklank',
        deathSaves: 'Doodsredding-integrasie',
        language: 'Taal',
        showReady: 'Gereedboodskap by laai',
      },
      languages: {
        heading: 'Tale',
        body: 'HealthColors praat hierdie tale. Die menu, boodskappe en hierdie uitdeelstuk gebruik die een wat gekies is met **!aura set language <code>** of die One-Click Language-opsie.',
        switch: 'Klik op ’n kode om na daardie taal oor te skakel.',
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Eie naam',
      },
      credits: {
        heading: 'Erkennings',
        body: 'Oorspronklike outeur DXWarlock · 1.7.1-wysiging deur Surok · weergawe 2 deur MidNiteShadow7.',
        maintainer: 'Onderhou deur',
      },
    },
  };

  // HealthColors text in Catalan.

  var localeCa = {
    common: {
      yes: 'Sí',
      no: 'No',
      off: 'Desactivat',
      none: 'cap',
      on: 'activat',
      unnamedToken: '(fitxa sense nom)',
      unnamed: '(sense nom)',
      any: '(qualsevol)',
      missing: '(falta)',
      notFound: '(no trobat)',
      noneConfigured: '(res configurat)',
      characterNotFound: '(personatge no trobat)',
      unknownCharacter: 'Personatge desconegut ({id})',
      fields: '{count} camps',
      tint: 'Tint',
      aura1: 'Aura 1',
      redX: 'X vermella',
    },
    welcome: {
      body: '**HealthColors {version}** està a punt. Acoloreix les fitxes segons la salut a mesura que canvien els seus PV. Obre el menú per triar la barra de salut, l’aura o el tint, i qui s’encarrega de què amb DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** està a punt.',
      hint: 'Per veure una targeta d’inici breu cada vegada que s’inicia el sandbox de l’API, activa «{setting}» al menú.',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ajuda',
      hideReady: 'Amaga en carregar',
      refreshAll: 'Actualitza-ho tot',
      updateSelected: 'Actualitza la selecció',
      postSettings: 'Publica la configuració',
      openHelp: 'Obre l’ajuda',
      rebuildHelp: 'Refés l’ajuda',
      listFx: 'Llista d’efectes',
      syncSelected: 'Sincronitza la selecció',
      markers: 'Marcadors',
      heal: 'Curació',
      hurt: 'Ferida',
      dying: 'Moribund',
      stable: 'Estable',
      open: 'Obre',
    },
    tips: {
      updateSelected: 'Torna a acolorir ara les fitxes seleccionades',
      refreshAll: 'Torna a acolorir totes les fitxes de la pàgina',
      postSettings: 'Publica una còpia de només lectura d’aquesta configuració al xat de la partida',
      tint: 'Canvia entre l’anell de l’Aura 1 i el tint de la fitxa',
      perc: '0 = mai, 100 = sempre',
      names: 'Sí = mostra sempre, No = amaga sempre, Desactivat = no toquis la configuració de la fitxa',
    },
    prompts: {
      healthBar: 'Barra de salut',
      palette: 'Paleta',
      pcPercent: 'Percentatge PJ',
      npcPercent: 'Percentatge PNJ',
      setting: 'Opció',
      radius: 'Radi en unitats de pàgina',
      shape: 'Forma',
      opacity: 'Opacitat % (1-100)',
      healFx: 'Efecte de curació (color hex o nom d’efecte o default)',
      hurtFx: 'Efecte de ferida (color hex o nom d’efecte o default)',
      deathSound: 'Pista del Jukebox o None',
      successFields: 'Camps d’èxit separats per comes',
      failureFields: 'Camps de fracàs separats per comes',
      dyingMarker: 'Marcador de moribund',
      stableMarker: 'Marcador d’estable',
      colour: 'Color (hex de 6 xifres)',
      language: 'Idioma',
      ownerDeathSaves: 'Salvacions contra la mort i marcadors a 0 PV',
      ownerColours: 'Colors de salut',
      ownerEffects: 'Efectes de ferida i curació',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Configuració de HealthColors',
      sections: {
        owners: 'Qui s’encarrega de què',
        general: 'General',
        tracking: 'Seguiment i marcadors',
        names: 'Plaques de nom',
        aura: 'Anell de l’Aura 1',
        fx: 'Efectes i so',
        deathSaves: 'Integració de salvacions contra la mort',
        reference: 'Valors de referència (no aplicats)',
      },
      rows: {
        enabled: 'Activat',
        healthBar: 'Barra de salut',
        colourWith: 'Acolorir amb',
        palette: 'Paleta',
        showAtOrBelow: 'Mostra amb % de PV o menys',
        percValue: 'PJ {pc} / PNJ {npc}',
        oneOff: 'Segueix fitxes no vinculades',
        trackPcNpc: 'Segueix PJ / PNJ',
        deadPcNpc: 'Marcador de mort PJ / PNJ',
        pcs: 'PJ',
        npcs: 'PNJ',
        gmSees: 'El DJ veu',
        playersSee: 'Els jugadors veuen',
        radius: 'Radi (unitats)',
        shape: 'Forma',
        opacity: 'Opacitat %',
        lock: 'Bloqueja per als jugadors',
        fx: 'Efectes de curació / ferida',
        healFx: 'Efecte de curació',
        hurtFx: 'Efecte de ferida',
        deathSound: 'So de mort',
        fxList: 'Llista d’efectes',
        successFields: 'Camps d’èxit',
        failureFields: 'Camps de fracàs',
        dyingStable: 'Marcador de moribund / estable',
        deadMarker: 'Marcador de mort',
        tools: 'Eines',
        aura1Colour: 'Color de l’Aura 1',
        aura2RadiusShape: 'Radi / forma de l’Aura 2',
        aura2Colour: 'Color de l’Aura 2',
        language: 'Idioma',
        showReady: 'Missatge d’inici en carregar',
      },
      notes: {
        ownersShared: 'Compartit amb DeathTracker: si ho canvies aquí, també canvia allà.',
        ownersAlone:
          'DeathTracker no està instal·lat, així que HealthColors se n’encarrega tret que estigui en Desactivat.',
        tintOn: 'El mode tint està activat: això s’aplica quan tornis a l’Aura 1.',
        deathSavesElsewhere:
          'Les salvacions contra la mort i els marcadors a 0 PV els gestiona {owner}, així que aquesta configuració no s’utilitza.',
        sandbox:
          'Els fulls Beacon necessiten Mod Script Sandbox v{version} per sincronitzar en directe les salvacions contra la mort (aquesta partida: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Salvacions contra la mort i marcadors a 0 PV',
        colours: 'Colors de salut',
        effects: 'Efectes de ferida i curació',
      },
      off: 'Desactivat',
      notInstalled: '{name} (no instal·lat)',
      usage: 'Fes servir **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Has de ser DJ per fer servir aquesta ordre.',
      unknown: 'Opció desconeguda «{option}». Escriu **!aura** per obrir el menú.',
      updating: 'Actualitzant fitxes…',
      barSet: 'Barra de salut establerta a {bar}. Actualitzant totes les fitxes…',
      barInvalid:
        'Barra no vàlida «{bar}». Fes servir **!aura bar 1**, 2, 3 o 4 (la barra 4 necessita Maximum Token Bubbles/Bars a 4).',
      handoutRebuilt: 'Document d’ajuda refet.',
      handoutFailed: 'No s’ha pogut crear el document d’ajuda. Consulta la consola de l’API.',
      stateReset: 'Totes les opcions tornen als valors per defecte.',
      notToken: 'Un script ha demanat a HealthColors que actualitzi una cosa que no és una fitxa.',
      setUsage: 'Fes servir **!aura set <setting> <value>**. Opcions: {settings}.',
      setUnknown: 'Opció desconeguda «{setting}».',
      setDone: '{setting} ara és {value}.',
      setInvalid: 'No es pot establir {setting} en «{value}». Fes servir: {allowed}. Encara és {current}.',
      languageSet: 'HealthColors ara parla {language}.',
      languageUnknown: 'Idioma desconegut «{language}». Fes servir un d’aquests codis: {codes}.',
    },
    refresh: {
      start: 'Actualitzant {count} fitxes…',
      done: 'Actualització de fitxes acabada.',
      selectFirst: 'Primer selecciona una o més fitxes i prem **Actualitza la selecció** (o executa **!aura update**).',
      updated: '{count} fitxa(es) actualitzada(es):',
    },
    install: {
      creatingHurt: 'Creant l’efecte de ferida per defecte (-DefaultHurt).',
      creatingHeal: 'Creant l’efecte de curació per defecte (-DefaultHeal).',
      resetAll:
        'Restabliment complet: valors per defecte restaurats, efectes per defecte refets i totes les fitxes actualitzades.',
    },
    oneClick: {
      title: 'Opcions One-Click',
      none: 'Opcions One-Click carregades: no s’ha canviat cap opció.',
      applied: 'Opcions One-Click aplicades:',
    },
    fx: {
      unknownHeal:
        'Efecte de curació desconegut «{name}». Fes servir un color hex (p. ex. FDDC5C), un efecte integrat com glow-holy, o un nom o id d’efecte personalitzat de **!aura listfx**. Es manté «{current}».',
      unknownHurt:
        'Efecte de ferida desconegut «{name}». Fes servir un color hex (p. ex. FF0000), un efecte integrat com explode-blood, o un nom o id d’efecte personalitzat de **!aura listfx**. Es manté «{current}».',
      missingHeal:
        'No s’ha trobat l’efecte de curació «{name}». Corregeix-ho amb **!aura heal <effect>** (vegeu **!aura listfx**); mentrestant es reprodueix l’efecte de curació per defecte.',
      missingHurt:
        'No s’ha trobat l’efecte de ferida «{name}». Corregeix-ho amb **!aura hurt <effect>** (vegeu **!aura listfx**); mentrestant es reprodueix l’efecte de ferida per defecte.',
      missingUseHeal:
        'No s’ha trobat l’efecte de curació «{name}» de «{character}». Corregeix l’atribut USEHEAL d’aquest personatge; mentrestant es reprodueix l’efecte de curació per defecte.',
      missingUseBlood:
        'No s’ha trobat l’efecte de ferida «{name}» de «{character}». Corregeix l’atribut USEBLOOD d’aquest personatge; mentrestant es reprodueix l’efecte de ferida per defecte.',
      recreating: 'Tornant a crear els efectes de ferida i curació per defecte.',
      list: {
        title: 'Efectes de curació i ferida',
        current: 'Ara: curació **{heal}**, ferida **{hurt}**',
        colSet: 'Assigna',
        colName: 'Efecte personalitzat',
        colId: 'Id',
        empty: 'Encara no hi ha efectes personalitzats en aquesta partida (crea’ls al menú Effects).',
        builtin: 'Els efectes integrats es diuen tipus-color, per exemple glow-holy o explode-blood.',
        types: 'Tipus: {list}',
        colours: 'Colors: {list}',
        howTo:
          'Assigna’n un amb **!aura heal <effect>** o **!aura hurt <effect>**; un color hex de 6 xifres torna a acolorir l’esclat per defecte.',
      },
    },
    deathSaves: {
      enabled:
        'La integració de salvacions contra la mort està activada. Els marcadors ara segueixen automàticament els camps vigilats.',
      disabled: 'La integració de salvacions contra la mort està desactivada.',
      markerMissingDying:
        'El marcador de moribund «{tag}» no és un marcador d’aquesta partida, així que no es mostrarà. Executa **!aura deathsaves markers** per veure les etiquetes correctes i després **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'El marcador d’estable «{tag}» no és un marcador d’aquesta partida, així que no es mostrarà. Executa **!aura deathsaves markers** per veure les etiquetes correctes i després **!aura deathsaves stablemarker <tag>**.',
      isOff:
        'La integració de salvacions contra la mort està desactivada. Activa-la primer amb **!aura deathsaves on**.',
      handledBy:
        'Les salvacions contra la mort les gestiona {owner}, no HealthColors. Canvia-ho amb **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Selecciona fitxes i després executa **!aura deathsaves sync**.',
      syncQueued:
        'Sincronització de salvacions contra la mort en cua per a {synced} personatge(s) jugador(s). S’han omès {npcs} PNJ i {unlinked} selecció(ns) no vinculada(es) o que falten.',
      successSet: 'Camp(s) d’èxit de salvació contra la mort establert(s) a «{fields}».',
      failureSet: 'Camp(s) de fracàs de salvació contra la mort establert(s) a «{fields}».',
      dyingDisabled: 'Marcador de moribund desactivat.',
      stableDisabled: 'Marcador d’estable desactivat.',
      dyingSet: 'Marcador de moribund establert a «{tag}».',
      stableSet: 'Marcador d’estable establert a «{tag}».',
      dyingSetMissing:
        'Marcador de moribund establert a «{tag}», però no és un marcador d’aquesta partida i no es mostrarà. Executa **!aura deathsaves markers** per trobar l’etiqueta exacta (els marcadors personalitzats tenen la forma Name::id).',
      stableSetMissing:
        'Marcador d’estable establert a «{tag}», però no és un marcador d’aquesta partida i no es mostrarà. Executa **!aura deathsaves markers** per trobar l’etiqueta exacta (els marcadors personalitzats tenen la forma Name::id).',
      usage:
        'Salvacions contra la mort: fes servir on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync o debug.',
      markers: {
        title: 'Marcadors de la campanya',
        intro: 'Fes servir els botons per establir el marcador de **moribund** o d’**estable**.',
        colMarker: 'Marcador',
        colButtons: 'Assigna com a',
        colTag: 'Etiqueta',
        empty: 'No s’ha trobat cap marcador de campanya.',
        noImage: '(cap)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: les salvacions contra la mort no es desen com a atributs legacy (un full Beacon com D&D 2024).',
        'HealthColors les llegeix a través de l’API d’elements del full, que només retorna valors **en directe** a **Mod Script Sandbox v{version}** o posterior.',
      ],
      beaconOld: [
        'Aquesta partida fa servir **Mod Script Sandbox {sandbox}**, així que les lectures retornen els valors per defecte del full (sovint tot 0) i els marcadors NO seguiran el full.',
        'Canvia-ho a Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** i reinicia. Llavors el bàner d’inici de la consola de l’API hauria de dir **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Aquest sandbox no ha informat de la seva versió, així que consulta el bàner d’inici de la consola de l’API:',
        '**Sandbox [v1.0 …]**: les lectures retornen els valors per defecte del full (sovint tot 0) i els marcadors NO seguiran el full. Canvia-ho a Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** i reinicia.',
        '**Sandbox [v1.5 …]**: tot a punt; ignora aquest avís.',
      ],
      beaconOnce:
        'Es mostra una vegada per inici del sandbox. **!aura deathsaves debug** mostra aquests detalls per a cada fitxa.',
      unknown: 'desconegut',
    },
    debug: {
      title: 'Depuració de salvacions contra la mort',
      selectForDebug: 'Selecciona una fitxa i després executa **!aura deathsaves debug**.',
      token: 'Fitxa',
      character: 'Personatge',
      isPlayer: 'Personatge jugador',
      bar: 'Barra de salut',
      barValue: '{bar}: valor «{value}», màx. «{max}»',
      on: 'Integració de salvacions contra la mort activada',
      successFields: 'Camps d’èxit',
      failureFields: 'Camps de fracàs',
      resolved: 'Valors llegits',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API d’elements del full (getSheetItem)',
      available: 'disponible',
      notAvailable: 'no disponible',
      legacy: 'Atributs legacy',
      legacyValue: '{total} en total; camps vigilats desats com a atributs legacy: {hits}/{watched}',
      markersNow: 'Marcadors ara',
      beaconOld:
        'Les salvacions contra la mort no són atributs legacy en aquest full (Beacon) i aquesta partida fa servir Mod Script Sandbox {sandbox}. La lectura en directe necessita v{version}: a v1.0 els valors es llegeixen com els valors per defecte del full i els marcadors no seguiran el full.',
      beaconUnknown:
        'Les salvacions contra la mort no són atributs legacy en aquest full (Beacon). La lectura en directe necessita Mod Script Sandbox v{version}; aquest sandbox no ha informat de la seva versió, així que consulta el bàner d’inici de la consola de l’API.',
      beaconOk:
        'Les salvacions contra la mort no són atributs legacy en aquest full (Beacon); es llegeixen en directe a través de l’API d’elements del full.',
      attrs: {
        selectFirst: 'Selecciona una fitxa i després executa **!aura deathsaves attrs [filter]**.',
        notLinked: 'La fitxa seleccionada no està vinculada a cap personatge.',
        none: 'Cap atribut antic de «{character}» coincideix amb «{filter}». Els fulls Beacon (com D&D 2024) guarden molts camps fora dels atributs legacy, així que no apareixen aquí.',
        header: '{character}: {count} atribut(s) que coincideixen amb «{filter}»',
      },
      watch: {
        selectFirst: 'Selecciona fitxes i després executa **!aura deathsaves watch** (o watch reset o watch off).',
        noFields:
          'No hi ha camps de salvació contra la mort per vigilar. Primer estableix els camps d’èxit i de fracàs.',
        disabled: 'Vigilància en directe de salvacions contra la mort desactivada per a {character}.',
        enabled: '{character}: vigilància en directe activada; valors inicials registrats ({summary}).',
        reset: '{character}: valors inicials registrats de nou ({summary}).',
        noChange: '{character}: vigilància en directe activada, no ha canviat res ({summary}).',
        statusTitle: 'Vigilància de salvacions contra la mort',
        configured: 'Camps vigilats',
        active: 'Personatges vigilats',
        noneActive: 'No s’està vigilant cap personatge.',
        newValue: '{field}: valor nou «{value}»',
        registered: '{field}: ara present com a «{value}»',
        gone: '{field}: ja no hi és',
        cleared: '{field}: valor esborrat (era «{value}»)',
        changed: '{field}: «{from}» → «{to}»',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dels menús, els missatges i el document d’ajuda.',
      },
      showReadyMessage: {
        label: 'Mostra el missatge d’inici en carregar',
        desc: 'Xiuxiueja al DJ una targeta breu amb els botons Menú i Ajuda cada vegada que s’inicia el sandbox de l’API.',
      },
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Ajuda i referència',
      overview: {
        heading: 'Visió general',
        body: 'HealthColors acoloreix cada fitxa segons la seva salut perquè tothom vegi d’un cop d’ull com de ferida està. En **mode aura** dibuixa un anell de salut a l’Aura 1; en **mode tint** tenyeix tota la fitxa. Els colors passen de sa a ferit al llarg de la paleta triada, es tornen negres a 0 PV i blaus per sobre dels PV màxims. Escriu **!aura** per obrir el menú de configuració. Aquest document és només per al DJ i es refà cada vegada que es carrega l’script o canvia una opció.',
      },
      commands: {
        heading: 'Ordres',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
        sections: {
          general: 'General',
          owners: 'Qui s’encarrega de què (compartit amb DeathTracker)',
          health: 'Seguiment de la salut',
          aura: 'Anell de salut de l’Aura 1 (mode aura)',
          reference: 'Valors de referència (no s’apliquen a les fitxes)',
          names: 'Plaques de nom',
          fx: 'Efectes i so',
          deathSaves: 'Integració de salvacions contra la mort (opcional, només PJ)',
        },
        menu: 'Obre el menú de configuració del DJ.',
        settings: 'Publica una còpia de només lectura de la configuració al xat de la partida.',
        handout: 'Refà aquest document d’ajuda.',
        onOff:
          'Activa o desactiva HealthColors per a tota la partida. En desactivar-lo, treu la seva aura o tint de totes les fitxes; en activar-lo, torna a posar els colors de salut.',
        forceall:
          'Torna a acolorir totes les fitxes de la capa Objects. Mentre HealthColors està desactivat, en treu els seus colors.',
        update: 'Torna a acolorir només les fitxes seleccionades.',
        reset: 'Restableix totes les opcions als valors per defecte.',
        resetAll: 'Restaura els valors per defecte, refà els efectes per defecte i actualitza totes les fitxes.',
        set: 'Canvia una opció, com language o showReadyMessage.',
        ownerDeathSaves: 'Qui segueix les salvacions contra la mort i posa els marcadors de moribund, estable i mort.',
        ownerColours: 'Qui acoloreix les fitxes segons la salut (aura o tint).',
        ownerEffects: 'Qui reprodueix els efectes de ferida i curació.',
        bar: 'Tria la barra de la fitxa que conté els PV. La barra 4 necessita Maximum Token Bubbles/Bars a 4.',
        tint: 'Canvia entre el mode Aura 1 i el mode tint.',
        palette: 'Tria la paleta de colors de salut.',
        perc: 'Percentatge de PV a partir del qual (i per sota) es mostra el color: 0 = mai, 100 = sempre.',
        pcNpc: 'Segueix la salut de les fitxes de personatges jugadors o de PNJ.',
        dead: 'Afegeix el marcador de mort (X vermella) als PNJ o PJ a 0 PV.',
        oneoff: 'Segueix també les fitxes que no estan vinculades a cap personatge.',
        size: 'Radi de l’anell en unitats de pàgina (normalment peus) més enllà de la vora de la fitxa. Per defecte, 0,35.',
        a1shape:
          'Forma de l’anell: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border o Hex Border.',
        opacity: 'Opacitat de l’anell en percentatge. 100 = opac.',
        lock: 'Impedeix (o permet) que els jugadors que controlen la fitxa editin l’Aura 1.',
        a1tint: 'Referència del color de l’Aura 1 (el mode aura acoloreix l’anell segons la salut).',
        a2size: 'Referència del radi de l’Aura 2.',
        a2shape: 'Referència de la forma de l’Aura 2 (qualsevol de les sis formes de Roll20).',
        a2tint: 'Referència del color de l’Aura 2.',
        gmpc: 'El DJ veu les plaques de nom dels PJ: Sí = sempre, No = mai, Desactivat = no toquis l’opció de Roll20.',
        gmnpc: 'El DJ veu les plaques de nom dels PNJ.',
        pcpc: 'Els jugadors veuen les plaques de nom dels PJ.',
        pcnpc: 'Els jugadors veuen les plaques de nom dels PNJ.',
        fx: 'Activa o desactiva els efectes de partícules de curació i ferida.',
        heal: 'Efecte de curació: un color hex, un efecte integrat (glow-holy), un nom o id d’efecte personalitzat, o default.',
        hurt: 'Efecte de ferida: els mateixos tipus que la curació (p. ex. explode-blood).',
        listfx: 'Llista els efectes personalitzats amb botons de Curació i Ferida, i els noms dels efectes integrats.',
        resetFx: 'Refà els efectes personalitzats -DefaultHeal i -DefaultHurt.',
        deadfx:
          'Pista(es) del Jukebox que sona quan mor una fitxa (separades per comes per triar-ne una a l’atzar), o None.',
        dsOnOff: 'Activa o desactiva la integració de salvacions contra la mort.',
        dsSuccess: 'Nom(s) del camp d’èxit.',
        dsFailure: 'Nom(s) del camp de fracàs.',
        dsDying: 'Marcador per a un PJ moribund (per defecte skull).',
        dsStable: 'Marcador per a un PJ estable (per defecte green).',
        dsMarkers: 'Llista les etiquetes dels marcadors d’estat de la partida.',
        dsSync: 'Torna a comprovar ara els marcadors de salvació contra la mort de les fitxes seleccionades.',
        dsDebug: 'Informe de diagnòstic de les fitxes seleccionades.',
        dsWatch: 'Vigilància de depuració dels camps vigilats.',
        dsWatchStatus: 'Depuració: mostra els camps i personatges vigilats.',
        dsAttrs: 'Depuració: llista els atributs legacy del personatge seleccionat.',
      },
      shapes: {
        heading: 'Formes i aspecte de l’aura',
        intro: 'En mode aura, HealthColors controla l’Aura 1 de cada fitxa acolorida i estableix:',
        colSetting: 'Opció',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
        radius: 'Radi',
        radiusDesc: 'Unitats de pàgina més enllà de la vora de la fitxa (peus en una quadrícula estàndard de 5 ft).',
        shape: 'Forma',
        shapeDesc:
          '**Auto** = Hex a les pàgines amb quadrícula hexagonal quan el radi és com a mínim una cel·la, si no Circle. **Auto Border** = les versions de contorn. **Keep** = no canvia mai la forma de la fitxa. O tria Circle, Square, Hex, Circle Border, Square Border o Hex Border. Les formes de contorn dibuixen una vora sense ombrejar la fitxa. Les formes de dues paraules es poden escriure amb espai o sense.',
        opacity: 'Opacitat',
        opacityDesc: 'Per sota de 100 el mapa es veu a través de l’anell.',
        lock: 'Bloqueig de jugadors',
        lockDesc: 'Impedeix que els jugadors que controlen la fitxa editin l’Aura 1 mentre HealthColors la gestiona.',
        after:
          'Canviar qualsevol d’aquestes opcions actualitza totes les fitxes immediatament. En mode aura, els canvis manuals a l’Aura 1 es desfan quan canvien els PV o es desa la fitxa (fes servir la forma **Keep** per gestionar tu les formes). Passar al mode tint esborra l’Aura 1, en torna la forma a Circle (tret de Keep) i deixa que els jugadors la tornin a editar. HealthColors no toca mai l’Aura 2. Passar al mode aura esborra el tint que havia posat HealthColors; després ja no toca el tint de la fitxa, de manera que es conserva el que hi posis tu o un altre Mod.',
      },
      palettes: {
        heading: 'Paletes de colors',
        intro:
          'Tria-la amb **!aura palette <name>**; totes les fitxes s’actualitzen immediatament. Els colors es fonen suaument d’Alt (100 % PV) a Mitjà (50 %) i a Baix (just per sobre de 0).',
        colPalette: 'Paleta',
        colHigh: 'Alt (100 %)',
        colMid: 'Mitjà (50 %)',
        colLow: 'Baix (prop de 0)',
        colDead: 'Mort (0 PV)',
        inUse: '(en ús)',
        above: 'Per sobre dels PV màxims (PV temporals) el color sempre és blau:',
      },
      attributes: {
        heading: 'Referència d’atributs',
        intro:
          'HealthColors afegeix aquests atributs a un personatge la primera vegada que el processa (USECOLOR com a **YES**, els altres com a **DEFAULT**). Edita’ls a la pestanya Attributes and Abilities del full perquè un personatge es diferenciï de la configuració global.',
        colAttribute: 'Atribut',
        colControls: 'Controla',
        colValues: 'Valors',
        useColor: 'Color de salut',
        useColorValues: 'YES = acoloreix aquest personatge segons la salut · NO = no acoloreixis mai les seves fitxes.',
        useBlood: 'Efecte de ferida',
        useBloodValues:
          'DEFAULT = efecte de ferida global · OFF o NO = cap efecte de HealthColors per a aquest personatge · un color hex · un o més noms d’efecte (integrats o personalitzats), separats per comes.',
        useHeal: 'Efecte de curació',
        useHealValues:
          'DEFAULT = efecte de curació global · OFF o NO = cap efecte de curació per a aquest personatge · un color hex · un o més noms d’efecte, separats per comes.',
        after:
          'Una llista com splatter-blood, Bone Shards reprodueix cada entrada. Un efecte personalitzat que ja no existeix passa a l’efecte per defecte, i s’avisa el DJ una vegada.',
      },
      integrations: {
        heading: 'Integracions opcionals',
        detected: '(detectat)',
        notInstalled: '(no instal·lat)',
        on: '(activat)',
        off: '(desactivat)',
        deathSaves: 'Integració de salvacions contra la mort',
        deathSavesBody:
          'Desactivada per defecte; activa-la amb **!aura deathsaves on**. Per als personatges jugadors a 0 PV mostra **moribund** (per defecte skull), **estable** després de 3 èxits (per defecte green) i **mort** després de 3 fracassos (X vermella), seguint automàticament els camps de salvació vigilats. Els PNJ només reben el marcador de mort. Regles per ordre: 3 o més fracassos = mort, si no 3 o més èxits = estable, si no moribund. Curar per sobre de 0 PV esborra els marcadors.',
        deathSavesFields:
          'Camps vigilats: èxit {success}, fracàs {failure}. Per a un marcador personalitzat com Unconscious, obtén-ne l’etiqueta exacta amb **!aura deathsaves markers**. Els fulls de D&D 2024 (Beacon) necessiten Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Aquesta partida: {sandbox}.',
        tokenMod:
          'Quan TokenMod està instal·lat, HealthColors escolta els seus canvis de fitxes, així que els PV establerts amb !token-mod actualitzen colors, marcadors i efectes com una edició manual.',
        smartAoe:
          'Quan SmartAoE està instal·lat, HealthColors escolta els seus canvis de fitxes, així que el dany i la curació en àrea tornen a acolorir les fitxes i actualitzen els marcadors de mort. Si una AoE té un zeroHPmarker definit, es fa servir el marcador de SmartAoE: HealthColors no afegeix cap marcador de mort (ni de moribund) a una fitxa a 0 PV que ja porti un marcador de 0 PV de SmartAoE. El so de mort sona igualment.',
        deathTracker:
          'HealthColors i DeathTracker 1.0 o posterior poden seguir tots dos les salvacions contra la mort amb els marcadors de moribund, estable i mort, acolorir les fitxes segons la salut i reproduir efectes de ferida i curació. «Qui s’encarrega de què» al menú tria HealthColors, DeathTracker o Desactivat per a cadascun, i la configuració de DeathTracker mostra la mateixa elecció: si la canvies en qualsevol dels dos Mods, canvia per a tots dos. D’entrada DeathTracker s’encarrega de les salvacions contra la mort i HealthColors dels colors i efectes; sense DeathTracker, HealthColors s’encarrega de les tres coses. El so de mort i les plaques de nom són sempre de HealthColors, i el marcador de sagnant sempre de DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr i altres scripts d’atributs',
        attributeScriptsBody:
          'L’escoltador d’atributs detecta els scripts que canvien l’atribut de PV en lloc de la barra de la fitxa; no cal configurar res.',
        oneClick: 'Opcions d’instal·lació One-Click',
        oneClickBody:
          'Totes les opcions es poden establir per avançat al diàleg d’instal·lació One-Click. Els valors s’apliquen en el primer inici i cada vegada que es desa el diàleg; els canvis fets amb !aura a la partida es mantenen entre desades.',
        api: 'API de l’script',
        apiBody:
          'Altres scripts poden demanar a HealthColors que torni a acolorir una fitxa amb HealthColors.update(token, prev), on prev són els valors anteriors de la fitxa (o res).',
      },
      tips: {
        heading: 'Consells i resolució de problemes',
        items: [
          '**Visibilitat de l’aura:** el radi de l’anell és en unitats de pàgina des de la vora de la fitxa. El valor per defecte, 0,35, pot quedar discret; augmenta’l (p. ex. 3) o fes servir una forma de contorn per a un anell més marcat.',
          '**Canvis manuals:** en mode aura, els canvis manuals de color, radi o forma de l’Aura 1 es desfan quan canvien els PV o es desa la fitxa. Fes servir la forma Keep per gestionar tu les formes, o el mode tint per deixar lliure l’Aura 1.',
          '**Forma Auto:** Auto fa servir Hex a les pàgines amb quadrícula hexagonal (vertical o horitzontal) quan el radi és com a mínim una cel·la (p. ex. 5 ft), i Circle en cas contrari. Roll20 dibuixa les aures hexagonals i quadrades en cel·les senceres, així que un radi petit mostra poc o res amb aquestes formes.',
          '**Actualitzat des de la 2.3 o anterior:** si la forma de l’Aura 1 mostra Keep, l’antic Circle per defecte es va canviar perquè no es modifiquessin les formes existents. Tria Auto o una altra forma perquè HealthColors la gestioni.',
          '**Canvis de paleta:** canviar la paleta, el radi, la forma, l’opacitat o el bloqueig de jugadors actualitza totes les fitxes immediatament.',
          '**Fitxes no vinculades:** activa Segueix fitxes no vinculades per acolorir fitxes que no estan vinculades a cap personatge.',
          '**Sense PV màxims:** una fitxa sense màxim a la barra de salut es queda sense color fins que se n’estableixi un.',
          '**Barra 4:** la barra 4 només funciona quan Game Settings → Maximum Token Bubbles/Bars està a 4.',
          '**«No s’ha trobat l’efecte …»:** un efecte personalitzat que vas triar (curació o ferida global, o l’USEBLOOD o USEHEAL d’un personatge) ja no existeix. Executa !aura listfx i tria un efecte vàlid; mentrestant sona l’esclat per defecte.',
          '**Els colors dels efectes no quadren:** algunes combinacions de sandbox i navegador dibuixen els colors dels efectes amb poca precisió. HealthColors actualitza els seus efectes per defecte i els genera per id per mantenir els colors estables; !aura reset-fx els refà.',
          '**Els marcadors de salvació contra la mort no s’actualitzen:** amb els fulls de D&D 2024, canvia la partida a Mod Script Sandbox v1.5. Fes servir !aura deathsaves debug sobre la fitxa, i !aura deathsaves sync per tornar-ho a comprovar.',
          '**Aquest document:** es refà quan es carrega l’script i després de cada canvi d’opció. Executa !aura handout si desapareix.',
        ],
      },
      current: {
        heading: 'Configuració actual',
        colSetting: 'Opció',
        colValue: 'Valor',
        enabled: 'Activat',
        healthBar: 'Barra de salut',
        mode: 'Mode',
        palette: 'Paleta',
        perc: 'Mostra amb % de PV o menys (PJ / PNJ)',
        track: 'Segueix PJ / PNJ',
        dead: 'Marcador de mort en PJ / PNJ',
        radius: 'Radi de l’Aura 1 (unitats)',
        shape: 'Forma de l’Aura 1',
        opacity: 'Opacitat de l’Aura 1 %',
        lock: 'Bloqueja l’Aura 1 (jugadors)',
        oneOff: 'Segueix fitxes no vinculades',
        fx: 'Efectes de curació / ferida',
        deathSound: 'So de mort',
        deathSaves: 'Integració de salvacions contra la mort',
        language: 'Idioma',
        showReady: 'Missatge d’inici en carregar',
      },
      languages: {
        heading: 'Idiomes',
        body: 'HealthColors parla aquests idiomes. El menú, els missatges i aquest document fan servir el que s’hagi triat amb **!aura set language <code>** o amb l’opció Language de One-Click.',
        switch: 'Fes clic en un codi per canviar a aquell idioma.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
      },
      credits: {
        heading: 'Crèdits',
        body: 'Autor original DXWarlock · edició 1.7.1 de Surok · versió 2 de MidNiteShadow7.',
        maintainer: 'Mantingut per',
      },
    },
  };

  // HealthColors text in Traditional Chinese (Taiwan).

  var localeZhTW = {
    common: {
      yes: '是',
      no: '否',
      off: '關閉',
      none: '無',
      on: '開啟',
      unnamedToken: '（未命名指示物）',
      unnamed: '（未命名）',
      any: '（任何）',
      missing: '（缺少）',
      notFound: '（找不到）',
      noneConfigured: '（未設定）',
      characterNotFound: '（找不到角色）',
      unknownCharacter: '未知角色（{id}）',
      fields: '{count} 個欄位',
      tint: '染色',
      aura1: '光環 1',
      redX: '紅色 X',
    },
    welcome: {
      body: '**HealthColors {version}** 已就緒。它會隨 HP 變化，依生命值為指示物上色。開啟選單即可選擇生命條、光環或染色，以及與 DeathTracker 之間的分工。',
    },
    ready: {
      body: '**HealthColors {version}** 已就緒。',
      hint: '若想在每次 API 沙盒啟動時看到簡短的就緒卡片，請在選單中開啟「{setting}」。',
    },
    buttons: {
      menu: '選單',
      help: '說明',
      hideReady: '載入時隱藏',
      refreshAll: '全部重新整理',
      updateSelected: '更新所選',
      postSettings: '張貼設定',
      openHelp: '開啟說明',
      rebuildHelp: '重建說明',
      listFx: '列出特效',
      syncSelected: '同步所選',
      markers: '標記',
      heal: '治療',
      hurt: '受傷',
      dying: '瀕死',
      stable: '穩定',
      open: '開啟',
    },
    tips: {
      updateSelected: '立即為所選指示物重新上色',
      refreshAll: '為頁面上所有指示物重新上色',
      postSettings: '將這些設定的唯讀副本張貼到遊戲聊天室',
      tint: '在光環 1 與指示物染色之間切換',
      perc: '0 = 永不，100 = 總是',
      names: '是 = 總是顯示，否 = 總是隱藏，關閉 = 不更動指示物設定',
    },
    prompts: {
      healthBar: '生命條',
      palette: '色盤',
      pcPercent: 'PC 百分比',
      npcPercent: 'NPC 百分比',
      setting: '設定',
      radius: '半徑（頁面單位）',
      shape: '形狀',
      opacity: '不透明度 %（1-100）',
      healFx: '治療特效（十六進位顏色或特效名稱或 default）',
      hurtFx: '受傷特效（十六進位顏色或特效名稱或 default）',
      deathSound: 'Jukebox 曲目或 None',
      successFields: '成功欄位（以逗號分隔）',
      failureFields: '失敗欄位（以逗號分隔）',
      dyingMarker: '瀕死標記',
      stableMarker: '穩定標記',
      colour: '顏色（6 位十六進位）',
      language: '語言',
      ownerDeathSaves: '死亡豁免與 0 HP 標記',
      ownerColours: '生命顏色',
      ownerEffects: '受傷與治療特效',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors 設定',
      sections: {
        owners: '分工',
        general: '一般',
        tracking: '追蹤與標記',
        names: '名牌',
        aura: '光環 1',
        fx: '特效與音效',
        deathSaves: '死亡豁免整合',
        reference: '參考值（不套用）',
      },
      rows: {
        enabled: '已啟用',
        healthBar: '生命條',
        colourWith: '上色方式',
        palette: '色盤',
        showAtOrBelow: 'HP % 等於或低於時顯示',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: '追蹤未連結的指示物',
        trackPcNpc: '追蹤 PC / NPC',
        deadPcNpc: '死亡標記 PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'GM 可見',
        playersSee: '玩家可見',
        radius: '半徑（單位）',
        shape: '形狀',
        opacity: '不透明度 %',
        lock: '對玩家鎖定',
        fx: '治療 / 受傷特效',
        healFx: '治療特效',
        hurtFx: '受傷特效',
        deathSound: '死亡音效',
        fxList: '特效清單',
        successFields: '成功欄位',
        failureFields: '失敗欄位',
        dyingStable: '瀕死 / 穩定標記',
        deadMarker: '死亡標記',
        tools: '工具',
        aura1Colour: '光環 1 顏色',
        aura2RadiusShape: '光環 2 半徑 / 形狀',
        aura2Colour: '光環 2 顏色',
        language: '語言',
        showReady: '載入時顯示就緒訊息',
      },
      notes: {
        ownersShared: '與 DeathTracker 共用：在這裡變更，DeathTracker 中也會一起變更。',
        ownersAlone: '未安裝 DeathTracker，因此除非設為關閉，否則由 HealthColors 負責這些項目。',
        tintOn: '染色模式已開啟：切回光環 1 時才會套用這些設定。',
        deathSavesElsewhere: '死亡豁免與 0 HP 標記由 {owner} 負責，因此不會使用這些設定。',
        sandbox: 'Beacon 角色卡需要 Mod Script Sandbox v{version} 才能即時同步死亡豁免（本遊戲：{sandbox}）。',
      },
    },
    owners: {
      areas: {
        deathSaves: '死亡豁免與 0 HP 標記',
        colours: '生命顏色',
        effects: '受傷與治療特效',
      },
      off: '關閉',
      notInstalled: '{name}（未安裝）',
      usage: '請使用 **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**。',
    },
    commands: {
      notGm: '你必須是 GM 才能使用此指令。',
      unknown: '未知選項「{option}」。輸入 **!aura** 開啟選單。',
      updating: '正在更新指示物…',
      barSet: '生命條已設為 {bar}。正在重新整理所有指示物…',
      barInvalid:
        '無效的生命條「{bar}」。請使用 **!aura bar 1**、2、3 或 4（生命條 4 需要將 Maximum Token Bubbles/Bars（指示物泡泡/條的上限）設為 4）。',
      handoutRebuilt: '說明講義已重建。',
      handoutFailed: '無法建立說明講義。請查看 API 主控台。',
      stateReset: '所有設定已還原為預設值。',
      notToken: '有腳本要求 HealthColors 更新一個不是指示物的物件。',
      setUsage: '請使用 **!aura set <setting> <value>**。可用設定：{settings}。',
      setUnknown: '未知設定「{setting}」。',
      setDone: '{setting} 現在是 {value}。',
      setInvalid: '無法將 {setting} 設為「{value}」。可用值：{allowed}。目前仍是 {current}。',
      languageSet: 'HealthColors 現在使用 {language}。',
      languageUnknown: '未知語言「{language}」。請使用下列代碼之一：{codes}。',
    },
    refresh: {
      start: '正在重新整理 {count} 個指示物…',
      done: '指示物重新整理完成。',
      selectFirst: '請先選取一個或多個指示物，再按 **更新所選**（或執行 **!aura update**）。',
      updated: '已更新 {count} 個指示物：',
    },
    install: {
      creatingHurt: '正在建立預設受傷特效（-DefaultHurt）。',
      creatingHeal: '正在建立預設治療特效（-DefaultHeal）。',
      resetAll: '全部重設：已還原預設值、重建預設特效並重新整理所有指示物。',
    },
    oneClick: {
      title: 'One-Click 選項',
      none: '已載入 One-Click 選項：沒有變更任何設定。',
      applied: '已套用 One-Click 選項：',
    },
    fx: {
      unknownHeal:
        '未知的治療特效「{name}」。請使用十六進位顏色（例如 FDDC5C）、內建特效（例如 glow-holy），或 **!aura listfx** 中的自訂特效名稱或 id。保留「{current}」。',
      unknownHurt:
        '未知的受傷特效「{name}」。請使用十六進位顏色（例如 FF0000）、內建特效（例如 explode-blood），或 **!aura listfx** 中的自訂特效名稱或 id。保留「{current}」。',
      missingHeal:
        '找不到治療特效「{name}」。請用 **!aura heal <effect>** 修正（參見 **!aura listfx**）；目前改播預設治療特效。',
      missingHurt:
        '找不到受傷特效「{name}」。請用 **!aura hurt <effect>** 修正（參見 **!aura listfx**）；目前改播預設受傷特效。',
      missingUseHeal: '找不到「{character}」的治療特效「{name}」。請修正該角色的 USEHEAL 屬性；目前改播預設治療特效。',
      missingUseBlood:
        '找不到「{character}」的受傷特效「{name}」。請修正該角色的 USEBLOOD 屬性；目前改播預設受傷特效。',
      recreating: '正在重新建立預設受傷與治療特效。',
      list: {
        title: '治療與受傷特效',
        current: '目前：治療 **{heal}**，受傷 **{hurt}**',
        colSet: '設定',
        colName: '自訂特效',
        colId: 'Id',
        empty: '本遊戲還沒有自訂特效（可在 Effects 選單（特效）中製作）。',
        builtin: '內建特效以「類型-顏色」命名，例如 glow-holy 或 explode-blood。',
        types: '類型：{list}',
        colours: '顏色：{list}',
        howTo:
          '使用 **!aura heal <effect>** 或 **!aura hurt <effect>** 設定；6 位十六進位顏色則會改為替預設爆發特效換色。',
      },
    },
    deathSaves: {
      enabled: '死亡豁免整合已開啟。死亡豁免標記現在會自動跟隨監看的欄位。',
      disabled: '死亡豁免整合已關閉。',
      markerMissingDying:
        '瀕死標記「{tag}」不是本遊戲中的標記，因此不會顯示。請執行 **!aura deathsaves markers** 取得正確標籤，再執行 **!aura deathsaves dyingmarker <tag>**。',
      markerMissingStable:
        '穩定標記「{tag}」不是本遊戲中的標記，因此不會顯示。請執行 **!aura deathsaves markers** 取得正確標籤，再執行 **!aura deathsaves stablemarker <tag>**。',
      isOff: '死亡豁免整合已關閉。請先用 **!aura deathsaves on** 開啟。',
      handledBy: '死亡豁免由 {owner} 負責，而非 HealthColors。可用 **!aura owner deathsaves HealthColors** 變更。',
      selectForSync: '請選取指示物，再執行 **!aura deathsaves sync**。',
      syncQueued:
        '已為 {synced} 個玩家角色排入死亡豁免同步。略過 {npcs} 個 NPC 及 {unlinked} 個未連結或遺失的選取項目。',
      successSet: '死亡豁免成功欄位已設為「{fields}」。',
      failureSet: '死亡豁免失敗欄位已設為「{fields}」。',
      dyingDisabled: '已關閉瀕死標記。',
      stableDisabled: '已關閉穩定標記。',
      dyingSet: '瀕死標記已設為「{tag}」。',
      stableSet: '穩定標記已設為「{tag}」。',
      dyingSetMissing:
        '瀕死標記已設為「{tag}」，但它不是本遊戲中的標記，不會顯示。請執行 **!aura deathsaves markers** 找出正確標籤（自訂標記的格式如 Name::id）。',
      stableSetMissing:
        '穩定標記已設為「{tag}」，但它不是本遊戲中的標記，不會顯示。請執行 **!aura deathsaves markers** 找出正確標籤（自訂標記的格式如 Name::id）。',
      usage:
        '死亡豁免：可用 on、off、toggle、success <field,…>、failure <field,…>、dyingmarker <marker>、stablemarker <marker>、markers、attrs <filter>、watch [status|reset|off]、watchstatus、sync 或 debug。',
      markers: {
        title: '戰役標記',
        intro: '使用按鈕設定 **瀕死** 或 **穩定** 標記。',
        colMarker: '標記',
        colButtons: '設為',
        colTag: '標籤',
        empty: '找不到戰役標記。',
        noImage: '（無）',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**：死亡豁免並未儲存為舊式屬性（屬於 Beacon 角色卡，例如 D&D 2024）。',
        'HealthColors 透過角色卡項目 API 讀取它們，而此 API 只有在 **Mod Script Sandbox v{version}** 或更新版本上才會回傳 **即時** 數值。',
      ],
      beaconOld: [
        '本遊戲執行的是 **Mod Script Sandbox {sandbox}**，因此讀到的是角色卡預設值（通常全為 0），標記將「不會」跟隨角色卡。',
        '請到 Game Settings → Mod (API) Scripts → Mod Script Sandbox 切換為 **v1.5 (Latest)**，然後按 Restart 重新啟動。之後 API 主控台的啟動橫幅應顯示 **Sandbox [v1.5 …]**。',
      ],
      beaconUnknown: [
        '此沙盒未回報版本，請查看 API 主控台的啟動橫幅：',
        '**Sandbox [v1.0 …]**：讀到的是角色卡預設值（通常全為 0），標記將「不會」跟隨角色卡。請到 Game Settings → Mod (API) Scripts → Mod Script Sandbox 切換為 **v1.5 (Latest)**，然後按 Restart 重新啟動。',
        '**Sandbox [v1.5 …]**：設定正確，可忽略此通知。',
      ],
      beaconOnce: '每次沙盒啟動只顯示一次。**!aura deathsaves debug** 會顯示每個指示物的這些詳細資訊。',
      unknown: '未知',
    },
    debug: {
      title: '死亡豁免除錯',
      selectForDebug: '請選取一個指示物，再執行 **!aura deathsaves debug**。',
      token: '指示物',
      character: '角色',
      isPlayer: '玩家角色',
      bar: '生命條',
      barValue: '{bar}：數值「{value}」，最大值「{max}」',
      on: '死亡豁免整合已開啟',
      successFields: '成功欄位',
      failureFields: '失敗欄位',
      resolved: '讀到的數值',
      sandbox: 'Mod Script Sandbox',
      sheetItem: '角色卡項目 API（getSheetItem）',
      available: '可用',
      notAvailable: '不可用',
      legacy: '舊式屬性',
      legacyValue: '共 {total} 個；監看欄位中儲存為舊式屬性者：{hits}/{watched}',
      markersNow: '目前標記',
      beaconOld:
        '此角色卡（Beacon）的死亡豁免不是舊式屬性，而本遊戲執行的是 Mod Script Sandbox {sandbox}。即時讀取需要 v{version}：在 v1.0 上讀到的是角色卡預設值，標記不會跟隨角色卡。',
      beaconUnknown:
        '此角色卡（Beacon）的死亡豁免不是舊式屬性。即時讀取需要 Mod Script Sandbox v{version}；此沙盒未回報版本，請查看 API 主控台的啟動橫幅。',
      beaconOk: '此角色卡（Beacon）的死亡豁免不是舊式屬性；它們透過角色卡項目 API 即時讀取。',
      attrs: {
        selectFirst: '請選取一個指示物，再執行 **!aura deathsaves attrs [filter]**。',
        notLinked: '所選指示物未連結到角色。',
        none: '「{character}」上沒有符合「{filter}」的舊式屬性。Beacon 角色卡（例如 D&D 2024）有許多欄位不屬於舊式屬性，因此不會出現在這裡。',
        header: '{character}：{count} 個符合「{filter}」的屬性',
      },
      watch: {
        selectFirst: '請選取指示物，再執行 **!aura deathsaves watch**（或 watch reset、watch off）。',
        noFields: '沒有可監看的死亡豁免欄位。請先設定成功與失敗欄位。',
        disabled: '已關閉 {character} 的死亡豁免即時監看。',
        enabled: '{character}：即時監看已開啟；已記錄起始值（{summary}）。',
        reset: '{character}：已重新記錄起始值（{summary}）。',
        noChange: '{character}：即時監看已開啟，沒有任何變化（{summary}）。',
        statusTitle: '死亡豁免監看',
        configured: '監看欄位',
        active: '監看中的角色',
        noneActive: '目前沒有監看任何角色。',
        newValue: '{field}：新值「{value}」',
        registered: '{field}：現在出現，值為「{value}」',
        gone: '{field}：已不存在',
        cleared: '{field}：值已清除（原為「{value}」）',
        changed: '{field}：「{from}」→「{to}」',
      },
    },
    settings: {
      language: {
        label: '語言',
        desc: '選單、訊息與說明講義所用的語言。',
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單與說明按鈕的簡短卡片。',
      },
    },
    handout: {
      versionLabel: '版本',
      subtitle: '說明與參考',
      overview: {
        heading: '概覽',
        body: 'HealthColors 會依生命值為每個指示物上色，讓大家一眼就看出它傷得多重。在 **光環模式** 下會畫出生命光環（光環 1）；在 **染色模式** 下會為整個指示物染色。顏色會沿著所選色盤從健康漸變到受傷，0 HP 時變黑，高於最大 HP 時變藍。輸入 **!aura** 開啟設定選單。此講義僅供 GM 閱讀，每次腳本載入或設定變更時都會重建。',
      },
      commands: {
        heading: '指令',
        colCommand: '指令',
        colDesc: '作用',
        sections: {
          general: '一般',
          owners: '分工（與 DeathTracker 共用）',
          health: '生命值追蹤',
          aura: '以光環 1 顯示生命光環（光環模式）',
          reference: '參考值（不套用到指示物）',
          names: '名牌',
          fx: '特效與音效',
          deathSaves: '死亡豁免整合（選用，僅限 PC）',
        },
        menu: '開啟 GM 設定選單。',
        settings: '將設定的唯讀副本張貼到遊戲聊天室。',
        handout: '重建此說明講義。',
        onOff:
          '為整個遊戲開啟或關閉 HealthColors。關閉時會移除所有指示物上由 HealthColors 加上的光環或染色；開啟時會恢復生命顏色。',
        forceall: '為 Objects 圖層上的所有指示物重新上色。HealthColors 關閉時，則改為移除它加在指示物上的顏色。',
        update: '只為所選指示物重新上色。',
        reset: '將所有設定還原為預設值。',
        resetAll: '還原預設值、重建預設特效並重新整理所有指示物。',
        set: '變更設定，例如 language 或 showReadyMessage。',
        ownerDeathSaves: '由誰追蹤死亡豁免並設定瀕死、穩定與死亡標記。',
        ownerColours: '由誰依生命值為指示物上色（光環或染色）。',
        ownerEffects: '由誰播放受傷與治療特效。',
        bar: '選擇存放 HP 的指示物條。生命條 4 需要將 Maximum Token Bubbles/Bars（指示物泡泡/條的上限）設為 4。',
        tint: '在光環 1 模式與染色模式之間切換。',
        palette: '選擇生命顏色色盤。',
        perc: 'HP % 等於或低於此值時顯示顏色：0 = 永不，100 = 總是。',
        pcNpc: '追蹤玩家角色或 NPC 指示物的生命值。',
        dead: '為 0 HP 的 NPC 或 PC 加上死亡標記（紅色 X）。',
        oneoff: '也追蹤未連結到角色的指示物。',
        size: '光環在指示物邊緣外的半徑，以頁面單位計（通常為呎）。預設 0.35。',
        a1shape: '光環形狀：Auto、Auto Border、Keep、Circle、Square、Hex、Circle Border、Square Border 或 Hex Border。',
        opacity: '光環不透明度百分比。100 = 完全不透明。',
        lock: '禁止（或允許）控制指示物的玩家編輯光環 1。',
        a1tint: '光環 1 顏色參考（光環模式會依生命值為光環上色）。',
        a2size: '光環 2 半徑參考。',
        a2shape: '光環 2 形狀參考（Roll20 六種形狀之一）。',
        a2tint: '光環 2 顏色參考。',
        gmpc: 'GM 是否看見 PC 名牌：是 = 總是，否 = 永不，關閉 = 不更動 Roll20 設定。',
        gmnpc: 'GM 是否看見 NPC 名牌。',
        pcpc: '玩家是否看見 PC 名牌。',
        pcnpc: '玩家是否看見 NPC 名牌。',
        fx: '開啟或關閉治療與受傷粒子特效。',
        heal: '治療特效：十六進位顏色、內建特效（glow-holy）、自訂特效名稱或 id，或 default。',
        hurt: '受傷特效：與治療相同的種類（例如 explode-blood）。',
        listfx: '列出自訂特效（附治療與受傷按鈕），以及內建特效名稱。',
        resetFx: '重建 -DefaultHeal 與 -DefaultHurt 自訂特效。',
        deadfx: '指示物死亡時播放的 Jukebox 曲目（以逗號分隔可隨機播放其一），或 None。',
        dsOnOff: '開啟或關閉死亡豁免整合。',
        dsSuccess: '成功欄位名稱。',
        dsFailure: '失敗欄位名稱。',
        dsDying: '瀕死 PC 的標記（預設 skull）。',
        dsStable: '穩定 PC 的標記（預設 green）。',
        dsMarkers: '列出遊戲的狀態標記標籤。',
        dsSync: '立即重新檢查所選指示物的死亡豁免標記。',
        dsDebug: '所選指示物的診斷報告。',
        dsWatch: '監看欄位的除錯監看器。',
        dsWatchStatus: '除錯：顯示監看的欄位與角色。',
        dsAttrs: '除錯：列出所選角色的舊式屬性。',
      },
      shapes: {
        heading: '光環形狀與外觀',
        intro: '在光環模式下，HealthColors 會接管每個已上色指示物的光環 1，並設定：',
        colSetting: '設定',
        colCommand: '指令',
        colDesc: '作用',
        radius: '半徑',
        radiusDesc: '指示物邊緣外的頁面單位（標準 5 ft 網格上為呎）。',
        shape: '形狀',
        shapeDesc:
          '**Auto** = 在六角網格頁面上且半徑至少一格時使用 Hex，否則使用 Circle。**Auto Border** = 對應的外框版本。**Keep** = 永不更改指示物的形狀。也可選擇 Circle、Square、Hex、Circle Border、Square Border 或 Hex Border。外框形狀只畫出輪廓，不會為指示物填色。由兩個英文單字組成的形狀，輸入時可加或不加空格。',
        opacity: '不透明度',
        opacityDesc: '低於 100 時，地圖會透過光環顯示出來。',
        lock: '玩家鎖定',
        lockDesc: '在 HealthColors 管理光環 1 期間，禁止控制指示物的玩家編輯它。',
        after:
          '變更其中任何一項都會立即重新整理所有指示物。在光環模式下，手動對光環 1 的變更會在 HP 變化或指示物儲存時被還原（使用形狀 **Keep** 可自行管理形狀）。切換到染色模式會清除光環 1、將其形狀恢復為 Circle（Keep 除外），並讓玩家可以再次編輯。HealthColors 從不更動光環 2。切換到光環模式會清除 HealthColors 設定的染色；之後它不會更動指示物的染色，因此你或其他 Mod 設定的染色會保留。',
      },
      palettes: {
        heading: '色盤',
        intro:
          '使用 **!aura palette <name>** 選擇；所有指示物會立即重新整理。顏色會從高（100 % HP）經過中（50 %）平滑過渡到低（剛好高於 0）。',
        colPalette: '色盤',
        colHigh: '高（100 %）',
        colMid: '中（50 %）',
        colLow: '低（接近 0）',
        colDead: '死亡（0 HP）',
        inUse: '（使用中）',
        above: '高於最大 HP（臨時 HP）時，顏色一律為藍色：',
      },
      attributes: {
        heading: '屬性參考',
        intro:
          'HealthColors 第一次處理角色時會為其加入這些屬性（USECOLOR 設為 **YES**，其餘設為 **DEFAULT**）。可在 Attributes and Abilities 分頁編輯，讓個別角色不同於全域設定。',
        colAttribute: '屬性',
        colControls: '控制項目',
        colValues: '值',
        useColor: '生命顏色',
        useColorValues: 'YES = 依生命值為此角色上色 · NO = 永不為其指示物上色。',
        useBlood: '受傷特效',
        useBloodValues:
          'DEFAULT = 全域受傷特效 · OFF 或 NO = 此角色完全不使用 HealthColors 特效 · 十六進位顏色 · 一個或多個特效名稱（內建或自訂），以逗號分隔。',
        useHeal: '治療特效',
        useHealValues:
          'DEFAULT = 全域治療特效 · OFF 或 NO = 此角色不使用治療特效 · 十六進位顏色 · 一個或多個特效名稱，以逗號分隔。',
        after:
          '像 splatter-blood, Bone Shards 這樣的清單會播放每一項。已不存在的自訂特效會改用預設特效，並通知 GM 一次。',
      },
      integrations: {
        heading: '選用整合',
        detected: '（已偵測）',
        notInstalled: '（未安裝）',
        on: '（開啟）',
        off: '（關閉）',
        deathSaves: '死亡豁免整合',
        deathSavesBody:
          '預設關閉；用 **!aura deathsaves on** 開啟。對 0 HP 的玩家角色，會顯示 **瀕死**（預設 skull）、3 次成功後顯示 **穩定**（預設 green）、3 次失敗後顯示 **死亡**（紅色 X），並自動跟隨監看的死亡豁免欄位。NPC 仍使用一般死亡標記。規則依序為：3 次以上失敗 = 死亡，否則 3 次以上成功 = 穩定，否則瀕死。治療到 0 HP 以上會清除標記。',
        deathSavesFields:
          '監看欄位：成功 {success}，失敗 {failure}。若要使用 Unconscious 之類的自訂標記，請從 **!aura deathsaves markers** 取得其正確標籤。D&D 2024（Beacon）角色卡需要 Mod Script Sandbox v{version}（Game Settings → Mod Scripts）。本遊戲：{sandbox}。',
        tokenMod:
          '安裝 TokenMod 後，HealthColors 會監聽它對指示物的變更，因此用 !token-mod 設定 HP 時，顏色、標記與特效會像手動編輯一樣更新。',
        smartAoe:
          '安裝 SmartAoE 後，HealthColors 會監聽它對指示物的變更，因此範圍傷害與治療會為指示物重新上色並更新死亡標記。若某個 AoE 設定了 zeroHPmarker，則改用 SmartAoE 的標記：對已帶有 SmartAoE 0 HP 標記的 0 HP 指示物，HealthColors 不會再加上死亡（或瀕死）標記。死亡音效仍會播放。',
        deathTracker:
          'HealthColors 與 DeathTracker 1.0 或更新版本都能以瀕死、穩定與死亡標記追蹤死亡豁免、依生命值為指示物上色，以及播放受傷與治療特效。選單中的「分工」可為每一項選擇 HealthColors、DeathTracker 或關閉，而 DeathTracker 的設定會顯示相同的選擇：在任一個 Mod 中變更，兩邊都會一起變更。預設由 DeathTracker 負責死亡豁免，HealthColors 負責顏色與特效；沒有 DeathTracker 時，三項皆由 HealthColors 負責。死亡音效與名牌永遠由 HealthColors 處理，而重傷（bloodied）標記永遠由 DeathTracker 處理。',
        attributeScripts: 'AlterBars、ChatSetAttr 及其他屬性腳本',
        attributeScriptsBody: '直接變更 HP 屬性（而非指示物條）的腳本會由屬性監聽器偵測到；不需任何設定。',
        oneClick: 'One-Click 安裝選項',
        oneClickBody:
          '所有設定都可以事先在 One-Click 安裝對話框中設定。這些值會在首次啟動以及每次儲存對話框時套用；遊戲中以 !aura 所做的變更會在兩次儲存之間保留。',
        api: '腳本 API',
        apiBody:
          '其他腳本可以呼叫 HealthColors.update(token, prev) 要求 HealthColors 為指示物重新上色，其中 prev 是指示物先前的值（或不提供）。',
      },
      tips: {
        heading: '提示與疑難排解',
        items: [
          '**光環可見度：** 光環半徑以頁面單位從指示物邊緣起算。預設 0.35 可能不太明顯；可以調高（例如 3）或改用外框形狀，讓光環更醒目。',
          '**手動變更：** 在光環模式下，手動變更光環 1 的顏色、半徑或形狀，會在 HP 變化或指示物儲存時被還原。使用形狀 Keep 可自行管理形狀，或改用染色模式讓光環 1 可自由使用。',
          '**Auto 形狀：** 在六角網格頁面（直向或橫向）上，當半徑至少一格（例如 5 ft）時 Auto 使用 Hex，否則使用 Circle。Roll20 以整格繪製六角與方形光環，因此半徑太小時這些形狀幾乎看不到。',
          '**從 2.3 或更早版本升級：** 若光環 1 形狀顯示 Keep，是因為舊的預設值 Circle 已被切換，以免更動既有形狀。選擇 Auto 或其他形狀即可交由 HealthColors 管理。',
          '**色盤變更：** 變更色盤、半徑、形狀、不透明度或玩家鎖定，都會立即重新整理所有指示物。',
          '**未連結的指示物：** 開啟「追蹤未連結的指示物」，即可為未連結到角色的指示物上色。',
          '**缺少最大 HP：** 生命條沒有最大值的指示物在設定最大值之前不會上色。',
          '**生命條 4：** 只有當 Game Settings → Maximum Token Bubbles/Bars（指示物泡泡/條的上限）設為 4 時，生命條 4 才有作用。',
          '**「找不到特效 …」：** 你選擇的自訂特效（全域治療或受傷，或角色的 USEBLOOD 或 USEHEAL）已不存在。執行 !aura listfx 並選擇有效的特效；在此期間會播放預設爆發特效。',
          '**特效顏色不對：** 某些沙盒與瀏覽器組合會不準確地繪製特效顏色。HealthColors 會更新其預設特效並依 id 產生，以保持顏色穩定；!aura reset-fx 可重建它們。',
          '**死亡豁免標記沒有更新：** 使用 D&D 2024 角色卡時，請將遊戲切換到 Mod Script Sandbox v1.5。對指示物使用 !aura deathsaves debug，並用 !aura deathsaves sync 重新檢查。',
          '**此講義：** 腳本載入時及每次設定變更後都會重建。若講義不見了，請執行 !aura handout。',
        ],
      },
      current: {
        heading: '目前設定',
        colSetting: '設定',
        colValue: '值',
        enabled: '已啟用',
        healthBar: '生命條',
        mode: '模式',
        palette: '色盤',
        perc: 'HP % 等於或低於時顯示（PC / NPC）',
        track: '追蹤 PC / NPC',
        dead: 'PC / NPC 的死亡標記',
        radius: '光環 1 半徑（單位）',
        shape: '光環 1 形狀',
        opacity: '光環 1 不透明度 %',
        lock: '鎖定光環 1（玩家）',
        oneOff: '追蹤未連結的指示物',
        fx: '治療 / 受傷特效',
        deathSound: '死亡音效',
        deathSaves: '死亡豁免整合',
        language: '語言',
        showReady: '載入時顯示就緒訊息',
      },
      languages: {
        heading: '語言',
        body: 'HealthColors 支援以下語言。選單、訊息與此講義會使用以 **!aura set language <code>** 或 One-Click 的 Language 選項所選的語言。',
        switch: '點選代碼即可切換到該語言。',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
      },
      credits: {
        heading: '致謝',
        body: '原作者 DXWarlock · 1.7.1 版由 Surok 修改 · 第 2 版由 MidNiteShadow7 製作。',
        maintainer: '維護者',
      },
    },
  };

  // HealthColors text in Czech.

  var localeCs = {
    common: {
      yes: 'Ano',
      no: 'Ne',
      off: 'Vyp.',
      none: 'žádné',
      on: 'zap.',
      unnamedToken: '(žeton bez jména)',
      unnamed: '(bez jména)',
      any: '(libovolné)',
      missing: '(chybí)',
      notFound: '(nenalezeno)',
      noneConfigured: '(nic nenastaveno)',
      characterNotFound: '(postava nenalezena)',
      unknownCharacter: 'Neznámá postava ({id})',
      fields: 'polí: {count}',
      tint: 'Tónování',
      aura1: 'Aura 1',
      redX: 'Červené X',
    },
    welcome: {
      body: '**HealthColors {version}** je připraven. Barví žetony podle zdraví, jak se mění jejich HP. Otevři nabídku a vyber pruh zdraví, auru nebo tónování a rozdělení úkolů s DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** je připraven.',
      hint: 'Chceš-li při každém startu API sandboxu vidět krátkou kartu, zapni v nabídce „{setting}“.',
    },
    buttons: {
      menu: 'Nabídka',
      help: 'Nápověda',
      hideReady: 'Skrýt při startu',
      refreshAll: 'Obnovit vše',
      updateSelected: 'Aktualizovat vybrané',
      postSettings: 'Zveřejnit nastavení',
      openHelp: 'Otevřít nápovědu',
      rebuildHelp: 'Znovu vytvořit nápovědu',
      listFx: 'Seznam efektů',
      syncSelected: 'Synchr. vybrané',
      markers: 'Značky',
      heal: 'Léčení',
      hurt: 'Zranění',
      dying: 'Umírající',
      stable: 'Stabilní',
      open: 'Otevřít',
    },
    tips: {
      updateSelected: 'Hned znovu obarvit vybrané žetony',
      refreshAll: 'Znovu obarvit všechny žetony na stránce',
      postSettings: 'Zveřejnit kopii tohoto nastavení jen pro čtení do herního chatu',
      tint: 'Přepnout mezi prstencem Aury 1 a tónováním žetonu',
      perc: '0 = nikdy, 100 = vždy',
      names: 'Ano = vždy zobrazit, Ne = vždy skrýt, Vyp. = nechat nastavení žetonu beze změny',
    },
    prompts: {
      healthBar: 'Pruh zdraví',
      palette: 'Paleta',
      pcPercent: 'Procento PC',
      npcPercent: 'Procento NPC',
      setting: 'Nastavení',
      radius: 'Poloměr v jednotkách stránky',
      shape: 'Tvar',
      opacity: 'Neprůhlednost % (1-100)',
      healFx: 'Efekt léčení (hex barva nebo název efektu nebo default)',
      hurtFx: 'Efekt zranění (hex barva nebo název efektu nebo default)',
      deathSound: 'Skladba z Jukeboxu nebo None',
      successFields: 'Pole úspěchů oddělená čárkami',
      failureFields: 'Pole neúspěchů oddělená čárkami',
      dyingMarker: 'Značka umírání',
      stableMarker: 'Značka stabilizace',
      colour: 'Barva (6místný hex)',
      language: 'Jazyk',
      ownerDeathSaves: 'Záchranné hody proti smrti a značky při 0 HP',
      ownerColours: 'Barvy zdraví',
      ownerEffects: 'Efekty zranění a léčení',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Nastavení HealthColors',
      sections: {
        owners: 'Kdo co obstarává',
        general: 'Obecné',
        tracking: 'Sledování a značky',
        names: 'Jmenovky',
        aura: 'Prstenec Aury 1',
        fx: 'Efekty a zvuk',
        deathSaves: 'Integrace záchranných hodů proti smrti',
        reference: 'Referenční hodnoty (nepoužívají se)',
      },
      rows: {
        enabled: 'Zapnuto',
        healthBar: 'Pruh zdraví',
        colourWith: 'Čím barvit',
        palette: 'Paleta',
        showAtOrBelow: 'Zobrazit při HP % nebo méně',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Sledovat nepropojené žetony',
        trackPcNpc: 'Sledovat PC / NPC',
        deadPcNpc: 'Značka smrti PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'PJ vidí',
        playersSee: 'Hráči vidí',
        radius: 'Poloměr (jednotky)',
        shape: 'Tvar',
        opacity: 'Neprůhlednost %',
        lock: 'Zámek pro hráče',
        fx: 'Efekty léčení / zranění',
        healFx: 'Efekt léčení',
        hurtFx: 'Efekt zranění',
        deathSound: 'Zvuk smrti',
        fxList: 'Seznam efektů',
        successFields: 'Pole úspěchů',
        failureFields: 'Pole neúspěchů',
        dyingStable: 'Značka umírání / stabilizace',
        deadMarker: 'Značka smrti',
        tools: 'Nástroje',
        aura1Colour: 'Barva Aury 1',
        aura2RadiusShape: 'Poloměr / tvar Aury 2',
        aura2Colour: 'Barva Aury 2',
        language: 'Jazyk',
        showReady: 'Zpráva o připravenosti při startu',
      },
      notes: {
        ownersShared: 'Sdíleno s DeathTracker: když to změníš tady, změní se to i tam.',
        ownersAlone: 'DeathTracker není nainstalován, takže to obstarává HealthColors, pokud není nastaveno Vyp.',
        tintOn: 'Režim tónování je zapnutý: tato nastavení platí, až se přepneš zpět na Auru 1.',
        deathSavesElsewhere:
          'Záchranné hody proti smrti a značky při 0 HP obstarává {owner}, takže se tato nastavení nepoužívají.',
        sandbox:
          'Deníky Beacon potřebují pro živou synchronizaci záchranných hodů proti smrti Mod Script Sandbox v{version} (tato hra: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Záchranné hody proti smrti a značky při 0 HP',
        colours: 'Barvy zdraví',
        effects: 'Efekty zranění a léčení',
      },
      off: 'Vyp.',
      notInstalled: '{name} (není nainstalován)',
      usage: 'Použij **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Tento příkaz může použít jen PJ.',
      unknown: 'Neznámá volba „{option}“. Napiš **!aura** pro nabídku.',
      updating: 'Aktualizuji žetony…',
      barSet: 'Pruh zdraví nastaven na {bar}. Obnovuji všechny žetony…',
      barInvalid:
        'Neplatný pruh „{bar}“. Použij **!aura bar 1**, 2, 3 nebo 4 (pruh 4 vyžaduje nastavení Maximum Token Bubbles/Bars na 4).',
      handoutRebuilt: 'Podklad s nápovědou znovu vytvořen.',
      handoutFailed: 'Podklad s nápovědou se nepodařilo vytvořit. Podívej se do konzole API.',
      stateReset: 'Všechna nastavení jsou zpět na výchozích hodnotách.',
      notToken: 'Skript požádal HealthColors o aktualizaci něčeho, co není žeton.',
      setUsage: 'Použij **!aura set <setting> <value>**. Nastavení: {settings}.',
      setUnknown: 'Neznámé nastavení „{setting}“.',
      setDone: '{setting} je teď {value}.',
      setInvalid: 'Nastavení {setting} nelze změnit na „{value}“. Použij: {allowed}. Stále je {current}.',
      languageSet: 'HealthColors teď mluví jazykem: {language}.',
      languageUnknown: 'Neznámý jazyk „{language}“. Použij jeden z těchto kódů: {codes}.',
    },
    refresh: {
      start: 'Obnovuji žetony ({count})…',
      done: 'Obnova žetonů dokončena.',
      selectFirst:
        'Nejdřív vyber jeden nebo více žetonů a pak stiskni **Aktualizovat vybrané** (nebo spusť **!aura update**).',
      updated: 'Aktualizované žetony ({count}):',
    },
    install: {
      creatingHurt: 'Vytvářím výchozí efekt zranění (-DefaultHurt).',
      creatingHeal: 'Vytvářím výchozí efekt léčení (-DefaultHeal).',
      resetAll: 'Vše resetováno: výchozí hodnoty obnoveny, výchozí efekty znovu vytvořeny a všechny žetony obnoveny.',
    },
    oneClick: {
      title: 'Volby One-Click',
      none: 'Volby One-Click načteny: žádné nastavení se nezměnilo.',
      applied: 'Použité volby One-Click:',
    },
    fx: {
      unknownHeal:
        'Neznámý efekt léčení „{name}“. Použij hex barvu (např. FDDC5C), vestavěný efekt jako glow-holy nebo název či id vlastního efektu z **!aura listfx**. Ponechávám „{current}“.',
      unknownHurt:
        'Neznámý efekt zranění „{name}“. Použij hex barvu (např. FF0000), vestavěný efekt jako explode-blood nebo název či id vlastního efektu z **!aura listfx**. Ponechávám „{current}“.',
      missingHeal:
        'Efekt léčení „{name}“ nebyl nalezen. Oprav ho pomocí **!aura heal <effect>** (viz **!aura listfx**); mezitím se přehrává výchozí efekt léčení.',
      missingHurt:
        'Efekt zranění „{name}“ nebyl nalezen. Oprav ho pomocí **!aura hurt <effect>** (viz **!aura listfx**); mezitím se přehrává výchozí efekt zranění.',
      missingUseHeal:
        'Efekt léčení „{name}“ pro „{character}“ nebyl nalezen. Oprav atribut USEHEAL u této postavy; mezitím se přehrává výchozí efekt léčení.',
      missingUseBlood:
        'Efekt zranění „{name}“ pro „{character}“ nebyl nalezen. Oprav atribut USEBLOOD u této postavy; mezitím se přehrává výchozí efekt zranění.',
      recreating: 'Znovu vytvářím výchozí efekty zranění a léčení.',
      list: {
        title: 'Efekty léčení a zranění',
        current: 'Nyní: léčení **{heal}**, zranění **{hurt}**',
        colSet: 'Nastavit',
        colName: 'Vlastní efekt',
        colId: 'Id',
        empty: 'V této hře zatím nejsou žádné vlastní efekty (vytvoříš je v nabídce Effects).',
        builtin: 'Vestavěné efekty se jmenují typ-barva, například glow-holy nebo explode-blood.',
        types: 'Typy: {list}',
        colours: 'Barvy: {list}',
        howTo:
          'Nastav jeden pomocí **!aura heal <effect>** nebo **!aura hurt <effect>**; 6místná hex barva místo toho přebarví výchozí záblesk.',
      },
    },
    deathSaves: {
      enabled: 'Integrace záchranných hodů proti smrti je zapnutá. Značky teď automaticky sledují hlídaná pole.',
      disabled: 'Integrace záchranných hodů proti smrti je vypnutá.',
      markerMissingDying:
        'Značka umírání „{tag}“ v této hře neexistuje, takže se nezobrazí. Spusť **!aura deathsaves markers** pro správné štítky a pak **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Značka stabilizace „{tag}“ v této hře neexistuje, takže se nezobrazí. Spusť **!aura deathsaves markers** pro správné štítky a pak **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Integrace záchranných hodů proti smrti je vypnutá. Nejdřív ji zapni pomocí **!aura deathsaves on**.',
      handledBy:
        'Záchranné hody proti smrti obstarává {owner}, ne HealthColors. Změň to pomocí **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Vyber žetony a pak spusť **!aura deathsaves sync**.',
      syncQueued:
        'Synchronizace záchranných hodů proti smrti zařazena pro hráčské postavy: {synced}. Přeskočeno NPC: {npcs}, nepropojených nebo chybějících výběrů: {unlinked}.',
      successSet: 'Pole úspěchů záchranných hodů proti smrti nastavena na „{fields}“.',
      failureSet: 'Pole neúspěchů záchranných hodů proti smrti nastavena na „{fields}“.',
      dyingDisabled: 'Značka umírání vypnuta.',
      stableDisabled: 'Značka stabilizace vypnuta.',
      dyingSet: 'Značka umírání nastavena na „{tag}“.',
      stableSet: 'Značka stabilizace nastavena na „{tag}“.',
      dyingSetMissing:
        'Značka umírání nastavena na „{tag}“, ale v této hře neexistuje a nezobrazí se. Spusť **!aura deathsaves markers** a najdi přesný štítek (vlastní značky vypadají jako Name::id).',
      stableSetMissing:
        'Značka stabilizace nastavena na „{tag}“, ale v této hře neexistuje a nezobrazí se. Spusť **!aura deathsaves markers** a najdi přesný štítek (vlastní značky vypadají jako Name::id).',
      usage:
        'Záchranné hody proti smrti: použij on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync nebo debug.',
      markers: {
        title: 'Značky kampaně',
        intro: 'Tlačítky nastavíš značku **umírání** nebo **stabilizace**.',
        colMarker: 'Značka',
        colButtons: 'Nastavit jako',
        colTag: 'Štítek',
        empty: 'Nenalezeny žádné značky kampaně.',
        noImage: '(žádná)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: záchranné hody proti smrti nejsou uloženy jako starší atributy (deník Beacon, např. D&D 2024).',
        'HealthColors je čte přes API položek deníku, které vrací **živé** hodnoty jen na **Mod Script Sandbox v{version}** nebo novějším.',
      ],
      beaconOld: [
        'Tato hra běží na **Mod Script Sandbox {sandbox}**, takže čtení vrací výchozí hodnoty deníku (často samé 0) a značky NEBUDOU sledovat deník.',
        'Přepni v Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** a pak restartuj. Úvodní banner konzole API by pak měl ukazovat **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Tento sandbox nenahlásil svou verzi, takže se podívej na úvodní banner konzole API:',
        '**Sandbox [v1.0 …]**: čtení vrací výchozí hodnoty deníku (často samé 0) a značky NEBUDOU sledovat deník. Přepni v Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** a pak restartuj.',
        '**Sandbox [v1.5 …]**: vše je v pořádku; toto upozornění ignoruj.',
      ],
      beaconOnce:
        'Zobrazí se jednou při každém startu sandboxu. **!aura deathsaves debug** ukáže tyto podrobnosti pro každý žeton.',
      unknown: 'neznámá',
    },
    debug: {
      title: 'Ladění záchranných hodů proti smrti',
      selectForDebug: 'Vyber žeton a pak spusť **!aura deathsaves debug**.',
      token: 'Žeton',
      character: 'Postava',
      isPlayer: 'Hráčská postava',
      bar: 'Pruh zdraví',
      barValue: '{bar}: hodnota „{value}“, max „{max}“',
      on: 'Integrace záchranných hodů proti smrti zapnutá',
      successFields: 'Pole úspěchů',
      failureFields: 'Pole neúspěchů',
      resolved: 'Načtené hodnoty',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API položek deníku (getSheetItem)',
      available: 'dostupné',
      notAvailable: 'nedostupné',
      legacy: 'Starší atributy',
      legacyValue: 'celkem {total}; hlídaná pole uložená jako starší atributy: {hits}/{watched}',
      markersNow: 'Aktuální značky',
      beaconOld:
        'Záchranné hody proti smrti nejsou na tomto deníku (Beacon) staršími atributy a tato hra běží na Mod Script Sandbox {sandbox}. Živé čtení vyžaduje v{version}: na v1.0 se hodnoty čtou jako výchozí hodnoty deníku a značky nebudou sledovat deník.',
      beaconUnknown:
        'Záchranné hody proti smrti nejsou na tomto deníku (Beacon) staršími atributy. Živé čtení vyžaduje Mod Script Sandbox v{version}; tento sandbox nenahlásil svou verzi, takže se podívej na úvodní banner konzole API.',
      beaconOk:
        'Záchranné hody proti smrti nejsou na tomto deníku (Beacon) staršími atributy; čtou se živě přes API položek deníku.',
      attrs: {
        selectFirst: 'Vyber žeton a pak spusť **!aura deathsaves attrs [filter]**.',
        notLinked: 'Vybraný žeton není propojen s postavou.',
        none: 'Postava „{character}“ nemá žádné starší atributy odpovídající „{filter}“. Deníky Beacon (např. D&D 2024) drží mnoho polí mimo starší atributy, takže se tu neobjeví.',
        header: '{character}: atributy odpovídající „{filter}“: {count}',
      },
      watch: {
        selectFirst: 'Vyber žetony a pak spusť **!aura deathsaves watch** (nebo watch reset či watch off).',
        noFields: 'Nejsou žádná pole záchranných hodů proti smrti k hlídání. Nejdřív nastav pole úspěchů a neúspěchů.',
        disabled: 'Živé hlídání záchranných hodů proti smrti vypnuto pro {character}.',
        enabled: '{character}: živé hlídání zapnuto; počáteční hodnoty zaznamenány ({summary}).',
        reset: '{character}: počáteční hodnoty znovu zaznamenány ({summary}).',
        noChange: '{character}: živé hlídání zapnuto, nic se nezměnilo ({summary}).',
        statusTitle: 'Hlídání záchranných hodů proti smrti',
        configured: 'Hlídaná pole',
        active: 'Hlídané postavy',
        noneActive: 'Žádné postavy se nehlídají.',
        newValue: '{field}: nová hodnota „{value}“',
        registered: '{field}: nyní přítomno jako „{value}“',
        gone: '{field}: už není přítomno',
        cleared: '{field}: hodnota vymazána (byla „{value}“)',
        changed: '{field}: „{from}“ → „{to}“',
      },
    },
    settings: {
      language: {
        label: 'Jazyk',
        desc: 'Jazyk nabídek, zpráv a podkladu s nápovědou.',
      },
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při startu',
        desc: 'Pošle PJ šeptem krátkou kartu s tlačítky Nabídka a Nápověda při každém startu API sandboxu.',
      },
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Nápověda a reference',
      overview: {
        heading: 'Přehled',
        body: 'HealthColors barví každý žeton podle jeho zdraví, aby všichni na první pohled viděli, jak moc je zraněný. V **režimu aury** kreslí prstenec zdraví Aury 1; v **režimu tónování** tónuje celý žeton. Barvy přecházejí podle zvolené palety od zdravého ke zraněnému, při 0 HP zčernají a nad maximem HP zmodrají. Napiš **!aura** pro nabídku nastavení. Tento podklad je jen pro PJ a znovu se vytvoří při každém načtení skriptu nebo změně nastavení.',
      },
      commands: {
        heading: 'Příkazy',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
        sections: {
          general: 'Obecné',
          owners: 'Kdo co obstarává (sdíleno s DeathTracker)',
          health: 'Sledování zdraví',
          aura: 'Prstenec zdraví Aury 1 (režim aury)',
          reference: 'Referenční hodnoty (na žetony se nepoužívají)',
          names: 'Jmenovky',
          fx: 'Efekty a zvuk',
          deathSaves: 'Integrace záchranných hodů proti smrti (volitelná, jen PC)',
        },
        menu: 'Otevře nabídku nastavení pro PJ.',
        settings: 'Zveřejní kopii nastavení jen pro čtení do herního chatu.',
        handout: 'Znovu vytvoří tento podklad s nápovědou.',
        onOff:
          'Zapne nebo vypne HealthColors pro celou hru. Vypnutí odstraní jeho auru nebo tónování ze všech žetonů, zapnutí vrátí barvy zdraví.',
        forceall:
          'Znovu obarví všechny žetony ve vrstvě Objects (objekty). Když je HealthColors vypnutý, místo toho z nich své barvy odstraní.',
        update: 'Znovu obarví jen vybrané žetony.',
        reset: 'Vrátí všechna nastavení na výchozí hodnoty.',
        resetAll: 'Obnoví výchozí hodnoty, znovu vytvoří výchozí efekty a obnoví všechny žetony.',
        set: 'Změní nastavení, například language nebo showReadyMessage.',
        ownerDeathSaves: 'Kdo sleduje záchranné hody proti smrti a nastavuje značky umírání, stabilizace a smrti.',
        ownerColours: 'Kdo barví žetony podle zdraví (aura nebo tónování).',
        ownerEffects: 'Kdo přehrává efekty zranění a léčení.',
        bar: 'Vybere pruh žetonu, který obsahuje HP. Pruh 4 vyžaduje Maximum Token Bubbles/Bars (max. počet bublin/pruhů žetonu) nastavené na 4.',
        tint: 'Přepíná mezi režimem Aury 1 a režimem tónování.',
        palette: 'Vybere paletu barev zdraví.',
        perc: 'HP %, při kterém nebo pod kterým se barva zobrazí: 0 = nikdy, 100 = vždy.',
        pcNpc: 'Sleduje zdraví na žetonech hráčských postav nebo NPC.',
        dead: 'Přidá značku smrti (Červené X) NPC nebo PC při 0 HP.',
        oneoff: 'Sleduje i žetony, které nejsou propojené s postavou.',
        size: 'Poloměr prstence v jednotkách stránky (obvykle stopách) za okrajem žetonu. Výchozí 0.35.',
        a1shape:
          'Tvar prstence: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border nebo Hex Border.',
        opacity: 'Neprůhlednost prstence v procentech. 100 = plná.',
        lock: 'Zakáže (nebo povolí) ovládajícím hráčům upravovat Auru 1.',
        a1tint: 'Reference barvy Aury 1 (režim aury barví prstenec podle zdraví).',
        a2size: 'Reference poloměru Aury 2.',
        a2shape: 'Reference tvaru Aury 2 (kterýkoli ze šesti tvarů Roll20).',
        a2tint: 'Reference barvy Aury 2.',
        gmpc: 'PJ vidí jmenovky PC: Ano = vždy, Ne = nikdy, Vyp. = ponechat nastavení Roll20.',
        gmnpc: 'PJ vidí jmenovky NPC.',
        pcpc: 'Hráči vidí jmenovky PC.',
        pcnpc: 'Hráči vidí jmenovky NPC.',
        fx: 'Zapne nebo vypne částicové efekty léčení a zranění.',
        heal: 'Efekt léčení: hex barva, vestavěný efekt (glow-holy), název či id vlastního efektu, nebo default.',
        hurt: 'Efekt zranění: stejné druhy jako u léčení (např. explode-blood).',
        listfx: 'Vypíše vlastní efekty s tlačítky Léčení a Zranění a také názvy vestavěných efektů.',
        resetFx: 'Znovu vytvoří vlastní efekty -DefaultHeal a -DefaultHurt.',
        deadfx:
          'Skladba (skladby) z Jukeboxu, která zazní, když žeton zemře (odděl čárkami pro náhodný výběr), nebo None.',
        dsOnOff: 'Zapne nebo vypne integraci záchranných hodů proti smrti.',
        dsSuccess: 'Název (názvy) pole úspěchů.',
        dsFailure: 'Název (názvy) pole neúspěchů.',
        dsDying: 'Značka pro umírající PC (výchozí skull).',
        dsStable: 'Značka pro stabilizované PC (výchozí green).',
        dsMarkers: 'Vypíše štítky stavových značek této hry.',
        dsSync: 'Hned znovu zkontroluje značky záchranných hodů proti smrti u vybraných žetonů.',
        dsDebug: 'Diagnostická zpráva pro vybrané žetony.',
        dsWatch: 'Ladicí hlídač pro hlídaná pole.',
        dsWatchStatus: 'Ladění: zobrazí hlídaná pole a postavy.',
        dsAttrs: 'Ladění: vypíše starší atributy vybrané postavy.',
      },
      shapes: {
        heading: 'Tvary a vzhled aury',
        intro: 'V režimu aury HealthColors spravuje Auru 1 na každém obarveném žetonu a nastavuje:',
        colSetting: 'Nastavení',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
        radius: 'Poloměr',
        radiusDesc: 'Jednotky stránky za okrajem žetonu (stopy na standardní mřížce 5 ft).',
        shape: 'Tvar',
        shapeDesc:
          '**Auto** = Hex na stránkách s šestiúhelníkovou mřížkou, když je poloměr aspoň jedno pole mřížky, jinak Circle. **Auto Border** = obrysové verze. **Keep** = nikdy neměnit tvar žetonu. Nebo vyber Circle, Square, Hex, Circle Border, Square Border nebo Hex Border. Obrysové tvary kreslí jen obrys bez stínování žetonu. Dvouslovné tvary lze psát s mezerou i bez ní.',
        opacity: 'Neprůhlednost',
        opacityDesc: 'Pod 100 prosvítá mapa prstencem.',
        lock: 'Zámek pro hráče',
        lockDesc: 'Zabrání ovládajícím hráčům upravovat Auru 1, dokud ji spravuje HealthColors.',
        after:
          'Změna kteréhokoli z těchto nastavení hned obnoví všechny žetony. Ruční změny Aury 1 v režimu aury se vrátí, když se změní HP nebo se žeton uloží (s tvarem **Keep** spravuješ tvary sám). Přepnutí do režimu tónování vymaže Auru 1, vrátí její tvar na Circle (pokud není Keep) a hráči ji mohou znovu upravovat. Auru 2 HealthColors nikdy nemění. Přepnutí do režimu aury odstraní tónování, které nastavil HealthColors; potom už tónování žetonu nechává být, takže tónování od tebe nebo jiného Modu zůstane.',
      },
      palettes: {
        heading: 'Barevné palety',
        intro:
          'Vyber pomocí **!aura palette <name>**; všechny žetony se hned obnoví. Barvy plynule přecházejí z Vysoké (100 % HP) přes Střední (50 %) do Nízké (těsně nad 0).',
        colPalette: 'Paleta',
        colHigh: 'Vysoká (100 %)',
        colMid: 'Střední (50 %)',
        colLow: 'Nízká (blízko 0)',
        colDead: 'Mrtvý (0 HP)',
        inUse: '(používá se)',
        above: 'Nad maximem HP (dočasné HP) je barva vždy modrá:',
      },
      attributes: {
        heading: 'Přehled atributů',
        intro:
          'HealthColors přidá tyto atributy postavě, když ji poprvé zpracuje (USECOLOR jako **YES**, ostatní jako **DEFAULT**). Uprav je na kartě Attributes and Abilities, aby se jedna postava lišila od globálního nastavení.',
        colAttribute: 'Atribut',
        colControls: 'Ovládá',
        colValues: 'Hodnoty',
        useColor: 'Barva zdraví',
        useColorValues: 'YES = barvit tuto postavu podle zdraví · NO = nikdy nebarvit její žetony.',
        useBlood: 'Efekt zranění',
        useBloodValues:
          'DEFAULT = globální efekt zranění · OFF nebo NO = pro tuto postavu žádné efekty HealthColors · hex barva · jeden nebo více názvů efektů (vestavěných nebo vlastních) oddělených čárkami.',
        useHeal: 'Efekt léčení',
        useHealValues:
          'DEFAULT = globální efekt léčení · OFF nebo NO = pro tuto postavu žádný efekt léčení · hex barva · jeden nebo více názvů efektů oddělených čárkami.',
        after:
          'Seznam jako splatter-blood, Bone Shards přehraje každou položku. Vlastní efekt, který už neexistuje, se nahradí výchozím efektem a PJ dostane jednou upozornění.',
      },
      integrations: {
        heading: 'Volitelné integrace',
        detected: '(zjištěno)',
        notInstalled: '(není nainstalováno)',
        on: '(zap.)',
        off: '(vyp.)',
        deathSaves: 'Integrace záchranných hodů proti smrti',
        deathSavesBody:
          'Ve výchozím stavu vypnutá; zapni ji pomocí **!aura deathsaves on**. U hráčských postav při 0 HP zobrazuje **umírání** (výchozí skull), **stabilizaci** po 3 úspěších (výchozí green) a **smrt** po 3 neúspěších (Červené X) a automaticky sleduje hlídaná pole záchranných hodů proti smrti. NPC si ponechávají obyčejnou značku smrti. Pravidla v pořadí: 3 a více neúspěchů = smrt, jinak 3 a více úspěchů = stabilizace, jinak umírání. Léčení nad 0 HP značky odstraní.',
        deathSavesFields:
          'Hlídaná pole: úspěch {success}, neúspěch {failure}. Přesný štítek vlastní značky, například Unconscious, zjistíš pomocí **!aura deathsaves markers**. Deníky D&D 2024 (Beacon) vyžadují Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Tato hra: {sandbox}.',
        tokenMod:
          'Když je nainstalovaný TokenMod, HealthColors poslouchá jeho změny žetonů, takže HP nastavené pomocí !token-mod aktualizují barvy, značky a efekty stejně jako ruční úprava.',
        smartAoe:
          'Když je nainstalovaný SmartAoE, HealthColors poslouchá jeho změny žetonů, takže plošné zranění a léčení přebarví žetony a aktualizují značky smrti. Pokud má AoE nastavenou zeroHPmarker, použije se značka SmartAoE: HealthColors nepřidá žádnou značku smrti (ani umírání) žetonu s 0 HP, který už nese značku 0 HP od SmartAoE. Zvuk smrti se přesto přehraje.',
        deathTracker:
          'HealthColors i DeathTracker 1.0 nebo novější umí sledovat záchranné hody proti smrti se značkami umírání, stabilizace a smrti, barvit žetony podle zdraví a přehrávat efekty zranění a léčení. Volba Kdo co obstarává v nabídce vybírá pro každou oblast HealthColors, DeathTracker nebo Vyp. a nastavení DeathTracker ukazuje stejnou volbu: změna v kterémkoli Modu platí pro oba. Na začátku obstarává DeathTracker záchranné hody proti smrti a HealthColors barvy a efekty; bez DeathTracker obstarává HealthColors všechny tři. Zvuk smrti a jmenovky má vždy na starost HealthColors a značku zkrvavení vždy DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr a další skripty pro atributy',
        attributeScriptsBody:
          'Skripty, které mění atribut HP místo pruhu žetonu, zachytí posluchač atributů; není třeba nic nastavovat.',
        oneClick: 'Instalační volby One-Click',
        oneClickBody:
          'Každé nastavení lze předem zadat v instalačním dialogu One-Click. Hodnoty se použijí při prvním startu a při každém uložení dialogu; změny provedené ve hře pomocí !aura se mezi uloženími zachovají.',
        api: 'API skriptu',
        apiBody:
          'Jiné skripty mohou požádat HealthColors o přebarvení žetonu pomocí HealthColors.update(token, prev), kde prev jsou předchozí hodnoty žetonu (nebo nic).',
      },
      tips: {
        heading: 'Tipy a řešení problémů',
        items: [
          '**Viditelnost aury:** poloměr prstence je v jednotkách stránky od okraje žetonu. Výchozí 0.35 může působit nenápadně; zvyš ho (např. 3) nebo použij obrysový tvar pro výraznější prstenec.',
          '**Ruční změny:** v režimu aury se ruční změny barvy, poloměru nebo tvaru Aury 1 vrátí, když se změní HP nebo se žeton uloží. S tvarem Keep spravuješ tvary sám, nebo použij režim tónování, aby Aura 1 zůstala volná.',
          '**Tvar Auto:** Auto používá Hex na stránkách s šestiúhelníkovou mřížkou (svislou i vodorovnou), jakmile je poloměr aspoň jedno pole mřížky (např. 5 ft), jinak Circle. Roll20 kreslí šestiúhelníkové a čtvercové aury po celých polích, takže malý poloměr s těmito tvary ukáže málo nebo nic.',
          '**Upgrade z 2.3 nebo starší:** pokud tvar Aury 1 ukazuje Keep, starý výchozí Circle byl přepnut, aby se existující tvary nezměnily. Vyber Auto nebo jiný tvar, ať je spravuje HealthColors.',
          '**Změny palety:** změna palety, poloměru, tvaru, neprůhlednosti nebo zámku pro hráče hned obnoví všechny žetony.',
          '**Jednorázové žetony:** zapni Sledovat nepropojené žetony, chceš-li barvit žetony, které nejsou propojené s postavou.',
          '**Chybějící max HP:** žeton bez maxima v pruhu zdraví zůstane neobarvený, dokud se maximum nenastaví.',
          '**Pruh 4:** pruh 4 funguje jen tehdy, když je Game Settings → Maximum Token Bubbles/Bars (max. počet bublin/pruhů žetonu) nastaveno na 4.',
          '**„Efekt … nebyl nalezen“:** vlastní efekt, který jsi vybral (globální léčení nebo zranění, případně USEBLOOD nebo USEHEAL postavy), už neexistuje. Spusť !aura listfx a vyber platný efekt; mezitím se přehrává výchozí záblesk.',
          '**Barvy efektů vypadají špatně:** některé kombinace sandboxu a prohlížeče kreslí barvy efektů nepřesně. HealthColors aktualizuje své výchozí efekty a spouští je podle id, aby barvy zůstaly stálé; !aura reset-fx je znovu vytvoří.',
          '**Značky záchranných hodů proti smrti se neaktualizují:** u deníků D&D 2024 přepni hru na Mod Script Sandbox v1.5. Použij !aura deathsaves debug na žeton a !aura deathsaves sync pro novou kontrolu.',
          '**Tento podklad:** znovu se vytvoří při načtení skriptu a po každé změně nastavení. Pokud zmizí, spusť !aura handout.',
        ],
      },
      current: {
        heading: 'Aktuální nastavení',
        colSetting: 'Nastavení',
        colValue: 'Hodnota',
        enabled: 'Zapnuto',
        healthBar: 'Pruh zdraví',
        mode: 'Režim',
        palette: 'Paleta',
        perc: 'Zobrazit při HP % nebo méně (PC / NPC)',
        track: 'Sledovat PC / NPC',
        dead: 'Značka smrti u PC / NPC',
        radius: 'Poloměr Aury 1 (jednotky)',
        shape: 'Tvar Aury 1',
        opacity: 'Neprůhlednost Aury 1 %',
        lock: 'Zámek Aury 1 (hráči)',
        oneOff: 'Sledovat nepropojené žetony',
        fx: 'Efekty léčení / zranění',
        deathSound: 'Zvuk smrti',
        deathSaves: 'Integrace záchranných hodů proti smrti',
        language: 'Jazyk',
        showReady: 'Zpráva o připravenosti při startu',
      },
      languages: {
        heading: 'Jazyky',
        body: 'HealthColors mluví těmito jazyky. Nabídka, zprávy a tento podklad používají jazyk zvolený pomocí **!aura set language <code>** nebo volby Language v One-Click.',
        switch: 'Klikni na kód a přepni na daný jazyk.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Vlastní název',
      },
      credits: {
        heading: 'Poděkování',
        body: 'Původní autor DXWarlock · úprava 1.7.1 od Surok · verze 2 od MidNiteShadow7.',
        maintainer: 'Správce',
      },
    },
  };

  // HealthColors text in Danish.

  var localeDa = {
    common: {
      yes: 'Ja',
      no: 'Nej',
      off: 'Fra',
      none: 'ingen',
      on: 'til',
      unnamedToken: '(unavngivet token)',
      unnamed: '(unavngivet)',
      any: '(enhver)',
      missing: '(mangler)',
      notFound: '(ikke fundet)',
      noneConfigured: '(intet opsat)',
      characterNotFound: '(karakter ikke fundet)',
      unknownCharacter: 'Ukendt karakter ({id})',
      fields: '{count} felter',
      tint: 'Farvetone',
      aura1: 'Aura 1',
      redX: 'Rødt X',
    },
    welcome: {
      body: '**HealthColors {version}** er klar. Det farver tokens efter helbred, når deres HP ændrer sig. Åbn menuen for at vælge helbredsbjælke, aura eller farvetone, og hvem der klarer hvad sammen med DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** er klar.',
      hint: 'Slå “{setting}” til i menuen for at se et lille klar-kort, hver gang API-sandkassen starter.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Hjælp',
      hideReady: 'Skjul ved start',
      refreshAll: 'Opdater alle',
      updateSelected: 'Opdater valgte',
      postSettings: 'Del indstillinger',
      openHelp: 'Åbn hjælp',
      rebuildHelp: 'Genopbyg hjælp',
      listFx: 'Vis effekter',
      syncSelected: 'Synkroniser valgte',
      markers: 'Markører',
      heal: 'Helbredelse',
      hurt: 'Skade',
      dying: 'Døende',
      stable: 'Stabil',
      open: 'Åbn',
    },
    tips: {
      updateSelected: 'Farv de valgte tokens igen nu',
      refreshAll: 'Farv alle tokens på siden igen',
      postSettings: 'Del en skrivebeskyttet kopi af disse indstillinger i spillets chat',
      tint: 'Skift mellem Aura 1-ringen og tokenets farvetone',
      perc: '0 = aldrig, 100 = altid',
      names: 'Ja = vis altid, Nej = skjul altid, Fra = lad tokenets indstilling være',
    },
    prompts: {
      healthBar: 'Helbredsbjælke',
      palette: 'Palet',
      pcPercent: 'PC-procent',
      npcPercent: 'NPC-procent',
      setting: 'Indstilling',
      radius: 'Radius i sideenheder',
      shape: 'Form',
      opacity: 'Uigennemsigtighed % (1-100)',
      healFx: 'Helbredelseseffekt (hex-farve eller effektnavn eller default)',
      hurtFx: 'Skadeseffekt (hex-farve eller effektnavn eller default)',
      deathSound: 'Jukebox-nummer eller None',
      successFields: 'Succesfelter adskilt med kommaer',
      failureFields: 'Fiaskofelter adskilt med kommaer',
      dyingMarker: 'Døende-markør',
      stableMarker: 'Stabil-markør',
      colour: 'Farve (6-cifret hex)',
      language: 'Sprog',
      ownerDeathSaves: 'Dødsredninger og 0 HP-markører',
      ownerColours: 'Helbredsfarver',
      ownerEffects: 'Skades- og helbredelseseffekter',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors-indstillinger',
      sections: {
        owners: 'Hvem klarer hvad',
        general: 'Generelt',
        tracking: 'Sporing og markører',
        names: 'Navneskilte',
        aura: 'Aura 1-ring',
        fx: 'Effekter og lyd',
        deathSaves: 'Dødsrednings-integration',
        reference: 'Referenceværdier (anvendes ikke)',
      },
      rows: {
        enabled: 'Slået til',
        healthBar: 'Helbredsbjælke',
        colourWith: 'Farv med',
        palette: 'Palet',
        showAtOrBelow: 'Vis ved HP % eller lavere',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Spor ikke-tilknyttede tokens',
        trackPcNpc: 'Spor PC’er / NPC’er',
        deadPcNpc: 'Død-markør PC’er / NPC’er',
        pcs: 'PC’er',
        npcs: 'NPC’er',
        gmSees: 'GM ser',
        playersSee: 'Spillere ser',
        radius: 'Radius (enheder)',
        shape: 'Form',
        opacity: 'Uigennemsigtighed %',
        lock: 'Lås for spillere',
        fx: 'Helbredelses- / skade-FX',
        healFx: 'Helbredelseseffekt',
        hurtFx: 'Skadeseffekt',
        deathSound: 'Dødslyd',
        fxList: 'Effektliste',
        successFields: 'Succesfelter',
        failureFields: 'Fiaskofelter',
        dyingStable: 'Døende- / stabil-markør',
        deadMarker: 'Død-markør',
        tools: 'Værktøjer',
        aura1Colour: 'Aura 1-farve',
        aura2RadiusShape: 'Aura 2-radius / -form',
        aura2Colour: 'Aura 2-farve',
        language: 'Sprog',
        showReady: 'Klar-besked ved start',
      },
      notes: {
        ownersShared: 'Delt med DeathTracker: ændrer du dem her, ændres de også dér.',
        ownersAlone: 'DeathTracker er ikke installeret, så HealthColors klarer disse, medmindre de er sat til Fra.',
        tintOn: 'Farvetone-tilstand er slået til: disse gælder, når du skifter tilbage til Aura 1.',
        deathSavesElsewhere: 'Dødsredninger og 0 HP-markører klares af {owner}, så disse indstillinger bruges ikke.',
        sandbox:
          'Beacon-ark kræver Mod Script Sandbox v{version} for live-synkronisering af dødsredninger (dette spil: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Dødsredninger og 0 HP-markører',
        colours: 'Helbredsfarver',
        effects: 'Skades- og helbredelseseffekter',
      },
      off: 'Fra',
      notInstalled: '{name} (ikke installeret)',
      usage: 'Brug **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Du skal være GM for at bruge denne kommando.',
      unknown: 'Ukendt valgmulighed “{option}”. Skriv **!aura** for menuen.',
      updating: 'Opdaterer tokens…',
      barSet: 'Helbredsbjælke sat til {bar}. Opdaterer alle tokens…',
      barInvalid:
        'Ugyldig bjælke “{bar}”. Brug **!aura bar 1**, 2, 3 eller 4 (bjælke 4 kræver, at Maximum Token Bubbles/Bars (maks. token-bobler/-bjælker) er sat til 4).',
      handoutRebuilt: 'Hjælp-handout genopbygget.',
      handoutFailed: 'Kunne ikke oprette Hjælp-handoutet. Se API-konsollen.',
      stateReset: 'Alle indstillinger er tilbage på standardværdierne.',
      notToken: 'Et script bad HealthColors om at opdatere noget, der ikke er et token.',
      setUsage: 'Brug **!aura set <setting> <value>**. Indstillinger: {settings}.',
      setUnknown: 'Ukendt indstilling “{setting}”.',
      setDone: '{setting} er nu {value}.',
      setInvalid: 'Kan ikke sætte {setting} til “{value}”. Brug: {allowed}. Den er stadig {current}.',
      languageSet: 'HealthColors taler nu {language}.',
      languageUnknown: 'Ukendt sprog “{language}”. Brug en af disse koder: {codes}.',
    },
    refresh: {
      start: 'Opdaterer {count} tokens…',
      done: 'Færdig med at opdatere tokens.',
      selectFirst: 'Vælg først et eller flere tokens, og tryk så på **Opdater valgte** (eller kør **!aura update**).',
      updated: 'Opdaterede {count} token(s):',
    },
    install: {
      creatingHurt: 'Opretter standard-skadeseffekten (-DefaultHurt).',
      creatingHeal: 'Opretter standard-helbredelseseffekten (-DefaultHeal).',
      resetAll: 'Alt nulstillet: standardværdier gendannet, standardeffekter genopbygget og alle tokens opdateret.',
    },
    oneClick: {
      title: 'One-Click-valg',
      none: 'One-Click-valg indlæst: ingen indstillinger ændret.',
      applied: 'Anvendte One-Click-valg:',
    },
    fx: {
      unknownHeal:
        'Ukendt helbredelseseffekt “{name}”. Brug en hex-farve (f.eks. FDDC5C), en indbygget effekt som glow-holy eller et brugerdefineret effektnavn eller -id fra **!aura listfx**. Beholder “{current}”.',
      unknownHurt:
        'Ukendt skadeseffekt “{name}”. Brug en hex-farve (f.eks. FF0000), en indbygget effekt som explode-blood eller et brugerdefineret effektnavn eller -id fra **!aura listfx**. Beholder “{current}”.',
      missingHeal:
        'Helbredelseseffekten “{name}” blev ikke fundet. Ret den med **!aura heal <effect>** (se **!aura listfx**); standard-helbredelseseffekten afspilles i stedet.',
      missingHurt:
        'Skadeseffekten “{name}” blev ikke fundet. Ret den med **!aura hurt <effect>** (se **!aura listfx**); standard-skadeseffekten afspilles i stedet.',
      missingUseHeal:
        'Helbredelseseffekten “{name}” for “{character}” blev ikke fundet. Ret USEHEAL-attributten på den karakter; standard-helbredelseseffekten afspilles i stedet.',
      missingUseBlood:
        'Skadeseffekten “{name}” for “{character}” blev ikke fundet. Ret USEBLOOD-attributten på den karakter; standard-skadeseffekten afspilles i stedet.',
      recreating: 'Genskaber standard-skades- og helbredelseseffekterne.',
      list: {
        title: 'Helbredelses- og skadeseffekter',
        current: 'Nu: helbredelse **{heal}**, skade **{hurt}**',
        colSet: 'Sæt',
        colName: 'Brugerdefineret effekt',
        colId: 'Id',
        empty: 'Ingen brugerdefinerede effekter i dette spil endnu (lav dem i menuen Effects).',
        builtin: 'Indbyggede effekter hedder type-farve, for eksempel glow-holy eller explode-blood.',
        types: 'Typer: {list}',
        colours: 'Farver: {list}',
        howTo:
          'Sæt en med **!aura heal <effect>** eller **!aura hurt <effect>**; en 6-cifret hex-farve farver i stedet standardeffekten om.',
      },
    },
    deathSaves: {
      enabled: 'Dødsrednings-integration er slået til. Dødsredningsmarkører følger nu automatisk de overvågede felter.',
      disabled: 'Dødsrednings-integration er slået fra.',
      markerMissingDying:
        'Døende-markøren “{tag}” er ikke en markør i dette spil, så den vises ikke. Kør **!aura deathsaves markers** for de rigtige tags, og derefter **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Stabil-markøren “{tag}” er ikke en markør i dette spil, så den vises ikke. Kør **!aura deathsaves markers** for de rigtige tags, og derefter **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Dødsrednings-integration er slået fra. Slå den først til med **!aura deathsaves on**.',
      handledBy:
        'Dødsredninger klares af {owner}, ikke HealthColors. Skift det med **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Vælg tokens, og kør så **!aura deathsaves sync**.',
      syncQueued:
        'Dødsredningssynkronisering sat i kø for {synced} spillerkarakter(er). Sprang {npcs} NPC(’er) og {unlinked} ikke-tilknyttede eller manglende valg over.',
      successSet: 'Dødsrednings-succesfelt(er) sat til “{fields}”.',
      failureSet: 'Dødsrednings-fiaskofelt(er) sat til “{fields}”.',
      dyingDisabled: 'Døende-markør slået fra.',
      stableDisabled: 'Stabil-markør slået fra.',
      dyingSet: 'Døende-markør sat til “{tag}”.',
      stableSet: 'Stabil-markør sat til “{tag}”.',
      dyingSetMissing:
        'Døende-markør sat til “{tag}”, men det er ikke en markør i dette spil, og den vises ikke. Kør **!aura deathsaves markers** for at finde det præcise tag (brugerdefinerede markører ser ud som Name::id).',
      stableSetMissing:
        'Stabil-markør sat til “{tag}”, men det er ikke en markør i dette spil, og den vises ikke. Kør **!aura deathsaves markers** for at finde det præcise tag (brugerdefinerede markører ser ud som Name::id).',
      usage:
        'Dødsredninger: brug on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync eller debug.',
      markers: {
        title: 'Kampagnemarkører',
        intro: 'Brug knapperne til at sætte **døende**- eller **stabil**-markøren.',
        colMarker: 'Markør',
        colButtons: 'Sæt som',
        colTag: 'Tag',
        empty: 'Ingen kampagnemarkører fundet.',
        noImage: '(ingen)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: dødsredninger gemmes ikke som legacy-attributter (et Beacon-ark som D&D 2024).',
        'HealthColors læser dem via ark-element-API’et, som kun giver **live** værdier på **Mod Script Sandbox v{version}** eller nyere.',
      ],
      beaconOld: [
        'Dette spil kører **Mod Script Sandbox {sandbox}**, så aflæsninger giver arkets standardværdier (ofte alle 0), og markørerne følger IKKE arket.',
        'Skift i Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, og genstart så. API-konsollens startbanner bør derefter vise **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Denne sandkasse oplyste ikke sin version, så tjek API-konsollens startbanner:',
        '**Sandbox [v1.0 …]**: aflæsninger giver arkets standardværdier (ofte alle 0), og markørerne følger IKKE arket. Skift i Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, og genstart så.',
        '**Sandbox [v1.5 …]**: alt er i orden; ignorer denne besked.',
      ],
      beaconOnce: 'Vises én gang pr. sandkassestart. **!aura deathsaves debug** viser disse detaljer for hvert token.',
      unknown: 'ukendt',
    },
    debug: {
      title: 'Dødsredningsfejlfinding',
      selectForDebug: 'Vælg et token, og kør så **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Karakter',
      isPlayer: 'Spillerkarakter',
      bar: 'Helbredsbjælke',
      barValue: '{bar}: værdi “{value}”, maks. “{max}”',
      on: 'Dødsrednings-integration slået til',
      successFields: 'Succesfelter',
      failureFields: 'Fiaskofelter',
      resolved: 'Aflæste værdier',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Ark-element-API (getSheetItem)',
      available: 'tilgængelig',
      notAvailable: 'ikke tilgængelig',
      legacy: 'Legacy-attributter',
      legacyValue: '{total} i alt; overvågede felter gemt som legacy-attributter: {hits}/{watched}',
      markersNow: 'Markører nu',
      beaconOld:
        'Dødsredninger er ikke legacy-attributter på dette ark (Beacon), og dette spil kører Mod Script Sandbox {sandbox}. Live-aflæsning kræver v{version}: på v1.0 læses værdierne som arkets standardværdier, og markørerne følger ikke arket.',
      beaconUnknown:
        'Dødsredninger er ikke legacy-attributter på dette ark (Beacon). Live-aflæsning kræver Mod Script Sandbox v{version}; denne sandkasse oplyste ikke sin version, så tjek API-konsollens startbanner.',
      beaconOk: 'Dødsredninger er ikke legacy-attributter på dette ark (Beacon); de læses live via ark-element-API’et.',
      attrs: {
        selectFirst: 'Vælg et token, og kør så **!aura deathsaves attrs [filter]**.',
        notLinked: 'Det valgte token er ikke tilknyttet en karakter.',
        none: 'Ingen legacy-attributter på “{character}” matcher “{filter}”. Beacon-ark (som D&D 2024) har mange felter uden for de legacy-attributter, så de vises ikke her.',
        header: '{character}: {count} attribut(ter) der matcher “{filter}”',
      },
      watch: {
        selectFirst: 'Vælg tokens, og kør så **!aura deathsaves watch** (eller watch reset eller watch off).',
        noFields: 'Ingen dødsredningsfelter at overvåge. Sæt først succes- og fiaskofelterne.',
        disabled: 'Live-overvågning af dødsredninger slået fra for {character}.',
        enabled: '{character}: live-overvågning til; startværdier registreret ({summary}).',
        reset: '{character}: startværdier registreret igen ({summary}).',
        noChange: '{character}: live-overvågning til, intet ændret ({summary}).',
        statusTitle: 'Dødsredningsovervågning',
        configured: 'Overvågede felter',
        active: 'Overvågede karakterer',
        noneActive: 'Ingen karakterer overvåges.',
        newValue: '{field}: ny værdi “{value}”',
        registered: '{field}: nu til stede som “{value}”',
        gone: '{field}: ikke længere til stede',
        cleared: '{field}: værdi ryddet (var “{value}”)',
        changed: '{field}: “{from}” → “{to}”',
      },
    },
    settings: {
      language: {
        label: 'Sprog',
        desc: 'Sprog for menuer, beskeder og Hjælp-handoutet.',
      },
      showReadyMessage: {
        label: 'Vis klar-beskeden ved start',
        desc: 'Hvisker et lille kort med knapperne Menu og Hjælp til GM’en, hver gang API-sandkassen starter.',
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hjælp og reference',
      overview: {
        heading: 'Overblik',
        body: 'HealthColors farver hvert token efter dets helbred, så alle med et blik kan se, hvor såret det er. I **aura-tilstand** tegner det en Aura 1-helbredsring; i **farvetone-tilstand** farver det hele tokenet. Farverne går fra rask til såret langs den valgte palet, bliver sorte ved 0 HP og blå over maks. HP. Skriv **!aura** for indstillingsmenuen. Dette handout er kun for GM’en og genopbygges, hver gang scriptet indlæses, eller en indstilling ændres.',
      },
      commands: {
        heading: 'Kommandoer',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
        sections: {
          general: 'Generelt',
          owners: 'Hvem klarer hvad (delt med DeathTracker)',
          health: 'Helbredssporing',
          aura: 'Aura 1-helbredsring (aura-tilstand)',
          reference: 'Referenceværdier (anvendes ikke på tokens)',
          names: 'Navneskilte',
          fx: 'Effekter og lyd',
          deathSaves: 'Dødsrednings-integration (valgfri, kun PC’er)',
        },
        menu: 'Åbn GM’ens indstillingsmenu.',
        settings: 'Del en skrivebeskyttet kopi af indstillingerne i spillets chat.',
        handout: 'Genopbyg dette Hjælp-handout.',
        onOff:
          'Slå HealthColors til eller fra for hele spillet. Fra fjerner HealthColors’ aura eller farvetone fra alle tokens; til sætter helbredsfarverne på igen.',
        forceall:
          'Farv alle tokens på Objects-laget igen. Mens HealthColors er slået fra, fjernes dets farver fra dem i stedet.',
        update: 'Farv kun de valgte tokens igen.',
        reset: 'Nulstil alle indstillinger til standardværdierne.',
        resetAll: 'Gendan standardværdierne, genopbyg standardeffekterne og opdater alle tokens.',
        set: 'Skift en indstilling, f.eks. language eller showReadyMessage.',
        ownerDeathSaves: 'Hvem der sporer dødsredninger og sætter døende-, stabil- og død-markørerne.',
        ownerColours: 'Hvem der farver tokens efter helbred (aura eller farvetone).',
        ownerEffects: 'Hvem der afspiller skades- og helbredelseseffekterne.',
        bar: 'Vælg den token-bjælke, der rummer HP. Bjælke 4 kræver, at Maximum Token Bubbles/Bars (maks. token-bobler/-bjælker) er sat til 4.',
        tint: 'Skift mellem Aura 1-tilstand og farvetone-tilstand.',
        palette: 'Vælg paletten med helbredsfarver.',
        perc: 'HP %, ved eller under hvilken farven vises: 0 = aldrig, 100 = altid.',
        pcNpc: 'Spor helbred på spillerkarakter- eller NPC-tokens.',
        dead: 'Tilføj død-markøren (Rødt X) til NPC’er eller PC’er ved 0 HP.',
        oneoff: 'Spor også tokens, der ikke er tilknyttet en karakter.',
        size: 'Ringens radius i sideenheder (normalt fod) uden for tokenets kant. Standard 0,35.',
        a1shape:
          'Ringens form: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border eller Hex Border.',
        opacity: 'Ringens uigennemsigtighed i procent. 100 = massiv.',
        lock: 'Forhindr (eller tillad) at styrende spillere redigerer Aura 1.',
        a1tint: 'Reference for Aura 1-farve (aura-tilstand farver ringen efter helbred).',
        a2size: 'Reference for Aura 2-radius.',
        a2shape: 'Reference for Aura 2-form (enhver af Roll20’s seks former).',
        a2tint: 'Reference for Aura 2-farve.',
        gmpc: 'GM ser PC-navneskilte: Ja = altid, Nej = aldrig, Fra = lad Roll20-indstillingen være.',
        gmnpc: 'GM ser NPC-navneskilte.',
        pcpc: 'Spillere ser PC-navneskilte.',
        pcnpc: 'Spillere ser NPC-navneskilte.',
        fx: 'Slå partikeleffekterne for helbredelse og skade til eller fra.',
        heal: 'Helbredelseseffekt: en hex-farve, en indbygget effekt (glow-holy), et brugerdefineret effektnavn eller -id, eller default.',
        hurt: 'Skadeseffekt: de samme typer som helbredelse (f.eks. explode-blood).',
        listfx:
          'Vis brugerdefinerede effekter med knapperne Helbredelse og Skade samt navnene på de indbyggede effekter.',
        resetFx: 'Genopbyg de brugerdefinerede effekter -DefaultHeal og -DefaultHurt.',
        deadfx:
          'Jukebox-nummer/-numre, der afspilles, når et token dør (adskil med kommaer for et tilfældigt), eller None.',
        dsOnOff: 'Slå Dødsrednings-integration til eller fra.',
        dsSuccess: 'Navn(e) på succesfelt(er).',
        dsFailure: 'Navn(e) på fiaskofelt(er).',
        dsDying: 'Markør for en døende PC (standard skull).',
        dsStable: 'Markør for en stabil PC (standard green).',
        dsMarkers: 'Vis spillets statusmarkør-tags.',
        dsSync: 'Tjek dødsredningsmarkørerne på de valgte tokens igen nu.',
        dsDebug: 'Diagnoserapport for de valgte tokens.',
        dsWatch: 'Fejlfindingsovervåger for de overvågede felter.',
        dsWatchStatus: 'Fejlfinding: vis de overvågede felter og karakterer.',
        dsAttrs: 'Fejlfinding: vis den valgte karakters legacy-attributter.',
      },
      shapes: {
        heading: 'Auraformer og udseende',
        intro: 'I aura-tilstand styrer HealthColors Aura 1 på alle farvede tokens og sætter:',
        colSetting: 'Indstilling',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
        radius: 'Radius',
        radiusDesc: 'Sideenheder uden for tokenets kant (fod på et standard 5 ft-gitter).',
        shape: 'Form',
        shapeDesc:
          '**Auto** = Hex på sider med sekskantgitter, når radius er mindst én gittercelle, ellers Circle. **Auto Border** = omridsversionerne. **Keep** = ændr aldrig tokenets form. Eller vælg Circle, Square, Hex, Circle Border, Square Border eller Hex Border. Omridsformer tegner en kontur uden at farve selve tokenet. Former på to ord kan skrives med eller uden mellemrum.',
        opacity: 'Uigennemsigtighed',
        opacityDesc: 'Under 100 kan kortet ses gennem ringen.',
        lock: 'Spillerlås',
        lockDesc: 'Forhindrer styrende spillere i at redigere Aura 1, mens HealthColors styrer den.',
        after:
          'Ændrer du nogen af disse, opdateres alle tokens med det samme. Manuelle Aura 1-ændringer i aura-tilstand sættes tilbage, når HP ændrer sig, eller tokenet gemmes (brug Form **Keep** for selv at styre formerne). Et skift til farvetone-tilstand rydder Aura 1, sætter dens form tilbage til Circle (medmindre Keep) og lader spillerne redigere den igen. HealthColors rører aldrig Aura 2. Et skift til aura-tilstand fjerner den farvetone, HealthColors havde sat; derefter røres tokenets farvetone ikke, så en farvetone sat af dig eller en anden Mod bliver.',
      },
      palettes: {
        heading: 'Farvepaletter',
        intro:
          'Vælg med **!aura palette <name>**; alle tokens opdateres med det samme. Farverne glider jævnt fra Høj (100 % HP) over Mellem (50 %) til Lav (lige over 0).',
        colPalette: 'Palet',
        colHigh: 'Høj (100 %)',
        colMid: 'Mellem (50 %)',
        colLow: 'Lav (nær 0)',
        colDead: 'Død (0 HP)',
        inUse: '(i brug)',
        above: 'Over maks. HP (midlertidige HP) er farven altid blå:',
      },
      attributes: {
        heading: 'Attributreference',
        intro:
          'HealthColors tilføjer disse attributter til en karakter første gang, den behandler den (USECOLOR som **YES**, de andre som **DEFAULT**). Rediger dem på fanen Attributes and Abilities for at lade én karakter afvige fra de globale indstillinger.',
        colAttribute: 'Attribut',
        colControls: 'Styrer',
        colValues: 'Værdier',
        useColor: 'Helbredsfarve',
        useColorValues: 'YES = farv denne karakter efter helbred · NO = farv aldrig dens tokens.',
        useBlood: 'Skadeseffekt',
        useBloodValues:
          'DEFAULT = global skadeseffekt · OFF eller NO = ingen HealthColors-effekter overhovedet for denne karakter · en hex-farve · et eller flere effektnavne (indbyggede eller brugerdefinerede), adskilt med kommaer.',
        useHeal: 'Helbredelseseffekt',
        useHealValues:
          'DEFAULT = global helbredelseseffekt · OFF eller NO = ingen helbredelseseffekt for denne karakter · en hex-farve · et eller flere effektnavne, adskilt med kommaer.',
        after:
          'En liste som splatter-blood, Bone Shards afspiller hvert punkt. En brugerdefineret effekt, der ikke længere findes, falder tilbage til standardeffekten, og GM’en får besked én gang.',
      },
      integrations: {
        heading: 'Valgfrie integrationer',
        detected: '(fundet)',
        notInstalled: '(ikke installeret)',
        on: '(til)',
        off: '(fra)',
        deathSaves: 'Dødsrednings-integration',
        deathSavesBody:
          'Slået fra som standard; slå den til med **!aura deathsaves on**. For spillerkarakterer ved 0 HP viser den **døende** (standard skull), **stabil** efter 3 succeser (standard green) og **død** efter 3 fiaskoer (Rødt X) og følger automatisk de overvågede dødsredningsfelter. NPC’er beholder den almindelige død-markør. Regler i rækkefølge: 3 eller flere fiaskoer = død, ellers 3 eller flere succeser = stabil, ellers døende. Helbredelse over 0 HP fjerner markørerne.',
        deathSavesFields:
          'Overvågede felter: succes {success}, fiasko {failure}. For en brugerdefineret markør som Unconscious får du det præcise tag fra **!aura deathsaves markers**. D&D 2024-ark (Beacon) kræver Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Dette spil: {sandbox}.',
        tokenMod:
          'Når TokenMod er installeret, lytter HealthColors efter dens token-ændringer, så HP sat med !token-mod opdaterer farver, markører og effekter som en manuel redigering.',
        smartAoe:
          'Når SmartAoE er installeret, lytter HealthColors efter dens token-ændringer, så områdeskade og -helbredelse farver tokens igen og opdaterer død-markører. Hvis en AoE har en zeroHPmarker sat, bruges SmartAoE’s markør i stedet: HealthColors tilføjer ingen død- (eller døende-) markør til et token ved 0 HP, der allerede har en SmartAoE 0 HP-markør. Dødslyden afspilles stadig.',
        deathTracker:
          'HealthColors og DeathTracker 1.0 eller nyere kan begge spore dødsredninger med døende-, stabil- og død-markørerne, farve tokens efter helbred og afspille skades- og helbredelseseffekter. Hvem klarer hvad i menuen vælger HealthColors, DeathTracker eller Fra for hver, og DeathTrackers indstillinger viser det samme valg: ændrer du det i det ene Mod, ændres det i begge. Fra start klarer DeathTracker dødsredninger og HealthColors farver og effekter; uden DeathTracker klarer HealthColors alle tre. Dødslyden og navneskiltene hører altid til HealthColors, og blødende-markøren altid til DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr og andre attributscripts',
        attributeScriptsBody:
          'Scripts, der ændrer HP-attributten i stedet for token-bjælken, opfanges af attributlytteren; der skal ikke opsættes noget.',
        oneClick: 'One-Click-installationsvalg',
        oneClickBody:
          'Alle indstillinger kan sættes på forhånd i One-Click-installationsdialogen. Værdierne anvendes ved første start, og hver gang dialogen gemmes; !aura-ændringer i spillet bevares mellem gemninger.',
        api: 'Script-API',
        apiBody:
          'Andre scripts kan bede HealthColors farve et token igen med HealthColors.update(token, prev), hvor prev er tokenets tidligere værdier (eller ingenting).',
      },
      tips: {
        heading: 'Tips og fejlfinding',
        items: [
          '**Auraens synlighed:** ringens radius er i sideenheder fra tokenets kant. Standardværdien 0,35 kan se diskret ud; hæv den (f.eks. 3), eller brug en omridsform for en kraftigere ring.',
          '**Manuelle ændringer:** i aura-tilstand sættes manuelle ændringer af Aura 1’s farve, radius eller form tilbage, når HP ændrer sig, eller tokenet gemmes. Brug Form Keep for selv at styre formerne, eller farvetone-tilstand for at holde Aura 1 fri.',
          '**Auto-form:** Auto bruger Hex på sider med sekskantgitter (lodret eller vandret), når radius er mindst én gittercelle (f.eks. 5 ft), og ellers Circle. Roll20 tegner sekskant- og firkantauraer i hele gitterceller, så en lille radius viser lidt eller intet med de former.',
          '**Opgraderet fra 2.3 eller ældre:** hvis Aura 1-formen viser Keep, blev den gamle standard Circle skiftet, så eksisterende former ikke blev ændret. Vælg Auto eller en anden form for at lade HealthColors styre den.',
          '**Paletændringer:** ændring af palet, radius, form, uigennemsigtighed eller spillerlås opdaterer alle tokens med det samme.',
          '**Enkeltstående tokens:** slå Spor ikke-tilknyttede tokens til for at farve tokens, der ikke er tilknyttet en karakter.',
          '**Manglende maks. HP:** et token uden maks. i helbredsbjælken forbliver ufarvet, indtil et maks. er sat.',
          '**Bjælke 4:** bjælke 4 virker kun, når Game Settings → Maximum Token Bubbles/Bars (maks. token-bobler/-bjælker) er sat til 4.',
          '**“Effekt … blev ikke fundet”:** en brugerdefineret effekt, du har valgt (den globale helbredelses- eller skadeseffekt, eller en karakters USEBLOOD eller USEHEAL), findes ikke længere. Kør !aura listfx, og vælg en gyldig effekt; standardeffekten afspilles imens.',
          '**Effektfarver ser forkerte ud:** nogle kombinationer af sandkasse og browser tegner effektfarver unøjagtigt. HealthColors opdaterer sine standardeffekter og afspiller dem via id for at holde farverne stabile; !aura reset-fx genopbygger dem.',
          '**Dødsredningsmarkører opdateres ikke:** på D&D 2024-ark skal spillet skiftes til Mod Script Sandbox v1.5. Brug !aura deathsaves debug på tokenet, og !aura deathsaves sync for at tjekke igen.',
          '**Dette handout:** det genopbygges, når scriptet indlæses, og efter hver ændring af en indstilling. Kør !aura handout, hvis det forsvinder.',
        ],
      },
      current: {
        heading: 'Nuværende indstillinger',
        colSetting: 'Indstilling',
        colValue: 'Værdi',
        enabled: 'Slået til',
        healthBar: 'Helbredsbjælke',
        mode: 'Tilstand',
        palette: 'Palet',
        perc: 'Vis ved HP % eller lavere (PC / NPC)',
        track: 'Spor PC’er / NPC’er',
        dead: 'Død-markør på PC’er / NPC’er',
        radius: 'Aura 1-radius (enheder)',
        shape: 'Aura 1-form',
        opacity: 'Aura 1-uigennemsigtighed %',
        lock: 'Lås Aura 1 (spillere)',
        oneOff: 'Spor ikke-tilknyttede tokens',
        fx: 'Helbredelses- / skadeseffekter',
        deathSound: 'Dødslyd',
        deathSaves: 'Dødsrednings-integration',
        language: 'Sprog',
        showReady: 'Klar-besked ved start',
      },
      languages: {
        heading: 'Sprog',
        body: 'HealthColors taler disse sprog. Menuen, beskederne og dette handout bruger det sprog, der er valgt med **!aura set language <code>** eller One-Click-valget Language.',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Eget navn',
      },
      credits: {
        heading: 'Tak til',
        body: 'Oprindelig forfatter DXWarlock · 1.7.1-redigering af Surok · version 2 af MidNiteShadow7.',
        maintainer: 'Vedligeholdes af',
      },
    },
  };

  // HealthColors text in Dutch.

  var localeNl = {
    common: {
      yes: 'Ja',
      no: 'Nee',
      off: 'Uit',
      none: 'geen',
      on: 'aan',
      unnamedToken: '(naamloze token)',
      unnamed: '(naamloos)',
      any: '(elke)',
      missing: '(ontbreekt)',
      notFound: '(niet gevonden)',
      noneConfigured: '(niets ingesteld)',
      characterNotFound: '(personage niet gevonden)',
      unknownCharacter: 'Onbekend personage ({id})',
      fields: '{count} velden',
      tint: 'Tint',
      aura1: 'Aura 1',
      redX: 'Rode X',
    },
    welcome: {
      body: '**HealthColors {version}** is klaar. Het kleurt tokens naar gezondheid zodra hun HP verandert. Open het menu om de gezondheidsbalk, aura of tint te kiezen en in te stellen wie wat regelt naast DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** is klaar.',
      hint: 'Zet “{setting}” aan in het menu om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      hideReady: 'Verbergen bij laden',
      refreshAll: 'Alles vernieuwen',
      updateSelected: 'Selectie bijwerken',
      postSettings: 'Instellingen plaatsen',
      openHelp: 'Help openen',
      rebuildHelp: 'Help opnieuw maken',
      listFx: 'Effecten tonen',
      syncSelected: 'Selectie syncen',
      markers: 'Markeringen',
      heal: 'Genezing',
      hurt: 'Verwonding',
      dying: 'Stervend',
      stable: 'Stabiel',
      open: 'Openen',
    },
    tips: {
      updateSelected: 'De geselecteerde tokens nu opnieuw kleuren',
      refreshAll: 'Elke token op de pagina opnieuw kleuren',
      postSettings: 'Een alleen-lezen kopie van deze instellingen in de spelchat plaatsen',
      tint: 'Wisselen tussen de Aura 1-ring en de token-tint',
      perc: '0 = nooit, 100 = altijd',
      names: 'Ja = altijd tonen, Nee = altijd verbergen, Uit = de token-instelling laten zoals die is',
    },
    prompts: {
      healthBar: 'Gezondheidsbalk',
      palette: 'Palet',
      pcPercent: 'PC-percentage',
      npcPercent: 'NPC-percentage',
      setting: 'Instelling',
      radius: 'Straal in pagina-eenheden',
      shape: 'Vorm',
      opacity: 'Dekking % (1-100)',
      healFx: 'Genezingseffect (hexkleur of effectnaam of default)',
      hurtFx: 'Verwondingseffect (hexkleur of effectnaam of default)',
      deathSound: 'Jukebox-nummer of None',
      successFields: 'Succesvelden gescheiden door komma’s',
      failureFields: 'Mislukkingsvelden gescheiden door komma’s',
      dyingMarker: 'Stervend-markering',
      stableMarker: 'Stabiel-markering',
      colour: 'Kleur (6-cijferige hex)',
      language: 'Taal',
      ownerDeathSaves: 'Doodsreddingen en 0 HP-markeringen',
      ownerColours: 'Gezondheidskleuren',
      ownerEffects: 'Verwondings- en genezingseffecten',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors-instellingen',
      sections: {
        owners: 'Wie regelt wat',
        general: 'Algemeen',
        tracking: 'Volgen en markeringen',
        names: 'Naamplaatjes',
        aura: 'Aura 1-ring',
        fx: 'Effecten en geluid',
        deathSaves: 'Doodsredding-integratie',
        reference: 'Referentiewaarden (niet toegepast)',
      },
      rows: {
        enabled: 'Ingeschakeld',
        healthBar: 'Gezondheidsbalk',
        colourWith: 'Kleuren met',
        palette: 'Palet',
        showAtOrBelow: 'Tonen bij of onder HP %',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Niet-gekoppelde tokens volgen',
        trackPcNpc: 'PC’s / NPC’s volgen',
        deadPcNpc: 'Dood-markering PC’s / NPC’s',
        pcs: 'PC’s',
        npcs: 'NPC’s',
        gmSees: 'GM ziet',
        playersSee: 'Spelers zien',
        radius: 'Straal (eenheden)',
        shape: 'Vorm',
        opacity: 'Dekking %',
        lock: 'Vergrendelen voor spelers',
        fx: 'Genezings- / verwondings-FX',
        healFx: 'Genezingseffect',
        hurtFx: 'Verwondingseffect',
        deathSound: 'Doodsgeluid',
        fxList: 'Effectenlijst',
        successFields: 'Succesvelden',
        failureFields: 'Mislukkingsvelden',
        dyingStable: 'Stervend- / stabiel-markering',
        deadMarker: 'Dood-markering',
        tools: 'Hulpmiddelen',
        aura1Colour: 'Aura 1-kleur',
        aura2RadiusShape: 'Aura 2-straal / -vorm',
        aura2Colour: 'Aura 2-kleur',
        language: 'Taal',
        showReady: 'Klaar-bericht bij laden',
      },
      notes: {
        ownersShared: 'Gedeeld met DeathTracker: wijzig je ze hier, dan wijzigen ze daar ook.',
        ownersAlone: 'DeathTracker is niet geïnstalleerd, dus HealthColors regelt deze, tenzij ze op Uit staan.',
        tintOn: 'Tint-modus staat aan: deze gelden zodra je terugschakelt naar Aura 1.',
        deathSavesElsewhere:
          'Doodsreddingen en 0 HP-markeringen worden geregeld door {owner}, dus deze instellingen worden niet gebruikt.',
        sandbox:
          'Beacon-sheets hebben Mod Script Sandbox v{version} nodig voor live synchronisatie van doodsreddingen (dit spel: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Doodsreddingen en 0 HP-markeringen',
        colours: 'Gezondheidskleuren',
        effects: 'Verwondings- en genezingseffecten',
      },
      off: 'Uit',
      notInstalled: '{name} (niet geïnstalleerd)',
      usage: 'Gebruik **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Je moet GM zijn om dit commando te gebruiken.',
      unknown: 'Onbekende optie “{option}”. Typ **!aura** voor het menu.',
      updating: 'Tokens bijwerken…',
      barSet: 'Gezondheidsbalk ingesteld op {bar}. Elke token wordt vernieuwd…',
      barInvalid:
        'Ongeldige balk “{bar}”. Gebruik **!aura bar 1**, 2, 3 of 4 (balk 4 vereist dat Maximum Token Bubbles/Bars (maximaal aantal token-bubbels/-balken) op 4 staat).',
      handoutRebuilt: 'Help-handout opnieuw gemaakt.',
      handoutFailed: 'Kon de Help-handout niet maken. Bekijk de API-console.',
      stateReset: 'Alle instellingen staan weer op hun standaardwaarden.',
      notToken: 'Een script vroeg HealthColors iets bij te werken dat geen token is.',
      setUsage: 'Gebruik **!aura set <setting> <value>**. Instellingen: {settings}.',
      setUnknown: 'Onbekende instelling “{setting}”.',
      setDone: '{setting} is nu {value}.',
      setInvalid: 'Kan {setting} niet op “{value}” zetten. Gebruik: {allowed}. Het is nog steeds {current}.',
      languageSet: 'HealthColors spreekt nu {language}.',
      languageUnknown: 'Onbekende taal “{language}”. Gebruik een van deze codes: {codes}.',
    },
    refresh: {
      start: '{count} tokens vernieuwen…',
      done: 'Klaar met het vernieuwen van tokens.',
      selectFirst:
        'Selecteer eerst een of meer tokens en druk dan op **Selectie bijwerken** (of voer **!aura update** uit).',
      updated: '{count} token(s) bijgewerkt:',
    },
    install: {
      creatingHurt: 'Het standaard verwondingseffect (-DefaultHurt) wordt gemaakt.',
      creatingHeal: 'Het standaard genezingseffect (-DefaultHeal) wordt gemaakt.',
      resetAll: 'Alles gereset: standaardwaarden hersteld, standaardeffecten opnieuw gemaakt en elke token vernieuwd.',
    },
    oneClick: {
      title: 'One-Click-opties',
      none: 'One-Click-opties geladen: geen instellingen gewijzigd.',
      applied: 'One-Click-opties toegepast:',
    },
    fx: {
      unknownHeal:
        'Onbekend genezingseffect “{name}”. Gebruik een hexkleur (bijv. FDDC5C), een ingebouwd effect zoals glow-holy, of een eigen effectnaam of -id uit **!aura listfx**. “{current}” blijft behouden.',
      unknownHurt:
        'Onbekend verwondingseffect “{name}”. Gebruik een hexkleur (bijv. FF0000), een ingebouwd effect zoals explode-blood, of een eigen effectnaam of -id uit **!aura listfx**. “{current}” blijft behouden.',
      missingHeal:
        'Genezingseffect “{name}” is niet gevonden. Herstel het met **!aura heal <effect>** (zie **!aura listfx**); intussen speelt het standaard genezingseffect.',
      missingHurt:
        'Verwondingseffect “{name}” is niet gevonden. Herstel het met **!aura hurt <effect>** (zie **!aura listfx**); intussen speelt het standaard verwondingseffect.',
      missingUseHeal:
        'Genezingseffect “{name}” voor “{character}” is niet gevonden. Herstel het USEHEAL-attribuut van dat personage; intussen speelt het standaard genezingseffect.',
      missingUseBlood:
        'Verwondingseffect “{name}” voor “{character}” is niet gevonden. Herstel het USEBLOOD-attribuut van dat personage; intussen speelt het standaard verwondingseffect.',
      recreating: 'De standaard verwondings- en genezingseffecten worden opnieuw gemaakt.',
      list: {
        title: 'Genezings- en verwondingseffecten',
        current: 'Nu: genezing **{heal}**, verwonding **{hurt}**',
        colSet: 'Instellen',
        colName: 'Eigen effect',
        colId: 'Id',
        empty: 'Nog geen eigen effecten in dit spel (maak ze in het menu Effects).',
        builtin: 'Ingebouwde effecten heten type-kleur, bijvoorbeeld glow-holy of explode-blood.',
        types: 'Types: {list}',
        colours: 'Kleuren: {list}',
        howTo:
          'Stel er een in met **!aura heal <effect>** of **!aura hurt <effect>**; een 6-cijferige hexkleur kleurt in plaats daarvan het standaardeffect.',
      },
    },
    deathSaves: {
      enabled: 'Doodsredding-integratie staat aan. Doodsredding-markeringen volgen nu automatisch de bewaakte velden.',
      disabled: 'Doodsredding-integratie staat uit.',
      markerMissingDying:
        'Stervend-markering “{tag}” is geen markering in dit spel en wordt dus niet getoond. Voer **!aura deathsaves markers** uit voor de juiste tags en daarna **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Stabiel-markering “{tag}” is geen markering in dit spel en wordt dus niet getoond. Voer **!aura deathsaves markers** uit voor de juiste tags en daarna **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Doodsredding-integratie staat uit. Zet hem eerst aan met **!aura deathsaves on**.',
      handledBy:
        'Doodsreddingen worden geregeld door {owner}, niet door HealthColors. Wijzig dat met **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Selecteer tokens en voer dan **!aura deathsaves sync** uit.',
      syncQueued:
        'Doodsreddingsynchronisatie ingepland voor {synced} spelerspersonage(s). {npcs} NPC(’s) en {unlinked} niet-gekoppelde of ontbrekende selectie(s) overgeslagen.',
      successSet: 'Doodsredding-succesveld(en) ingesteld op “{fields}”.',
      failureSet: 'Doodsredding-mislukkingsveld(en) ingesteld op “{fields}”.',
      dyingDisabled: 'Stervend-markering uitgezet.',
      stableDisabled: 'Stabiel-markering uitgezet.',
      dyingSet: 'Stervend-markering ingesteld op “{tag}”.',
      stableSet: 'Stabiel-markering ingesteld op “{tag}”.',
      dyingSetMissing:
        'Stervend-markering ingesteld op “{tag}”, maar dat is geen markering in dit spel en wordt niet getoond. Voer **!aura deathsaves markers** uit om de exacte tag te vinden (eigen markeringen zien eruit als Name::id).',
      stableSetMissing:
        'Stabiel-markering ingesteld op “{tag}”, maar dat is geen markering in dit spel en wordt niet getoond. Voer **!aura deathsaves markers** uit om de exacte tag te vinden (eigen markeringen zien eruit als Name::id).',
      usage:
        'Doodsreddingen: gebruik on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync of debug.',
      markers: {
        title: 'Campagnemarkeringen',
        intro: 'Gebruik de knoppen om de **stervend**- of **stabiel**-markering in te stellen.',
        colMarker: 'Markering',
        colButtons: 'Instellen als',
        colTag: 'Tag',
        empty: 'Geen campagnemarkeringen gevonden.',
        noImage: '(geen)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: doodsreddingen worden niet als legacy-attributen opgeslagen (een Beacon-sheet zoals D&D 2024).',
        'HealthColors leest ze via de sheet-item-API, die alleen **live** waarden teruggeeft op **Mod Script Sandbox v{version}** of nieuwer.',
      ],
      beaconOld: [
        'Dit spel draait op **Mod Script Sandbox {sandbox}**, dus uitlezingen geven de standaardwaarden van de sheet (vaak allemaal 0) en de markeringen volgen de sheet NIET.',
        'Schakel om in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** en herstart dan. De opstartbanner van de API-console zou daarna **Sandbox [v1.5 …]** moeten tonen.',
      ],
      beaconUnknown: [
        'Deze sandbox heeft zijn versie niet gemeld, dus kijk naar de opstartbanner van de API-console:',
        '**Sandbox [v1.0 …]**: uitlezingen geven de standaardwaarden van de sheet (vaak allemaal 0) en de markeringen volgen de sheet NIET. Schakel om in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** en herstart dan.',
        '**Sandbox [v1.5 …]**: alles in orde; negeer deze melding.',
      ],
      beaconOnce: 'Eén keer per sandbox-start getoond. **!aura deathsaves debug** toont deze details voor elke token.',
      unknown: 'onbekend',
    },
    debug: {
      title: 'Doodsredding-debug',
      selectForDebug: 'Selecteer een token en voer dan **!aura deathsaves debug** uit.',
      token: 'Token',
      character: 'Personage',
      isPlayer: 'Spelerspersonage',
      bar: 'Gezondheidsbalk',
      barValue: '{bar}: waarde “{value}”, max “{max}”',
      on: 'Doodsredding-integratie aan',
      successFields: 'Succesvelden',
      failureFields: 'Mislukkingsvelden',
      resolved: 'Gelezen waarden',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Sheet-item-API (getSheetItem)',
      available: 'beschikbaar',
      notAvailable: 'niet beschikbaar',
      legacy: 'Legacy-attributen',
      legacyValue: '{total} in totaal; bewaakte velden opgeslagen als legacy-attributen: {hits}/{watched}',
      markersNow: 'Huidige markeringen',
      beaconOld:
        'Doodsreddingen zijn op deze sheet (Beacon) geen legacy-attributen en dit spel draait op Mod Script Sandbox {sandbox}. Live uitlezen vereist v{version}: op v1.0 worden de waarden als standaardwaarden van de sheet gelezen en volgen de markeringen de sheet niet.',
      beaconUnknown:
        'Doodsreddingen zijn op deze sheet (Beacon) geen legacy-attributen. Live uitlezen vereist Mod Script Sandbox v{version}; deze sandbox heeft zijn versie niet gemeld, dus kijk naar de opstartbanner van de API-console.',
      beaconOk:
        'Doodsreddingen zijn op deze sheet (Beacon) geen legacy-attributen; ze worden live gelezen via de sheet-item-API.',
      attrs: {
        selectFirst: 'Selecteer een token en voer dan **!aura deathsaves attrs [filter]** uit.',
        notLinked: 'De geselecteerde token is niet aan een personage gekoppeld.',
        none: 'Geen legacy-attributen op “{character}” die overeenkomen met “{filter}”. Beacon-sheets (zoals D&D 2024) bewaren veel velden buiten de legacy-attributen, dus die verschijnen hier niet.',
        header: '{character}: {count} attribu(u)t(en) die overeenkomen met “{filter}”',
      },
      watch: {
        selectFirst: 'Selecteer tokens en voer dan **!aura deathsaves watch** uit (of watch reset of watch off).',
        noFields: 'Geen doodsreddingvelden om te bewaken. Stel eerst de succes- en mislukkingsvelden in.',
        disabled: 'Live bewaking van doodsreddingen uitgezet voor {character}.',
        enabled: '{character}: live bewaking aan; beginwaarden vastgelegd ({summary}).',
        reset: '{character}: beginwaarden opnieuw vastgelegd ({summary}).',
        noChange: '{character}: live bewaking aan, niets veranderd ({summary}).',
        statusTitle: 'Doodsreddingbewaking',
        configured: 'Bewaakte velden',
        active: 'Bewaakte personages',
        noneActive: 'Er worden geen personages bewaakt.',
        newValue: '{field}: nieuwe waarde “{value}”',
        registered: '{field}: nu aanwezig als “{value}”',
        gone: '{field}: niet meer aanwezig',
        cleared: '{field}: waarde gewist (was “{value}”)',
        changed: '{field}: “{from}” → “{to}”',
      },
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal voor menu’s, berichten en de Help-handout.',
      },
      showReadyMessage: {
        label: 'Klaar-bericht tonen bij laden',
        desc: 'Fluistert de GM elke keer dat de API-sandbox start een korte kaart toe met de knoppen Menu en Help.',
      },
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Help en naslag',
      overview: {
        heading: 'Overzicht',
        body: 'HealthColors kleurt elke token naar zijn gezondheid, zodat iedereen in één oogopslag ziet hoe gewond hij is. In **aura-modus** tekent het een Aura 1-gezondheidsring; in **tint-modus** kleurt het de hele token. Kleuren lopen van gezond naar gewond langs het gekozen palet, worden zwart bij 0 HP en blauw boven max HP. Typ **!aura** voor het instellingenmenu. Deze handout is alleen voor de GM en wordt opnieuw gemaakt telkens als het script laadt of een instelling verandert.',
      },
      commands: {
        heading: 'Commando’s',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
        sections: {
          general: 'Algemeen',
          owners: 'Wie regelt wat (gedeeld met DeathTracker)',
          health: 'Gezondheid volgen',
          aura: 'Aura 1-gezondheidsring (aura-modus)',
          reference: 'Referentiewaarden (niet toegepast op tokens)',
          names: 'Naamplaatjes',
          fx: 'Effecten en geluid',
          deathSaves: 'Doodsredding-integratie (optioneel, alleen PC’s)',
        },
        menu: 'Open het instellingenmenu voor de GM.',
        settings: 'Plaats een alleen-lezen kopie van de instellingen in de spelchat.',
        handout: 'Maak deze Help-handout opnieuw.',
        onOff:
          'Zet HealthColors aan of uit voor het hele spel. Uit haalt de aura of tint van HealthColors van elke token; aan zet de gezondheidskleuren terug.',
        forceall:
          'Kleur elke token op de laag Objects opnieuw. Als HealthColors uit staat, haalt het in plaats daarvan zijn kleuren eraf.',
        update: 'Kleur alleen de geselecteerde tokens opnieuw.',
        reset: 'Zet alle instellingen terug op hun standaardwaarden.',
        resetAll: 'Herstel de standaardwaarden, maak de standaardeffecten opnieuw en vernieuw elke token.',
        set: 'Wijzig een instelling, zoals language of showReadyMessage.',
        ownerDeathSaves: 'Wie doodsreddingen volgt en de stervend-, stabiel- en dood-markeringen zet.',
        ownerColours: 'Wie tokens naar gezondheid kleurt (aura of tint).',
        ownerEffects: 'Wie de verwondings- en genezingseffecten afspeelt.',
        bar: 'Kies de tokenbalk die de HP bevat. Balk 4 vereist dat Maximum Token Bubbles/Bars (maximaal aantal token-bubbels/-balken) op 4 staat.',
        tint: 'Wissel tussen Aura 1-modus en tint-modus.',
        palette: 'Kies het palet voor gezondheidskleuren.',
        perc: 'HP % waarop of waaronder de kleur verschijnt: 0 = nooit, 100 = altijd.',
        pcNpc: 'Volg de gezondheid op tokens van spelerspersonages of NPC’s.',
        dead: 'Voeg de dood-markering (Rode X) toe aan NPC’s of PC’s op 0 HP.',
        oneoff: 'Volg ook tokens die niet aan een personage gekoppeld zijn.',
        size: 'Straal van de ring in pagina-eenheden (meestal voet) buiten de rand van de token. Standaard 0,35.',
        a1shape:
          'Vorm van de ring: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border of Hex Border.',
        opacity: 'Dekking van de ring in procenten. 100 = volledig dekkend.',
        lock: 'Voorkom (of sta toe) dat besturende spelers Aura 1 bewerken.',
        a1tint: 'Referentie voor Aura 1-kleur (aura-modus kleurt de ring naar gezondheid).',
        a2size: 'Referentie voor Aura 2-straal.',
        a2shape: 'Referentie voor Aura 2-vorm (een van de zes Roll20-vormen).',
        a2tint: 'Referentie voor Aura 2-kleur.',
        gmpc: 'GM ziet naamplaatjes van PC’s: Ja = altijd, Nee = nooit, Uit = laat de Roll20-instelling zoals die is.',
        gmnpc: 'GM ziet naamplaatjes van NPC’s.',
        pcpc: 'Spelers zien naamplaatjes van PC’s.',
        pcnpc: 'Spelers zien naamplaatjes van NPC’s.',
        fx: 'Zet de deeltjeseffecten voor genezing en verwonding aan of uit.',
        heal: 'Genezingseffect: een hexkleur, een ingebouwd effect (glow-holy), een eigen effectnaam of -id, of default.',
        hurt: 'Verwondingseffect: dezelfde soorten als bij genezing (bijv. explode-blood).',
        listfx: 'Toon eigen effecten met de knoppen Genezing en Verwonding, plus de namen van de ingebouwde effecten.',
        resetFx: 'Maak de eigen effecten -DefaultHeal en -DefaultHurt opnieuw.',
        deadfx:
          'Jukebox-nummer(s) dat speelt als een token sterft (scheid met komma’s voor een willekeurig nummer), of None.',
        dsOnOff: 'Zet Doodsredding-integratie aan of uit.',
        dsSuccess: 'Naam/namen van succesvelden.',
        dsFailure: 'Naam/namen van mislukkingsvelden.',
        dsDying: 'Markering voor een stervende PC (standaard skull).',
        dsStable: 'Markering voor een stabiele PC (standaard green).',
        dsMarkers: 'Toon de statusmarkering-tags van het spel.',
        dsSync: 'Controleer nu opnieuw de doodsredding-markeringen van de geselecteerde tokens.',
        dsDebug: 'Diagnoserapport voor de geselecteerde tokens.',
        dsWatch: 'Debug-bewaker voor de bewaakte velden.',
        dsWatchStatus: 'Debug: toon de bewaakte velden en personages.',
        dsAttrs: 'Debug: toon de legacy-attributen van het geselecteerde personage.',
      },
      shapes: {
        heading: 'Auravormen en uiterlijk',
        intro: 'In aura-modus beheert HealthColors Aura 1 op elke gekleurde token en stelt het in:',
        colSetting: 'Instelling',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
        radius: 'Straal',
        radiusDesc: 'Pagina-eenheden buiten de rand van de token (voet op een standaard 5 ft-raster).',
        shape: 'Vorm',
        shapeDesc:
          '**Auto** = Hex op pagina’s met een zeshoekraster als de straal minstens één rastervak is, anders Circle. **Auto Border** = de omlijnde versies. **Keep** = de vorm van de token nooit wijzigen. Of kies Circle, Square, Hex, Circle Border, Square Border of Hex Border. Randvormen tekenen een omlijning zonder de token zelf in te kleuren. Vormen van twee woorden kun je met of zonder spatie typen.',
        opacity: 'Dekking',
        opacityDesc: 'Onder 100 schijnt de kaart door de ring heen.',
        lock: 'Spelervergrendeling',
        lockDesc: 'Voorkomt dat besturende spelers Aura 1 bewerken zolang HealthColors die beheert.',
        after:
          'Als je een van deze wijzigt, wordt elke token meteen vernieuwd. Handmatige wijzigingen aan Aura 1 in aura-modus worden teruggezet zodra de HP verandert of de token wordt opgeslagen (gebruik Vorm **Keep** om vormen zelf te beheren). Overschakelen naar tint-modus wist Aura 1, zet de vorm terug op Circle (tenzij Keep) en laat spelers hem weer bewerken. HealthColors raakt Aura 2 nooit aan. Overschakelen naar aura-modus wist de tint die HealthColors had ingesteld; daarna laat het de tint van de token met rust, zodat een tint van jou of een andere Mod blijft staan.',
      },
      palettes: {
        heading: 'Kleurpaletten',
        intro:
          'Kies met **!aura palette <name>**; elke token wordt meteen vernieuwd. Kleuren lopen vloeiend van Hoog (100 % HP) via Midden (50 %) naar Laag (net boven 0).',
        colPalette: 'Palet',
        colHigh: 'Hoog (100 %)',
        colMid: 'Midden (50 %)',
        colLow: 'Laag (bijna 0)',
        colDead: 'Dood (0 HP)',
        inUse: '(in gebruik)',
        above: 'Boven max HP (tijdelijke HP) is de kleur altijd blauw:',
      },
      attributes: {
        heading: 'Attribuutnaslag',
        intro:
          'HealthColors voegt deze attributen toe aan een personage de eerste keer dat het dat personage verwerkt (USECOLOR als **YES**, de andere als **DEFAULT**). Bewerk ze op het tabblad Attributes and Abilities om één personage af te laten wijken van de globale instellingen.',
        colAttribute: 'Attribuut',
        colControls: 'Bepaalt',
        colValues: 'Waarden',
        useColor: 'Gezondheidskleur',
        useColorValues: 'YES = dit personage naar gezondheid kleuren · NO = zijn tokens nooit kleuren.',
        useBlood: 'Verwondingseffect',
        useBloodValues:
          'DEFAULT = globaal verwondingseffect · OFF of NO = helemaal geen HealthColors-effecten voor dit personage · een hexkleur · een of meer effectnamen (ingebouwd of eigen), gescheiden door komma’s.',
        useHeal: 'Genezingseffect',
        useHealValues:
          'DEFAULT = globaal genezingseffect · OFF of NO = geen genezingseffect voor dit personage · een hexkleur · een of meer effectnamen, gescheiden door komma’s.',
        after:
          'Een lijst zoals splatter-blood, Bone Shards speelt elk item af. Een eigen effect dat niet meer bestaat valt terug op het standaardeffect, en de GM krijgt één keer een melding.',
      },
      integrations: {
        heading: 'Optionele integraties',
        detected: '(gevonden)',
        notInstalled: '(niet geïnstalleerd)',
        on: '(aan)',
        off: '(uit)',
        deathSaves: 'Doodsredding-integratie',
        deathSavesBody:
          'Standaard uit; zet hem aan met **!aura deathsaves on**. Voor spelerspersonages op 0 HP toont hij **stervend** (standaard skull), **stabiel** na 3 successen (standaard green) en **dood** na 3 mislukkingen (Rode X), en volgt hij automatisch de bewaakte doodsreddingvelden. NPC’s houden de gewone dood-markering. Regels in volgorde: 3 of meer mislukkingen = dood, anders 3 of meer successen = stabiel, anders stervend. Genezing boven 0 HP wist de markeringen.',
        deathSavesFields:
          'Bewaakte velden: succes {success}, mislukking {failure}. Voor een eigen markering zoals Unconscious haal je de exacte tag uit **!aura deathsaves markers**. D&D 2024-sheets (Beacon) hebben Mod Script Sandbox v{version} nodig (Game Settings → Mod Scripts). Dit spel: {sandbox}.',
        tokenMod:
          'Als TokenMod is geïnstalleerd, luistert HealthColors naar de tokenwijzigingen daarvan, dus HP die met !token-mod wordt ingesteld, werkt kleuren, markeringen en effecten bij zoals een handmatige bewerking.',
        smartAoe:
          'Als SmartAoE is geïnstalleerd, luistert HealthColors naar de tokenwijzigingen daarvan, dus gebiedsschade en -genezing kleuren tokens opnieuw en werken dood-markeringen bij. Als een AoE een zeroHPmarker heeft ingesteld, wordt de markering van SmartAoE gebruikt: HealthColors voegt geen dood- (of stervend-) markering toe aan een token op 0 HP die al een SmartAoE 0 HP-markering draagt. Het doodsgeluid speelt nog steeds.',
        deathTracker:
          'HealthColors en DeathTracker 1.0 of nieuwer kunnen allebei doodsreddingen volgen met de stervend-, stabiel- en dood-markeringen, tokens naar gezondheid kleuren en verwondings- en genezingseffecten afspelen. Wie regelt wat in het menu kiest HealthColors, DeathTracker of Uit voor elk onderdeel, en de instellingen van DeathTracker tonen dezelfde keuze: wijzig je het in een van beide Mods, dan wijzigt het voor allebei. In het begin regelt DeathTracker de doodsreddingen en HealthColors de kleuren en effecten; zonder DeathTracker regelt HealthColors alle drie. Het doodsgeluid en de naamplaatjes zijn altijd van HealthColors, en de bebloed-markering altijd van DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr en andere attribuutscripts',
        attributeScriptsBody:
          'Scripts die het HP-attribuut wijzigen in plaats van de tokenbalk worden opgepikt door de attribuutluisteraar; er hoeft niets ingesteld te worden.',
        oneClick: 'One-Click-installatieopties',
        oneClickBody:
          'Elke instelling kan vooraf worden ingesteld in het One-Click-installatievenster. Waarden worden toegepast bij de eerste start en telkens als het venster wordt opgeslagen; !aura-wijzigingen in het spel blijven tussen het opslaan behouden.',
        api: 'Script-API',
        apiBody:
          'Andere scripts kunnen HealthColors vragen een token opnieuw te kleuren met HealthColors.update(token, prev), waarbij prev de vorige waarden van de token zijn (of niets).',
      },
      tips: {
        heading: 'Tips en probleemoplossing',
        items: [
          '**Zichtbaarheid van de aura:** de straal van de ring is in pagina-eenheden vanaf de rand van de token. De standaardwaarde 0,35 kan subtiel ogen; verhoog hem (bijv. 3) of gebruik een randvorm voor een opvallendere ring.',
          '**Handmatige wijzigingen:** in aura-modus worden handmatige wijzigingen aan de kleur, straal of vorm van Aura 1 teruggezet zodra de HP verandert of de token wordt opgeslagen. Gebruik Vorm Keep om vormen zelf te beheren, of tint-modus om Aura 1 vrij te houden.',
          '**Auto-vorm:** Auto gebruikt Hex op pagina’s met een zeshoekraster (verticaal of horizontaal) zodra de straal minstens één rastervak is (bijv. 5 ft), en anders Circle. Roll20 tekent zeshoekige en vierkante aura’s in hele rastervakken, dus een kleine straal toont met die vormen weinig of niets.',
          '**Bijgewerkt vanaf 2.3 of ouder:** als de vorm van Aura 1 Keep toont, is de oude standaard Circle omgezet zodat bestaande vormen niet veranderden. Kies Auto of een andere vorm om HealthColors die te laten beheren.',
          '**Paletwijzigingen:** het wijzigen van palet, straal, vorm, dekking of spelervergrendeling vernieuwt meteen elke token.',
          '**Losse tokens:** zet Niet-gekoppelde tokens volgen aan om tokens te kleuren die niet aan een personage gekoppeld zijn.',
          '**Ontbrekende max HP:** een token zonder max in de gezondheidsbalk blijft ongekleurd tot er een max is ingesteld.',
          '**Balk 4:** balk 4 werkt alleen als Game Settings → Maximum Token Bubbles/Bars (maximaal aantal token-bubbels/-balken) op 4 staat.',
          '**“Effect … is niet gevonden”:** een eigen effect dat je hebt gekozen (het globale genezings- of verwondingseffect, of de USEBLOOD of USEHEAL van een personage) bestaat niet meer. Voer !aura listfx uit en kies een geldig effect; intussen speelt het standaardeffect.',
          '**Effectkleuren kloppen niet:** sommige combinaties van sandbox en browser tekenen effectkleuren onnauwkeurig. HealthColors werkt zijn standaardeffecten bij en roept ze aan via id om de kleuren stabiel te houden; !aura reset-fx maakt ze opnieuw.',
          '**Doodsredding-markeringen worden niet bijgewerkt:** zet het spel bij D&D 2024-sheets op Mod Script Sandbox v1.5. Gebruik !aura deathsaves debug op de token, en !aura deathsaves sync om opnieuw te controleren.',
          '**Deze handout:** wordt opnieuw gemaakt als het script laadt en na elke wijziging van een instelling. Voer !aura handout uit als hij zoek is.',
        ],
      },
      current: {
        heading: 'Huidige instellingen',
        colSetting: 'Instelling',
        colValue: 'Waarde',
        enabled: 'Ingeschakeld',
        healthBar: 'Gezondheidsbalk',
        mode: 'Modus',
        palette: 'Palet',
        perc: 'Tonen bij of onder HP % (PC / NPC)',
        track: 'PC’s / NPC’s volgen',
        dead: 'Dood-markering op PC’s / NPC’s',
        radius: 'Aura 1-straal (eenheden)',
        shape: 'Aura 1-vorm',
        opacity: 'Aura 1-dekking %',
        lock: 'Aura 1 vergrendelen (spelers)',
        oneOff: 'Niet-gekoppelde tokens volgen',
        fx: 'Genezings- / verwondingseffecten',
        deathSound: 'Doodsgeluid',
        deathSaves: 'Doodsredding-integratie',
        language: 'Taal',
        showReady: 'Klaar-bericht bij laden',
      },
      languages: {
        heading: 'Talen',
        body: 'HealthColors spreekt deze talen. Het menu, de berichten en deze handout gebruiken de taal die is gekozen met **!aura set language <code>** of de One-Click-optie Language.',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Eigen naam',
      },
      credits: {
        heading: 'Met dank aan',
        body: 'Oorspronkelijke auteur DXWarlock · 1.7.1-bewerking door Surok · versie 2 door MidNiteShadow7.',
        maintainer: 'Onderhouden door',
      },
    },
  };

  // HealthColors text in English: the source for every other language.
  // {name} placeholders, **bold** marks, !aura commands and --flags must stay as they are.
  // prompts.* are Roll20 query labels: no | , { or } in them.

  var localeEnUS = {
    common: {
      yes: 'Yes',
      no: 'No',
      off: 'Off',
      none: 'none',
      on: 'on',
      unnamedToken: '(unnamed token)',
      unnamed: '(unnamed)',
      any: '(any)',
      missing: '(missing)',
      notFound: '(not found)',
      noneConfigured: '(none configured)',
      characterNotFound: '(character not found)',
      unknownCharacter: 'Unknown character ({id})',
      fields: '{count} fields',
      tint: 'Tint',
      aura1: 'Aura 1',
      redX: 'Red X',
    },
    welcome: {
      body: '**HealthColors {version}** is ready. It colours tokens by health as their HP changes. Open the menu to choose the health bar, aura or tint and who handles what with DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in the menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      hideReady: 'Hide at load',
      refreshAll: 'Refresh All',
      updateSelected: 'Update Selected',
      postSettings: 'Post Settings',
      openHelp: 'Open Help',
      rebuildHelp: 'Rebuild Help',
      listFx: 'List FX',
      syncSelected: 'Sync Selected',
      markers: 'Markers',
      heal: 'Heal',
      hurt: 'Hurt',
      dying: 'Dying',
      stable: 'Stable',
      open: 'Open',
    },
    tips: {
      updateSelected: 'Re-colour the selected tokens now',
      refreshAll: 'Re-colour every token on the page',
      postSettings: 'Post a read-only copy of these settings to game chat',
      tint: 'Switch between the Aura 1 ring and the token tint',
      perc: '0 = never, 100 = always',
      names: 'Yes = always show, No = always hide, Off = leave the token setting alone',
    },
    prompts: {
      healthBar: 'Health bar',
      palette: 'Palette',
      pcPercent: 'PC percent',
      npcPercent: 'NPC percent',
      setting: 'Setting',
      radius: 'Radius in page units',
      shape: 'Shape',
      opacity: 'Opacity % (1-100)',
      healFx: 'Heal effect (hex colour or effect name or default)',
      hurtFx: 'Hurt effect (hex colour or effect name or default)',
      deathSound: 'Jukebox track or None',
      successFields: 'Success fields separated by commas',
      failureFields: 'Failure fields separated by commas',
      dyingMarker: 'Dying marker',
      stableMarker: 'Stable marker',
      colour: 'Colour (6-digit hex)',
      language: 'Language',
      ownerDeathSaves: 'Death saves and 0 HP markers',
      ownerColours: 'Health colours',
      ownerEffects: 'Hurt and heal effects',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors settings',
      sections: {
        owners: 'Who handles what',
        general: 'General',
        tracking: 'Tracking and markers',
        names: 'Nameplates',
        aura: 'Aura 1 ring',
        fx: 'Effects and sound',
        deathSaves: 'Death Save Integration',
        reference: 'Reference values (not applied)',
      },
      rows: {
        enabled: 'Enabled',
        healthBar: 'Health bar',
        colourWith: 'Colour with',
        palette: 'Palette',
        showAtOrBelow: 'Show at or below HP %',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Track unlinked tokens',
        trackPcNpc: 'Track PCs / NPCs',
        deadPcNpc: 'Dead marker PCs / NPCs',
        pcs: 'PCs',
        npcs: 'NPCs',
        gmSees: 'GM sees',
        playersSee: 'Players see',
        radius: 'Radius (units)',
        shape: 'Shape',
        opacity: 'Opacity %',
        lock: 'Lock for players',
        fx: 'Heal / hurt FX',
        healFx: 'Heal effect',
        hurtFx: 'Hurt effect',
        deathSound: 'Death sound',
        fxList: 'Effect list',
        successFields: 'Success fields',
        failureFields: 'Failure fields',
        dyingStable: 'Dying / stable marker',
        deadMarker: 'Dead marker',
        tools: 'Tools',
        aura1Colour: 'Aura 1 colour',
        aura2RadiusShape: 'Aura 2 radius / shape',
        aura2Colour: 'Aura 2 colour',
        language: 'Language',
        showReady: 'Ready message at load',
      },
      notes: {
        ownersShared: 'Shared with DeathTracker: changing these here changes them there too.',
        ownersAlone: 'DeathTracker is not installed, so HealthColors handles these unless set to Off.',
        tintOn: 'Tint mode is on: these apply when you switch back to Aura 1.',
        deathSavesElsewhere: 'Death saves and 0 HP markers are handled by {owner}, so these settings are not used.',
        sandbox: 'Beacon sheets need Mod Script Sandbox v{version} for live death-save syncing (this game: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Death saves and 0 HP markers',
        colours: 'Health colours',
        effects: 'Hurt and heal effects',
      },
      off: 'Off',
      notInstalled: '{name} (not installed)',
      usage: 'Use **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'You must be a GM to use this command.',
      unknown: 'Unknown option "{option}". Type **!aura** for the menu.',
      updating: 'Updating tokens…',
      barSet: 'Health bar set to {bar}. Refreshing every token…',
      barInvalid:
        'Invalid bar "{bar}". Use **!aura bar 1**, 2, 3 or 4 (bar 4 needs Maximum Token Bubbles/Bars set to 4).',
      handoutRebuilt: 'Help handout rebuilt.',
      handoutFailed: 'Could not create the Help handout. See the API console.',
      stateReset: 'All settings are back to their defaults.',
      notToken: 'A script asked HealthColors to update something that is not a token.',
      setUsage: 'Use **!aura set <setting> <value>**. Settings: {settings}.',
      setUnknown: 'Unknown setting "{setting}".',
      setDone: '{setting} is now {value}.',
      setInvalid: 'Cannot set {setting} to "{value}". Use: {allowed}. It is still {current}.',
      languageSet: 'HealthColors now speaks {language}.',
      languageUnknown: 'Unknown language "{language}". Use one of these codes: {codes}.',
    },
    refresh: {
      start: 'Refreshing {count} tokens…',
      done: 'Finished refreshing tokens.',
      selectFirst: 'Select one or more tokens first, then press **Update Selected** (or run **!aura update**).',
      updated: 'Updated {count} token(s):',
    },
    install: {
      creatingHurt: 'Creating the default hurt effect (-DefaultHurt).',
      creatingHeal: 'Creating the default heal effect (-DefaultHeal).',
      resetAll: 'Reset all: defaults restored, default effects rebuilt and every token refreshed.',
    },
    oneClick: {
      title: 'One-Click options',
      none: 'One-Click options loaded: no settings changed.',
      applied: 'Applied One-Click options:',
    },
    fx: {
      unknownHeal:
        'Unknown heal effect "{name}". Use a hex colour (e.g. FDDC5C), a built-in effect such as glow-holy, or a custom effect name or id from **!aura listfx**. Keeping "{current}".',
      unknownHurt:
        'Unknown hurt effect "{name}". Use a hex colour (e.g. FF0000), a built-in effect such as explode-blood, or a custom effect name or id from **!aura listfx**. Keeping "{current}".',
      missingHeal:
        'Heal effect "{name}" was not found. Fix it with **!aura heal <effect>** (see **!aura listfx**); the default heal effect plays instead.',
      missingHurt:
        'Hurt effect "{name}" was not found. Fix it with **!aura hurt <effect>** (see **!aura listfx**); the default hurt effect plays instead.',
      missingUseHeal:
        'Heal effect "{name}" for "{character}" was not found. Fix the USEHEAL attribute on that character; the default heal effect plays instead.',
      missingUseBlood:
        'Hurt effect "{name}" for "{character}" was not found. Fix the USEBLOOD attribute on that character; the default hurt effect plays instead.',
      recreating: 'Recreating the default hurt and heal effects.',
      list: {
        title: 'Heal and hurt effects',
        current: 'Now: heal **{heal}**, hurt **{hurt}**',
        colSet: 'Set',
        colName: 'Custom effect',
        colId: 'Id',
        empty: 'No custom effects in this game yet (make them in the Effects menu).',
        builtin: 'Built-in effects are named type-colour, for example glow-holy or explode-blood.',
        types: 'Types: {list}',
        colours: 'Colours: {list}',
        howTo:
          'Set one with **!aura heal <effect>** or **!aura hurt <effect>**; a 6-digit hex colour recolours the default burst instead.',
      },
    },
    deathSaves: {
      enabled: 'Death Save Integration is on. Death-save markers now follow the watched fields automatically.',
      disabled: 'Death Save Integration is off.',
      markerMissingDying:
        'Dying marker "{tag}" is not a marker in this game, so it will not show. Run **!aura deathsaves markers** for the right tags, then **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Stable marker "{tag}" is not a marker in this game, so it will not show. Run **!aura deathsaves markers** for the right tags, then **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Death Save Integration is off. Turn it on first with **!aura deathsaves on**.',
      handledBy:
        'Death saves are handled by {owner}, not HealthColors. Change it with **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Select tokens, then run **!aura deathsaves sync**.',
      syncQueued:
        'Death-save sync queued for {synced} player character(s). Skipped {npcs} NPC(s) and {unlinked} unlinked or missing selection(s).',
      successSet: 'Death-save success field(s) set to "{fields}".',
      failureSet: 'Death-save failure field(s) set to "{fields}".',
      dyingDisabled: 'Dying marker turned off.',
      stableDisabled: 'Stable marker turned off.',
      dyingSet: 'Dying marker set to "{tag}".',
      stableSet: 'Stable marker set to "{tag}".',
      dyingSetMissing:
        'Dying marker set to "{tag}", but it is not a marker in this game and will not show. Run **!aura deathsaves markers** to find the exact tag (custom markers look like Name::id).',
      stableSetMissing:
        'Stable marker set to "{tag}", but it is not a marker in this game and will not show. Run **!aura deathsaves markers** to find the exact tag (custom markers look like Name::id).',
      usage:
        'Death saves: use on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync or debug.',
      markers: {
        title: 'Campaign markers',
        intro: 'Use the buttons to set the **dying** or **stable** marker.',
        colMarker: 'Marker',
        colButtons: 'Set as',
        colTag: 'Tag',
        empty: 'No campaign markers found.',
        noImage: '(none)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: death saves are not stored as legacy attributes (a Beacon sheet such as D&D 2024).',
        'HealthColors reads them through the sheet-item API, which only returns **live** values on **Mod Script Sandbox v{version}** or later.',
      ],
      beaconOld: [
        'This game runs **Mod Script Sandbox {sandbox}**, so reads return sheet defaults (often all 0) and the markers will NOT follow the sheet.',
        'Switch in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, then Restart. The API console start-up banner should then read **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'This sandbox did not report its version, so check the API console start-up banner:',
        '**Sandbox [v1.0 …]**: reads return sheet defaults (often all 0) and the markers will NOT follow the sheet. Switch in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, then Restart.',
        '**Sandbox [v1.5 …]**: you are set; ignore this notice.',
      ],
      beaconOnce: 'Shown once per sandbox start. **!aura deathsaves debug** shows these details for each token.',
      unknown: 'unknown',
    },
    debug: {
      title: 'Death-save debug',
      selectForDebug: 'Select a token, then run **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Character',
      isPlayer: 'Player character',
      bar: 'Health bar',
      barValue: '{bar}: value "{value}", max "{max}"',
      on: 'Death Save Integration on',
      successFields: 'Success fields',
      failureFields: 'Failure fields',
      resolved: 'Values read',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Sheet-item API (getSheetItem)',
      available: 'available',
      notAvailable: 'not available',
      legacy: 'Legacy attributes',
      legacyValue: '{total} in all; watched fields stored as legacy attributes: {hits}/{watched}',
      markersNow: 'Markers now',
      beaconOld:
        'Death saves are not legacy attributes on this sheet (Beacon) and this game runs Mod Script Sandbox {sandbox}. Live reading needs v{version}: on v1.0 the values read as sheet defaults and the markers will not follow the sheet.',
      beaconUnknown:
        'Death saves are not legacy attributes on this sheet (Beacon). Live reading needs Mod Script Sandbox v{version}; this sandbox did not report its version, so check the API console start-up banner.',
      beaconOk:
        'Death saves are not legacy attributes on this sheet (Beacon); they are read live through the sheet-item API.',
      attrs: {
        selectFirst: 'Select a token, then run **!aura deathsaves attrs [filter]**.',
        notLinked: 'The selected token is not linked to a character.',
        none: 'No legacy attributes on "{character}" matching "{filter}". Beacon sheets (such as D&D 2024) keep many fields outside the legacy attributes, so they do not appear here.',
        header: '{character}: {count} attribute(s) matching "{filter}"',
      },
      watch: {
        selectFirst: 'Select tokens, then run **!aura deathsaves watch** (or watch reset or watch off).',
        noFields: 'No death-save fields to watch. Set the success and failure fields first.',
        disabled: 'Live death-save watch turned off for {character}.',
        enabled: '{character}: live watch on; starting values recorded ({summary}).',
        reset: '{character}: starting values recorded again ({summary}).',
        noChange: '{character}: live watch on, nothing changed ({summary}).',
        statusTitle: 'Death-save watch',
        configured: 'Watched fields',
        active: 'Characters watched',
        noneActive: 'No characters are being watched.',
        newValue: '{field}: new value "{value}"',
        registered: '{field}: now present as "{value}"',
        gone: '{field}: no longer present',
        cleared: '{field}: value cleared (was "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'Language for menus, messages and the Help handout.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu and Help buttons each time the API sandbox starts.',
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Help and reference',
      overview: {
        heading: 'Overview',
        body: 'HealthColors colours each token by its health so everyone can see how hurt it is at a glance. In **aura mode** it draws an Aura 1 health ring; in **tint mode** it tints the whole token. Colours move from healthy to hurt along the chosen palette, turn black at 0 HP and blue above max HP. Type **!aura** for the settings menu. This handout is for the GM only and is rebuilt every time the script loads or a setting changes.',
      },
      commands: {
        heading: 'Commands',
        colCommand: 'Command',
        colDesc: 'What it does',
        sections: {
          general: 'General',
          owners: 'Who handles what (shared with DeathTracker)',
          health: 'Health tracking',
          aura: 'Aura 1 health ring (aura mode)',
          reference: 'Reference values (not applied to tokens)',
          names: 'Nameplates',
          fx: 'Effects and sound',
          deathSaves: 'Death Save Integration (optional, PCs only)',
        },
        menu: 'Open the GM settings menu.',
        settings: 'Post a read-only copy of the settings to game chat.',
        handout: 'Rebuild this Help handout.',
        onOff:
          'Turn HealthColors on or off for the whole game. Off takes its aura or tint off every token; on puts the health colours back.',
        forceall:
          'Re-colour every token on the Objects layer. While HealthColors is off, it takes its colours off them instead.',
        update: 'Re-colour the selected tokens only.',
        reset: 'Reset all settings to their defaults.',
        resetAll: 'Restore the defaults, rebuild the default effects and refresh every token.',
        set: 'Change a setting, such as language or showReadyMessage.',
        ownerDeathSaves: 'Who tracks death saves and sets the dying, stable and dead markers.',
        ownerColours: 'Who colours tokens by health (aura or tint).',
        ownerEffects: 'Who plays the hurt and heal effects.',
        bar: 'Choose the token bar that holds HP. Bar 4 needs Maximum Token Bubbles/Bars set to 4.',
        tint: 'Switch between Aura 1 mode and tint mode.',
        palette: 'Choose the health colour palette.',
        perc: 'HP % at or below which the colour shows: 0 = never, 100 = always.',
        pcNpc: 'Track health on player-character or NPC tokens.',
        dead: 'Add the dead (Red X) marker to NPCs or PCs at 0 HP.',
        oneoff: 'Also track tokens that are not linked to a character.',
        size: 'Ring radius in page units (usually feet) beyond the token edge. Default 0.35.',
        a1shape:
          'Ring shape: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border or Hex Border.',
        opacity: 'Ring opacity in percent. 100 = solid.',
        lock: 'Stop (or allow) controlling players editing Aura 1.',
        a1tint: 'Aura 1 colour reference (aura mode colours the ring by health).',
        a2size: 'Aura 2 radius reference.',
        a2shape: 'Aura 2 shape reference (any of the six Roll20 shapes).',
        a2tint: 'Aura 2 colour reference.',
        gmpc: 'GM sees PC nameplates: Yes = always, No = never, Off = leave the Roll20 setting.',
        gmnpc: 'GM sees NPC nameplates.',
        pcpc: 'Players see PC nameplates.',
        pcnpc: 'Players see NPC nameplates.',
        fx: 'Turn the heal and hurt particle effects on or off.',
        heal: 'Heal effect: a hex colour, a built-in effect (glow-holy), a custom effect name or id, or default.',
        hurt: 'Hurt effect: the same kinds as heal (e.g. explode-blood).',
        listfx: 'List custom effects with Heal and Hurt buttons, plus the built-in effect names.',
        resetFx: 'Rebuild the -DefaultHeal and -DefaultHurt custom effects.',
        deadfx: 'Jukebox track(s) to play when a token dies (separate with commas for a random one), or None.',
        dsOnOff: 'Turn Death Save Integration on or off.',
        dsSuccess: 'Success field name(s).',
        dsFailure: 'Failure field name(s).',
        dsDying: 'Marker for a dying PC (default skull).',
        dsStable: 'Marker for a stable PC (default green).',
        dsMarkers: "List the game's status-marker tags.",
        dsSync: 'Check the death-save markers of the selected tokens again now.',
        dsDebug: 'Diagnostic report for the selected tokens.',
        dsWatch: 'Debug watcher for the watched fields.',
        dsWatchStatus: 'Debug: show the watched fields and characters.',
        dsAttrs: "Debug: list the selected character's legacy attributes.",
      },
      shapes: {
        heading: 'Aura shapes and appearance',
        intro: 'In aura mode HealthColors owns Aura 1 on every coloured token and sets:',
        colSetting: 'Setting',
        colCommand: 'Command',
        colDesc: 'What it does',
        radius: 'Radius',
        radiusDesc: 'Page units beyond the token edge (feet on a standard 5 ft grid).',
        shape: 'Shape',
        shapeDesc:
          "**Auto** = Hex on hex-grid pages when the radius is at least one grid cell, otherwise Circle. **Auto Border** = the outline versions. **Keep** = never change the token's shape. Or pick Circle, Square, Hex, Circle Border, Square Border or Hex Border. Border shapes draw an outline without shading the token. Two-word shapes can be typed with or without the space.",
        opacity: 'Opacity',
        opacityDesc: 'Below 100 the map shows through the ring.',
        lock: 'Player lock',
        lockDesc: 'Stops controlling players editing Aura 1 while HealthColors manages it.',
        after:
          'Changing any of these refreshes every token straight away. Manual Aura 1 changes in aura mode are put back when HP changes or the token is saved (use Shape **Keep** to manage shapes yourself). Switching to tint mode clears Aura 1, returns its shape to Circle (unless Keep) and lets players edit it again. Aura 2 is never touched by HealthColors. Switching to aura mode clears the tint HealthColors had set; after that it leaves the token tint alone, so a tint set by you or another Mod stays.',
      },
      palettes: {
        heading: 'Colour palettes',
        intro:
          'Choose with **!aura palette <name>**; every token refreshes straight away. Colours blend smoothly from High (100 % HP) through Mid (50 %) to Low (just above 0).',
        colPalette: 'Palette',
        colHigh: 'High (100 %)',
        colMid: 'Mid (50 %)',
        colLow: 'Low (near 0)',
        colDead: 'Dead (0 HP)',
        inUse: '(in use)',
        above: 'Above max HP (temporary HP) the colour is always blue:',
      },
      attributes: {
        heading: 'Attribute reference',
        intro:
          'HealthColors adds these attributes to a character the first time it processes it (USECOLOR as **YES**, the others as **DEFAULT**). Edit them on the Attributes and Abilities tab to make one character differ from the global settings.',
        colAttribute: 'Attribute',
        colControls: 'Controls',
        colValues: 'Values',
        useColor: 'Health colour',
        useColorValues: 'YES = colour this character by health · NO = never colour its tokens.',
        useBlood: 'Hurt effect',
        useBloodValues:
          'DEFAULT = global hurt effect · OFF or NO = no HealthColors effects at all for this character · a hex colour · one or more effect names (built-in or custom), separated by commas.',
        useHeal: 'Heal effect',
        useHealValues:
          'DEFAULT = global heal effect · OFF or NO = no heal effect for this character · a hex colour · one or more effect names, separated by commas.',
        after:
          'A list such as splatter-blood, Bone Shards plays every entry. A custom effect that no longer exists falls back to the default effect, and the GM is told once.',
      },
      integrations: {
        heading: 'Optional integrations',
        detected: '(detected)',
        notInstalled: '(not installed)',
        on: '(on)',
        off: '(off)',
        deathSaves: 'Death Save Integration',
        deathSavesBody:
          'Off by default; turn it on with **!aura deathsaves on**. For player characters at 0 HP it shows **dying** (default skull), **stable** after 3 successes (default green) and **dead** after 3 failures (Red X), following the watched death-save fields automatically. NPCs keep the plain dead marker. Rules in order: 3 or more failures = dead, else 3 or more successes = stable, else dying. Healing above 0 HP clears the markers.',
        deathSavesFields:
          'Watched fields: success {success}, failure {failure}. For a custom marker such as Unconscious, get its exact tag from **!aura deathsaves markers**. D&D 2024 (Beacon) sheets need Mod Script Sandbox v{version} (Game Settings → Mod Scripts). This game: {sandbox}.',
        tokenMod:
          'When TokenMod is installed, HealthColors listens for its token changes, so HP set with !token-mod updates colours, markers and effects like a manual edit.',
        smartAoe:
          "When SmartAoE is installed, HealthColors listens for its token changes, so area damage and healing re-colour tokens and update dead markers. If an AoE has a zeroHPmarker set, SmartAoE's marker is used instead: HealthColors adds no dead (or dying) marker to a token at 0 HP that already carries a SmartAoE 0 HP marker. The death sound still plays.",
        deathTracker:
          "HealthColors and DeathTracker 1.0 or later can both track death saves with the dying, stable and dead markers, colour tokens by health, and play hurt and heal effects. Who handles what in the menu chooses HealthColors, DeathTracker or Off for each, and DeathTracker's settings show the same choice: changing it in either Mod changes it for both. At first DeathTracker handles death saves and HealthColors the colours and effects; without DeathTracker, HealthColors handles all three. The death sound and nameplates are always HealthColors', and the bloodied marker always DeathTracker's.",
        attributeScripts: 'AlterBars, ChatSetAttr and other attribute scripts',
        attributeScriptsBody:
          'Scripts that change the HP attribute instead of the token bar are picked up by the attribute listener; nothing needs setting up.',
        oneClick: 'One-Click install options',
        oneClickBody:
          'Every setting can be set in advance in the One-Click install dialog. Values are applied on first start and whenever the dialog is saved; in-game !aura changes are kept between saves.',
        api: 'Script API',
        apiBody:
          "Other scripts can ask HealthColors to re-colour a token with HealthColors.update(token, prev), where prev is the token's previous values (or nothing).",
      },
      tips: {
        heading: 'Tips and troubleshooting',
        items: [
          '**Aura visibility:** the ring radius is in page units from the token edge. The default 0.35 can look subtle; raise it (e.g. 3) or use a border shape for a bolder ring.',
          '**Manual changes:** in aura mode, manual Aura 1 colour, radius or shape changes are put back when HP changes or the token is saved. Use Shape Keep to manage shapes yourself, or tint mode to keep Aura 1 free.',
          '**Auto shape:** Auto uses Hex on hex-grid pages (vertical or horizontal) once the radius is at least one grid cell (e.g. 5 ft), and Circle otherwise. Roll20 draws hex and square auras in whole grid cells, so a small radius shows little or nothing with those shapes.',
          '**Upgraded from 2.3 or earlier:** if Aura 1 Shape shows Keep, the old default Circle was switched so existing shapes were not changed. Pick Auto or another shape to let HealthColors manage it.',
          '**Palette changes:** changing the palette, radius, shape, opacity or player lock refreshes every token straight away.',
          '**One-off tokens:** turn on Track unlinked tokens to colour tokens that are not linked to a character.',
          '**Missing max HP:** a token with no max in the health bar is left uncoloured until a max is set.',
          '**Bar 4:** bar 4 only works when Game Settings → Maximum Token Bubbles/Bars is set to 4.',
          '**"Effect … was not found":** a custom effect you chose (global heal or hurt, or a character\'s USEBLOOD or USEHEAL) no longer exists. Run !aura listfx and choose a valid effect; the default burst plays meanwhile.',
          '**Effect colours look wrong:** some sandbox and browser combinations draw effect colours inaccurately. HealthColors updates its default effects and spawns them by id to keep colours steady; !aura reset-fx rebuilds them.',
          '**Death-save markers not updating:** on D&D 2024 sheets switch the game to Mod Script Sandbox v1.5. Use !aura deathsaves debug on the token, and !aura deathsaves sync to check again.',
          '**This handout:** it is rebuilt when the script loads and after each setting change. Run !aura handout if it goes missing.',
        ],
      },
      current: {
        heading: 'Current settings',
        colSetting: 'Setting',
        colValue: 'Value',
        enabled: 'Enabled',
        healthBar: 'Health bar',
        mode: 'Mode',
        palette: 'Palette',
        perc: 'Show at or below HP % (PC / NPC)',
        track: 'Track PCs / NPCs',
        dead: 'Dead marker on PCs / NPCs',
        radius: 'Aura 1 radius (units)',
        shape: 'Aura 1 shape',
        opacity: 'Aura 1 opacity %',
        lock: 'Lock Aura 1 (players)',
        oneOff: 'Track unlinked tokens',
        fx: 'Heal / hurt effects',
        deathSound: 'Death sound',
        deathSaves: 'Death Save Integration',
        language: 'Language',
        showReady: 'Ready message at load',
      },
      languages: {
        heading: 'Languages',
        body: 'HealthColors speaks these languages. The menu, messages and this handout use the one chosen with **!aura set language <code>** or the One-Click Language option.',
        switch: 'Click a code to switch to that language.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
      },
      credits: {
        heading: 'Credits',
        body: 'Original author DXWarlock · 1.7.1 edit by Surok · version 2 by MidNiteShadow7.',
        maintainer: 'Maintained by',
      },
    },
  };

  // HealthColors text in Finnish.

  var localeFi = {
    common: {
      yes: 'Kyllä',
      no: 'Ei',
      off: 'Pois',
      none: 'ei mitään',
      on: 'päällä',
      unnamedToken: '(nimetön token)',
      unnamed: '(nimetön)',
      any: '(mikä tahansa)',
      missing: '(puuttuu)',
      notFound: '(ei löytynyt)',
      noneConfigured: '(ei asetettu)',
      characterNotFound: '(hahmoa ei löytynyt)',
      unknownCharacter: 'Tuntematon hahmo ({id})',
      fields: '{count} kenttää',
      tint: 'Sävytys',
      aura1: 'Aura 1',
      redX: 'Punainen X',
    },
    welcome: {
      body: '**HealthColors {version}** on valmis. Se värittää tokenit terveyden mukaan, kun niiden HP muuttuu. Avaa valikko valitaksesi terveyspalkin, auran tai sävytyksen sekä sen, mitä DeathTracker hoitaa.',
    },
    ready: {
      body: '**HealthColors {version}** on valmis.',
      hint: 'Jos haluat lyhyen valmis-kortin aina API-hiekkalaatikon käynnistyessä, ota valikosta käyttöön "{setting}".',
    },
    buttons: {
      menu: 'Valikko',
      help: 'Ohje',
      hideReady: 'Piilota alussa',
      refreshAll: 'Päivitä kaikki',
      updateSelected: 'Päivitä valitut',
      postSettings: 'Lähetä asetukset',
      openHelp: 'Avaa ohje',
      rebuildHelp: 'Luo ohje uudelleen',
      listFx: 'Listaa efektit',
      syncSelected: 'Synkronoi valitut',
      markers: 'Merkinnät',
      heal: 'Parannus',
      hurt: 'Vahinko',
      dying: 'Kuolemassa',
      stable: 'Vakaa',
      open: 'Avaa',
    },
    tips: {
      updateSelected: 'Väritä valitut tokenit uudelleen nyt',
      refreshAll: 'Väritä sivun kaikki tokenit uudelleen',
      postSettings: 'Lähetä näistä asetuksista vain luku -kopio pelin chattiin',
      tint: 'Vaihda Aura 1 -renkaan ja tokenin sävytyksen välillä',
      perc: '0 = ei koskaan, 100 = aina',
      names: 'Kyllä = näytä aina, Ei = piilota aina, Pois = älä koske tokenin asetukseen',
    },
    prompts: {
      healthBar: 'Terveyspalkki',
      palette: 'Paletti',
      pcPercent: 'PC-prosentti',
      npcPercent: 'NPC-prosentti',
      setting: 'Asetus',
      radius: 'Säde sivun yksiköissä',
      shape: 'Muoto',
      opacity: 'Peittävyys % (1-100)',
      healFx: 'Parannusefekti (hex-väri tai efektin nimi tai default)',
      hurtFx: 'Vahinkoefekti (hex-väri tai efektin nimi tai default)',
      deathSound: 'Jukebox-kappale tai None',
      successFields: 'Onnistumiskentät pilkuin eroteltuina',
      failureFields: 'Epäonnistumiskentät pilkuin eroteltuina',
      dyingMarker: 'Kuolemassa-merkintä',
      stableMarker: 'Vakaa-merkintä',
      colour: 'Väri (6-numeroinen hex)',
      language: 'Kieli',
      ownerDeathSaves: 'Kuolemanheitot ja 0 HP -merkinnät',
      ownerColours: 'Terveysvärit',
      ownerEffects: 'Vahinko- ja parannusefektit',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors-asetukset',
      sections: {
        owners: 'Kuka hoitaa mitä',
        general: 'Yleiset',
        tracking: 'Seuranta ja merkinnät',
        names: 'Nimikyltit',
        aura: 'Aura 1 -rengas',
        fx: 'Efektit ja ääni',
        deathSaves: 'Kuolemanheittojen integrointi',
        reference: 'Viitearvot (ei käytössä)',
      },
      rows: {
        enabled: 'Käytössä',
        healthBar: 'Terveyspalkki',
        colourWith: 'Väritystapa',
        palette: 'Paletti',
        showAtOrBelow: 'Näytä kun HP % on enintään',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Seuraa linkittämättömiä tokeneita',
        trackPcNpc: 'Seuraa PC / NPC',
        deadPcNpc: 'Kuollut-merkintä PC / NPC',
        pcs: 'PC:t',
        npcs: 'NPC:t',
        gmSees: 'Pelinjohtaja näkee',
        playersSee: 'Pelaajat näkevät',
        radius: 'Säde (yksiköt)',
        shape: 'Muoto',
        opacity: 'Peittävyys %',
        lock: 'Lukitse pelaajilta',
        fx: 'Parannus- / vahinkoefektit',
        healFx: 'Parannusefekti',
        hurtFx: 'Vahinkoefekti',
        deathSound: 'Kuolinääni',
        fxList: 'Efektilista',
        successFields: 'Onnistumiskentät',
        failureFields: 'Epäonnistumiskentät',
        dyingStable: 'Kuolemassa / vakaa -merkintä',
        deadMarker: 'Kuollut-merkintä',
        tools: 'Työkalut',
        aura1Colour: 'Aura 1 -väri',
        aura2RadiusShape: 'Aura 2 -säde / -muoto',
        aura2Colour: 'Aura 2 -väri',
        language: 'Kieli',
        showReady: 'Valmis-viesti käynnistyksessä',
      },
      notes: {
        ownersShared: 'Jaettu DeathTrackerin kanssa: kun muutat näitä täällä, ne muuttuvat myös siellä.',
        ownersAlone: 'DeathTracker ei ole asennettu, joten HealthColors hoitaa nämä, ellei asetus ole Pois.',
        tintOn: 'Sävytystila on päällä: nämä tulevat voimaan, kun vaihdat takaisin Aura 1:een.',
        deathSavesElsewhere: 'Kuolemanheitot ja 0 HP -merkinnät hoitaa {owner}, joten näitä asetuksia ei käytetä.',
        sandbox:
          'Beacon-hahmolomakkeet tarvitsevat Mod Script Sandbox v{version} -version kuolemanheittojen reaaliaikaiseen synkronointiin (tässä pelissä: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Kuolemanheitot ja 0 HP -merkinnät',
        colours: 'Terveysvärit',
        effects: 'Vahinko- ja parannusefektit',
      },
      off: 'Pois',
      notInstalled: '{name} (ei asennettu)',
      usage: 'Käytä komentoa **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Tämän komennon käyttö vaatii pelinjohtajan oikeudet.',
      unknown: 'Tuntematon valinta "{option}". Kirjoita **!aura** avataksesi valikon.',
      updating: 'Päivitetään tokeneita…',
      barSet: 'Terveyspalkiksi asetettu {bar}. Päivitetään kaikki tokenit…',
      barInvalid:
        'Virheellinen palkki "{bar}". Käytä **!aura bar 1**, 2, 3 tai 4 (palkki 4 vaatii, että Maximum Token Bubbles/Bars on 4).',
      handoutRebuilt: 'Ohjemoniste luotu uudelleen.',
      handoutFailed: 'Ohjemonistetta ei voitu luoda. Katso API-konsoli.',
      stateReset: 'Kaikki asetukset on palautettu oletuksiin.',
      notToken: 'Skripti pyysi HealthColorsia päivittämään jotain, mikä ei ole token.',
      setUsage: 'Käytä komentoa **!aura set <setting> <value>**. Asetukset: {settings}.',
      setUnknown: 'Tuntematon asetus "{setting}".',
      setDone: '{setting} on nyt {value}.',
      setInvalid: 'Asetukselle {setting} ei voi antaa arvoa "{value}". Käytä: {allowed}. Se on yhä {current}.',
      languageSet: 'HealthColorsin kieli on nyt {language}.',
      languageUnknown: 'Tuntematon kieli "{language}". Käytä jotakin näistä koodeista: {codes}.',
    },
    refresh: {
      start: 'Päivitetään {count} tokenia…',
      done: 'Tokenit päivitetty.',
      selectFirst:
        'Valitse ensin yksi tai useampi token ja paina sitten **Päivitä valitut** (tai suorita **!aura update**).',
      updated: 'Päivitettiin {count} token(ä):',
    },
    install: {
      creatingHurt: 'Luodaan oletusarvoinen vahinkoefekti (-DefaultHurt).',
      creatingHeal: 'Luodaan oletusarvoinen parannusefekti (-DefaultHeal).',
      resetAll: 'Kaikki nollattu: oletukset palautettu, oletusefektit luotu uudelleen ja kaikki tokenit päivitetty.',
    },
    oneClick: {
      title: 'One-Click-asetukset',
      none: 'One-Click-asetukset ladattu: mitään ei muutettu.',
      applied: 'Otettiin käyttöön One-Click-asetukset:',
    },
    fx: {
      unknownHeal:
        'Tuntematon parannusefekti "{name}". Käytä hex-väriä (esim. FDDC5C), sisäänrakennettua efektiä kuten glow-holy tai mukautetun efektin nimeä tai id:tä listasta **!aura listfx**. Pidetään "{current}".',
      unknownHurt:
        'Tuntematon vahinkoefekti "{name}". Käytä hex-väriä (esim. FF0000), sisäänrakennettua efektiä kuten explode-blood tai mukautetun efektin nimeä tai id:tä listasta **!aura listfx**. Pidetään "{current}".',
      missingHeal:
        'Parannusefektiä "{name}" ei löytynyt. Korjaa se komennolla **!aura heal <effect>** (katso **!aura listfx**); sillä välin toistetaan oletusparannusefekti.',
      missingHurt:
        'Vahinkoefektiä "{name}" ei löytynyt. Korjaa se komennolla **!aura hurt <effect>** (katso **!aura listfx**); sillä välin toistetaan oletusvahinkoefekti.',
      missingUseHeal:
        'Hahmon "{character}" parannusefektiä "{name}" ei löytynyt. Korjaa hahmon USEHEAL-attribuutti; sillä välin toistetaan oletusparannusefekti.',
      missingUseBlood:
        'Hahmon "{character}" vahinkoefektiä "{name}" ei löytynyt. Korjaa hahmon USEBLOOD-attribuutti; sillä välin toistetaan oletusvahinkoefekti.',
      recreating: 'Luodaan oletusarvoiset vahinko- ja parannusefektit uudelleen.',
      list: {
        title: 'Parannus- ja vahinkoefektit',
        current: 'Nyt: parannus **{heal}**, vahinko **{hurt}**',
        colSet: 'Aseta',
        colName: 'Mukautettu efekti',
        colId: 'Id',
        empty: 'Tässä pelissä ei vielä ole mukautettuja efektejä (luo niitä Effects-valikossa).',
        builtin: 'Sisäänrakennetut efektit nimetään muodossa tyyppi-väri, esimerkiksi glow-holy tai explode-blood.',
        types: 'Tyypit: {list}',
        colours: 'Värit: {list}',
        howTo:
          'Aseta efekti komennolla **!aura heal <effect>** tai **!aura hurt <effect>**; 6-numeroinen hex-väri värittää sen sijaan oletuspurkauksen uudelleen.',
      },
    },
    deathSaves: {
      enabled:
        'Kuolemanheittojen integrointi on päällä. Kuolemanheittomerkinnät päivittyvät nyt automaattisesti seurattujen kenttien mukaan.',
      disabled: 'Kuolemanheittojen integrointi on pois päältä.',
      markerMissingDying:
        'Kuolemassa-merkintä "{tag}" ei ole tämän pelin merkintä, joten se ei näy. Suorita **!aura deathsaves markers** nähdäksesi oikeat tunnisteet ja sitten **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Vakaa-merkintä "{tag}" ei ole tämän pelin merkintä, joten se ei näy. Suorita **!aura deathsaves markers** nähdäksesi oikeat tunnisteet ja sitten **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Kuolemanheittojen integrointi on pois päältä. Ota se ensin käyttöön komennolla **!aura deathsaves on**.',
      handledBy:
        'Kuolemanheitot hoitaa {owner}, ei HealthColors. Muuta tätä komennolla **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Valitse tokenit ja suorita sitten **!aura deathsaves sync**.',
      syncQueued:
        'Kuolemanheittojen synkronointi jonossa {synced} pelaajahahmolle. Ohitettiin {npcs} NPC:tä ja {unlinked} linkittämätöntä tai puuttuvaa valintaa.',
      successSet: 'Kuolemanheittojen onnistumiskentiksi asetettu "{fields}".',
      failureSet: 'Kuolemanheittojen epäonnistumiskentiksi asetettu "{fields}".',
      dyingDisabled: 'Kuolemassa-merkintä poistettu käytöstä.',
      stableDisabled: 'Vakaa-merkintä poistettu käytöstä.',
      dyingSet: 'Kuolemassa-merkinnäksi asetettu "{tag}".',
      stableSet: 'Vakaa-merkinnäksi asetettu "{tag}".',
      dyingSetMissing:
        'Kuolemassa-merkinnäksi asetettu "{tag}", mutta se ei ole tämän pelin merkintä eikä näy. Suorita **!aura deathsaves markers** löytääksesi tarkan tunnisteen (mukautetut merkinnät näyttävät tältä: Name::id).',
      stableSetMissing:
        'Vakaa-merkinnäksi asetettu "{tag}", mutta se ei ole tämän pelin merkintä eikä näy. Suorita **!aura deathsaves markers** löytääksesi tarkan tunnisteen (mukautetut merkinnät näyttävät tältä: Name::id).',
      usage:
        'Kuolemanheitot: käytä on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync tai debug.',
      markers: {
        title: 'Kampanjan merkinnät',
        intro: 'Aseta painikkeilla **kuolemassa**- tai **vakaa**-merkintä.',
        colMarker: 'Merkintä',
        colButtons: 'Aseta',
        colTag: 'Tunniste',
        empty: 'Kampanjan merkintöjä ei löytynyt.',
        noImage: '(ei mitään)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: kuolemanheittoja ei tallenneta legacy-attribuutteina (Beacon-hahmolomake, kuten D&D 2024).',
        'HealthColors lukee ne sheet-item-rajapinnan kautta, joka palauttaa **reaaliaikaiset** arvot vain **Mod Script Sandbox v{version}** -versiossa tai uudemmassa.',
      ],
      beaconOld: [
        'Tämä peli käyttää versiota **Mod Script Sandbox {sandbox}**, joten luetut arvot ovat lomakkeen oletusarvoja (usein kaikki 0) eivätkä merkinnät seuraa lomaketta.',
        'Vaihda kohdassa Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** ja valitse Restart. API-konsolin käynnistysbannerissa pitäisi sitten lukea **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Tämä hiekkalaatikko ei ilmoittanut versiotaan, joten tarkista API-konsolin käynnistysbanneri:',
        '**Sandbox [v1.0 …]**: luetut arvot ovat lomakkeen oletusarvoja (usein kaikki 0) eivätkä merkinnät seuraa lomaketta. Vaihda kohdassa Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** ja valitse Restart.',
        '**Sandbox [v1.5 …]**: kaikki kunnossa; ohita tämä ilmoitus.',
      ],
      beaconOnce:
        'Näytetään kerran hiekkalaatikon käynnistystä kohden. **!aura deathsaves debug** näyttää nämä tiedot kullekin tokenille.',
      unknown: 'tuntematon',
    },
    debug: {
      title: 'Kuolemanheittojen vianetsintä',
      selectForDebug: 'Valitse token ja suorita sitten **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Hahmo',
      isPlayer: 'Pelaajahahmo',
      bar: 'Terveyspalkki',
      barValue: '{bar}: arvo "{value}", maksimi "{max}"',
      on: 'Kuolemanheittojen integrointi päällä',
      successFields: 'Onnistumiskentät',
      failureFields: 'Epäonnistumiskentät',
      resolved: 'Luetut arvot',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Sheet-item-rajapinta (getSheetItem)',
      available: 'saatavilla',
      notAvailable: 'ei saatavilla',
      legacy: 'Legacy-attribuutit',
      legacyValue: '{total} yhteensä; legacy-attribuutteina tallennetut seuratut kentät: {hits}/{watched}',
      markersNow: 'Merkinnät nyt',
      beaconOld:
        'Kuolemanheitot eivät ole tällä lomakkeella (Beacon) legacy-attribuutteja, ja tämä peli käyttää versiota Mod Script Sandbox {sandbox}. Reaaliaikainen lukeminen vaatii version v{version}: v1.0:ssa arvot luetaan lomakkeen oletusarvoina eivätkä merkinnät seuraa lomaketta.',
      beaconUnknown:
        'Kuolemanheitot eivät ole tällä lomakkeella (Beacon) legacy-attribuutteja. Reaaliaikainen lukeminen vaatii Mod Script Sandbox v{version} -version; tämä hiekkalaatikko ei ilmoittanut versiotaan, joten tarkista API-konsolin käynnistysbanneri.',
      beaconOk:
        'Kuolemanheitot eivät ole tällä lomakkeella (Beacon) legacy-attribuutteja; ne luetaan reaaliaikaisesti sheet-item-rajapinnan kautta.',
      attrs: {
        selectFirst: 'Valitse token ja suorita sitten **!aura deathsaves attrs [filter]**.',
        notLinked: 'Valittua tokenia ei ole linkitetty hahmoon.',
        none: 'Hahmolla "{character}" ei ole suodatinta "{filter}" vastaavia legacy-attribuutteja. Beacon-lomakkeet (kuten D&D 2024) pitävät monet kentät legacy-attribuuttien ulkopuolella, joten ne eivät näy tässä.',
        header: '{character}: {count} attribuutti(a), jotka vastaavat suodatinta "{filter}"',
      },
      watch: {
        selectFirst: 'Valitse tokenit ja suorita sitten **!aura deathsaves watch** (tai watch reset tai watch off).',
        noFields: 'Ei seurattavia kuolemanheittokenttiä. Aseta ensin onnistumis- ja epäonnistumiskentät.',
        disabled: 'Kuolemanheittojen reaaliaikainen seuranta poistettu käytöstä hahmolta {character}.',
        enabled: '{character}: reaaliaikainen seuranta päällä; alkuarvot tallennettu ({summary}).',
        reset: '{character}: alkuarvot tallennettu uudelleen ({summary}).',
        noChange: '{character}: reaaliaikainen seuranta päällä, mikään ei muuttunut ({summary}).',
        statusTitle: 'Kuolemanheittojen seuranta',
        configured: 'Seuratut kentät',
        active: 'Seuratut hahmot',
        noneActive: 'Yhtään hahmoa ei seurata.',
        newValue: '{field}: uusi arvo "{value}"',
        registered: '{field}: nyt olemassa arvolla "{value}"',
        gone: '{field}: ei enää olemassa',
        cleared: '{field}: arvo tyhjennetty (oli "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Kieli',
        desc: 'Valikoiden, viestien ja ohjemonisteen kieli.',
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti käynnistyksessä',
        desc: 'Kuiskaa pelinjohtajalle lyhyt kortti Valikko- ja Ohje-painikkeineen aina API-hiekkalaatikon käynnistyessä.',
      },
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Ohje ja viiteopas',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'HealthColors värittää jokaisen tokenin sen terveyden mukaan, jotta kaikki näkevät yhdellä silmäyksellä, kuinka pahasti se on loukkaantunut. **Auratilassa** se piirtää Aura 1 -terveysrenkaan; **sävytystilassa** se sävyttää koko tokenin. Värit siirtyvät terveestä loukkaantuneeseen valitun paletin mukaan, muuttuvat mustiksi 0 HP:ssa ja sinisiksi maksimi-HP:n yläpuolella. Kirjoita **!aura** avataksesi asetusvalikon. Tämä moniste on vain pelinjohtajalle, ja se luodaan uudelleen aina, kun skripti latautuu tai asetus muuttuu.',
      },
      commands: {
        heading: 'Komennot',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
        sections: {
          general: 'Yleiset',
          owners: 'Kuka hoitaa mitä (jaettu DeathTrackerin kanssa)',
          health: 'Terveyden seuranta',
          aura: 'Aura 1 -terveysrengas (auratila)',
          reference: 'Viitearvot (ei käytetä tokeneihin)',
          names: 'Nimikyltit',
          fx: 'Efektit ja ääni',
          deathSaves: 'Kuolemanheittojen integrointi (valinnainen, vain PC:t)',
        },
        menu: 'Avaa pelinjohtajan asetusvalikko.',
        settings: 'Lähetä asetuksista vain luku -kopio pelin chattiin.',
        handout: 'Luo tämä ohjemoniste uudelleen.',
        onOff:
          'Ota HealthColors käyttöön tai pois käytöstä koko pelissä. Poistaminen käytöstä poistaa sen auran tai sävytyksen kaikilta tokeneilta, ja käyttöönotto palauttaa terveysvärit.',
        forceall:
          'Väritä Objects-tason kaikki tokenit uudelleen. Kun HealthColors on pois käytöstä, se poistaa niiltä sen sijaan omat värinsä.',
        update: 'Väritä vain valitut tokenit uudelleen.',
        reset: 'Palauta kaikki asetukset oletuksiin.',
        resetAll: 'Palauta oletukset, luo oletusefektit uudelleen ja päivitä kaikki tokenit.',
        set: 'Muuta asetusta, kuten language tai showReadyMessage.',
        ownerDeathSaves: 'Kuka seuraa kuolemanheittoja ja asettaa kuolemassa-, vakaa- ja kuollut-merkinnät.',
        ownerColours: 'Kuka värittää tokenit terveyden mukaan (aura tai sävytys).',
        ownerEffects: 'Kuka toistaa vahinko- ja parannusefektit.',
        bar: 'Valitse HP:n sisältävä tokenin palkki. Palkki 4 vaatii, että Maximum Token Bubbles/Bars on 4.',
        tint: 'Vaihda Aura 1 -tilan ja sävytystilan välillä.',
        palette: 'Valitse terveysvärien paletti.',
        perc: 'HP %, jolla tai jonka alapuolella väri näkyy: 0 = ei koskaan, 100 = aina.',
        pcNpc: 'Seuraa terveyttä pelaajahahmojen tai NPC:iden tokeneissa.',
        dead: 'Lisää kuollut-merkintä (Punainen X) NPC:ille tai PC:ille 0 HP:ssa.',
        oneoff: 'Seuraa myös tokeneita, joita ei ole linkitetty hahmoon.',
        size: 'Renkaan säde sivun yksiköissä (yleensä jalkoina) tokenin reunasta. Oletus 0.35.',
        a1shape:
          'Renkaan muoto: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border tai Hex Border.',
        opacity: 'Renkaan peittävyys prosentteina. 100 = täysin peittävä.',
        lock: 'Estä (tai salli) tokenia hallitsevia pelaajia muokkaamasta Aura 1:tä.',
        a1tint: 'Aura 1 -värin viitearvo (auratila värittää renkaan terveyden mukaan).',
        a2size: 'Aura 2 -säteen viitearvo.',
        a2shape: 'Aura 2 -muodon viitearvo (mikä tahansa Roll20:n kuudesta muodosta).',
        a2tint: 'Aura 2 -värin viitearvo.',
        gmpc: 'Pelinjohtaja näkee PC:iden nimikyltit: Kyllä = aina, Ei = ei koskaan, Pois = jätä Roll20-asetus ennalleen.',
        gmnpc: 'Pelinjohtaja näkee NPC:iden nimikyltit.',
        pcpc: 'Pelaajat näkevät PC:iden nimikyltit.',
        pcnpc: 'Pelaajat näkevät NPC:iden nimikyltit.',
        fx: 'Ota parannus- ja vahinkopartikkeliefektit käyttöön tai pois käytöstä.',
        heal: 'Parannusefekti: hex-väri, sisäänrakennettu efekti (glow-holy), mukautetun efektin nimi tai id, tai default.',
        hurt: 'Vahinkoefekti: samat vaihtoehdot kuin parannuksella (esim. explode-blood).',
        listfx: 'Listaa mukautetut efektit Parannus- ja Vahinko-painikkeineen sekä sisäänrakennettujen efektien nimet.',
        resetFx: 'Luo mukautetut efektit -DefaultHeal ja -DefaultHurt uudelleen.',
        deadfx:
          'Jukebox-kappale(et), joka toistetaan tokenin kuollessa (erota pilkuilla satunnaista valintaa varten), tai None.',
        dsOnOff: 'Ota kuolemanheittojen integrointi käyttöön tai pois käytöstä.',
        dsSuccess: 'Onnistumiskentän nimi (nimet).',
        dsFailure: 'Epäonnistumiskentän nimi (nimet).',
        dsDying: 'Merkintä kuolemassa olevalle PC:lle (oletus skull).',
        dsStable: 'Merkintä vakaalle PC:lle (oletus green).',
        dsMarkers: 'Listaa pelin tilamerkintöjen tunnisteet.',
        dsSync: 'Tarkista valittujen tokenien kuolemanheittomerkinnät uudelleen nyt.',
        dsDebug: 'Diagnostiikkaraportti valituista tokeneista.',
        dsWatch: 'Seurattujen kenttien vianetsintävahti.',
        dsWatchStatus: 'Vianetsintä: näytä seuratut kentät ja hahmot.',
        dsAttrs: 'Vianetsintä: listaa valitun hahmon legacy-attribuutit.',
      },
      shapes: {
        heading: 'Auran muodot ja ulkoasu',
        intro: 'Auratilassa HealthColors hallitsee Aura 1:tä jokaisessa väritetyssä tokenissa ja asettaa:',
        colSetting: 'Asetus',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
        radius: 'Säde',
        radiusDesc: 'Sivun yksiköitä tokenin reunasta (jalkoja tavallisella 5 ft:n ruudukolla).',
        shape: 'Muoto',
        shapeDesc:
          '**Auto** = Hex kuusikulmioruudukon sivuilla, kun säde on vähintään yksi ruutu, muuten Circle. **Auto Border** = ääriviivaversiot. **Keep** = älä koskaan muuta tokenin muotoa. Tai valitse Circle, Square, Hex, Circle Border, Square Border tai Hex Border. Reunamuodot piirtävät ääriviivan varjostamatta tokenia. Kaksisanaiset muodot voi kirjoittaa välilyönnin kanssa tai ilman.',
        opacity: 'Peittävyys',
        opacityDesc: 'Alle 100:lla kartta näkyy renkaan läpi.',
        lock: 'Pelaajalukko',
        lockDesc: 'Estää tokenia hallitsevia pelaajia muokkaamasta Aura 1:tä, kun HealthColors hallitsee sitä.',
        after:
          'Minkä tahansa näistä muuttaminen päivittää kaikki tokenit heti. Aura 1:n käsin tehdyt muutokset auratilassa palautetaan, kun HP muuttuu tai token tallennetaan (käytä muotoa **Keep**, jos haluat hallita muotoja itse). Sävytystilaan vaihtaminen tyhjentää Aura 1:n, palauttaa sen muodoksi Circle (ellei Keep) ja antaa pelaajien taas muokata sitä. HealthColors ei koskaan koske Aura 2:een. Auratilaan vaihtaminen poistaa HealthColorsin asettaman sävytyksen. Sen jälkeen se ei koske tokenin sävytykseen, joten sinun tai toisen Modin asettama sävytys säilyy.',
      },
      palettes: {
        heading: 'Väripaletit',
        intro:
          'Valitse komennolla **!aura palette <name>**; kaikki tokenit päivittyvät heti. Värit liukuvat tasaisesti tasolta Korkea (100 % HP) tason Keski (50 %) kautta tasolle Matala (juuri yli 0).',
        colPalette: 'Paletti',
        colHigh: 'Korkea (100 %)',
        colMid: 'Keski (50 %)',
        colLow: 'Matala (lähes 0)',
        colDead: 'Kuollut (0 HP)',
        inUse: '(käytössä)',
        above: 'Maksimi-HP:n yläpuolella (väliaikainen HP) väri on aina sininen:',
      },
      attributes: {
        heading: 'Attribuuttiopas',
        intro:
          'HealthColors lisää nämä attribuutit hahmolle, kun se käsittelee hahmon ensimmäistä kertaa (USECOLOR arvolla **YES**, muut arvolla **DEFAULT**). Muokkaa niitä Attributes and Abilities -välilehdellä, jos haluat yhden hahmon poikkeavan yleisistä asetuksista.',
        colAttribute: 'Attribuutti',
        colControls: 'Ohjaa',
        colValues: 'Arvot',
        useColor: 'Terveysväri',
        useColorValues: 'YES = väritä tämä hahmo terveyden mukaan · NO = älä koskaan väritä sen tokeneita.',
        useBlood: 'Vahinkoefekti',
        useBloodValues:
          'DEFAULT = yleinen vahinkoefekti · OFF tai NO = ei lainkaan HealthColors-efektejä tälle hahmolle · hex-väri · yksi tai useampi efektin nimi (sisäänrakennettu tai mukautettu) pilkuin eroteltuina.',
        useHeal: 'Parannusefekti',
        useHealValues:
          'DEFAULT = yleinen parannusefekti · OFF tai NO = ei parannusefektiä tälle hahmolle · hex-väri · yksi tai useampi efektin nimi pilkuin eroteltuina.',
        after:
          'Lista, kuten splatter-blood, Bone Shards, toistaa jokaisen kohdan. Mukautettu efekti, jota ei enää ole, korvataan oletusefektillä, ja pelinjohtajalle kerrotaan siitä kerran.',
      },
      integrations: {
        heading: 'Valinnaiset integraatiot',
        detected: '(havaittu)',
        notInstalled: '(ei asennettu)',
        on: '(päällä)',
        off: '(pois)',
        deathSaves: 'Kuolemanheittojen integrointi',
        deathSavesBody:
          'Oletuksena pois päältä; ota se käyttöön komennolla **!aura deathsaves on**. Pelaajahahmoille 0 HP:ssa se näyttää **kuolemassa** (oletus skull), **vakaa** 3 onnistumisen jälkeen (oletus green) ja **kuollut** 3 epäonnistumisen jälkeen (Punainen X) automaattisesti seurattujen kuolemanheittokenttien mukaan. NPC:t saavat pelkän kuollut-merkinnän. Säännöt järjestyksessä: vähintään 3 epäonnistumista = kuollut, muuten vähintään 3 onnistumista = vakaa, muuten kuolemassa. Parantuminen yli 0 HP:n poistaa merkinnät.',
        deathSavesFields:
          'Seuratut kentät: onnistuminen {success}, epäonnistuminen {failure}. Mukautetun merkinnän, kuten Unconscious, tarkan tunnisteen saat komennolla **!aura deathsaves markers**. D&D 2024 (Beacon) -lomakkeet tarvitsevat Mod Script Sandbox v{version} -version (Game Settings → Mod Scripts). Tämä peli: {sandbox}.',
        tokenMod:
          'Kun TokenMod on asennettu, HealthColors kuuntelee sen tokenimuutoksia, joten !token-mod-komennolla asetettu HP päivittää värit, merkinnät ja efektit kuten käsin tehty muutos.',
        smartAoe:
          'Kun SmartAoE on asennettu, HealthColors kuuntelee sen tokenimuutoksia, joten aluevahinko ja -parannus värittävät tokenit uudelleen ja päivittävät kuollut-merkinnät. Jos AoE:lle on asetettu zeroHPmarker, käytetään SmartAoE:n merkintää: HealthColors ei lisää kuollut- (tai kuolemassa-) merkintää 0 HP:n tokeniin, jossa on jo SmartAoE:n 0 HP -merkintä. Kuolinääni soi silti.',
        deathTracker:
          'HealthColors ja DeathTracker 1.0 tai uudempi voivat kumpikin seurata kuolemanheittoja kuolemassa-, vakaa- ja kuollut-merkinnöin, värittää tokenit terveyden mukaan ja toistaa vahinko- ja parannusefektit. Valikon Kuka hoitaa mitä -kohdassa valitaan kullekin HealthColors, DeathTracker tai Pois, ja DeathTrackerin asetukset näyttävät saman valinnan: muutos kummassa tahansa Modissa muuttaa sen molemmissa. Aluksi DeathTracker hoitaa kuolemanheitot ja HealthColors värit ja efektit; ilman DeathTrackeria HealthColors hoitaa kaikki kolme. Kuolinääni ja nimikyltit kuuluvat aina HealthColorsille ja bloodied-merkintä aina DeathTrackerille.',
        attributeScripts: 'AlterBars, ChatSetAttr ja muut attribuuttiskriptit',
        attributeScriptsBody:
          'Attribuuttikuuntelija havaitsee skriptit, jotka muuttavat HP-attribuuttia tokenin palkin sijaan; mitään ei tarvitse asettaa.',
        oneClick: 'One-Click-asennusasetukset',
        oneClickBody:
          'Jokaisen asetuksen voi määrittää etukäteen One-Click-asennusikkunassa. Arvot otetaan käyttöön ensimmäisellä käynnistyksellä ja aina, kun ikkuna tallennetaan; pelin sisällä !aura-komennoilla tehdyt muutokset säilyvät tallennusten välillä.',
        api: 'Skriptirajapinta',
        apiBody:
          'Muut skriptit voivat pyytää HealthColorsia värittämään tokenin uudelleen kutsulla HealthColors.update(token, prev), jossa prev on tokenin aiemmat arvot (tai ei mitään).',
      },
      tips: {
        heading: 'Vinkit ja vianetsintä',
        items: [
          '**Auran näkyvyys:** renkaan säde on sivun yksiköissä tokenin reunasta. Oletusarvo 0.35 voi näyttää hienovaraiselta; kasvata sitä (esim. 3) tai käytä reunamuotoa näkyvämpää rengasta varten.',
          '**Käsin tehdyt muutokset:** auratilassa Aura 1:n käsin muutettu väri, säde tai muoto palautetaan, kun HP muuttuu tai token tallennetaan. Käytä muotoa Keep hallitaksesi muotoja itse tai sävytystilaa pitääksesi Aura 1:n vapaana.',
          '**Auto-muoto:** Auto käyttää muotoa Hex kuusikulmioruudukon sivuilla (pysty- tai vaakasuuntaisilla), kun säde on vähintään yksi ruutu (esim. 5 ft), ja muuten Circle. Roll20 piirtää kuusikulmio- ja neliöaurat kokonaisina ruutuina, joten pieni säde näkyy näillä muodoilla vain vähän tai ei lainkaan.',
          '**Päivitetty versiosta 2.3 tai vanhemmasta:** jos Aura 1:n muoto on Keep, vanha oletus Circle vaihdettiin, jotta olemassa olevia muotoja ei muutettu. Valitse Auto tai muu muoto, jotta HealthColors hallitsee sitä.',
          '**Paletin muutokset:** paletin, säteen, muodon, peittävyyden tai pelaajalukon muuttaminen päivittää kaikki tokenit heti.',
          '**Irralliset tokenit:** ota käyttöön Seuraa linkittämättömiä tokeneita värittääksesi tokenit, joita ei ole linkitetty hahmoon.',
          '**Puuttuva maksimi-HP:** token, jonka terveyspalkissa ei ole maksimia, jää värittämättä, kunnes maksimi asetetaan.',
          '**Palkki 4:** palkki 4 toimii vain, kun Game Settings → Maximum Token Bubbles/Bars on 4.',
          '**"Efektiä … ei löytynyt":** valitsemaasi mukautettua efektiä (yleinen parannus tai vahinko, tai hahmon USEBLOOD tai USEHEAL) ei enää ole. Suorita !aura listfx ja valitse kelvollinen efekti; sillä välin toistetaan oletuspurkaus.',
          '**Efektien värit näyttävät väärältä:** jotkin hiekkalaatikon ja selaimen yhdistelmät piirtävät efektien värit epätarkasti. HealthColors päivittää oletusefektinsä ja luo ne id:n perusteella pitääkseen värit vakaina; !aura reset-fx luo ne uudelleen.',
          '**Kuolemanheittomerkinnät eivät päivity:** vaihda D&D 2024 -lomakkeilla peli versioon Mod Script Sandbox v1.5. Käytä tokenille komentoa !aura deathsaves debug ja komentoa !aura deathsaves sync tarkistaaksesi uudelleen.',
          '**Tämä moniste:** se luodaan uudelleen, kun skripti latautuu, ja jokaisen asetusmuutoksen jälkeen. Suorita !aura handout, jos se katoaa.',
        ],
      },
      current: {
        heading: 'Nykyiset asetukset',
        colSetting: 'Asetus',
        colValue: 'Arvo',
        enabled: 'Käytössä',
        healthBar: 'Terveyspalkki',
        mode: 'Tila',
        palette: 'Paletti',
        perc: 'Näytä kun HP % on enintään (PC / NPC)',
        track: 'Seuraa PC / NPC',
        dead: 'Kuollut-merkintä PC / NPC',
        radius: 'Aura 1 -säde (yksiköt)',
        shape: 'Aura 1 -muoto',
        opacity: 'Aura 1 -peittävyys %',
        lock: 'Lukitse Aura 1 (pelaajat)',
        oneOff: 'Seuraa linkittämättömiä tokeneita',
        fx: 'Parannus- / vahinkoefektit',
        deathSound: 'Kuolinääni',
        deathSaves: 'Kuolemanheittojen integrointi',
        language: 'Kieli',
        showReady: 'Valmis-viesti käynnistyksessä',
      },
      languages: {
        heading: 'Kielet',
        body: 'HealthColors puhuu näitä kieliä. Valikko, viestit ja tämä moniste käyttävät kieltä, joka on valittu komennolla **!aura set language <code>** tai One-Click-asetuksella Language.',
        switch: 'Napsauta koodia vaihtaaksesi kyseiseen kieleen.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellään',
      },
      credits: {
        heading: 'Tekijät',
        body: 'Alkuperäinen tekijä DXWarlock · 1.7.1-muokkaus: Surok · versio 2: MidNiteShadow7.',
        maintainer: 'Ylläpitäjä',
      },
    },
  };

  // HealthColors text in French.

  var localeFr = {
    common: {
      yes: 'Oui',
      no: 'Non',
      off: 'Désactivé',
      none: 'aucun',
      on: 'activé',
      unnamedToken: '(jeton sans nom)',
      unnamed: '(sans nom)',
      any: '(tous)',
      missing: '(manquant)',
      notFound: '(introuvable)',
      noneConfigured: '(aucun configuré)',
      characterNotFound: '(personnage introuvable)',
      unknownCharacter: 'Personnage inconnu ({id})',
      fields: '{count} champs',
      tint: 'Teinte',
      aura1: 'Aura 1',
      redX: 'X rouge',
    },
    welcome: {
      body: '**HealthColors {version}** est prêt. Il colore les jetons selon leur santé à mesure que leurs PV changent. Ouvrez le menu pour choisir la barre de santé, l’aura ou la teinte, et qui gère quoi avec DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** est prêt.',
      hint: 'Pour voir une courte carte de démarrage à chaque lancement de la sandbox API, activez « {setting} » dans le menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aide',
      hideReady: 'Masquer au chargement',
      refreshAll: 'Tout actualiser',
      updateSelected: 'Mettre à jour la sélection',
      postSettings: 'Publier les réglages',
      openHelp: 'Ouvrir l’aide',
      rebuildHelp: 'Reconstruire l’aide',
      listFx: 'Lister les effets',
      syncSelected: 'Synchroniser la sélection',
      markers: 'Marqueurs',
      heal: 'Soin',
      hurt: 'Dégâts',
      dying: 'Mourant',
      stable: 'Stable',
      open: 'Ouvrir',
    },
    tips: {
      updateSelected: 'Recolorer maintenant les jetons sélectionnés',
      refreshAll: 'Recolorer tous les jetons de la page',
      postSettings: 'Publier une copie en lecture seule de ces réglages dans le chat de la partie',
      tint: 'Basculer entre l’anneau Aura 1 et la teinte du jeton',
      perc: '0 = jamais, 100 = toujours',
      names: 'Oui = toujours afficher, Non = toujours masquer, Désactivé = ne pas toucher au réglage du jeton',
    },
    prompts: {
      healthBar: 'Barre de santé',
      palette: 'Palette',
      pcPercent: 'Pourcentage PJ',
      npcPercent: 'Pourcentage PNJ',
      setting: 'Réglage',
      radius: 'Rayon en unités de page',
      shape: 'Forme',
      opacity: 'Opacité % (1-100)',
      healFx: 'Effet de soin (couleur hex ou nom d’effet ou default)',
      hurtFx: 'Effet de dégâts (couleur hex ou nom d’effet ou default)',
      deathSound: 'Piste du Jukebox ou None',
      successFields: 'Champs de réussite séparés par des virgules',
      failureFields: 'Champs d’échec séparés par des virgules',
      dyingMarker: 'Marqueur mourant',
      stableMarker: 'Marqueur stable',
      colour: 'Couleur (hex à 6 chiffres)',
      language: 'Langue',
      ownerDeathSaves: 'Jets contre la mort et marqueurs à 0 PV',
      ownerColours: 'Couleurs de santé',
      ownerEffects: 'Effets de dégâts et de soin',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Réglages HealthColors',
      sections: {
        owners: 'Qui gère quoi',
        general: 'Général',
        tracking: 'Suivi et marqueurs',
        names: 'Étiquettes de nom',
        aura: 'Anneau Aura 1',
        fx: 'Effets et son',
        deathSaves: 'Intégration des jets contre la mort',
        reference: 'Valeurs de référence (non appliquées)',
      },
      rows: {
        enabled: 'Activé',
        healthBar: 'Barre de santé',
        colourWith: 'Colorer avec',
        palette: 'Palette',
        showAtOrBelow: 'Afficher à % de PV ou moins',
        percValue: 'PJ {pc} / PNJ {npc}',
        oneOff: 'Suivre les jetons non liés',
        trackPcNpc: 'Suivre PJ / PNJ',
        deadPcNpc: 'Marqueur de mort PJ / PNJ',
        pcs: 'PJ',
        npcs: 'PNJ',
        gmSees: 'Le MJ voit',
        playersSee: 'Les joueurs voient',
        radius: 'Rayon (unités)',
        shape: 'Forme',
        opacity: 'Opacité %',
        lock: 'Verrouiller pour les joueurs',
        fx: 'Effets soin / dégâts',
        healFx: 'Effet de soin',
        hurtFx: 'Effet de dégâts',
        deathSound: 'Son de mort',
        fxList: 'Liste des effets',
        successFields: 'Champs de réussite',
        failureFields: 'Champs d’échec',
        dyingStable: 'Marqueur mourant / stable',
        deadMarker: 'Marqueur de mort',
        tools: 'Outils',
        aura1Colour: 'Couleur Aura 1',
        aura2RadiusShape: 'Rayon / forme Aura 2',
        aura2Colour: 'Couleur Aura 2',
        language: 'Langue',
        showReady: 'Message de démarrage au chargement',
      },
      notes: {
        ownersShared: 'Partagé avec DeathTracker : modifier ces réglages ici les modifie aussi là-bas.',
        ownersAlone: 'DeathTracker n’est pas installé, donc HealthColors gère ceci sauf si le réglage est Désactivé.',
        tintOn: 'Le mode teinte est actif : ces réglages s’appliquent quand vous revenez à Aura 1.',
        deathSavesElsewhere:
          'Les jets contre la mort et les marqueurs à 0 PV sont gérés par {owner}, donc ces réglages ne sont pas utilisés.',
        sandbox:
          'Les fiches Beacon nécessitent Mod Script Sandbox v{version} pour synchroniser les jets contre la mort en direct (cette partie : {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Jets contre la mort et marqueurs à 0 PV',
        colours: 'Couleurs de santé',
        effects: 'Effets de dégâts et de soin',
      },
      off: 'Désactivé',
      notInstalled: '{name} (non installé)',
      usage: 'Utilisez **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Vous devez être MJ pour utiliser cette commande.',
      unknown: 'Option inconnue « {option} ». Tapez **!aura** pour le menu.',
      updating: 'Mise à jour des jetons…',
      barSet: 'Barre de santé réglée sur {bar}. Actualisation de tous les jetons…',
      barInvalid:
        'Barre « {bar} » invalide. Utilisez **!aura bar 1**, 2, 3 ou 4 (la barre 4 nécessite Maximum Token Bubbles/Bars réglé sur 4).',
      handoutRebuilt: 'Document d’aide reconstruit.',
      handoutFailed: 'Impossible de créer le document d’aide. Consultez la console API.',
      stateReset: 'Tous les réglages sont revenus à leurs valeurs par défaut.',
      notToken: 'Un script a demandé à HealthColors de mettre à jour un objet qui n’est pas un jeton.',
      setUsage: 'Utilisez **!aura set <setting> <value>**. Réglages : {settings}.',
      setUnknown: 'Réglage inconnu « {setting} ».',
      setDone: '{setting} vaut maintenant {value}.',
      setInvalid: 'Impossible de régler {setting} sur « {value} ». Utilisez : {allowed}. La valeur reste {current}.',
      languageSet: 'HealthColors parle maintenant {language}.',
      languageUnknown: 'Langue inconnue « {language} ». Utilisez l’un de ces codes : {codes}.',
    },
    refresh: {
      start: 'Actualisation de {count} jetons…',
      done: 'Actualisation des jetons terminée.',
      selectFirst:
        'Sélectionnez d’abord un ou plusieurs jetons, puis appuyez sur **Mettre à jour la sélection** (ou lancez **!aura update**).',
      updated: '{count} jeton(s) mis à jour :',
    },
    install: {
      creatingHurt: 'Création de l’effet de dégâts par défaut (-DefaultHurt).',
      creatingHeal: 'Création de l’effet de soin par défaut (-DefaultHeal).',
      resetAll:
        'Réinitialisation complète : valeurs par défaut restaurées, effets par défaut reconstruits et tous les jetons actualisés.',
    },
    oneClick: {
      title: 'Options One-Click',
      none: 'Options One-Click chargées : aucun réglage modifié.',
      applied: 'Options One-Click appliquées :',
    },
    fx: {
      unknownHeal:
        'Effet de soin inconnu « {name} ». Utilisez une couleur hex (p. ex. FDDC5C), un effet intégré comme glow-holy, ou le nom ou l’id d’un effet personnalisé tiré de **!aura listfx**. « {current} » est conservé.',
      unknownHurt:
        'Effet de dégâts inconnu « {name} ». Utilisez une couleur hex (p. ex. FF0000), un effet intégré comme explode-blood, ou le nom ou l’id d’un effet personnalisé tiré de **!aura listfx**. « {current} » est conservé.',
      missingHeal:
        'L’effet de soin « {name} » est introuvable. Corrigez-le avec **!aura heal <effect>** (voir **!aura listfx**) ; l’effet de soin par défaut est joué à la place.',
      missingHurt:
        'L’effet de dégâts « {name} » est introuvable. Corrigez-le avec **!aura hurt <effect>** (voir **!aura listfx**) ; l’effet de dégâts par défaut est joué à la place.',
      missingUseHeal:
        'L’effet de soin « {name} » de « {character} » est introuvable. Corrigez l’attribut USEHEAL de ce personnage ; l’effet de soin par défaut est joué à la place.',
      missingUseBlood:
        'L’effet de dégâts « {name} » de « {character} » est introuvable. Corrigez l’attribut USEBLOOD de ce personnage ; l’effet de dégâts par défaut est joué à la place.',
      recreating: 'Recréation des effets de dégâts et de soin par défaut.',
      list: {
        title: 'Effets de soin et de dégâts',
        current: 'Actuellement : soin **{heal}**, dégâts **{hurt}**',
        colSet: 'Définir',
        colName: 'Effet personnalisé',
        colId: 'Id',
        empty: 'Aucun effet personnalisé dans cette partie pour l’instant (créez-les dans le menu Effects).',
        builtin: 'Les effets intégrés sont nommés type-couleur, par exemple glow-holy ou explode-blood.',
        types: 'Types : {list}',
        colours: 'Couleurs : {list}',
        howTo:
          'Définissez-en un avec **!aura heal <effect>** ou **!aura hurt <effect>** ; une couleur hex à 6 chiffres recolore plutôt la gerbe par défaut.',
      },
    },
    deathSaves: {
      enabled:
        'L’intégration des jets contre la mort est activée. Les marqueurs suivent désormais automatiquement les champs surveillés.',
      disabled: 'L’intégration des jets contre la mort est désactivée.',
      markerMissingDying:
        'Le marqueur mourant « {tag} » n’est pas un marqueur de cette partie, il ne s’affichera donc pas. Lancez **!aura deathsaves markers** pour obtenir les bons tags, puis **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Le marqueur stable « {tag} » n’est pas un marqueur de cette partie, il ne s’affichera donc pas. Lancez **!aura deathsaves markers** pour obtenir les bons tags, puis **!aura deathsaves stablemarker <tag>**.',
      isOff: 'L’intégration des jets contre la mort est désactivée. Activez-la d’abord avec **!aura deathsaves on**.',
      handledBy:
        'Les jets contre la mort sont gérés par {owner}, pas par HealthColors. Changez cela avec **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Sélectionnez des jetons, puis lancez **!aura deathsaves sync**.',
      syncQueued:
        'Synchronisation des jets contre la mort en file pour {synced} personnage(s) joueur(s). Ignorés : {npcs} PNJ et {unlinked} sélection(s) non liée(s) ou manquante(s).',
      successSet: 'Champ(s) de réussite des jets contre la mort réglé(s) sur « {fields} ».',
      failureSet: 'Champ(s) d’échec des jets contre la mort réglé(s) sur « {fields} ».',
      dyingDisabled: 'Marqueur mourant désactivé.',
      stableDisabled: 'Marqueur stable désactivé.',
      dyingSet: 'Marqueur mourant réglé sur « {tag} ».',
      stableSet: 'Marqueur stable réglé sur « {tag} ».',
      dyingSetMissing:
        'Marqueur mourant réglé sur « {tag} », mais ce n’est pas un marqueur de cette partie et il ne s’affichera pas. Lancez **!aura deathsaves markers** pour trouver le tag exact (les marqueurs personnalisés ont la forme Name::id).',
      stableSetMissing:
        'Marqueur stable réglé sur « {tag} », mais ce n’est pas un marqueur de cette partie et il ne s’affichera pas. Lancez **!aura deathsaves markers** pour trouver le tag exact (les marqueurs personnalisés ont la forme Name::id).',
      usage:
        'Jets contre la mort : utilisez on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync ou debug.',
      markers: {
        title: 'Marqueurs de la campagne',
        intro: 'Utilisez les boutons pour définir le marqueur **mourant** ou **stable**.',
        colMarker: 'Marqueur',
        colButtons: 'Définir comme',
        colTag: 'Tag',
        empty: 'Aucun marqueur de campagne trouvé.',
        noImage: '(aucun)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}** : les jets contre la mort ne sont pas stockés comme attributs legacy (fiche Beacon, comme D&D 2024).',
        'HealthColors les lit via l’API sheet-item, qui ne renvoie des valeurs **en direct** qu’avec **Mod Script Sandbox v{version}** ou ultérieur.',
      ],
      beaconOld: [
        'Cette partie utilise **Mod Script Sandbox {sandbox}**, donc les lectures renvoient les valeurs par défaut de la fiche (souvent toutes à 0) et les marqueurs NE suivront PAS la fiche.',
        'Changez dans Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, puis Restart. La bannière de démarrage de la console API doit alors afficher **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Cette sandbox n’a pas indiqué sa version ; vérifiez donc la bannière de démarrage de la console API :',
        '**Sandbox [v1.0 …]** : les lectures renvoient les valeurs par défaut de la fiche (souvent toutes à 0) et les marqueurs NE suivront PAS la fiche. Changez dans Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, puis Restart.',
        '**Sandbox [v1.5 …]** : tout est en ordre ; ignorez cet avis.',
      ],
      beaconOnce:
        'Affiché une fois par démarrage de la sandbox. **!aura deathsaves debug** affiche ces détails pour chaque jeton.',
      unknown: 'inconnue',
    },
    debug: {
      title: 'Débogage des jets contre la mort',
      selectForDebug: 'Sélectionnez un jeton, puis lancez **!aura deathsaves debug**.',
      token: 'Jeton',
      character: 'Personnage',
      isPlayer: 'Personnage joueur',
      bar: 'Barre de santé',
      barValue: '{bar} : valeur « {value} », max « {max} »',
      on: 'Intégration des jets contre la mort activée',
      successFields: 'Champs de réussite',
      failureFields: 'Champs d’échec',
      resolved: 'Valeurs lues',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API sheet-item (getSheetItem)',
      available: 'disponible',
      notAvailable: 'non disponible',
      legacy: 'Attributs legacy',
      legacyValue: '{total} au total ; champs surveillés stockés comme attributs legacy : {hits}/{watched}',
      markersNow: 'Marqueurs actuels',
      beaconOld:
        'Sur cette fiche (Beacon), les jets contre la mort ne sont pas des attributs legacy, et cette partie utilise Mod Script Sandbox {sandbox}. La lecture en direct nécessite v{version} : en v1.0, les valeurs lues sont celles par défaut de la fiche et les marqueurs ne suivront pas la fiche.',
      beaconUnknown:
        'Sur cette fiche (Beacon), les jets contre la mort ne sont pas des attributs legacy. La lecture en direct nécessite Mod Script Sandbox v{version} ; cette sandbox n’a pas indiqué sa version, vérifiez donc la bannière de démarrage de la console API.',
      beaconOk:
        'Sur cette fiche (Beacon), les jets contre la mort ne sont pas des attributs legacy ; ils sont lus en direct via l’API sheet-item.',
      attrs: {
        selectFirst: 'Sélectionnez un jeton, puis lancez **!aura deathsaves attrs [filter]**.',
        notLinked: 'Le jeton sélectionné n’est pas lié à un personnage.',
        none: 'Aucun attribut legacy de « {character} » ne correspond à « {filter} ». Les fiches Beacon (comme D&D 2024) gardent de nombreux champs hors des attributs legacy, ils n’apparaissent donc pas ici.',
        header: '{character} : {count} attribut(s) correspondant à « {filter} »',
      },
      watch: {
        selectFirst: 'Sélectionnez des jetons, puis lancez **!aura deathsaves watch** (ou watch reset ou watch off).',
        noFields:
          'Aucun champ de jet contre la mort à surveiller. Définissez d’abord les champs de réussite et d’échec.',
        disabled: 'Surveillance en direct des jets contre la mort désactivée pour {character}.',
        enabled: '{character} : surveillance en direct activée ; valeurs de départ enregistrées ({summary}).',
        reset: '{character} : valeurs de départ enregistrées à nouveau ({summary}).',
        noChange: '{character} : surveillance en direct activée, rien n’a changé ({summary}).',
        statusTitle: 'Surveillance des jets contre la mort',
        configured: 'Champs surveillés',
        active: 'Personnages surveillés',
        noneActive: 'Aucun personnage n’est surveillé.',
        newValue: '{field} : nouvelle valeur « {value} »',
        registered: '{field} : désormais présent avec « {value} »',
        gone: '{field} : n’est plus présent',
        cleared: '{field} : valeur effacée (était « {value} »)',
        changed: '{field} : « {from} » → « {to} »',
      },
    },
    settings: {
      language: {
        label: 'Langue',
        desc: 'Langue des menus, des messages et du document d’aide.',
      },
      showReadyMessage: {
        label: 'Afficher le message de démarrage au chargement',
        desc: 'Chuchote au MJ une courte carte avec les boutons Menu et Aide à chaque démarrage de la sandbox API.',
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Aide et référence',
      overview: {
        heading: 'Présentation',
        body: 'HealthColors colore chaque jeton selon sa santé pour que chacun voie d’un coup d’œil à quel point il est blessé. En **mode aura**, il dessine un anneau de santé Aura 1 ; en **mode teinte**, il teinte tout le jeton. Les couleurs vont de l’indemne au blessé selon la palette choisie, deviennent noires à 0 PV et bleues au-dessus des PV max. Tapez **!aura** pour le menu des réglages. Ce document est réservé au MJ et est reconstruit à chaque chargement du script ou changement de réglage.',
      },
      commands: {
        heading: 'Commandes',
        colCommand: 'Commande',
        colDesc: 'Rôle',
        sections: {
          general: 'Général',
          owners: 'Qui gère quoi (partagé avec DeathTracker)',
          health: 'Suivi de la santé',
          aura: 'Anneau de santé Aura 1 (mode aura)',
          reference: 'Valeurs de référence (non appliquées aux jetons)',
          names: 'Étiquettes de nom',
          fx: 'Effets et son',
          deathSaves: 'Intégration des jets contre la mort (facultatif, PJ uniquement)',
        },
        menu: 'Ouvrir le menu des réglages du MJ.',
        settings: 'Publier une copie en lecture seule des réglages dans le chat de la partie.',
        handout: 'Reconstruire ce document d’aide.',
        onOff:
          'Activer ou désactiver HealthColors pour toute la partie. La désactivation retire son aura ou sa teinte de tous les jetons ; l’activation rétablit les couleurs de santé.',
        forceall:
          'Recolorer tous les jetons du calque Objects. Quand HealthColors est désactivé, retire plutôt ses couleurs des jetons.',
        update: 'Recolorer uniquement les jetons sélectionnés.',
        reset: 'Remettre tous les réglages à leurs valeurs par défaut.',
        resetAll: 'Restaurer les valeurs par défaut, reconstruire les effets par défaut et actualiser tous les jetons.',
        set: 'Modifier un réglage, comme language ou showReadyMessage.',
        ownerDeathSaves: 'Qui suit les jets contre la mort et place les marqueurs mourant, stable et mort.',
        ownerColours: 'Qui colore les jetons selon la santé (aura ou teinte).',
        ownerEffects: 'Qui joue les effets de dégâts et de soin.',
        bar: 'Choisir la barre du jeton qui contient les PV. La barre 4 nécessite Maximum Token Bubbles/Bars réglé sur 4.',
        tint: 'Basculer entre le mode Aura 1 et le mode teinte.',
        palette: 'Choisir la palette de couleurs de santé.',
        perc: 'Seuil de PV (en %) à partir duquel la couleur s’affiche, et en dessous : 0 = jamais, 100 = toujours.',
        pcNpc: 'Suivre la santé des jetons de personnages joueurs ou de PNJ.',
        dead: 'Ajouter le marqueur de mort (X rouge) aux PNJ ou aux PJ à 0 PV.',
        oneoff: 'Suivre aussi les jetons qui ne sont pas liés à un personnage.',
        size: 'Rayon de l’anneau en unités de page (généralement des pieds) au-delà du bord du jeton. Par défaut 0,35.',
        a1shape:
          'Forme de l’anneau : Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border ou Hex Border.',
        opacity: 'Opacité de l’anneau en pourcentage. 100 = opaque.',
        lock: 'Empêcher (ou autoriser) les joueurs contrôlant le jeton de modifier Aura 1.',
        a1tint: 'Référence de couleur Aura 1 (le mode aura colore l’anneau selon la santé).',
        a2size: 'Référence de rayon Aura 2.',
        a2shape: 'Référence de forme Aura 2 (l’une des six formes de Roll20).',
        a2tint: 'Référence de couleur Aura 2.',
        gmpc: 'Le MJ voit les étiquettes de nom des PJ : Oui = toujours, Non = jamais, Désactivé = laisser le réglage Roll20.',
        gmnpc: 'Le MJ voit les étiquettes de nom des PNJ.',
        pcpc: 'Les joueurs voient les étiquettes de nom des PJ.',
        pcnpc: 'Les joueurs voient les étiquettes de nom des PNJ.',
        fx: 'Activer ou désactiver les effets de particules de soin et de dégâts.',
        heal: 'Effet de soin : une couleur hex, un effet intégré (glow-holy), le nom ou l’id d’un effet personnalisé, ou default.',
        hurt: 'Effet de dégâts : les mêmes possibilités que pour le soin (p. ex. explode-blood).',
        listfx: 'Lister les effets personnalisés avec des boutons Soin et Dégâts, plus les noms des effets intégrés.',
        resetFx: 'Reconstruire les effets personnalisés -DefaultHeal et -DefaultHurt.',
        deadfx:
          'Piste(s) du Jukebox à jouer quand un jeton meurt (séparez-les par des virgules pour un choix au hasard), ou None.',
        dsOnOff: 'Activer ou désactiver l’intégration des jets contre la mort.',
        dsSuccess: 'Nom(s) du ou des champs de réussite.',
        dsFailure: 'Nom(s) du ou des champs d’échec.',
        dsDying: 'Marqueur pour un PJ mourant (skull par défaut).',
        dsStable: 'Marqueur pour un PJ stable (green par défaut).',
        dsMarkers: 'Lister les tags des marqueurs d’état de la partie.',
        dsSync: 'Revérifier maintenant les marqueurs de jets contre la mort des jetons sélectionnés.',
        dsDebug: 'Rapport de diagnostic pour les jetons sélectionnés.',
        dsWatch: 'Surveillance de débogage des champs surveillés.',
        dsWatchStatus: 'Débogage : afficher les champs et les personnages surveillés.',
        dsAttrs: 'Débogage : lister les attributs legacy du personnage sélectionné.',
      },
      shapes: {
        heading: 'Formes et apparence de l’aura',
        intro: 'En mode aura, HealthColors contrôle Aura 1 sur chaque jeton coloré et règle :',
        colSetting: 'Réglage',
        colCommand: 'Commande',
        colDesc: 'Rôle',
        radius: 'Rayon',
        radiusDesc: 'Unités de page au-delà du bord du jeton (pieds sur une grille standard de 5 ft).',
        shape: 'Forme',
        shapeDesc:
          '**Auto** = Hex sur les pages à grille hexagonale quand le rayon atteint au moins une case, sinon Circle. **Auto Border** = les versions en contour. **Keep** = ne jamais changer la forme du jeton. Ou choisissez Circle, Square, Hex, Circle Border, Square Border ou Hex Border. Les formes Border dessinent un contour sans ombrer le jeton. Les formes en deux mots peuvent s’écrire avec ou sans espace.',
        opacity: 'Opacité',
        opacityDesc: 'En dessous de 100, la carte se voit à travers l’anneau.',
        lock: 'Verrou joueurs',
        lockDesc: 'Empêche les joueurs contrôlant le jeton de modifier Aura 1 tant que HealthColors le gère.',
        after:
          'Modifier l’un de ces réglages actualise immédiatement tous les jetons. En mode aura, les modifications manuelles d’Aura 1 sont annulées quand les PV changent ou que le jeton est enregistré (utilisez la forme **Keep** pour gérer les formes vous-même). Passer en mode teinte efface Aura 1, remet sa forme sur Circle (sauf avec Keep) et permet de nouveau aux joueurs de la modifier. HealthColors ne touche jamais à Aura 2. Passer en mode aura efface la teinte appliquée par HealthColors ; ensuite, il ne touche plus à la teinte du jeton, et une teinte appliquée par vous ou par un autre Mod est conservée.',
      },
      palettes: {
        heading: 'Palettes de couleurs',
        intro:
          'Choisissez avec **!aura palette <name>** ; tous les jetons sont actualisés immédiatement. Les couleurs se fondent progressivement de Haut (100 % des PV) à Bas (juste au-dessus de 0) en passant par Moyen (50 %).',
        colPalette: 'Palette',
        colHigh: 'Haut (100 %)',
        colMid: 'Moyen (50 %)',
        colLow: 'Bas (près de 0)',
        colDead: 'Mort (0 PV)',
        inUse: '(utilisée)',
        above: 'Au-dessus des PV max (PV temporaires), la couleur est toujours bleue :',
      },
      attributes: {
        heading: 'Référence des attributs',
        intro:
          'HealthColors ajoute ces attributs à un personnage la première fois qu’il le traite (USECOLOR à **YES**, les autres à **DEFAULT**). Modifiez-les dans l’onglet Attributes and Abilities de la fiche pour qu’un personnage diffère des réglages globaux.',
        colAttribute: 'Attribut',
        colControls: 'Contrôle',
        colValues: 'Valeurs',
        useColor: 'Couleur de santé',
        useColorValues: 'YES = colorer ce personnage selon sa santé · NO = ne jamais colorer ses jetons.',
        useBlood: 'Effet de dégâts',
        useBloodValues:
          'DEFAULT = effet de dégâts global · OFF ou NO = aucun effet HealthColors pour ce personnage · une couleur hex · un ou plusieurs noms d’effets (intégrés ou personnalisés), séparés par des virgules.',
        useHeal: 'Effet de soin',
        useHealValues:
          'DEFAULT = effet de soin global · OFF ou NO = aucun effet de soin pour ce personnage · une couleur hex · un ou plusieurs noms d’effets, séparés par des virgules.',
        after:
          'Une liste comme splatter-blood, Bone Shards joue chaque entrée. Un effet personnalisé qui n’existe plus est remplacé par l’effet par défaut, et le MJ en est informé une fois.',
      },
      integrations: {
        heading: 'Intégrations facultatives',
        detected: '(détecté)',
        notInstalled: '(non installé)',
        on: '(activé)',
        off: '(désactivé)',
        deathSaves: 'Intégration des jets contre la mort',
        deathSavesBody:
          'Désactivée par défaut ; activez-la avec **!aura deathsaves on**. Pour les personnages joueurs à 0 PV, elle affiche **mourant** (skull par défaut), **stable** après 3 réussites (green par défaut) et **mort** après 3 échecs (X rouge), en suivant automatiquement les champs de jets contre la mort surveillés. Les PNJ gardent le simple marqueur de mort. Règles dans l’ordre : 3 échecs ou plus = mort, sinon 3 réussites ou plus = stable, sinon mourant. Un soin au-dessus de 0 PV retire les marqueurs.',
        deathSavesFields:
          'Champs surveillés : réussite {success}, échec {failure}. Pour un marqueur personnalisé comme Unconscious, obtenez son tag exact avec **!aura deathsaves markers**. Les fiches D&D 2024 (Beacon) nécessitent Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Cette partie : {sandbox}.',
        tokenMod:
          'Quand TokenMod est installé, HealthColors écoute ses modifications de jetons, donc des PV réglés avec !token-mod mettent à jour couleurs, marqueurs et effets comme une modification manuelle.',
        smartAoe:
          'Quand SmartAoE est installé, HealthColors écoute ses modifications de jetons, donc les dégâts et soins de zone recolorent les jetons et mettent à jour les marqueurs de mort. Si une AoE a un zeroHPmarker défini, c’est le marqueur de SmartAoE qui est utilisé : HealthColors n’ajoute aucun marqueur de mort (ni mourant) à un jeton à 0 PV qui porte déjà un marqueur 0 PV de SmartAoE. Le son de mort est tout de même joué.',
        deathTracker:
          'HealthColors et DeathTracker 1.0 ou ultérieur peuvent tous deux suivre les jets contre la mort avec les marqueurs mourant, stable et mort, colorer les jetons selon la santé et jouer les effets de dégâts et de soin. Qui gère quoi, dans le menu, choisit HealthColors, DeathTracker ou Désactivé pour chacun, et les réglages de DeathTracker affichent le même choix : le modifier dans l’un des Mods le modifie pour les deux. Au départ, DeathTracker gère les jets contre la mort et HealthColors les couleurs et les effets ; sans DeathTracker, HealthColors gère les trois. Le son de mort et les étiquettes de nom relèvent toujours de HealthColors, et le marqueur bloodied toujours de DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr et autres scripts d’attributs',
        attributeScriptsBody:
          'Les scripts qui modifient l’attribut PV au lieu de la barre du jeton sont détectés par l’écouteur d’attributs ; rien à configurer.',
        oneClick: 'Options d’installation One-Click',
        oneClickBody:
          'Chaque réglage peut être défini à l’avance dans la boîte de dialogue d’installation One-Click. Les valeurs sont appliquées au premier démarrage et à chaque enregistrement de la boîte de dialogue ; les modifications faites en jeu avec !aura sont conservées entre les enregistrements.',
        api: 'API de script',
        apiBody:
          'D’autres scripts peuvent demander à HealthColors de recolorer un jeton avec HealthColors.update(token, prev), où prev contient les valeurs précédentes du jeton (ou rien).',
      },
      tips: {
        heading: 'Astuces et dépannage',
        items: [
          '**Visibilité de l’aura :** le rayon de l’anneau est en unités de page depuis le bord du jeton. La valeur par défaut 0,35 peut sembler discrète ; augmentez-la (p. ex. 3) ou utilisez une forme Border pour un anneau plus marqué.',
          '**Modifications manuelles :** en mode aura, les modifications manuelles de couleur, rayon ou forme d’Aura 1 sont annulées quand les PV changent ou que le jeton est enregistré. Utilisez la forme Keep pour gérer les formes vous-même, ou le mode teinte pour laisser Aura 1 libre.',
          '**Forme Auto :** Auto utilise Hex sur les pages à grille hexagonale (verticale ou horizontale) dès que le rayon atteint au moins une case (p. ex. 5 ft), et Circle sinon. Roll20 dessine les auras hexagonales et carrées en cases entières, donc un petit rayon montre peu ou rien avec ces formes.',
          '**Mise à jour depuis 2.3 ou antérieur :** si la forme d’Aura 1 indique Keep, l’ancien Circle par défaut a été changé pour ne pas modifier les formes existantes. Choisissez Auto ou une autre forme pour que HealthColors la gère.',
          '**Changements de palette :** modifier la palette, le rayon, la forme, l’opacité ou le verrou joueurs actualise immédiatement tous les jetons.',
          '**Jetons non liés :** activez Suivre les jetons non liés pour colorer les jetons qui ne sont pas liés à un personnage.',
          '**PV max manquants :** un jeton sans max dans la barre de santé reste non coloré tant qu’aucun max n’est défini.',
          '**Barre 4 :** la barre 4 ne fonctionne que si Game Settings → Maximum Token Bubbles/Bars est réglé sur 4.',
          '**« L’effet … est introuvable » :** un effet personnalisé que vous avez choisi (soin ou dégâts global, ou USEBLOOD ou USEHEAL d’un personnage) n’existe plus. Lancez !aura listfx et choisissez un effet valide ; la gerbe par défaut est jouée en attendant.',
          '**Couleurs d’effets incorrectes :** certaines combinaisons de sandbox et de navigateur affichent mal les couleurs des effets. HealthColors met à jour ses effets par défaut et les génère par id pour garder des couleurs stables ; !aura reset-fx les reconstruit.',
          '**Les marqueurs de jets contre la mort ne se mettent pas à jour :** sur les fiches D&D 2024, passez la partie sur Mod Script Sandbox v1.5. Utilisez !aura deathsaves debug sur le jeton, et !aura deathsaves sync pour revérifier.',
          '**Ce document :** il est reconstruit au chargement du script et après chaque changement de réglage. Lancez !aura handout s’il disparaît.',
        ],
      },
      current: {
        heading: 'Réglages actuels',
        colSetting: 'Réglage',
        colValue: 'Valeur',
        enabled: 'Activé',
        healthBar: 'Barre de santé',
        mode: 'Mode',
        palette: 'Palette',
        perc: 'Afficher à % de PV ou moins (PJ / PNJ)',
        track: 'Suivre PJ / PNJ',
        dead: 'Marqueur de mort sur PJ / PNJ',
        radius: 'Rayon Aura 1 (unités)',
        shape: 'Forme Aura 1',
        opacity: 'Opacité Aura 1 %',
        lock: 'Verrouiller Aura 1 (joueurs)',
        oneOff: 'Suivre les jetons non liés',
        fx: 'Effets soin / dégâts',
        deathSound: 'Son de mort',
        deathSaves: 'Intégration des jets contre la mort',
        language: 'Langue',
        showReady: 'Message de démarrage au chargement',
      },
      languages: {
        heading: 'Langues',
        body: 'HealthColors parle ces langues. Le menu, les messages et ce document utilisent celle choisie avec **!aura set language <code>** ou l’option One-Click Language.',
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom natif',
      },
      credits: {
        heading: 'Crédits',
        body: 'Auteur original DXWarlock · modification 1.7.1 par Surok · version 2 par MidNiteShadow7.',
        maintainer: 'Maintenu par',
      },
    },
  };

  // HealthColors text in German.

  var localeDe = {
    common: {
      yes: 'Ja',
      no: 'Nein',
      off: 'Aus',
      none: 'keine',
      on: 'an',
      unnamedToken: '(unbenannter Token)',
      unnamed: '(unbenannt)',
      any: '(beliebig)',
      missing: '(fehlt)',
      notFound: '(nicht gefunden)',
      noneConfigured: '(nichts eingestellt)',
      characterNotFound: '(Charakter nicht gefunden)',
      unknownCharacter: 'Unbekannter Charakter ({id})',
      fields: '{count} Felder',
      tint: 'Tönung',
      aura1: 'Aura 1',
      redX: 'Rotes X',
    },
    welcome: {
      body: '**HealthColors {version}** ist bereit. Es färbt Tokens nach ihrer Gesundheit, sobald sich ihre TP ändern. Im Menü lassen sich Gesundheitsleiste, Aura oder Tönung wählen und festlegen, wer was mit DeathTracker übernimmt.',
    },
    ready: {
      body: '**HealthColors {version}** ist bereit.',
      hint: 'Für eine kurze Bereit-Karte bei jedem Start der API-Sandbox im Menü "{setting}" einschalten.',
    },
    buttons: {
      menu: 'Menü',
      help: 'Hilfe',
      hideReady: 'Beim Laden ausblenden',
      refreshAll: 'Alle aktualisieren',
      updateSelected: 'Auswahl aktualisieren',
      postSettings: 'Einstellungen posten',
      openHelp: 'Hilfe öffnen',
      rebuildHelp: 'Hilfe neu erstellen',
      listFx: 'Effekte auflisten',
      syncSelected: 'Auswahl abgleichen',
      markers: 'Marker',
      heal: 'Heilung',
      hurt: 'Schaden',
      dying: 'Sterbend',
      stable: 'Stabil',
      open: 'Öffnen',
    },
    tips: {
      updateSelected: 'Ausgewählte Tokens jetzt neu einfärben',
      refreshAll: 'Alle Tokens auf der Seite neu einfärben',
      postSettings: 'Eine schreibgeschützte Kopie dieser Einstellungen im Spielchat posten',
      tint: 'Zwischen Aura-1-Ring und Token-Tönung wechseln',
      perc: '0 = nie, 100 = immer',
      names: 'Ja = immer zeigen, Nein = immer verbergen, Aus = Token-Einstellung nicht ändern',
    },
    prompts: {
      healthBar: 'Gesundheitsleiste',
      palette: 'Palette',
      pcPercent: 'SC-Prozent',
      npcPercent: 'NSC-Prozent',
      setting: 'Einstellung',
      radius: 'Radius in Seiteneinheiten',
      shape: 'Form',
      opacity: 'Deckkraft % (1-100)',
      healFx: 'Heileffekt (Hex-Farbe oder Effektname oder default)',
      hurtFx: 'Schadenseffekt (Hex-Farbe oder Effektname oder default)',
      deathSound: 'Jukebox-Titel oder None',
      successFields: 'Erfolgsfelder durch Kommas getrennt',
      failureFields: 'Fehlschlagfelder durch Kommas getrennt',
      dyingMarker: 'Sterbend-Marker',
      stableMarker: 'Stabil-Marker',
      colour: 'Farbe (6-stelliger Hex-Wert)',
      language: 'Sprache',
      ownerDeathSaves: 'Todesrettungswürfe und 0-TP-Marker',
      ownerColours: 'Gesundheitsfarben',
      ownerEffects: 'Schadens- und Heileffekte',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors-Einstellungen',
      sections: {
        owners: 'Wer übernimmt was',
        general: 'Allgemein',
        tracking: 'Verfolgung und Marker',
        names: 'Namensschilder',
        aura: 'Aura-1-Ring',
        fx: 'Effekte und Sound',
        deathSaves: 'Todesrettungswurf-Integration',
        reference: 'Referenzwerte (nicht angewendet)',
      },
      rows: {
        enabled: 'Aktiviert',
        healthBar: 'Gesundheitsleiste',
        colourWith: 'Färben mit',
        palette: 'Palette',
        showAtOrBelow: 'Zeigen bei TP % oder weniger',
        percValue: 'SC {pc} / NSC {npc}',
        oneOff: 'Unverknüpfte Tokens verfolgen',
        trackPcNpc: 'SC / NSC verfolgen',
        deadPcNpc: 'Tot-Marker SC / NSC',
        pcs: 'SC',
        npcs: 'NSC',
        gmSees: 'SL sieht',
        playersSee: 'Spieler sehen',
        radius: 'Radius (Einheiten)',
        shape: 'Form',
        opacity: 'Deckkraft %',
        lock: 'Für Spieler sperren',
        fx: 'Heil- / Schadenseffekte',
        healFx: 'Heileffekt',
        hurtFx: 'Schadenseffekt',
        deathSound: 'Todessound',
        fxList: 'Effektliste',
        successFields: 'Erfolgsfelder',
        failureFields: 'Fehlschlagfelder',
        dyingStable: 'Sterbend- / Stabil-Marker',
        deadMarker: 'Tot-Marker',
        tools: 'Werkzeuge',
        aura1Colour: 'Aura-1-Farbe',
        aura2RadiusShape: 'Aura-2-Radius / -Form',
        aura2Colour: 'Aura-2-Farbe',
        language: 'Sprache',
        showReady: 'Bereit-Meldung beim Laden',
      },
      notes: {
        ownersShared: 'Mit DeathTracker geteilt: Änderungen hier gelten auch dort.',
        ownersAlone:
          'DeathTracker ist nicht installiert, daher übernimmt HealthColors diese Bereiche, sofern nicht Aus eingestellt ist.',
        tintOn: 'Tönungsmodus ist an: Diese Werte gelten nach dem Wechsel zurück zu Aura 1.',
        deathSavesElsewhere:
          'Todesrettungswürfe und 0-TP-Marker übernimmt {owner}, daher werden diese Einstellungen nicht genutzt.',
        sandbox:
          'Beacon-Bögen brauchen Mod Script Sandbox v{version} für die Live-Synchronisierung der Todesrettungswürfe (dieses Spiel: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Todesrettungswürfe und 0-TP-Marker',
        colours: 'Gesundheitsfarben',
        effects: 'Schadens- und Heileffekte',
      },
      off: 'Aus',
      notInstalled: '{name} (nicht installiert)',
      usage: 'Verwendung: **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Dieser Befehl ist nur für die SL.',
      unknown: 'Unbekannte Option "{option}". **!aura** öffnet das Menü.',
      updating: 'Tokens werden aktualisiert…',
      barSet: 'Gesundheitsleiste auf {bar} gesetzt. Alle Tokens werden aktualisiert…',
      barInvalid:
        'Ungültige Leiste "{bar}". **!aura bar 1**, 2, 3 oder 4 verwenden (Leiste 4 erfordert Maximum Token Bubbles/Bars auf 4).',
      handoutRebuilt: 'Hilfe-Handout neu erstellt.',
      handoutFailed: 'Das Hilfe-Handout konnte nicht erstellt werden. Siehe API-Konsole.',
      stateReset: 'Alle Einstellungen sind auf die Standardwerte zurückgesetzt.',
      notToken: 'Ein Skript hat HealthColors gebeten, etwas zu aktualisieren, das kein Token ist.',
      setUsage: 'Verwendung: **!aura set <setting> <value>**. Einstellungen: {settings}.',
      setUnknown: 'Unbekannte Einstellung "{setting}".',
      setDone: '{setting} ist jetzt {value}.',
      setInvalid:
        '{setting} kann nicht auf "{value}" gesetzt werden. Möglich: {allowed}. Der Wert ist weiterhin {current}.',
      languageSet: 'HealthColors spricht jetzt {language}.',
      languageUnknown: 'Unbekannte Sprache "{language}". Einen dieser Codes verwenden: {codes}.',
    },
    refresh: {
      start: '{count} Tokens werden aktualisiert…',
      done: 'Alle Tokens sind aktualisiert.',
      selectFirst:
        'Zuerst einen oder mehrere Tokens auswählen, dann **Auswahl aktualisieren** drücken (oder **!aura update** ausführen).',
      updated: '{count} Token(s) aktualisiert:',
    },
    install: {
      creatingHurt: 'Standard-Schadenseffekt wird erstellt (-DefaultHurt).',
      creatingHeal: 'Standard-Heileffekt wird erstellt (-DefaultHeal).',
      resetAll:
        'Alles zurückgesetzt: Standardwerte wiederhergestellt, Standardeffekte neu erstellt und alle Tokens aktualisiert.',
    },
    oneClick: {
      title: 'One-Click-Optionen',
      none: 'One-Click-Optionen geladen: keine Einstellungen geändert.',
      applied: 'Angewendete One-Click-Optionen:',
    },
    fx: {
      unknownHeal:
        'Unbekannter Heileffekt "{name}". Eine Hex-Farbe (z. B. FDDC5C), einen eingebauten Effekt wie glow-holy oder den Namen oder die ID eines eigenen Effekts aus **!aura listfx** verwenden. "{current}" bleibt.',
      unknownHurt:
        'Unbekannter Schadenseffekt "{name}". Eine Hex-Farbe (z. B. FF0000), einen eingebauten Effekt wie explode-blood oder den Namen oder die ID eines eigenen Effekts aus **!aura listfx** verwenden. "{current}" bleibt.',
      missingHeal:
        'Heileffekt "{name}" wurde nicht gefunden. Mit **!aura heal <effect>** korrigieren (siehe **!aura listfx**); bis dahin wird der Standard-Heileffekt abgespielt.',
      missingHurt:
        'Schadenseffekt "{name}" wurde nicht gefunden. Mit **!aura hurt <effect>** korrigieren (siehe **!aura listfx**); bis dahin wird der Standard-Schadenseffekt abgespielt.',
      missingUseHeal:
        'Heileffekt "{name}" für "{character}" wurde nicht gefunden. Das Attribut USEHEAL dieses Charakters korrigieren; bis dahin wird der Standard-Heileffekt abgespielt.',
      missingUseBlood:
        'Schadenseffekt "{name}" für "{character}" wurde nicht gefunden. Das Attribut USEBLOOD dieses Charakters korrigieren; bis dahin wird der Standard-Schadenseffekt abgespielt.',
      recreating: 'Standard-Schadens- und Heileffekte werden neu erstellt.',
      list: {
        title: 'Heil- und Schadenseffekte',
        current: 'Aktuell: Heilung **{heal}**, Schaden **{hurt}**',
        colSet: 'Setzen',
        colName: 'Eigener Effekt',
        colId: 'ID',
        empty: 'Noch keine eigenen Effekte in diesem Spiel (im Menü Effects erstellen).',
        builtin: 'Eingebaute Effekte heißen Typ-Farbe, zum Beispiel glow-holy oder explode-blood.',
        types: 'Typen: {list}',
        colours: 'Farben: {list}',
        howTo:
          'Mit **!aura heal <effect>** oder **!aura hurt <effect>** einen Effekt setzen; eine 6-stellige Hex-Farbe färbt stattdessen den Standardeffekt um.',
      },
    },
    deathSaves: {
      enabled:
        'Die Todesrettungswurf-Integration ist an. Die Todesrettungswurf-Marker folgen jetzt automatisch den beobachteten Feldern.',
      disabled: 'Die Todesrettungswurf-Integration ist aus.',
      markerMissingDying:
        'Sterbend-Marker "{tag}" ist kein Marker in diesem Spiel und wird daher nicht angezeigt. **!aura deathsaves markers** zeigt die richtigen Tags, danach **!aura deathsaves dyingmarker <tag>** ausführen.',
      markerMissingStable:
        'Stabil-Marker "{tag}" ist kein Marker in diesem Spiel und wird daher nicht angezeigt. **!aura deathsaves markers** zeigt die richtigen Tags, danach **!aura deathsaves stablemarker <tag>** ausführen.',
      isOff: 'Die Todesrettungswurf-Integration ist aus. Zuerst mit **!aura deathsaves on** einschalten.',
      handledBy:
        'Todesrettungswürfe übernimmt {owner}, nicht HealthColors. Ändern mit **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Tokens auswählen, dann **!aura deathsaves sync** ausführen.',
      syncQueued:
        'Todesrettungswurf-Synchronisierung für {synced} Spielercharakter(e) eingereiht. Übersprungen: {npcs} NSC und {unlinked} unverknüpfte oder fehlende Auswahl(en).',
      successSet: 'Erfolgsfeld(er) für Todesrettungswürfe auf "{fields}" gesetzt.',
      failureSet: 'Fehlschlagfeld(er) für Todesrettungswürfe auf "{fields}" gesetzt.',
      dyingDisabled: 'Sterbend-Marker ausgeschaltet.',
      stableDisabled: 'Stabil-Marker ausgeschaltet.',
      dyingSet: 'Sterbend-Marker auf "{tag}" gesetzt.',
      stableSet: 'Stabil-Marker auf "{tag}" gesetzt.',
      dyingSetMissing:
        'Sterbend-Marker auf "{tag}" gesetzt, aber das ist kein Marker in diesem Spiel und wird nicht angezeigt. **!aura deathsaves markers** zeigt den genauen Tag (eigene Marker sehen aus wie Name::id).',
      stableSetMissing:
        'Stabil-Marker auf "{tag}" gesetzt, aber das ist kein Marker in diesem Spiel und wird nicht angezeigt. **!aura deathsaves markers** zeigt den genauen Tag (eigene Marker sehen aus wie Name::id).',
      usage:
        'Todesrettungswürfe: on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync oder debug verwenden.',
      markers: {
        title: 'Kampagnen-Marker',
        intro: 'Mit den Schaltflächen den **Sterbend**- oder **Stabil**-Marker setzen.',
        colMarker: 'Marker',
        colButtons: 'Setzen als',
        colTag: 'Tag',
        empty: 'Keine Kampagnen-Marker gefunden.',
        noImage: '(keins)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: Todesrettungswürfe werden nicht als Legacy-Attribute gespeichert (ein Beacon-Bogen wie D&D 2024).',
        'HealthColors liest sie über die Sheet-Item-API, die erst ab **Mod Script Sandbox v{version}** **Live**-Werte liefert.',
      ],
      beaconOld: [
        'Dieses Spiel läuft auf **Mod Script Sandbox {sandbox}**, daher liefern Abfragen die Standardwerte des Bogens (oft alle 0) und die Marker folgen dem Bogen NICHT.',
        'Unter Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** wechseln und dann Restart wählen. Das Startbanner der API-Konsole sollte danach **Sandbox [v1.5 …]** zeigen.',
      ],
      beaconUnknown: [
        'Diese Sandbox hat ihre Version nicht gemeldet, daher das Startbanner der API-Konsole prüfen:',
        '**Sandbox [v1.0 …]**: Abfragen liefern die Standardwerte des Bogens (oft alle 0) und die Marker folgen dem Bogen NICHT. Unter Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** wechseln und dann Restart wählen.',
        '**Sandbox [v1.5 …]**: alles in Ordnung; diesen Hinweis ignorieren.',
      ],
      beaconOnce:
        'Wird einmal pro Sandbox-Start angezeigt. **!aura deathsaves debug** zeigt diese Details für jeden Token.',
      unknown: 'unbekannt',
    },
    debug: {
      title: 'Todesrettungswurf-Debug',
      selectForDebug: 'Einen Token auswählen, dann **!aura deathsaves debug** ausführen.',
      token: 'Token',
      character: 'Charakter',
      isPlayer: 'Spielercharakter',
      bar: 'Gesundheitsleiste',
      barValue: '{bar}: Wert "{value}", Max "{max}"',
      on: 'Todesrettungswurf-Integration an',
      successFields: 'Erfolgsfelder',
      failureFields: 'Fehlschlagfelder',
      resolved: 'Gelesene Werte',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Sheet-Item-API (getSheetItem)',
      available: 'verfügbar',
      notAvailable: 'nicht verfügbar',
      legacy: 'Legacy-Attribute',
      legacyValue: '{total} insgesamt; als Legacy-Attribute gespeicherte beobachtete Felder: {hits}/{watched}',
      markersNow: 'Aktuelle Marker',
      beaconOld:
        'Todesrettungswürfe sind auf diesem Bogen (Beacon) keine Legacy-Attribute, und dieses Spiel läuft auf Mod Script Sandbox {sandbox}. Live-Lesen erfordert v{version}: Unter v1.0 werden die Standardwerte des Bogens gelesen und die Marker folgen dem Bogen nicht.',
      beaconUnknown:
        'Todesrettungswürfe sind auf diesem Bogen (Beacon) keine Legacy-Attribute. Live-Lesen erfordert Mod Script Sandbox v{version}; diese Sandbox hat ihre Version nicht gemeldet, daher das Startbanner der API-Konsole prüfen.',
      beaconOk:
        'Todesrettungswürfe sind auf diesem Bogen (Beacon) keine Legacy-Attribute; sie werden live über die Sheet-Item-API gelesen.',
      attrs: {
        selectFirst: 'Einen Token auswählen, dann **!aura deathsaves attrs [filter]** ausführen.',
        notLinked: 'Der ausgewählte Token ist mit keinem Charakter verknüpft.',
        none: 'Keine Legacy-Attribute bei "{character}", die zu "{filter}" passen. Beacon-Bögen (wie D&D 2024) speichern viele Felder außerhalb der Legacy-Attribute, daher erscheinen sie hier nicht.',
        header: '{character}: {count} Attribut(e) passend zu "{filter}"',
      },
      watch: {
        selectFirst: 'Tokens auswählen, dann **!aura deathsaves watch** ausführen (oder watch reset bzw. watch off).',
        noFields: 'Keine Todesrettungswurf-Felder zum Beobachten. Zuerst Erfolgs- und Fehlschlagfelder festlegen.',
        disabled: 'Live-Beobachtung der Todesrettungswürfe für {character} ausgeschaltet.',
        enabled: '{character}: Live-Beobachtung an; Startwerte erfasst ({summary}).',
        reset: '{character}: Startwerte erneut erfasst ({summary}).',
        noChange: '{character}: Live-Beobachtung an, nichts geändert ({summary}).',
        statusTitle: 'Todesrettungswurf-Beobachtung',
        configured: 'Beobachtete Felder',
        active: 'Beobachtete Charaktere',
        noneActive: 'Es werden keine Charaktere beobachtet.',
        newValue: '{field}: neuer Wert "{value}"',
        registered: '{field}: jetzt vorhanden als "{value}"',
        gone: '{field}: nicht mehr vorhanden',
        cleared: '{field}: Wert geleert (war "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Sprache',
        desc: 'Sprache für Menüs, Meldungen und das Hilfe-Handout.',
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü und Hilfe.',
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hilfe und Referenz',
      overview: {
        heading: 'Überblick',
        body: 'HealthColors färbt jeden Token nach seiner Gesundheit, sodass alle auf einen Blick sehen, wie schwer er verletzt ist. Im **Aura-Modus** zeichnet es einen Gesundheitsring mit Aura 1; im **Tönungsmodus** tönt es den ganzen Token. Die Farben wandern entlang der gewählten Palette von gesund zu verletzt, werden bei 0 TP schwarz und über den maximalen TP blau. **!aura** öffnet das Einstellungsmenü. Dieses Handout ist nur für die SL und wird bei jedem Laden des Skripts oder jeder Einstellungsänderung neu erstellt.',
      },
      commands: {
        heading: 'Befehle',
        colCommand: 'Befehl',
        colDesc: 'Funktion',
        sections: {
          general: 'Allgemein',
          owners: 'Wer übernimmt was (mit DeathTracker geteilt)',
          health: 'Gesundheitsverfolgung',
          aura: 'Aura-1-Gesundheitsring (Aura-Modus)',
          reference: 'Referenzwerte (nicht auf Tokens angewendet)',
          names: 'Namensschilder',
          fx: 'Effekte und Sound',
          deathSaves: 'Todesrettungswurf-Integration (optional, nur SC)',
        },
        menu: 'Das SL-Einstellungsmenü öffnen.',
        settings: 'Eine schreibgeschützte Kopie der Einstellungen im Spielchat posten.',
        handout: 'Dieses Hilfe-Handout neu erstellen.',
        onOff:
          'HealthColors für das ganze Spiel ein- oder ausschalten. Ausschalten entfernt seine Aura oder Tönung von allen Tokens, Einschalten stellt die Gesundheitsfarben wieder her.',
        forceall:
          'Alle Tokens auf der Objects-Ebene neu einfärben. Ist HealthColors ausgeschaltet, werden stattdessen seine Farben von ihnen entfernt.',
        update: 'Nur die ausgewählten Tokens neu einfärben.',
        reset: 'Alle Einstellungen auf die Standardwerte zurücksetzen.',
        resetAll: 'Standardwerte wiederherstellen, Standardeffekte neu erstellen und alle Tokens aktualisieren.',
        set: 'Eine Einstellung ändern, etwa language oder showReadyMessage.',
        ownerDeathSaves: 'Wer Todesrettungswürfe verfolgt und die Marker für sterbend, stabil und tot setzt.',
        ownerColours: 'Wer Tokens nach Gesundheit färbt (Aura oder Tönung).',
        ownerEffects: 'Wer die Schadens- und Heileffekte abspielt.',
        bar: 'Die Token-Leiste mit den TP wählen. Leiste 4 erfordert Maximum Token Bubbles/Bars auf 4.',
        tint: 'Zwischen Aura-1-Modus und Tönungsmodus wechseln.',
        palette: 'Die Farbpalette für die Gesundheit wählen.',
        perc: 'TP %, bei dem oder unter dem die Farbe erscheint: 0 = nie, 100 = immer.',
        pcNpc: 'Gesundheit auf Tokens von Spielercharakteren oder NSC verfolgen.',
        dead: 'Den Tot-Marker (Rotes X) bei 0 TP an NSC oder SC setzen.',
        oneoff: 'Auch Tokens verfolgen, die mit keinem Charakter verknüpft sind.',
        size: 'Ringradius in Seiteneinheiten (meist Fuß) über den Token-Rand hinaus. Standard 0,35.',
        a1shape:
          'Ringform: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border oder Hex Border.',
        opacity: 'Deckkraft des Rings in Prozent. 100 = deckend.',
        lock: 'Steuernden Spielern das Bearbeiten von Aura 1 verbieten (oder erlauben).',
        a1tint: 'Referenz für die Aura-1-Farbe (im Aura-Modus wird der Ring nach Gesundheit gefärbt).',
        a2size: 'Referenz für den Aura-2-Radius.',
        a2shape: 'Referenz für die Aura-2-Form (eine der sechs Roll20-Formen).',
        a2tint: 'Referenz für die Aura-2-Farbe.',
        gmpc: 'SL sieht SC-Namensschilder: Ja = immer, Nein = nie, Aus = Roll20-Einstellung belassen.',
        gmnpc: 'SL sieht NSC-Namensschilder.',
        pcpc: 'Spieler sehen SC-Namensschilder.',
        pcnpc: 'Spieler sehen NSC-Namensschilder.',
        fx: 'Die Partikeleffekte für Heilung und Schaden ein- oder ausschalten.',
        heal: 'Heileffekt: eine Hex-Farbe, ein eingebauter Effekt (glow-holy), Name oder ID eines eigenen Effekts, oder default.',
        hurt: 'Schadenseffekt: dieselben Arten wie bei Heilung (z. B. explode-blood).',
        listfx:
          'Eigene Effekte mit Schaltflächen für Heilung und Schaden auflisten, dazu die Namen der eingebauten Effekte.',
        resetFx: 'Die eigenen Effekte -DefaultHeal und -DefaultHurt neu erstellen.',
        deadfx:
          'Jukebox-Titel, der beim Tod eines Tokens abgespielt wird (mehrere durch Kommas getrennt für eine Zufallsauswahl), oder None.',
        dsOnOff: 'Die Todesrettungswurf-Integration ein- oder ausschalten.',
        dsSuccess: 'Name(n) der Erfolgsfelder.',
        dsFailure: 'Name(n) der Fehlschlagfelder.',
        dsDying: 'Marker für einen sterbenden SC (Standard skull).',
        dsStable: 'Marker für einen stabilen SC (Standard green).',
        dsMarkers: 'Die Statusmarker-Tags des Spiels auflisten.',
        dsSync: 'Die Todesrettungswurf-Marker der ausgewählten Tokens jetzt erneut prüfen.',
        dsDebug: 'Diagnosebericht für die ausgewählten Tokens.',
        dsWatch: 'Debug-Beobachter für die beobachteten Felder.',
        dsWatchStatus: 'Debug: beobachtete Felder und Charaktere anzeigen.',
        dsAttrs: 'Debug: Legacy-Attribute des ausgewählten Charakters auflisten.',
      },
      shapes: {
        heading: 'Auraformen und Darstellung',
        intro: 'Im Aura-Modus verwaltet HealthColors Aura 1 auf jedem gefärbten Token und setzt:',
        colSetting: 'Einstellung',
        colCommand: 'Befehl',
        colDesc: 'Funktion',
        radius: 'Radius',
        radiusDesc: 'Seiteneinheiten über den Token-Rand hinaus (Fuß bei einem üblichen 5-ft-Raster).',
        shape: 'Form',
        shapeDesc:
          '**Auto** = Hex auf Seiten mit Hexraster, wenn der Radius mindestens ein Rasterfeld beträgt, sonst Circle. **Auto Border** = die Umriss-Varianten. **Keep** = die Form des Tokens nie ändern. Oder Circle, Square, Hex, Circle Border, Square Border oder Hex Border wählen. Border-Formen zeichnen einen Umriss, ohne den Token zu schattieren. Formen aus zwei Wörtern können mit oder ohne Leerzeichen geschrieben werden.',
        opacity: 'Deckkraft',
        opacityDesc: 'Unter 100 scheint die Karte durch den Ring.',
        lock: 'Spielersperre',
        lockDesc: 'Hindert steuernde Spieler daran, Aura 1 zu bearbeiten, solange HealthColors sie verwaltet.',
        after:
          'Jede Änderung hieran aktualisiert sofort alle Tokens. Manuelle Änderungen an Aura 1 im Aura-Modus werden zurückgesetzt, sobald sich die TP ändern oder der Token gespeichert wird (mit der Form **Keep** lassen sich Formen selbst verwalten). Der Wechsel in den Tönungsmodus leert Aura 1, setzt ihre Form auf Circle zurück (außer bei Keep) und erlaubt Spielern wieder, sie zu bearbeiten. Aura 2 wird von HealthColors nie angetastet. Der Wechsel in den Aura-Modus entfernt die von HealthColors gesetzte Tönung; danach lässt es die Tönung des Tokens in Ruhe, sodass eine von Hand oder von einem anderen Mod gesetzte Tönung bleibt.',
      },
      palettes: {
        heading: 'Farbpaletten',
        intro:
          'Mit **!aura palette <name>** wählen; alle Tokens werden sofort aktualisiert. Die Farben gehen fließend von Hoch (100 % TP) über Mittel (50 %) bis Niedrig (knapp über 0) über.',
        colPalette: 'Palette',
        colHigh: 'Hoch (100 %)',
        colMid: 'Mittel (50 %)',
        colLow: 'Niedrig (nahe 0)',
        colDead: 'Tot (0 TP)',
        inUse: '(aktiv)',
        above: 'Über den maximalen TP (temporäre TP) ist die Farbe immer blau:',
      },
      attributes: {
        heading: 'Attributreferenz',
        intro:
          'HealthColors fügt einem Charakter diese Attribute hinzu, wenn es ihn zum ersten Mal verarbeitet (USECOLOR als **YES**, die anderen als **DEFAULT**). Auf dem Tab Attributes and Abilities bearbeiten, damit ein Charakter von den globalen Einstellungen abweicht.',
        colAttribute: 'Attribut',
        colControls: 'Steuert',
        colValues: 'Werte',
        useColor: 'Gesundheitsfarbe',
        useColorValues: 'YES = diesen Charakter nach Gesundheit färben · NO = seine Tokens nie färben.',
        useBlood: 'Schadenseffekt',
        useBloodValues:
          'DEFAULT = globaler Schadenseffekt · OFF oder NO = überhaupt keine HealthColors-Effekte für diesen Charakter · eine Hex-Farbe · ein oder mehrere Effektnamen (eingebaut oder eigen), durch Kommas getrennt.',
        useHeal: 'Heileffekt',
        useHealValues:
          'DEFAULT = globaler Heileffekt · OFF oder NO = kein Heileffekt für diesen Charakter · eine Hex-Farbe · ein oder mehrere Effektnamen, durch Kommas getrennt.',
        after:
          'Eine Liste wie splatter-blood, Bone Shards spielt jeden Eintrag ab. Ein eigener Effekt, den es nicht mehr gibt, wird durch den Standardeffekt ersetzt, und die SL wird einmal benachrichtigt.',
      },
      integrations: {
        heading: 'Optionale Integrationen',
        detected: '(erkannt)',
        notInstalled: '(nicht installiert)',
        on: '(an)',
        off: '(aus)',
        deathSaves: 'Todesrettungswurf-Integration',
        deathSavesBody:
          'Standardmäßig aus; mit **!aura deathsaves on** einschalten. Bei Spielercharakteren mit 0 TP zeigt sie **sterbend** (Standard skull), **stabil** nach 3 Erfolgen (Standard green) und **tot** nach 3 Fehlschlägen (Rotes X) und folgt dabei automatisch den beobachteten Todesrettungswurf-Feldern. NSC behalten den einfachen Tot-Marker. Regeln der Reihe nach: 3 oder mehr Fehlschläge = tot, sonst 3 oder mehr Erfolge = stabil, sonst sterbend. Heilung über 0 TP entfernt die Marker.',
        deathSavesFields:
          'Beobachtete Felder: Erfolg {success}, Fehlschlag {failure}. Den genauen Tag eines eigenen Markers wie Unconscious liefert **!aura deathsaves markers**. D&D-2024-Bögen (Beacon) brauchen Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Dieses Spiel: {sandbox}.',
        tokenMod:
          'Ist TokenMod installiert, hört HealthColors auf dessen Token-Änderungen, sodass mit !token-mod gesetzte TP Farben, Marker und Effekte wie eine manuelle Änderung aktualisieren.',
        smartAoe:
          'Ist SmartAoE installiert, hört HealthColors auf dessen Token-Änderungen, sodass Flächenschaden und -heilung Tokens neu färben und Tot-Marker aktualisieren. Hat ein AoE einen zeroHPmarker gesetzt, wird der Marker von SmartAoE verwendet: HealthColors setzt keinen Tot- (oder Sterbend-) Marker auf einen Token mit 0 TP, der bereits einen 0-TP-Marker von SmartAoE trägt. Der Todessound wird trotzdem abgespielt.',
        deathTracker:
          'HealthColors und DeathTracker 1.0 oder neuer können beide Todesrettungswürfe mit den Markern für sterbend, stabil und tot verfolgen, Tokens nach Gesundheit färben und Schadens- und Heileffekte abspielen. Wer übernimmt was im Menü wählt für jeden Bereich HealthColors, DeathTracker oder Aus, und die Einstellungen von DeathTracker zeigen dieselbe Wahl: Eine Änderung in einem der beiden Mods gilt für beide. Anfangs übernimmt DeathTracker die Todesrettungswürfe und HealthColors Farben und Effekte; ohne DeathTracker übernimmt HealthColors alle drei. Todessound und Namensschilder gehören immer zu HealthColors, der bloodied-Marker immer zu DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr und andere Attribut-Skripte',
        attributeScriptsBody:
          'Skripte, die das TP-Attribut statt der Token-Leiste ändern, werden vom Attribut-Listener erfasst; nichts muss eingerichtet werden.',
        oneClick: 'One-Click-Installationsoptionen',
        oneClickBody:
          'Jede Einstellung lässt sich vorab im One-Click-Installationsdialog festlegen. Die Werte werden beim ersten Start und bei jedem Speichern des Dialogs angewendet; Änderungen im Spiel per !aura bleiben zwischen den Speichervorgängen erhalten.',
        api: 'Skript-API',
        apiBody:
          'Andere Skripte können HealthColors mit HealthColors.update(token, prev) bitten, einen Token neu einzufärben, wobei prev die vorherigen Werte des Tokens sind (oder nichts).',
      },
      tips: {
        heading: 'Tipps und Fehlerbehebung',
        items: [
          '**Sichtbarkeit der Aura:** Der Ringradius wird in Seiteneinheiten ab dem Token-Rand gemessen. Der Standardwert 0,35 kann dezent wirken; ihn erhöhen (z. B. 3) oder eine Border-Form für einen kräftigeren Ring verwenden.',
          '**Manuelle Änderungen:** Im Aura-Modus werden manuelle Änderungen an Farbe, Radius oder Form von Aura 1 zurückgesetzt, sobald sich die TP ändern oder der Token gespeichert wird. Mit der Form Keep lassen sich Formen selbst verwalten, im Tönungsmodus bleibt Aura 1 frei.',
          '**Auto-Form:** Auto nutzt auf Seiten mit Hexraster (vertikal oder horizontal) Hex, sobald der Radius mindestens ein Rasterfeld beträgt (z. B. 5 ft), sonst Circle. Roll20 zeichnet Hex- und Quadrat-Auren in ganzen Rasterfeldern, daher zeigt ein kleiner Radius mit diesen Formen wenig oder nichts.',
          '**Upgrade von 2.3 oder älter:** Zeigt die Aura-1-Form Keep, wurde der alte Standard Circle umgestellt, damit bestehende Formen unverändert bleiben. Auto oder eine andere Form wählen, damit HealthColors sie verwaltet.',
          '**Palettenwechsel:** Eine Änderung von Palette, Radius, Form, Deckkraft oder Spielersperre aktualisiert sofort alle Tokens.',
          '**Einzelne Tokens:** Unverknüpfte Tokens verfolgen einschalten, um Tokens ohne verknüpften Charakter zu färben.',
          '**Fehlende Max-TP:** Ein Token ohne Maximum in der Gesundheitsleiste bleibt ungefärbt, bis ein Maximum gesetzt ist.',
          '**Leiste 4:** Leiste 4 funktioniert nur, wenn Game Settings → Maximum Token Bubbles/Bars auf 4 steht.',
          '**"Effekt … wurde nicht gefunden":** Ein gewählter eigener Effekt (globaler Heil- oder Schadenseffekt oder USEBLOOD bzw. USEHEAL eines Charakters) existiert nicht mehr. !aura listfx ausführen und einen gültigen Effekt wählen; bis dahin wird der Standardeffekt abgespielt.',
          '**Effektfarben sehen falsch aus:** Manche Kombinationen aus Sandbox und Browser stellen Effektfarben ungenau dar. HealthColors aktualisiert seine Standardeffekte und ruft sie per ID auf, damit die Farben stabil bleiben; !aura reset-fx erstellt sie neu.',
          '**Todesrettungswurf-Marker aktualisieren sich nicht:** Bei D&D-2024-Bögen das Spiel auf Mod Script Sandbox v1.5 umstellen. !aura deathsaves debug auf den Token anwenden und mit !aura deathsaves sync erneut prüfen.',
          '**Dieses Handout:** Es wird beim Laden des Skripts und nach jeder Einstellungsänderung neu erstellt. Fehlt es, !aura handout ausführen.',
        ],
      },
      current: {
        heading: 'Aktuelle Einstellungen',
        colSetting: 'Einstellung',
        colValue: 'Wert',
        enabled: 'Aktiviert',
        healthBar: 'Gesundheitsleiste',
        mode: 'Modus',
        palette: 'Palette',
        perc: 'Zeigen bei TP % oder weniger (SC / NSC)',
        track: 'SC / NSC verfolgen',
        dead: 'Tot-Marker bei SC / NSC',
        radius: 'Aura-1-Radius (Einheiten)',
        shape: 'Aura-1-Form',
        opacity: 'Aura-1-Deckkraft %',
        lock: 'Aura 1 sperren (Spieler)',
        oneOff: 'Unverknüpfte Tokens verfolgen',
        fx: 'Heil- / Schadenseffekte',
        deathSound: 'Todessound',
        deathSaves: 'Todesrettungswurf-Integration',
        language: 'Sprache',
        showReady: 'Bereit-Meldung beim Laden',
      },
      languages: {
        heading: 'Sprachen',
        body: 'HealthColors spricht diese Sprachen. Menü, Meldungen und dieses Handout verwenden die mit **!aura set language <code>** oder der One-Click-Option Language gewählte Sprache.',
        switch: 'Auf einen Code klicken, um zu dieser Sprache zu wechseln.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenname',
      },
      credits: {
        heading: 'Danksagung',
        body: 'Ursprünglicher Autor DXWarlock · Bearbeitung 1.7.1 von Surok · Version 2 von MidNiteShadow7.',
        maintainer: 'Gepflegt von',
      },
    },
  };

  // HealthColors text in Greek.

  var localeEl = {
    common: {
      yes: 'Ναι',
      no: 'Όχι',
      off: 'Ανενεργό',
      none: 'κανένα',
      on: 'ενεργό',
      unnamedToken: '(πιόνι χωρίς όνομα)',
      unnamed: '(χωρίς όνομα)',
      any: '(οποιοδήποτε)',
      missing: '(λείπει)',
      notFound: '(δεν βρέθηκε)',
      noneConfigured: '(δεν έχει οριστεί)',
      characterNotFound: '(ο χαρακτήρας δεν βρέθηκε)',
      unknownCharacter: 'Άγνωστος χαρακτήρας ({id})',
      fields: '{count} πεδία',
      tint: 'Απόχρωση',
      aura1: 'Aura 1',
      redX: 'Κόκκινο X',
    },
    welcome: {
      body: 'Το **HealthColors {version}** είναι έτοιμο. Χρωματίζει τα πιόνια ανάλογα με την υγεία τους καθώς αλλάζουν τα HP τους. Ανοίξτε το μενού για να επιλέξετε μπάρα υγείας, αύρα ή απόχρωση και ποιος χειρίζεται τι μαζί με το DeathTracker.',
    },
    ready: {
      body: 'Το **HealthColors {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το API sandbox, ενεργοποιήστε το "{setting}" στο μενού.',
    },
    buttons: {
      menu: 'Μενού',
      help: 'Βοήθεια',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      refreshAll: 'Ανανέωση όλων',
      updateSelected: 'Ενημέρωση επιλεγμένων',
      postSettings: 'Δημοσίευση ρυθμίσεων',
      openHelp: 'Άνοιγμα βοήθειας',
      rebuildHelp: 'Αναδημιουργία βοήθειας',
      listFx: 'Λίστα εφέ',
      syncSelected: 'Συγχρονισμός επιλεγμένων',
      markers: 'Δείκτες',
      heal: 'Θεραπεία',
      hurt: 'Ζημιά',
      dying: 'Ετοιμοθάνατος',
      stable: 'Σταθερός',
      open: 'Άνοιγμα',
    },
    tips: {
      updateSelected: 'Επαναχρωματισμός των επιλεγμένων πιονιών τώρα',
      refreshAll: 'Επαναχρωματισμός όλων των πιονιών της σελίδας',
      postSettings: 'Δημοσίευση αντιγράφου μόνο για ανάγνωση αυτών των ρυθμίσεων στη συνομιλία του παιχνιδιού',
      tint: 'Εναλλαγή ανάμεσα στον δακτύλιο Aura 1 και την απόχρωση του πιονιού',
      perc: '0 = ποτέ, 100 = πάντα',
      names: 'Ναι = πάντα εμφάνιση, Όχι = πάντα απόκρυψη, Ανενεργό = καμία αλλαγή στη ρύθμιση του πιονιού',
    },
    prompts: {
      healthBar: 'Μπάρα υγείας',
      palette: 'Παλέτα',
      pcPercent: 'Ποσοστό PC',
      npcPercent: 'Ποσοστό NPC',
      setting: 'Ρύθμιση',
      radius: 'Ακτίνα σε μονάδες σελίδας',
      shape: 'Σχήμα',
      opacity: 'Αδιαφάνεια % (1-100)',
      healFx: 'Εφέ θεραπείας (χρώμα hex ή όνομα εφέ ή default)',
      hurtFx: 'Εφέ ζημιάς (χρώμα hex ή όνομα εφέ ή default)',
      deathSound: 'Κομμάτι Jukebox ή None',
      successFields: 'Πεδία επιτυχίας χωρισμένα με κόμματα',
      failureFields: 'Πεδία αποτυχίας χωρισμένα με κόμματα',
      dyingMarker: 'Δείκτης ετοιμοθάνατου',
      stableMarker: 'Δείκτης σταθερού',
      colour: 'Χρώμα (6ψήφιο hex)',
      language: 'Γλώσσα',
      ownerDeathSaves: 'Ρίψεις θανάτου και δείκτες 0 HP',
      ownerColours: 'Χρώματα υγείας',
      ownerEffects: 'Εφέ ζημιάς και θεραπείας',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Ρυθμίσεις HealthColors',
      sections: {
        owners: 'Ποιος χειρίζεται τι',
        general: 'Γενικά',
        tracking: 'Παρακολούθηση και δείκτες',
        names: 'Πινακίδες ονομάτων',
        aura: 'Δακτύλιος Aura 1',
        fx: 'Εφέ και ήχος',
        deathSaves: 'Ενσωμάτωση ρίψεων θανάτου',
        reference: 'Τιμές αναφοράς (δεν εφαρμόζονται)',
      },
      rows: {
        enabled: 'Ενεργό',
        healthBar: 'Μπάρα υγείας',
        colourWith: 'Χρωματισμός με',
        palette: 'Παλέτα',
        showAtOrBelow: 'Εμφάνιση σε HP % ή χαμηλότερα',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Παρακολούθηση μη συνδεδεμένων πιονιών',
        trackPcNpc: 'Παρακολούθηση PC / NPC',
        deadPcNpc: 'Δείκτης θανάτου PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'Ο GM βλέπει',
        playersSee: 'Οι παίκτες βλέπουν',
        radius: 'Ακτίνα (μονάδες)',
        shape: 'Σχήμα',
        opacity: 'Αδιαφάνεια %',
        lock: 'Κλείδωμα για παίκτες',
        fx: 'Εφέ θεραπείας / ζημιάς',
        healFx: 'Εφέ θεραπείας',
        hurtFx: 'Εφέ ζημιάς',
        deathSound: 'Ήχος θανάτου',
        fxList: 'Λίστα εφέ',
        successFields: 'Πεδία επιτυχίας',
        failureFields: 'Πεδία αποτυχίας',
        dyingStable: 'Δείκτης ετοιμοθάνατου / σταθερού',
        deadMarker: 'Δείκτης θανάτου',
        tools: 'Εργαλεία',
        aura1Colour: 'Χρώμα Aura 1',
        aura2RadiusShape: 'Ακτίνα / σχήμα Aura 2',
        aura2Colour: 'Χρώμα Aura 2',
        language: 'Γλώσσα',
        showReady: 'Μήνυμα ετοιμότητας κατά τη φόρτωση',
      },
      notes: {
        ownersShared: 'Κοινόχρηστο με το DeathTracker: αν τα αλλάξετε εδώ, αλλάζουν κι εκεί.',
        ownersAlone:
          'Το DeathTracker δεν είναι εγκατεστημένο, οπότε το HealthColors τα χειρίζεται, εκτός αν έχουν οριστεί σε Ανενεργό.',
        tintOn: 'Η λειτουργία απόχρωσης είναι ενεργή: αυτά εφαρμόζονται όταν επιστρέψετε στο Aura 1.',
        deathSavesElsewhere:
          'Τις ρίψεις θανάτου και τους δείκτες 0 HP τα χειρίζεται το {owner}, οπότε αυτές οι ρυθμίσεις δεν χρησιμοποιούνται.',
        sandbox:
          'Τα φύλλα Beacon χρειάζονται Mod Script Sandbox v{version} για ζωντανό συγχρονισμό των ρίψεων θανάτου (αυτό το παιχνίδι: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Ρίψεις θανάτου και δείκτες 0 HP',
        colours: 'Χρώματα υγείας',
        effects: 'Εφέ ζημιάς και θεραπείας',
      },
      off: 'Ανενεργό',
      notInstalled: '{name} (δεν είναι εγκατεστημένο)',
      usage: 'Χρησιμοποιήστε **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Πρέπει να είστε GM για να χρησιμοποιήσετε αυτή την εντολή.',
      unknown: 'Άγνωστη επιλογή "{option}". Πληκτρολογήστε **!aura** για το μενού.',
      updating: 'Ενημέρωση πιονιών…',
      barSet: 'Η μπάρα υγείας ορίστηκε σε {bar}. Ανανέωση όλων των πιονιών…',
      barInvalid:
        'Μη έγκυρη μπάρα "{bar}". Χρησιμοποιήστε **!aura bar 1**, 2, 3 ή 4 (η μπάρα 4 απαιτεί το Maximum Token Bubbles/Bars να είναι 4).',
      handoutRebuilt: 'Το φυλλάδιο βοήθειας αναδημιουργήθηκε.',
      handoutFailed: 'Δεν ήταν δυνατή η δημιουργία του φυλλαδίου βοήθειας. Δείτε την κονσόλα API.',
      stateReset: 'Όλες οι ρυθμίσεις επανήλθαν στις προεπιλογές.',
      notToken: 'Ένα script ζήτησε από το HealthColors να ενημερώσει κάτι που δεν είναι πιόνι.',
      setUsage: 'Χρησιμοποιήστε **!aura set <setting> <value>**. Ρυθμίσεις: {settings}.',
      setUnknown: 'Άγνωστη ρύθμιση "{setting}".',
      setDone: 'Το {setting} είναι τώρα {value}.',
      setInvalid: 'Το {setting} δεν μπορεί να οριστεί σε "{value}". Χρησιμοποιήστε: {allowed}. Παραμένει {current}.',
      languageSet: 'Το HealthColors μιλά τώρα {language}.',
      languageUnknown: 'Άγνωστη γλώσσα "{language}". Χρησιμοποιήστε έναν από αυτούς τους κωδικούς: {codes}.',
    },
    refresh: {
      start: 'Ανανέωση {count} πιονιών…',
      done: 'Η ανανέωση των πιονιών ολοκληρώθηκε.',
      selectFirst:
        'Επιλέξτε πρώτα ένα ή περισσότερα πιόνια και μετά πατήστε **Ενημέρωση επιλεγμένων** (ή εκτελέστε **!aura update**).',
      updated: 'Ενημερώθηκαν {count} πιόνι(α):',
    },
    install: {
      creatingHurt: 'Δημιουργία του προεπιλεγμένου εφέ ζημιάς (-DefaultHurt).',
      creatingHeal: 'Δημιουργία του προεπιλεγμένου εφέ θεραπείας (-DefaultHeal).',
      resetAll:
        'Πλήρης επαναφορά: οι προεπιλογές επανήλθαν, τα προεπιλεγμένα εφέ αναδημιουργήθηκαν και όλα τα πιόνια ανανεώθηκαν.',
    },
    oneClick: {
      title: 'Επιλογές One-Click',
      none: 'Οι επιλογές One-Click φορτώθηκαν: καμία ρύθμιση δεν άλλαξε.',
      applied: 'Εφαρμόστηκαν οι επιλογές One-Click:',
    },
    fx: {
      unknownHeal:
        'Άγνωστο εφέ θεραπείας "{name}". Χρησιμοποιήστε χρώμα hex (π.χ. FDDC5C), ενσωματωμένο εφέ όπως glow-holy ή όνομα ή id προσαρμοσμένου εφέ από το **!aura listfx**. Παραμένει το "{current}".',
      unknownHurt:
        'Άγνωστο εφέ ζημιάς "{name}". Χρησιμοποιήστε χρώμα hex (π.χ. FF0000), ενσωματωμένο εφέ όπως explode-blood ή όνομα ή id προσαρμοσμένου εφέ από το **!aura listfx**. Παραμένει το "{current}".',
      missingHeal:
        'Το εφέ θεραπείας "{name}" δεν βρέθηκε. Διορθώστε το με **!aura heal <effect>** (δείτε **!aura listfx**)· στο μεταξύ παίζει το προεπιλεγμένο εφέ θεραπείας.',
      missingHurt:
        'Το εφέ ζημιάς "{name}" δεν βρέθηκε. Διορθώστε το με **!aura hurt <effect>** (δείτε **!aura listfx**)· στο μεταξύ παίζει το προεπιλεγμένο εφέ ζημιάς.',
      missingUseHeal:
        'Το εφέ θεραπείας "{name}" για τον χαρακτήρα "{character}" δεν βρέθηκε. Διορθώστε το χαρακτηριστικό USEHEAL του χαρακτήρα· στο μεταξύ παίζει το προεπιλεγμένο εφέ θεραπείας.',
      missingUseBlood:
        'Το εφέ ζημιάς "{name}" για τον χαρακτήρα "{character}" δεν βρέθηκε. Διορθώστε το χαρακτηριστικό USEBLOOD του χαρακτήρα· στο μεταξύ παίζει το προεπιλεγμένο εφέ ζημιάς.',
      recreating: 'Αναδημιουργία των προεπιλεγμένων εφέ ζημιάς και θεραπείας.',
      list: {
        title: 'Εφέ θεραπείας και ζημιάς',
        current: 'Τώρα: θεραπεία **{heal}**, ζημιά **{hurt}**',
        colSet: 'Ορισμός',
        colName: 'Προσαρμοσμένο εφέ',
        colId: 'Id',
        empty: 'Δεν υπάρχουν ακόμη προσαρμοσμένα εφέ σε αυτό το παιχνίδι (δημιουργήστε τα στο μενού Effects).',
        builtin: 'Τα ενσωματωμένα εφέ ονομάζονται τύπος-χρώμα, για παράδειγμα glow-holy ή explode-blood.',
        types: 'Τύποι: {list}',
        colours: 'Χρώματα: {list}',
        howTo:
          'Ορίστε ένα με **!aura heal <effect>** ή **!aura hurt <effect>**· ένα 6ψήφιο χρώμα hex επαναχρωματίζει αντί γι’ αυτό την προεπιλεγμένη έκρηξη.',
      },
    },
    deathSaves: {
      enabled:
        'Η ενσωμάτωση ρίψεων θανάτου είναι ενεργή. Οι δείκτες ρίψεων θανάτου ακολουθούν πλέον αυτόματα τα παρακολουθούμενα πεδία.',
      disabled: 'Η ενσωμάτωση ρίψεων θανάτου είναι ανενεργή.',
      markerMissingDying:
        'Ο δείκτης ετοιμοθάνατου "{tag}" δεν είναι δείκτης αυτού του παιχνιδιού, οπότε δεν θα εμφανίζεται. Εκτελέστε **!aura deathsaves markers** για τις σωστές ετικέτες και μετά **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Ο δείκτης σταθερού "{tag}" δεν είναι δείκτης αυτού του παιχνιδιού, οπότε δεν θα εμφανίζεται. Εκτελέστε **!aura deathsaves markers** για τις σωστές ετικέτες και μετά **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Η ενσωμάτωση ρίψεων θανάτου είναι ανενεργή. Ενεργοποιήστε την πρώτα με **!aura deathsaves on**.',
      handledBy:
        'Τις ρίψεις θανάτου τις χειρίζεται το {owner}, όχι το HealthColors. Αλλάξτε το με **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Επιλέξτε πιόνια και μετά εκτελέστε **!aura deathsaves sync**.',
      syncQueued:
        'Ο συγχρονισμός ρίψεων θανάτου μπήκε σε ουρά για {synced} χαρακτήρα(ες) παικτών. Παραλείφθηκαν {npcs} NPC και {unlinked} μη συνδεδεμένες ή ελλιπείς επιλογές.',
      successSet: 'Τα πεδία επιτυχίας ρίψεων θανάτου ορίστηκαν σε "{fields}".',
      failureSet: 'Τα πεδία αποτυχίας ρίψεων θανάτου ορίστηκαν σε "{fields}".',
      dyingDisabled: 'Ο δείκτης ετοιμοθάνατου απενεργοποιήθηκε.',
      stableDisabled: 'Ο δείκτης σταθερού απενεργοποιήθηκε.',
      dyingSet: 'Ο δείκτης ετοιμοθάνατου ορίστηκε σε "{tag}".',
      stableSet: 'Ο δείκτης σταθερού ορίστηκε σε "{tag}".',
      dyingSetMissing:
        'Ο δείκτης ετοιμοθάνατου ορίστηκε σε "{tag}", αλλά δεν είναι δείκτης αυτού του παιχνιδιού και δεν θα εμφανίζεται. Εκτελέστε **!aura deathsaves markers** για να βρείτε την ακριβή ετικέτα (οι προσαρμοσμένοι δείκτες έχουν τη μορφή Name::id).',
      stableSetMissing:
        'Ο δείκτης σταθερού ορίστηκε σε "{tag}", αλλά δεν είναι δείκτης αυτού του παιχνιδιού και δεν θα εμφανίζεται. Εκτελέστε **!aura deathsaves markers** για να βρείτε την ακριβή ετικέτα (οι προσαρμοσμένοι δείκτες έχουν τη μορφή Name::id).',
      usage:
        'Ρίψεις θανάτου: χρησιμοποιήστε on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync ή debug.',
      markers: {
        title: 'Δείκτες καμπάνιας',
        intro: 'Χρησιμοποιήστε τα κουμπιά για να ορίσετε τον δείκτη **ετοιμοθάνατου** ή **σταθερού**.',
        colMarker: 'Δείκτης',
        colButtons: 'Ορισμός ως',
        colTag: 'Ετικέτα',
        empty: 'Δεν βρέθηκαν δείκτες καμπάνιας.',
        noImage: '(κανένας)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: οι ρίψεις θανάτου δεν αποθηκεύονται ως legacy χαρακτηριστικά (φύλλο Beacon, όπως το D&D 2024).',
        'Το HealthColors τις διαβάζει μέσω του API sheet-item, που επιστρέφει **ζωντανές** τιμές μόνο σε **Mod Script Sandbox v{version}** ή νεότερο.',
      ],
      beaconOld: [
        'Αυτό το παιχνίδι τρέχει **Mod Script Sandbox {sandbox}**, οπότε οι αναγνώσεις επιστρέφουν τις προεπιλογές του φύλλου (συχνά όλες 0) και οι δείκτες ΔΕΝ θα ακολουθούν το φύλλο.',
        'Αλλάξτε στο Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** και μετά Restart. Το banner εκκίνησης της κονσόλας API θα πρέπει τότε να γράφει **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Αυτό το sandbox δεν ανέφερε την έκδοσή του, οπότε ελέγξτε το banner εκκίνησης της κονσόλας API:',
        '**Sandbox [v1.0 …]**: οι αναγνώσεις επιστρέφουν τις προεπιλογές του φύλλου (συχνά όλες 0) και οι δείκτες ΔΕΝ θα ακολουθούν το φύλλο. Αλλάξτε στο Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** και μετά Restart.',
        '**Sandbox [v1.5 …]**: όλα εντάξει· αγνοήστε αυτή την ειδοποίηση.',
      ],
      beaconOnce:
        'Εμφανίζεται μία φορά ανά εκκίνηση του sandbox. Το **!aura deathsaves debug** δείχνει αυτές τις λεπτομέρειες για κάθε πιόνι.',
      unknown: 'άγνωστη',
    },
    debug: {
      title: 'Αποσφαλμάτωση ρίψεων θανάτου',
      selectForDebug: 'Επιλέξτε ένα πιόνι και μετά εκτελέστε **!aura deathsaves debug**.',
      token: 'Πιόνι',
      character: 'Χαρακτήρας',
      isPlayer: 'Χαρακτήρας παίκτη',
      bar: 'Μπάρα υγείας',
      barValue: '{bar}: τιμή "{value}", μέγιστο "{max}"',
      on: 'Ενσωμάτωση ρίψεων θανάτου ενεργή',
      successFields: 'Πεδία επιτυχίας',
      failureFields: 'Πεδία αποτυχίας',
      resolved: 'Τιμές που διαβάστηκαν',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API sheet-item (getSheetItem)',
      available: 'διαθέσιμο',
      notAvailable: 'μη διαθέσιμο',
      legacy: 'Legacy χαρακτηριστικά',
      legacyValue: '{total} συνολικά· παρακολουθούμενα πεδία αποθηκευμένα ως legacy χαρακτηριστικά: {hits}/{watched}',
      markersNow: 'Τρέχοντες δείκτες',
      beaconOld:
        'Οι ρίψεις θανάτου δεν είναι legacy χαρακτηριστικά σε αυτό το φύλλο (Beacon) και αυτό το παιχνίδι τρέχει Mod Script Sandbox {sandbox}. Η ζωντανή ανάγνωση απαιτεί v{version}: στη v1.0 οι τιμές διαβάζονται ως προεπιλογές του φύλλου και οι δείκτες δεν θα ακολουθούν το φύλλο.',
      beaconUnknown:
        'Οι ρίψεις θανάτου δεν είναι legacy χαρακτηριστικά σε αυτό το φύλλο (Beacon). Η ζωντανή ανάγνωση απαιτεί Mod Script Sandbox v{version}· αυτό το sandbox δεν ανέφερε την έκδοσή του, οπότε ελέγξτε το banner εκκίνησης της κονσόλας API.',
      beaconOk:
        'Οι ρίψεις θανάτου δεν είναι legacy χαρακτηριστικά σε αυτό το φύλλο (Beacon)· διαβάζονται ζωντανά μέσω του API sheet-item.',
      attrs: {
        selectFirst: 'Επιλέξτε ένα πιόνι και μετά εκτελέστε **!aura deathsaves attrs [filter]**.',
        notLinked: 'Το επιλεγμένο πιόνι δεν είναι συνδεδεμένο με χαρακτήρα.',
        none: 'Κανένα legacy χαρακτηριστικό του "{character}" δεν ταιριάζει με "{filter}". Τα φύλλα Beacon (όπως το D&D 2024) κρατούν πολλά πεδία εκτός των legacy χαρακτηριστικών, οπότε δεν εμφανίζονται εδώ.',
        header: '{character}: {count} χαρακτηριστικό(ά) που ταιριάζουν με "{filter}"',
      },
      watch: {
        selectFirst: 'Επιλέξτε πιόνια και μετά εκτελέστε **!aura deathsaves watch** (ή watch reset ή watch off).',
        noFields: 'Δεν υπάρχουν πεδία ρίψεων θανάτου για παρακολούθηση. Ορίστε πρώτα τα πεδία επιτυχίας και αποτυχίας.',
        disabled: 'Η ζωντανή παρακολούθηση ρίψεων θανάτου απενεργοποιήθηκε για τον χαρακτήρα {character}.',
        enabled: '{character}: ζωντανή παρακολούθηση ενεργή· οι αρχικές τιμές καταγράφηκαν ({summary}).',
        reset: '{character}: οι αρχικές τιμές καταγράφηκαν ξανά ({summary}).',
        noChange: '{character}: ζωντανή παρακολούθηση ενεργή, τίποτα δεν άλλαξε ({summary}).',
        statusTitle: 'Παρακολούθηση ρίψεων θανάτου',
        configured: 'Παρακολουθούμενα πεδία',
        active: 'Παρακολουθούμενοι χαρακτήρες',
        noneActive: 'Δεν παρακολουθείται κανένας χαρακτήρας.',
        newValue: '{field}: νέα τιμή "{value}"',
        registered: '{field}: υπάρχει πλέον ως "{value}"',
        gone: '{field}: δεν υπάρχει πια',
        cleared: '{field}: η τιμή διαγράφηκε (ήταν "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Γλώσσα',
        desc: 'Γλώσσα για μενού, μηνύματα και το φυλλάδιο βοήθειας.',
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού και Βοήθεια κάθε φορά που ξεκινά το API sandbox.',
      },
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Βοήθεια και αναφορά',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το HealthColors χρωματίζει κάθε πιόνι ανάλογα με την υγεία του, ώστε όλοι να βλέπουν με μια ματιά πόσο τραυματισμένο είναι. Σε **λειτουργία αύρας** σχεδιάζει έναν δακτύλιο υγείας Aura 1· σε **λειτουργία απόχρωσης** δίνει απόχρωση σε ολόκληρο το πιόνι. Τα χρώματα περνούν από υγιές σε τραυματισμένο κατά μήκος της επιλεγμένης παλέτας, γίνονται μαύρα στα 0 HP και μπλε πάνω από τα μέγιστα HP. Πληκτρολογήστε **!aura** για το μενού ρυθμίσεων. Αυτό το φυλλάδιο είναι μόνο για τον GM και αναδημιουργείται κάθε φορά που φορτώνει το script ή αλλάζει μια ρύθμιση.',
      },
      commands: {
        heading: 'Εντολές',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
        sections: {
          general: 'Γενικά',
          owners: 'Ποιος χειρίζεται τι (κοινόχρηστο με το DeathTracker)',
          health: 'Παρακολούθηση υγείας',
          aura: 'Δακτύλιος υγείας Aura 1 (λειτουργία αύρας)',
          reference: 'Τιμές αναφοράς (δεν εφαρμόζονται στα πιόνια)',
          names: 'Πινακίδες ονομάτων',
          fx: 'Εφέ και ήχος',
          deathSaves: 'Ενσωμάτωση ρίψεων θανάτου (προαιρετική, μόνο PC)',
        },
        menu: 'Άνοιγμα του μενού ρυθμίσεων του GM.',
        settings: 'Δημοσίευση αντιγράφου μόνο για ανάγνωση των ρυθμίσεων στη συνομιλία του παιχνιδιού.',
        handout: 'Αναδημιουργία αυτού του φυλλαδίου βοήθειας.',
        onOff:
          'Ενεργοποίηση ή απενεργοποίηση του HealthColors για όλο το παιχνίδι. Η απενεργοποίηση αφαιρεί την αύρα ή την απόχρωσή του από όλα τα πιόνια και η ενεργοποίηση επαναφέρει τα χρώματα υγείας.',
        forceall:
          'Επαναχρωματισμός όλων των πιονιών στο επίπεδο Objects. Όσο το HealthColors είναι απενεργοποιημένο, αφαιρεί αντίθετα τα χρώματά του από αυτά.',
        update: 'Επαναχρωματισμός μόνο των επιλεγμένων πιονιών.',
        reset: 'Επαναφορά όλων των ρυθμίσεων στις προεπιλογές.',
        resetAll: 'Επαναφορά των προεπιλογών, αναδημιουργία των προεπιλεγμένων εφέ και ανανέωση όλων των πιονιών.',
        set: 'Αλλαγή μιας ρύθμισης, όπως language ή showReadyMessage.',
        ownerDeathSaves:
          'Ποιος παρακολουθεί τις ρίψεις θανάτου και ορίζει τους δείκτες ετοιμοθάνατου, σταθερού και νεκρού.',
        ownerColours: 'Ποιος χρωματίζει τα πιόνια ανάλογα με την υγεία (αύρα ή απόχρωση).',
        ownerEffects: 'Ποιος παίζει τα εφέ ζημιάς και θεραπείας.',
        bar: 'Επιλογή της μπάρας του πιονιού που κρατά τα HP. Η μπάρα 4 απαιτεί το Maximum Token Bubbles/Bars να είναι 4.',
        tint: 'Εναλλαγή ανάμεσα στη λειτουργία Aura 1 και τη λειτουργία απόχρωσης.',
        palette: 'Επιλογή της παλέτας χρωμάτων υγείας.',
        perc: 'HP % στο οποίο ή κάτω από το οποίο εμφανίζεται το χρώμα: 0 = ποτέ, 100 = πάντα.',
        pcNpc: 'Παρακολούθηση υγείας σε πιόνια χαρακτήρων παικτών ή NPC.',
        dead: 'Προσθήκη του δείκτη θανάτου (Κόκκινο X) σε NPC ή PC στα 0 HP.',
        oneoff: 'Παρακολούθηση και πιονιών που δεν είναι συνδεδεμένα με χαρακτήρα.',
        size: 'Ακτίνα δακτυλίου σε μονάδες σελίδας (συνήθως πόδια) πέρα από την άκρη του πιονιού. Προεπιλογή 0,35.',
        a1shape:
          'Σχήμα δακτυλίου: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border ή Hex Border.',
        opacity: 'Αδιαφάνεια δακτυλίου σε ποσοστό. 100 = συμπαγής.',
        lock: 'Απαγόρευση (ή άδεια) της επεξεργασίας του Aura 1 από τους παίκτες που ελέγχουν το πιόνι.',
        a1tint: 'Αναφορά χρώματος Aura 1 (η λειτουργία αύρας χρωματίζει τον δακτύλιο ανάλογα με την υγεία).',
        a2size: 'Αναφορά ακτίνας Aura 2.',
        a2shape: 'Αναφορά σχήματος Aura 2 (οποιοδήποτε από τα έξι σχήματα του Roll20).',
        a2tint: 'Αναφορά χρώματος Aura 2.',
        gmpc: 'Ο GM βλέπει τις πινακίδες ονομάτων των PC: Ναι = πάντα, Όχι = ποτέ, Ανενεργό = μένει η ρύθμιση του Roll20.',
        gmnpc: 'Ο GM βλέπει τις πινακίδες ονομάτων των NPC.',
        pcpc: 'Οι παίκτες βλέπουν τις πινακίδες ονομάτων των PC.',
        pcnpc: 'Οι παίκτες βλέπουν τις πινακίδες ονομάτων των NPC.',
        fx: 'Ενεργοποίηση ή απενεργοποίηση των εφέ σωματιδίων θεραπείας και ζημιάς.',
        heal: 'Εφέ θεραπείας: χρώμα hex, ενσωματωμένο εφέ (glow-holy), όνομα ή id προσαρμοσμένου εφέ, ή default.',
        hurt: 'Εφέ ζημιάς: τα ίδια είδη με τη θεραπεία (π.χ. explode-blood).',
        listfx: 'Λίστα προσαρμοσμένων εφέ με κουμπιά Θεραπεία και Ζημιά, μαζί με τα ονόματα των ενσωματωμένων εφέ.',
        resetFx: 'Αναδημιουργία των προσαρμοσμένων εφέ -DefaultHeal και -DefaultHurt.',
        deadfx:
          'Κομμάτι(α) Jukebox που παίζουν όταν πεθαίνει ένα πιόνι (χωρίστε τα με κόμματα για τυχαία επιλογή) ή None.',
        dsOnOff: 'Ενεργοποίηση ή απενεργοποίηση της ενσωμάτωσης ρίψεων θανάτου.',
        dsSuccess: 'Όνομα(τα) πεδίων επιτυχίας.',
        dsFailure: 'Όνομα(τα) πεδίων αποτυχίας.',
        dsDying: 'Δείκτης για ετοιμοθάνατο PC (προεπιλογή skull).',
        dsStable: 'Δείκτης για σταθερό PC (προεπιλογή green).',
        dsMarkers: 'Λίστα με τις ετικέτες των δεικτών κατάστασης του παιχνιδιού.',
        dsSync: 'Επανέλεγχος τώρα των δεικτών ρίψεων θανάτου των επιλεγμένων πιονιών.',
        dsDebug: 'Διαγνωστική αναφορά για τα επιλεγμένα πιόνια.',
        dsWatch: 'Παρακολούθηση αποσφαλμάτωσης για τα παρακολουθούμενα πεδία.',
        dsWatchStatus: 'Αποσφαλμάτωση: εμφάνιση των παρακολουθούμενων πεδίων και χαρακτήρων.',
        dsAttrs: 'Αποσφαλμάτωση: λίστα των legacy χαρακτηριστικών του επιλεγμένου χαρακτήρα.',
      },
      shapes: {
        heading: 'Σχήματα και εμφάνιση αύρας',
        intro: 'Σε λειτουργία αύρας, το HealthColors διαχειρίζεται το Aura 1 σε κάθε χρωματισμένο πιόνι και ορίζει:',
        colSetting: 'Ρύθμιση',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
        radius: 'Ακτίνα',
        radiusDesc: 'Μονάδες σελίδας πέρα από την άκρη του πιονιού (πόδια σε τυπικό πλέγμα 5 ft).',
        shape: 'Σχήμα',
        shapeDesc:
          '**Auto** = Hex σε σελίδες με εξαγωνικό πλέγμα όταν η ακτίνα είναι τουλάχιστον ένα κελί, αλλιώς Circle. **Auto Border** = οι εκδοχές περιγράμματος. **Keep** = ποτέ αλλαγή του σχήματος του πιονιού. Ή επιλέξτε Circle, Square, Hex, Circle Border, Square Border ή Hex Border. Τα σχήματα Border σχεδιάζουν περίγραμμα χωρίς να σκιάζουν το πιόνι. Τα σχήματα δύο λέξεων γράφονται με ή χωρίς κενό.',
        opacity: 'Αδιαφάνεια',
        opacityDesc: 'Κάτω από 100 ο χάρτης φαίνεται μέσα από τον δακτύλιο.',
        lock: 'Κλείδωμα παικτών',
        lockDesc:
          'Εμποδίζει τους παίκτες που ελέγχουν το πιόνι να επεξεργαστούν το Aura 1 όσο το διαχειρίζεται το HealthColors.',
        after:
          'Η αλλαγή οποιουδήποτε από αυτά ανανεώνει αμέσως όλα τα πιόνια. Οι χειροκίνητες αλλαγές στο Aura 1 σε λειτουργία αύρας αναιρούνται όταν αλλάζουν τα HP ή αποθηκεύεται το πιόνι (χρησιμοποιήστε το σχήμα **Keep** για να διαχειρίζεστε τα σχήματα μόνοι σας). Η μετάβαση σε λειτουργία απόχρωσης καθαρίζει το Aura 1, επαναφέρει το σχήμα του σε Circle (εκτός αν είναι Keep) και επιτρέπει ξανά στους παίκτες να το επεξεργαστούν. Το HealthColors δεν αγγίζει ποτέ το Aura 2. Η μετάβαση σε λειτουργία αύρας καθαρίζει την απόχρωση που είχε ορίσει το HealthColors. Από εκεί και πέρα δεν αγγίζει την απόχρωση του πιονιού, οπότε μια απόχρωση που ορίζετε εσείς ή άλλο Mod παραμένει.',
      },
      palettes: {
        heading: 'Παλέτες χρωμάτων',
        intro:
          'Επιλέξτε με **!aura palette <name>**· όλα τα πιόνια ανανεώνονται αμέσως. Τα χρώματα μεταβαίνουν ομαλά από το Υψηλό (100 % HP) μέσω του Μεσαίου (50 %) στο Χαμηλό (λίγο πάνω από 0).',
        colPalette: 'Παλέτα',
        colHigh: 'Υψηλό (100 %)',
        colMid: 'Μεσαίο (50 %)',
        colLow: 'Χαμηλό (κοντά στο 0)',
        colDead: 'Νεκρός (0 HP)',
        inUse: '(σε χρήση)',
        above: 'Πάνω από τα μέγιστα HP (προσωρινά HP) το χρώμα είναι πάντα μπλε:',
      },
      attributes: {
        heading: 'Αναφορά χαρακτηριστικών',
        intro:
          'Το HealthColors προσθέτει αυτά τα χαρακτηριστικά σε έναν χαρακτήρα την πρώτη φορά που τον επεξεργάζεται (USECOLOR ως **YES**, τα υπόλοιπα ως **DEFAULT**). Επεξεργαστείτε τα στην καρτέλα Attributes and Abilities ώστε ένας χαρακτήρας να διαφέρει από τις γενικές ρυθμίσεις.',
        colAttribute: 'Χαρακτηριστικό',
        colControls: 'Ελέγχει',
        colValues: 'Τιμές',
        useColor: 'Χρώμα υγείας',
        useColorValues:
          'YES = χρωματισμός αυτού του χαρακτήρα ανάλογα με την υγεία · NO = ποτέ χρωματισμός των πιονιών του.',
        useBlood: 'Εφέ ζημιάς',
        useBloodValues:
          'DEFAULT = γενικό εφέ ζημιάς · OFF ή NO = κανένα εφέ HealthColors για αυτόν τον χαρακτήρα · χρώμα hex · ένα ή περισσότερα ονόματα εφέ (ενσωματωμένα ή προσαρμοσμένα), χωρισμένα με κόμματα.',
        useHeal: 'Εφέ θεραπείας',
        useHealValues:
          'DEFAULT = γενικό εφέ θεραπείας · OFF ή NO = κανένα εφέ θεραπείας για αυτόν τον χαρακτήρα · χρώμα hex · ένα ή περισσότερα ονόματα εφέ, χωρισμένα με κόμματα.',
        after:
          'Μια λίστα όπως splatter-blood, Bone Shards παίζει κάθε στοιχείο. Ένα προσαρμοσμένο εφέ που δεν υπάρχει πια αντικαθίσταται από το προεπιλεγμένο εφέ και ο GM ειδοποιείται μία φορά.',
      },
      integrations: {
        heading: 'Προαιρετικές ενσωματώσεις',
        detected: '(εντοπίστηκε)',
        notInstalled: '(δεν είναι εγκατεστημένο)',
        on: '(ενεργό)',
        off: '(ανενεργό)',
        deathSaves: 'Ενσωμάτωση ρίψεων θανάτου',
        deathSavesBody:
          'Ανενεργή από προεπιλογή· ενεργοποιήστε την με **!aura deathsaves on**. Για χαρακτήρες παικτών στα 0 HP δείχνει **ετοιμοθάνατος** (προεπιλογή skull), **σταθερός** μετά από 3 επιτυχίες (προεπιλογή green) και **νεκρός** μετά από 3 αποτυχίες (Κόκκινο X), ακολουθώντας αυτόματα τα παρακολουθούμενα πεδία ρίψεων θανάτου. Τα NPC κρατούν τον απλό δείκτη θανάτου. Κανόνες με σειρά: 3 ή περισσότερες αποτυχίες = νεκρός, αλλιώς 3 ή περισσότερες επιτυχίες = σταθερός, αλλιώς ετοιμοθάνατος. Η θεραπεία πάνω από 0 HP καθαρίζει τους δείκτες.',
        deathSavesFields:
          'Παρακολουθούμενα πεδία: επιτυχία {success}, αποτυχία {failure}. Για προσαρμοσμένο δείκτη όπως Unconscious, βρείτε την ακριβή ετικέτα του με **!aura deathsaves markers**. Τα φύλλα D&D 2024 (Beacon) χρειάζονται Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Αυτό το παιχνίδι: {sandbox}.',
        tokenMod:
          'Όταν το TokenMod είναι εγκατεστημένο, το HealthColors ακούει τις αλλαγές του στα πιόνια, οπότε HP που ορίζονται με !token-mod ενημερώνουν χρώματα, δείκτες και εφέ όπως μια χειροκίνητη αλλαγή.',
        smartAoe:
          'Όταν το SmartAoE είναι εγκατεστημένο, το HealthColors ακούει τις αλλαγές του στα πιόνια, οπότε η ζημιά και η θεραπεία περιοχής επαναχρωματίζουν τα πιόνια και ενημερώνουν τους δείκτες θανάτου. Αν ένα AoE έχει ορισμένο zeroHPmarker, χρησιμοποιείται ο δείκτης του SmartAoE: το HealthColors δεν προσθέτει δείκτη θανάτου (ή ετοιμοθάνατου) σε πιόνι στα 0 HP που έχει ήδη δείκτη 0 HP του SmartAoE. Ο ήχος θανάτου παίζει κανονικά ούτως ή άλλως.',
        deathTracker:
          'Το HealthColors και το DeathTracker 1.0 ή νεότερο μπορούν και τα δύο να παρακολουθούν ρίψεις θανάτου με τους δείκτες ετοιμοθάνατου, σταθερού και νεκρού, να χρωματίζουν τα πιόνια ανάλογα με την υγεία και να παίζουν εφέ ζημιάς και θεραπείας. Το Ποιος χειρίζεται τι στο μενού επιλέγει HealthColors, DeathTracker ή Ανενεργό για το καθένα, και οι ρυθμίσεις του DeathTracker δείχνουν την ίδια επιλογή: αν την αλλάξετε σε ένα από τα δύο Mods, αλλάζει και στα δύο. Αρχικά το DeathTracker χειρίζεται τις ρίψεις θανάτου και το HealthColors τα χρώματα και τα εφέ· χωρίς το DeathTracker, το HealthColors χειρίζεται και τα τρία. Ο ήχος θανάτου και οι πινακίδες ονομάτων ανήκουν πάντα στο HealthColors και ο δείκτης bloodied πάντα στο DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr και άλλα scripts χαρακτηριστικών',
        attributeScriptsBody:
          'Τα scripts που αλλάζουν το χαρακτηριστικό HP αντί για τη μπάρα του πιονιού εντοπίζονται από τον ακροατή χαρακτηριστικών· δεν χρειάζεται καμία ρύθμιση.',
        oneClick: 'Επιλογές εγκατάστασης One-Click',
        oneClickBody:
          'Κάθε ρύθμιση μπορεί να οριστεί εκ των προτέρων στο παράθυρο εγκατάστασης One-Click. Οι τιμές εφαρμόζονται στην πρώτη εκκίνηση και κάθε φορά που αποθηκεύεται το παράθυρο· οι αλλαγές μέσα στο παιχνίδι με !aura διατηρούνται μεταξύ των αποθηκεύσεων.',
        api: 'API για scripts',
        apiBody:
          'Άλλα scripts μπορούν να ζητήσουν από το HealthColors να επαναχρωματίσει ένα πιόνι με HealthColors.update(token, prev), όπου prev είναι οι προηγούμενες τιμές του πιονιού (ή τίποτα).',
      },
      tips: {
        heading: 'Συμβουλές και αντιμετώπιση προβλημάτων',
        items: [
          '**Ορατότητα αύρας:** η ακτίνα του δακτυλίου είναι σε μονάδες σελίδας από την άκρη του πιονιού. Η προεπιλογή 0,35 μπορεί να φαίνεται διακριτική· αυξήστε την (π.χ. 3) ή χρησιμοποιήστε σχήμα Border για πιο έντονο δακτύλιο.',
          '**Χειροκίνητες αλλαγές:** σε λειτουργία αύρας, οι χειροκίνητες αλλαγές χρώματος, ακτίνας ή σχήματος του Aura 1 αναιρούνται όταν αλλάζουν τα HP ή αποθηκεύεται το πιόνι. Χρησιμοποιήστε το σχήμα Keep για να διαχειρίζεστε τα σχήματα μόνοι σας ή τη λειτουργία απόχρωσης για να μένει ελεύθερο το Aura 1.',
          '**Σχήμα Auto:** το Auto χρησιμοποιεί Hex σε σελίδες με εξαγωνικό πλέγμα (κατακόρυφο ή οριζόντιο) όταν η ακτίνα είναι τουλάχιστον ένα κελί (π.χ. 5 ft) και Circle διαφορετικά. Το Roll20 σχεδιάζει εξαγωνικές και τετράγωνες αύρες σε ολόκληρα κελιά, οπότε μια μικρή ακτίνα δείχνει λίγα ή τίποτα με αυτά τα σχήματα.',
          '**Αναβάθμιση από 2.3 ή παλαιότερη:** αν το σχήμα του Aura 1 δείχνει Keep, η παλιά προεπιλογή Circle άλλαξε ώστε να μην τροποποιηθούν τα υπάρχοντα σχήματα. Επιλέξτε Auto ή άλλο σχήμα για να το διαχειρίζεται το HealthColors.',
          '**Αλλαγές παλέτας:** η αλλαγή παλέτας, ακτίνας, σχήματος, αδιαφάνειας ή κλειδώματος παικτών ανανεώνει αμέσως όλα τα πιόνια.',
          '**Μεμονωμένα πιόνια:** ενεργοποιήστε την Παρακολούθηση μη συνδεδεμένων πιονιών για να χρωματίζονται πιόνια που δεν είναι συνδεδεμένα με χαρακτήρα.',
          '**Λείπουν μέγιστα HP:** ένα πιόνι χωρίς μέγιστο στη μπάρα υγείας μένει αχρωμάτιστο μέχρι να οριστεί μέγιστο.',
          '**Μπάρα 4:** η μπάρα 4 λειτουργεί μόνο όταν το Game Settings → Maximum Token Bubbles/Bars είναι 4.',
          '**"Το εφέ … δεν βρέθηκε":** ένα προσαρμοσμένο εφέ που επιλέξατε (γενική θεραπεία ή ζημιά, ή USEBLOOD ή USEHEAL ενός χαρακτήρα) δεν υπάρχει πια. Εκτελέστε !aura listfx και επιλέξτε έγκυρο εφέ· στο μεταξύ παίζει η προεπιλεγμένη έκρηξη.',
          '**Τα χρώματα των εφέ φαίνονται λάθος:** κάποιοι συνδυασμοί sandbox και προγράμματος περιήγησης αποδίδουν ανακριβώς τα χρώματα των εφέ. Το HealthColors ενημερώνει τα προεπιλεγμένα εφέ του και τα δημιουργεί με βάση το id για σταθερά χρώματα· το !aura reset-fx τα αναδημιουργεί.',
          '**Οι δείκτες ρίψεων θανάτου δεν ενημερώνονται:** σε φύλλα D&D 2024 αλλάξτε το παιχνίδι σε Mod Script Sandbox v1.5. Χρησιμοποιήστε !aura deathsaves debug στο πιόνι και !aura deathsaves sync για επανέλεγχο.',
          '**Αυτό το φυλλάδιο:** αναδημιουργείται όταν φορτώνει το script και μετά από κάθε αλλαγή ρύθμισης. Εκτελέστε !aura handout αν χαθεί.',
        ],
      },
      current: {
        heading: 'Τρέχουσες ρυθμίσεις',
        colSetting: 'Ρύθμιση',
        colValue: 'Τιμή',
        enabled: 'Ενεργό',
        healthBar: 'Μπάρα υγείας',
        mode: 'Λειτουργία',
        palette: 'Παλέτα',
        perc: 'Εμφάνιση σε HP % ή χαμηλότερα (PC / NPC)',
        track: 'Παρακολούθηση PC / NPC',
        dead: 'Δείκτης θανάτου σε PC / NPC',
        radius: 'Ακτίνα Aura 1 (μονάδες)',
        shape: 'Σχήμα Aura 1',
        opacity: 'Αδιαφάνεια Aura 1 %',
        lock: 'Κλείδωμα Aura 1 (παίκτες)',
        oneOff: 'Παρακολούθηση μη συνδεδεμένων πιονιών',
        fx: 'Εφέ θεραπείας / ζημιάς',
        deathSound: 'Ήχος θανάτου',
        deathSaves: 'Ενσωμάτωση ρίψεων θανάτου',
        language: 'Γλώσσα',
        showReady: 'Μήνυμα ετοιμότητας κατά τη φόρτωση',
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Το HealthColors μιλά αυτές τις γλώσσες. Το μενού, τα μηνύματα και αυτό το φυλλάδιο χρησιμοποιούν τη γλώσσα που επιλέχθηκε με **!aura set language <code>** ή την επιλογή One-Click Language.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε αυτή τη γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Όνομα στη γλώσσα της',
      },
      credits: {
        heading: 'Συντελεστές',
        body: 'Αρχικός δημιουργός DXWarlock · επεξεργασία 1.7.1 από τον Surok · έκδοση 2 από τον MidNiteShadow7.',
        maintainer: 'Συντήρηση από',
      },
    },
  };

  // HealthColors text in Hebrew.

  var localeHe = {
    common: {
      yes: 'כן',
      no: 'לא',
      off: 'כבוי',
      none: 'ללא',
      on: 'פעיל',
      unnamedToken: '(אסימון ללא שם)',
      unnamed: '(ללא שם)',
      any: '(כלשהו)',
      missing: '(חסר)',
      notFound: '(לא נמצא)',
      noneConfigured: '(לא הוגדר)',
      characterNotFound: '(הדמות לא נמצאה)',
      unknownCharacter: 'דמות לא ידועה ({id})',
      fields: '{count} שדות',
      tint: 'גוון',
      aura1: 'Aura 1',
      redX: 'X אדום',
    },
    welcome: {
      body: '**HealthColors {version}** מוכן. הוא צובע אסימונים לפי הבריאות שלהם כשה-HP משתנה. פתחו את התפריט כדי לבחור את פס הבריאות, הילה או גוון, ומי מטפל במה יחד עם DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** מוכן.',
      hint: 'כדי לראות כרטיס מוכנות קצר בכל הפעלה של ארגז החול של ה-API, יש להפעיל את "{setting}" בתפריט.',
    },
    buttons: {
      menu: 'תפריט',
      help: 'עזרה',
      hideReady: 'הסתרה בטעינה',
      refreshAll: 'רענון הכול',
      updateSelected: 'עדכון הנבחרים',
      postSettings: 'פרסום ההגדרות',
      openHelp: 'פתיחת העזרה',
      rebuildHelp: 'בניית העזרה מחדש',
      listFx: 'רשימת אפקטים',
      syncSelected: 'סנכרון הנבחרים',
      markers: 'סמנים',
      heal: 'ריפוי',
      hurt: 'פגיעה',
      dying: 'גוסס',
      stable: 'יציב',
      open: 'פתיחה',
    },
    tips: {
      updateSelected: 'צביעה מחדש של האסימונים הנבחרים עכשיו',
      refreshAll: 'צביעה מחדש של כל האסימונים בדף',
      postSettings: 'פרסום עותק לקריאה בלבד של ההגדרות האלה בצ׳אט המשחק',
      tint: 'מעבר בין טבעת Aura 1 לבין גוון האסימון',
      perc: '0 = אף פעם, 100 = תמיד',
      names: 'כן = תמיד להציג, לא = תמיד להסתיר, כבוי = לא לשנות את הגדרת האסימון',
    },
    prompts: {
      healthBar: 'פס בריאות',
      palette: 'פלטה',
      pcPercent: 'אחוז PC',
      npcPercent: 'אחוז NPC',
      setting: 'הגדרה',
      radius: 'רדיוס ביחידות דף',
      shape: 'צורה',
      opacity: 'אטימות % (1-100)',
      healFx: 'אפקט ריפוי (צבע hex או שם אפקט או default)',
      hurtFx: 'אפקט פגיעה (צבע hex או שם אפקט או default)',
      deathSound: 'רצועת Jukebox או None',
      successFields: 'שדות הצלחה מופרדים בפסיקים',
      failureFields: 'שדות כישלון מופרדים בפסיקים',
      dyingMarker: 'סמן גוסס',
      stableMarker: 'סמן יציב',
      colour: 'צבע (hex בן 6 ספרות)',
      language: 'שפה',
      ownerDeathSaves: 'הטלות מוות וסמני 0 HP',
      ownerColours: 'צבעי בריאות',
      ownerEffects: 'אפקטי פגיעה וריפוי',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'הגדרות HealthColors',
      sections: {
        owners: 'מי מטפל במה',
        general: 'כללי',
        tracking: 'מעקב וסמנים',
        names: 'תוויות שם',
        aura: 'טבעת Aura 1',
        fx: 'אפקטים וצליל',
        deathSaves: 'שילוב הטלות מוות',
        reference: 'ערכי ייחוס (לא מוחלים)',
      },
      rows: {
        enabled: 'מופעל',
        healthBar: 'פס בריאות',
        colourWith: 'צביעה באמצעות',
        palette: 'פלטה',
        showAtOrBelow: 'הצגה ב-HP % זה ומטה',
        percValue: 'PC {pc} \u200f/\u200f NPC {npc}',
        oneOff: 'מעקב אחר אסימונים לא מקושרים',
        trackPcNpc: 'מעקב PC \u200f/\u200f NPC',
        deadPcNpc: 'סמן מוות PC \u200f/\u200f NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'המנחה רואה',
        playersSee: 'השחקנים רואים',
        radius: 'רדיוס (יחידות)',
        shape: 'צורה',
        opacity: 'אטימות %',
        lock: 'נעילה לשחקנים',
        fx: 'אפקטי ריפוי / פגיעה',
        healFx: 'אפקט ריפוי',
        hurtFx: 'אפקט פגיעה',
        deathSound: 'צליל מוות',
        fxList: 'רשימת אפקטים',
        successFields: 'שדות הצלחה',
        failureFields: 'שדות כישלון',
        dyingStable: 'סמן גוסס / יציב',
        deadMarker: 'סמן מוות',
        tools: 'כלים',
        aura1Colour: 'צבע Aura 1',
        aura2RadiusShape: 'רדיוס / צורה של Aura 2',
        aura2Colour: 'צבע Aura 2',
        language: 'שפה',
        showReady: 'הודעת מוכנות בטעינה',
      },
      notes: {
        ownersShared: 'משותף עם DeathTracker: שינוי כאן משנה גם שם.',
        ownersAlone: 'DeathTracker אינו מותקן, ולכן HealthColors מטפל בתחומים אלה אלא אם הוגדרו ככבויים.',
        tintOn: 'מצב גוון פעיל: ההגדרות האלה יחולו כשתחזרו ל-Aura 1.',
        deathSavesElsewhere: 'הטלות המוות וסמני 0 HP מטופלים על ידי {owner}, ולכן ההגדרות האלה אינן בשימוש.',
        sandbox:
          'גיליונות Beacon דורשים Mod Script Sandbox v{version} לסנכרון הטלות המוות בזמן אמת (במשחק הזה: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'הטלות מוות וסמני 0 HP',
        colours: 'צבעי בריאות',
        effects: 'אפקטי פגיעה וריפוי',
      },
      off: 'כבוי',
      notInstalled: '{name} (לא מותקן)',
      usage: 'יש להשתמש ב-**!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'הפקודה הזו זמינה למנחה בלבד.',
      unknown: 'אפשרות לא ידועה "{option}". הקלידו **!aura** לפתיחת התפריט.',
      updating: 'מעדכן אסימונים…',
      barSet: 'פס הבריאות הוגדר ל-{bar}. מרענן את כל האסימונים…',
      barInvalid:
        'פס לא תקין "{bar}". יש להשתמש ב-**!aura bar 1**, 2, 3 או 4 (פס 4 דורש ש-Maximum Token Bubbles/Bars יוגדר ל-4).',
      handoutRebuilt: 'דף המידע של העזרה נבנה מחדש.',
      handoutFailed: 'לא ניתן היה ליצור את דף המידע של העזרה. ראו את קונסולת ה-API.',
      stateReset: 'כל ההגדרות חזרו לברירות המחדל.',
      notToken: 'סקריפט ביקש מ-HealthColors לעדכן משהו שאינו אסימון.',
      setUsage: 'יש להשתמש ב-**!aura set <setting> <value>**. הגדרות: {settings}.',
      setUnknown: 'הגדרה לא ידועה "{setting}".',
      setDone: '{setting} כעת {value}.',
      setInvalid: 'לא ניתן להגדיר את {setting} לערך "{value}". יש להשתמש ב: {allowed}. הערך נשאר {current}.',
      languageSet: 'HealthColors מדבר עכשיו {language}.',
      languageUnknown: 'שפה לא ידועה "{language}". יש להשתמש באחד מהקודים האלה: {codes}.',
    },
    refresh: {
      start: 'מרענן {count} אסימונים…',
      done: 'רענון האסימונים הסתיים.',
      selectFirst: 'יש לבחור קודם אסימון אחד או יותר ואז ללחוץ על **עדכון הנבחרים** (או להריץ **!aura update**).',
      updated: 'עודכנו {count} אסימונים:',
    },
    install: {
      creatingHurt: 'יוצר את אפקט הפגיעה המוגדר כברירת מחדל (-DefaultHurt).',
      creatingHeal: 'יוצר את אפקט הריפוי המוגדר כברירת מחדל (-DefaultHeal).',
      resetAll: 'איפוס מלא: ברירות המחדל שוחזרו, אפקטי ברירת המחדל נבנו מחדש וכל האסימונים רועננו.',
    },
    oneClick: {
      title: 'אפשרויות One-Click',
      none: 'אפשרויות One-Click נטענו: לא שונו הגדרות.',
      applied: 'הוחלו אפשרויות One-Click:',
    },
    fx: {
      unknownHeal:
        'אפקט ריפוי לא ידוע "{name}". יש להשתמש בצבע hex (למשל FDDC5C), באפקט מובנה כמו glow-holy, או בשם או במזהה של אפקט מותאם מתוך **!aura listfx**. נשאר "{current}".',
      unknownHurt:
        'אפקט פגיעה לא ידוע "{name}". יש להשתמש בצבע hex (למשל FF0000), באפקט מובנה כמו explode-blood, או בשם או במזהה של אפקט מותאם מתוך **!aura listfx**. נשאר "{current}".',
      missingHeal:
        'אפקט הריפוי "{name}" לא נמצא. אפשר לתקן עם **!aura heal <effect>** (ראו **!aura listfx**); בינתיים מתנגן אפקט הריפוי המוגדר כברירת מחדל.',
      missingHurt:
        'אפקט הפגיעה "{name}" לא נמצא. אפשר לתקן עם **!aura hurt <effect>** (ראו **!aura listfx**); בינתיים מתנגן אפקט הפגיעה המוגדר כברירת מחדל.',
      missingUseHeal:
        'אפקט הריפוי "{name}" של "{character}" לא נמצא. יש לתקן את התכונה USEHEAL של הדמות; בינתיים מתנגן אפקט הריפוי המוגדר כברירת מחדל.',
      missingUseBlood:
        'אפקט הפגיעה "{name}" של "{character}" לא נמצא. יש לתקן את התכונה USEBLOOD של הדמות; בינתיים מתנגן אפקט הפגיעה המוגדר כברירת מחדל.',
      recreating: 'יוצר מחדש את אפקטי הפגיעה והריפוי המוגדרים כברירת מחדל.',
      list: {
        title: 'אפקטי ריפוי ופגיעה',
        current: 'כעת: ריפוי **{heal}**, פגיעה **{hurt}**',
        colSet: 'הגדרה',
        colName: 'אפקט מותאם',
        colId: 'מזהה',
        empty: 'אין עדיין אפקטים מותאמים במשחק הזה (אפשר ליצור אותם בתפריט Effects).',
        builtin: 'אפקטים מובנים נקראים סוג-צבע, למשל glow-holy או explode-blood.',
        types: 'סוגים: {list}',
        colours: 'צבעים: {list}',
        howTo:
          'הגדרת אפקט נעשית עם **!aura heal <effect>** או **!aura hurt <effect>**; צבע hex בן 6 ספרות צובע מחדש את פרץ ברירת המחדל במקום זאת.',
      },
    },
    deathSaves: {
      enabled: 'שילוב הטלות המוות פעיל. סמני הטלות המוות עוקבים כעת אוטומטית אחר השדות המנוטרים.',
      disabled: 'שילוב הטלות המוות כבוי.',
      markerMissingDying:
        'סמן הגוסס "{tag}" אינו סמן במשחק הזה, ולכן לא יוצג. יש להריץ **!aura deathsaves markers** לקבלת התגים הנכונים, ואז **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'סמן היציב "{tag}" אינו סמן במשחק הזה, ולכן לא יוצג. יש להריץ **!aura deathsaves markers** לקבלת התגים הנכונים, ואז **!aura deathsaves stablemarker <tag>**.',
      isOff: 'שילוב הטלות המוות כבוי. יש להפעיל אותו קודם עם **!aura deathsaves on**.',
      handledBy:
        'הטלות המוות מטופלות על ידי {owner}, לא על ידי HealthColors. אפשר לשנות זאת עם **!aura owner deathsaves HealthColors**.',
      selectForSync: 'יש לבחור אסימונים ואז להריץ **!aura deathsaves sync**.',
      syncQueued:
        'סנכרון הטלות המוות נכנס לתור עבור {synced} דמויות שחקן. דולגו {npcs} NPC ו-{unlinked} בחירות לא מקושרות או חסרות.',
      successSet: 'שדות ההצלחה של הטלות המוות הוגדרו ל-"{fields}".',
      failureSet: 'שדות הכישלון של הטלות המוות הוגדרו ל-"{fields}".',
      dyingDisabled: 'סמן הגוסס כובה.',
      stableDisabled: 'סמן היציב כובה.',
      dyingSet: 'סמן הגוסס הוגדר ל-"{tag}".',
      stableSet: 'סמן היציב הוגדר ל-"{tag}".',
      dyingSetMissing:
        'סמן הגוסס הוגדר ל-"{tag}", אבל זה אינו סמן במשחק הזה והוא לא יוצג. יש להריץ **!aura deathsaves markers** כדי למצוא את התג המדויק (סמנים מותאמים נראים כך: Name::id).',
      stableSetMissing:
        'סמן היציב הוגדר ל-"{tag}", אבל זה אינו סמן במשחק הזה והוא לא יוצג. יש להריץ **!aura deathsaves markers** כדי למצוא את התג המדויק (סמנים מותאמים נראים כך: Name::id).',
      usage:
        'הטלות מוות: יש להשתמש ב-on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync או debug.',
      markers: {
        title: 'סמני המערכה',
        intro: 'הכפתורים מגדירים את סמן ה-**גוסס** או ה-**יציב**.',
        colMarker: 'סמן',
        colButtons: 'הגדרה כ',
        colTag: 'תג',
        empty: 'לא נמצאו סמני מערכה.',
        noImage: '(ללא)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: הטלות המוות אינן נשמרות כתכונות legacy (גיליון Beacon, כמו D&D 2024).',
        'HealthColors קורא אותן דרך ה-API של sheet-item, שמחזיר ערכים **חיים** רק ב-**Mod Script Sandbox v{version}** ומעלה.',
      ],
      beaconOld: [
        'המשחק הזה רץ על **Mod Script Sandbox {sandbox}**, ולכן הקריאות מחזירות את ברירות המחדל של הגיליון (לרוב כולן 0) והסמנים לא יעקבו אחר הגיליון.',
        'יש לעבור ב-Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, ואז Restart. באנר ההפעלה של קונסולת ה-API אמור להציג אז **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'ארגז החול הזה לא דיווח על הגרסה שלו, לכן יש לבדוק את באנר ההפעלה של קונסולת ה-API:',
        '**Sandbox [v1.0 …]**: הקריאות מחזירות את ברירות המחדל של הגיליון (לרוב כולן 0) והסמנים לא יעקבו אחר הגיליון. יש לעבור ב-Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, ואז Restart.',
        '**Sandbox [v1.5 …]**: הכול תקין; אפשר להתעלם מההודעה הזו.',
      ],
      beaconOnce: 'מוצג פעם אחת בכל הפעלה של ארגז החול. **!aura deathsaves debug** מציג את הפרטים האלה לכל אסימון.',
      unknown: 'לא ידוע',
    },
    debug: {
      title: 'ניפוי הטלות מוות',
      selectForDebug: 'יש לבחור אסימון ואז להריץ **!aura deathsaves debug**.',
      token: 'אסימון',
      character: 'דמות',
      isPlayer: 'דמות שחקן',
      bar: 'פס בריאות',
      barValue: '{bar}: ערך "{value}", מקסימום "{max}"',
      on: 'שילוב הטלות המוות פעיל',
      successFields: 'שדות הצלחה',
      failureFields: 'שדות כישלון',
      resolved: 'ערכים שנקראו',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API של sheet-item (getSheetItem)',
      available: 'זמין',
      notAvailable: 'לא זמין',
      legacy: 'תכונות legacy',
      legacyValue: '{total} בסך הכול; שדות מנוטרים שנשמרו כתכונות legacy: {hits}/{watched}',
      markersNow: 'הסמנים כעת',
      beaconOld:
        'בגיליון הזה (Beacon) הטלות המוות אינן תכונות legacy, והמשחק רץ על Mod Script Sandbox {sandbox}. קריאה חיה דורשת v{version}: ב-v1.0 הערכים נקראים כברירות המחדל של הגיליון והסמנים לא יעקבו אחריו.',
      beaconUnknown:
        'בגיליון הזה (Beacon) הטלות המוות אינן תכונות legacy. קריאה חיה דורשת Mod Script Sandbox v{version}; ארגז החול הזה לא דיווח על הגרסה שלו, לכן יש לבדוק את באנר ההפעלה של קונסולת ה-API.',
      beaconOk: 'בגיליון הזה (Beacon) הטלות המוות אינן תכונות legacy; הן נקראות בזמן אמת דרך ה-API של sheet-item.',
      attrs: {
        selectFirst: 'יש לבחור אסימון ואז להריץ **!aura deathsaves attrs [filter]**.',
        notLinked: 'האסימון הנבחר אינו מקושר לדמות.',
        none: 'אין ל-"{character}" תכונות legacy שתואמות ל-"{filter}". גיליונות Beacon (כמו D&D 2024) שומרים שדות רבים מחוץ לתכונות ה-legacy, ולכן הם לא מופיעים כאן.',
        header: '{character}: {count} תכונות שתואמות ל-"{filter}"',
      },
      watch: {
        selectFirst: 'יש לבחור אסימונים ואז להריץ **!aura deathsaves watch** (או watch reset או watch off).',
        noFields: 'אין שדות הטלות מוות לניטור. יש להגדיר קודם את שדות ההצלחה והכישלון.',
        disabled: 'הניטור החי של הטלות המוות כובה עבור {character}.',
        enabled: '{character}: ניטור חי פעיל; ערכי ההתחלה נרשמו ({summary}).',
        reset: '{character}: ערכי ההתחלה נרשמו שוב ({summary}).',
        noChange: '{character}: ניטור חי פעיל, שום דבר לא השתנה ({summary}).',
        statusTitle: 'ניטור הטלות מוות',
        configured: 'שדות מנוטרים',
        active: 'דמויות מנוטרות',
        noneActive: 'אין דמויות בניטור.',
        newValue: '{field}: ערך חדש "{value}"',
        registered: '{field}: קיים כעת עם "{value}"',
        gone: '{field}: כבר לא קיים',
        cleared: '{field}: הערך נמחק (היה "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'שפה',
        desc: 'השפה של התפריטים, ההודעות ודף המידע של העזרה.',
      },
      showReadyMessage: {
        label: 'הצגת הודעת מוכנות בטעינה',
        desc: 'שולח למנחה בלחישה כרטיס קצר עם הכפתורים תפריט ועזרה בכל הפעלה של ארגז החול של ה-API.',
      },
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'עזרה ומדריך',
      overview: {
        heading: 'סקירה',
        body: 'HealthColors צובע כל אסימון לפי הבריאות שלו, כך שכולם רואים במבט אחד עד כמה הוא פגוע. ב-**מצב הילה** הוא מצייר טבעת בריאות של Aura 1; ב-**מצב גוון** הוא צובע בגוון את כל האסימון. הצבעים עוברים מבריא לפגוע לאורך הפלטה שנבחרה, הופכים לשחור ב-0 HP ולכחול מעל ה-HP המרבי. הקלידו **!aura** לתפריט ההגדרות. דף המידע הזה מיועד למנחה בלבד ונבנה מחדש בכל פעם שהסקריפט נטען או שהגדרה משתנה.',
      },
      commands: {
        heading: 'פקודות',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
        sections: {
          general: 'כללי',
          owners: 'מי מטפל במה (משותף עם DeathTracker)',
          health: 'מעקב בריאות',
          aura: 'טבעת בריאות Aura 1 (מצב הילה)',
          reference: 'ערכי ייחוס (לא מוחלים על אסימונים)',
          names: 'תוויות שם',
          fx: 'אפקטים וצליל',
          deathSaves: 'שילוב הטלות מוות (אופציונלי, PC בלבד)',
        },
        menu: 'פתיחת תפריט ההגדרות של המנחה.',
        settings: 'פרסום עותק לקריאה בלבד של ההגדרות בצ׳אט המשחק.',
        handout: 'בניית דף המידע הזה מחדש.',
        onOff:
          'הפעלה או כיבוי של HealthColors בכל המשחק. כיבוי מסיר את ההילה או הגוון שלו מכל האסימונים; הפעלה מחזירה את צבעי הבריאות.',
        forceall:
          'צביעה מחדש של כל האסימונים בשכבת Objects. כש-HealthColors כבוי, הפקודה מסירה מהם את הצבעים שלו במקום זאת.',
        update: 'צביעה מחדש של האסימונים הנבחרים בלבד.',
        reset: 'איפוס כל ההגדרות לברירות המחדל.',
        resetAll: 'שחזור ברירות המחדל, בנייה מחדש של אפקטי ברירת המחדל ורענון כל האסימונים.',
        set: 'שינוי הגדרה, כמו language או showReadyMessage.',
        ownerDeathSaves: 'מי עוקב אחר הטלות המוות ומציב את סמני הגוסס, היציב והמת.',
        ownerColours: 'מי צובע אסימונים לפי בריאות (הילה או גוון).',
        ownerEffects: 'מי מנגן את אפקטי הפגיעה והריפוי.',
        bar: 'בחירת פס האסימון שמחזיק את ה-HP. פס 4 דורש ש-Maximum Token Bubbles/Bars יוגדר ל-4.',
        tint: 'מעבר בין מצב Aura 1 למצב גוון.',
        palette: 'בחירת פלטת צבעי הבריאות.',
        perc: 'ה-HP % שבו או מתחתיו הצבע מוצג: 0 = אף פעם, 100 = תמיד.',
        pcNpc: 'מעקב בריאות על אסימונים של דמויות שחקן או של NPC.',
        dead: 'הוספת סמן המוות (X אדום) ל-NPC או ל-PC ב-0 HP.',
        oneoff: 'מעקב גם אחר אסימונים שאינם מקושרים לדמות.',
        size: 'רדיוס הטבעת ביחידות דף (בדרך כלל רגל) מעבר לקצה האסימון. ברירת מחדל 0.35.',
        a1shape:
          'צורת הטבעת: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border או Hex Border.',
        opacity: 'אטימות הטבעת באחוזים. 100 = אטומה.',
        lock: 'מניעה (או התרה) של עריכת Aura 1 על ידי שחקנים השולטים באסימון.',
        a1tint: 'ייחוס צבע Aura 1 (מצב הילה צובע את הטבעת לפי בריאות).',
        a2size: 'ייחוס רדיוס Aura 2.',
        a2shape: 'ייחוס צורת Aura 2 (כל אחת משש הצורות של Roll20).',
        a2tint: 'ייחוס צבע Aura 2.',
        gmpc: 'המנחה רואה תוויות שם של PC: כן = תמיד, לא = אף פעם, כבוי = השארת הגדרת Roll20.',
        gmnpc: 'המנחה רואה תוויות שם של NPC.',
        pcpc: 'השחקנים רואים תוויות שם של PC.',
        pcnpc: 'השחקנים רואים תוויות שם של NPC.',
        fx: 'הפעלה או כיבוי של אפקטי החלקיקים של ריפוי ופגיעה.',
        heal: 'אפקט ריפוי: צבע hex, אפקט מובנה (glow-holy), שם או מזהה של אפקט מותאם, או default.',
        hurt: 'אפקט פגיעה: אותם סוגים כמו בריפוי (למשל explode-blood).',
        listfx: 'רשימת אפקטים מותאמים עם כפתורי ריפוי ופגיעה, וגם שמות האפקטים המובנים.',
        resetFx: 'בנייה מחדש של האפקטים המותאמים -DefaultHeal וגם -DefaultHurt.',
        deadfx: 'רצועות Jukebox לנגינה כשאסימון מת (הפרדה בפסיקים לבחירה אקראית), או None.',
        dsOnOff: 'הפעלה או כיבוי של שילוב הטלות המוות.',
        dsSuccess: 'שמות שדות ההצלחה.',
        dsFailure: 'שמות שדות הכישלון.',
        dsDying: 'סמן ל-PC גוסס (ברירת מחדל skull).',
        dsStable: 'סמן ל-PC יציב (ברירת מחדל green).',
        dsMarkers: 'רשימת התגים של סמני המצב במשחק.',
        dsSync: 'בדיקה חוזרת עכשיו של סמני הטלות המוות באסימונים הנבחרים.',
        dsDebug: 'דוח אבחון עבור האסימונים הנבחרים.',
        dsWatch: 'ניטור ניפוי עבור השדות המנוטרים.',
        dsWatchStatus: 'ניפוי: הצגת השדות והדמויות המנוטרים.',
        dsAttrs: 'ניפוי: רשימת תכונות ה-legacy של הדמות הנבחרת.',
      },
      shapes: {
        heading: 'צורות ומראה ההילה',
        intro: 'במצב הילה, HealthColors שולט ב-Aura 1 בכל אסימון צבוע ומגדיר:',
        colSetting: 'הגדרה',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
        radius: 'רדיוס',
        radiusDesc: 'יחידות דף מעבר לקצה האסימון (רגל ברשת רגילה של 5 ft).',
        shape: 'צורה',
        shapeDesc:
          '**Auto** = Hex בדפים עם רשת משושים כשהרדיוס הוא לפחות משבצת אחת, אחרת Circle. **Auto Border** = גרסאות המתאר. **Keep** = לעולם לא לשנות את צורת האסימון. או לבחור Circle, Square, Hex, Circle Border, Square Border או Hex Border. צורות Border מציירות קו מתאר בלי למלא את האסימון בצבע. אפשר להקליד צורות בנות שתי מילים עם רווח או בלעדיו.',
        opacity: 'אטימות',
        opacityDesc: 'מתחת ל-100 המפה נראית דרך הטבעת.',
        lock: 'נעילת שחקנים',
        lockDesc: 'מונעת משחקנים השולטים באסימון לערוך את Aura 1 כל עוד HealthColors מנהל אותה.',
        after:
          'שינוי של כל אחת מההגדרות האלה מרענן מיד את כל האסימונים. שינויים ידניים ב-Aura 1 במצב הילה מוחזרים כשה-HP משתנה או כשהאסימון נשמר (צורת **Keep** מאפשרת לנהל צורות בעצמכם). מעבר למצב גוון מנקה את Aura 1, מחזיר את צורתה ל-Circle (אלא אם Keep) ומאפשר שוב לשחקנים לערוך אותה. HealthColors לעולם לא נוגע ב-Aura 2. מעבר למצב הילה מנקה את הגוון ש-HealthColors קבע; לאחר מכן הוא לא נוגע בגוון האסימון, ולכן גוון שקבעתם אתם או Mod אחר נשאר.',
      },
      palettes: {
        heading: 'פלטות צבעים',
        intro:
          'הבחירה נעשית עם **!aura palette <name>**; כל האסימונים מתרעננים מיד. הצבעים עוברים בהדרגה מגבוה (100 % HP) דרך בינוני (50 %) ועד נמוך (מעט מעל 0).',
        colPalette: 'פלטה',
        colHigh: 'גבוה (100 %)',
        colMid: 'בינוני (50 %)',
        colLow: 'נמוך (קרוב ל-0)',
        colDead: 'מת (0 HP)',
        inUse: '(בשימוש)',
        above: 'מעל ה-HP המרבי (HP זמני) הצבע תמיד כחול:',
      },
      attributes: {
        heading: 'מדריך תכונות',
        intro:
          'HealthColors מוסיף את התכונות האלה לדמות בפעם הראשונה שהוא מעבד אותה (USECOLOR כ-**YES**, והשאר כ-**DEFAULT**). אפשר לערוך אותן בלשונית Attributes and Abilities כדי שדמות מסוימת תהיה שונה מההגדרות הכלליות.',
        colAttribute: 'תכונה',
        colControls: 'שולטת ב',
        colValues: 'ערכים',
        useColor: 'צבע בריאות',
        useColorValues: 'YES = לצבוע את הדמות לפי בריאות · NO = לעולם לא לצבוע את האסימונים שלה.',
        useBlood: 'אפקט פגיעה',
        useBloodValues:
          'DEFAULT = אפקט הפגיעה הכללי · OFF או NO = אין אפקטים של HealthColors כלל לדמות הזו · צבע hex · שם אפקט אחד או יותר (מובנה או מותאם), מופרדים בפסיקים.',
        useHeal: 'אפקט ריפוי',
        useHealValues:
          'DEFAULT = אפקט הריפוי הכללי · OFF או NO = אין אפקט ריפוי לדמות הזו · צבע hex · שם אפקט אחד או יותר, מופרדים בפסיקים.',
        after:
          'רשימה כמו splatter-blood, Bone Shards מנגנת כל פריט. אפקט מותאם שכבר לא קיים מוחלף באפקט ברירת המחדל, והמנחה מקבל הודעה על כך פעם אחת.',
      },
      integrations: {
        heading: 'שילובים אופציונליים',
        detected: '(זוהה)',
        notInstalled: '(לא מותקן)',
        on: '(פעיל)',
        off: '(כבוי)',
        deathSaves: 'שילוב הטלות מוות',
        deathSavesBody:
          'כבוי כברירת מחדל; מפעילים אותו עם **!aura deathsaves on**. לדמויות שחקן ב-0 HP הוא מציג **גוסס** (ברירת מחדל skull), **יציב** אחרי 3 הצלחות (ברירת מחדל green) ו-**מת** אחרי 3 כישלונות (X אדום), תוך מעקב אוטומטי אחר שדות הטלות המוות המנוטרים. NPC שומרים על סמן המוות הפשוט. הכללים לפי הסדר: 3 כישלונות או יותר = מת, אחרת 3 הצלחות או יותר = יציב, אחרת גוסס. ריפוי מעל 0 HP מנקה את הסמנים.',
        deathSavesFields:
          'שדות מנוטרים: הצלחה {success}, כישלון {failure}. לסמן מותאם כמו Unconscious, את התג המדויק מקבלים עם **!aura deathsaves markers**. גיליונות D&D 2024 (Beacon) דורשים Mod Script Sandbox v{version} (Game Settings → Mod Scripts). המשחק הזה: {sandbox}.',
        tokenMod:
          'כש-TokenMod מותקן, HealthColors מאזין לשינויי האסימונים שלו, כך ש-HP שהוגדר עם !token-mod מעדכן צבעים, סמנים ואפקטים כמו עריכה ידנית.',
        smartAoe:
          'כש-SmartAoE מותקן, HealthColors מאזין לשינויי האסימונים שלו, כך שנזק וריפוי שטח צובעים מחדש אסימונים ומעדכנים סמני מוות. אם ל-AoE הוגדר zeroHPmarker, נעשה שימוש בסמן של SmartAoE: HealthColors לא מוסיף סמן מוות (או גוסס) לאסימון ב-0 HP שכבר נושא סמן 0 HP של SmartAoE. צליל המוות עדיין מתנגן.',
        deathTracker:
          'HealthColors ו-DeathTracker בגרסה 1.0 ומעלה יכולים שניהם לעקוב אחר הטלות מוות עם סמני הגוסס, היציב והמת, לצבוע אסימונים לפי בריאות ולנגן אפקטי פגיעה וריפוי. האפשרות מי מטפל במה בתפריט בוחרת HealthColors, DeathTracker או כבוי לכל תחום, וההגדרות של DeathTracker מציגות את אותה בחירה: שינוי באחד מה-Mods משנה אותה בשניהם. בהתחלה DeathTracker מטפל בהטלות המוות ו-HealthColors בצבעים ובאפקטים; בלי DeathTracker, HealthColors מטפל בשלושתם. צליל המוות ותוויות השם תמיד של HealthColors, וסמן ה-bloodied תמיד של DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr וסקריפטי תכונות אחרים',
        attributeScriptsBody:
          'סקריפטים שמשנים את תכונת ה-HP במקום את פס האסימון נקלטים על ידי מאזין התכונות; אין צורך להגדיר דבר.',
        oneClick: 'אפשרויות התקנת One-Click',
        oneClickBody:
          'כל הגדרה אפשר לקבוע מראש בחלון התקנת One-Click. הערכים מוחלים בהפעלה הראשונה ובכל שמירה של החלון; שינויים בתוך המשחק עם !aura נשמרים בין השמירות.',
        api: 'API לסקריפטים',
        apiBody:
          'סקריפטים אחרים יכולים לבקש מ-HealthColors לצבוע מחדש אסימון עם HealthColors.update(token, prev), כאשר prev הם הערכים הקודמים של האסימון (או כלום).',
      },
      tips: {
        heading: 'טיפים ופתרון בעיות',
        items: [
          '**נראות ההילה:** רדיוס הטבעת נמדד ביחידות דף מקצה האסימון. ברירת המחדל 0.35 עשויה להיראות עדינה; אפשר להגדיל אותה (למשל 3) או להשתמש בצורת Border לטבעת בולטת יותר.',
          '**שינויים ידניים:** במצב הילה, שינויים ידניים בצבע, ברדיוס או בצורה של Aura 1 מוחזרים כשה-HP משתנה או כשהאסימון נשמר. צורת Keep מאפשרת לנהל צורות בעצמכם, ומצב גוון משאיר את Aura 1 פנויה.',
          '**צורת Auto:** Auto משתמשת ב-Hex בדפים עם רשת משושים (אנכית או אופקית) כשהרדיוס הוא לפחות משבצת אחת (למשל 5 ft), וב-Circle בכל מקרה אחר. Roll20 מצייר הילות משושה וריבוע במשבצות שלמות, ולכן רדיוס קטן מציג מעט או כלום בצורות האלה.',
          '**שדרוג מגרסה 2.3 ומטה:** אם צורת Aura 1 מציגה Keep, ברירת המחדל הישנה Circle הוחלפה כדי שצורות קיימות לא ישתנו. בחרו Auto או צורה אחרת כדי ש-HealthColors ינהל אותה.',
          '**שינויי פלטה:** שינוי הפלטה, הרדיוס, הצורה, האטימות או נעילת השחקנים מרענן מיד את כל האסימונים.',
          '**אסימונים בודדים:** הפעילו מעקב אחר אסימונים לא מקושרים כדי לצבוע אסימונים שאינם מקושרים לדמות.',
          '**חסר HP מרבי:** אסימון ללא מקסימום בפס הבריאות נשאר לא צבוע עד שמוגדר מקסימום.',
          '**פס 4:** פס 4 עובד רק כש-Game Settings → Maximum Token Bubbles/Bars מוגדר ל-4.',
          '**"האפקט … לא נמצא":** אפקט מותאם שבחרתם (ריפוי או פגיעה כלליים, או USEBLOOD או USEHEAL של דמות) כבר לא קיים. הריצו !aura listfx ובחרו אפקט תקין; בינתיים מתנגן פרץ ברירת המחדל.',
          '**צבעי האפקטים נראים שגויים:** שילובים מסוימים של ארגז חול ודפדפן מציגים את צבעי האפקטים באופן לא מדויק. HealthColors מעדכן את אפקטי ברירת המחדל שלו ומפעיל אותם לפי מזהה כדי לשמור על צבעים יציבים; !aura reset-fx בונה אותם מחדש.',
          '**סמני הטלות המוות לא מתעדכנים:** בגיליונות D&D 2024 יש להעביר את המשחק ל-Mod Script Sandbox v1.5. השתמשו ב-!aura deathsaves debug על האסימון, וב-!aura deathsaves sync לבדיקה חוזרת.',
          '**דף המידע הזה:** הוא נבנה מחדש כשהסקריפט נטען ואחרי כל שינוי הגדרה. אם הוא נעלם, הריצו !aura handout.',
        ],
      },
      current: {
        heading: 'הגדרות נוכחיות',
        colSetting: 'הגדרה',
        colValue: 'ערך',
        enabled: 'מופעל',
        healthBar: 'פס בריאות',
        mode: 'מצב',
        palette: 'פלטה',
        perc: 'הצגה ב-HP % זה ומטה (PC \u200f/\u200f NPC)',
        track: 'מעקב PC \u200f/\u200f NPC',
        dead: 'סמן מוות על PC \u200f/\u200f NPC',
        radius: 'רדיוס Aura 1 (יחידות)',
        shape: 'צורת Aura 1',
        opacity: 'אטימות Aura 1 %',
        lock: 'נעילת Aura 1 (שחקנים)',
        oneOff: 'מעקב אחר אסימונים לא מקושרים',
        fx: 'אפקטי ריפוי / פגיעה',
        deathSound: 'צליל מוות',
        deathSaves: 'שילוב הטלות מוות',
        language: 'שפה',
        showReady: 'הודעת מוכנות בטעינה',
      },
      languages: {
        heading: 'שפות',
        body: 'HealthColors מדבר את השפות האלה. התפריט, ההודעות ודף המידע הזה משתמשים בשפה שנבחרה עם **!aura set language <code>** או באפשרות One-Click Language.',
        switch: 'לחיצה על קוד מחליפה לשפה הזו.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם בשפת המקור',
      },
      credits: {
        heading: 'קרדיטים',
        body: 'המחבר המקורי DXWarlock · עריכה 1.7.1 מאת Surok · גרסה 2 מאת MidNiteShadow7.',
        maintainer: 'מתוחזק על ידי',
      },
    },
  };

  // HealthColors text in Hungarian.

  var localeHu = {
    common: {
      yes: 'Igen',
      no: 'Nem',
      off: 'Ki',
      none: 'nincs',
      on: 'be',
      unnamedToken: '(névtelen token)',
      unnamed: '(névtelen)',
      any: '(bármelyik)',
      missing: '(hiányzik)',
      notFound: '(nem található)',
      noneConfigured: '(nincs beállítva)',
      characterNotFound: '(a karakter nem található)',
      unknownCharacter: 'Ismeretlen karakter ({id})',
      fields: '{count} mező',
      tint: 'Árnyalat',
      aura1: 'Aura 1',
      redX: 'Piros X',
    },
    welcome: {
      body: 'A **HealthColors {version}** kész. Az életerő szerint színezi a tokeneket, ahogy változik az ÉP-jük. Nyisd meg a menüt, hogy kiválaszd az életerősávot, az aurát vagy az árnyalatot, és hogy mit kezel a DeathTracker.',
    },
    ready: {
      body: 'A **HealthColors {version}** kész.',
      hint: 'Ha az API sandbox minden indulásakor rövid kész-kártyát szeretnél látni, kapcsold be a menüben ezt: "{setting}".',
    },
    buttons: {
      menu: 'Menü',
      help: 'Súgó',
      hideReady: 'Elrejtés betöltéskor',
      refreshAll: 'Összes frissítése',
      updateSelected: 'Kijelöltek frissítése',
      postSettings: 'Beállítások közzététele',
      openHelp: 'Súgó megnyitása',
      rebuildHelp: 'Súgó újraépítése',
      listFx: 'Effektek listája',
      syncSelected: 'Kijelöltek szinkronja',
      markers: 'Jelölők',
      heal: 'Gyógyítás',
      hurt: 'Sebzés',
      dying: 'Haldokló',
      stable: 'Stabil',
      open: 'Megnyitás',
    },
    tips: {
      updateSelected: 'A kijelölt tokenek újraszínezése most',
      refreshAll: 'Az oldal összes tokenjének újraszínezése',
      postSettings: 'A beállítások csak olvasható másolatának közzététele a játék csetjében',
      tint: 'Váltás az Aura 1 gyűrű és a token árnyalata között',
      perc: '0 = soha, 100 = mindig',
      names: 'Igen = mindig látszik, Nem = mindig rejtett, Ki = a token beállítása marad',
    },
    prompts: {
      healthBar: 'Életerősáv',
      palette: 'Paletta',
      pcPercent: 'JK százalék',
      npcPercent: 'NJK százalék',
      setting: 'Beállítás',
      radius: 'Sugár oldalegységben',
      shape: 'Alak',
      opacity: 'Átlátszatlanság % (1-100)',
      healFx: 'Gyógyító effekt (hex szín vagy effektnév vagy default)',
      hurtFx: 'Sebző effekt (hex szín vagy effektnév vagy default)',
      deathSound: 'Jukebox szám vagy None',
      successFields: 'Siker mezők vesszővel elválasztva',
      failureFields: 'Kudarc mezők vesszővel elválasztva',
      dyingMarker: 'Haldokló jelölő',
      stableMarker: 'Stabil jelölő',
      colour: 'Szín (6 jegyű hex)',
      language: 'Nyelv',
      ownerDeathSaves: 'Halálmentők és 0 ÉP jelölők',
      ownerColours: 'Életerőszínek',
      ownerEffects: 'Sebző és gyógyító effektek',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors beállítások',
      sections: {
        owners: 'Ki mit kezel',
        general: 'Általános',
        tracking: 'Követés és jelölők',
        names: 'Névtáblák',
        aura: 'Aura 1 gyűrű',
        fx: 'Effektek és hang',
        deathSaves: 'Halálmentő-integráció',
        reference: 'Referenciaértékek (nincsenek alkalmazva)',
      },
      rows: {
        enabled: 'Bekapcsolva',
        healthBar: 'Életerősáv',
        colourWith: 'Színezés módja',
        palette: 'Paletta',
        showAtOrBelow: 'Megjelenítés ennyi ÉP % és alatta',
        percValue: 'JK {pc} / NJK {npc}',
        oneOff: 'Nem kapcsolt tokenek követése',
        trackPcNpc: 'JK / NJK követése',
        deadPcNpc: 'Halott jelölő JK / NJK',
        pcs: 'JK-k',
        npcs: 'NJK-k',
        gmSees: 'A KM látja',
        playersSee: 'A játékosok látják',
        radius: 'Sugár (egység)',
        shape: 'Alak',
        opacity: 'Átlátszatlanság %',
        lock: 'Zárolás a játékosok elől',
        fx: 'Gyógyító / sebző effektek',
        healFx: 'Gyógyító effekt',
        hurtFx: 'Sebző effekt',
        deathSound: 'Halálhang',
        fxList: 'Effektlista',
        successFields: 'Siker mezők',
        failureFields: 'Kudarc mezők',
        dyingStable: 'Haldokló / stabil jelölő',
        deadMarker: 'Halott jelölő',
        tools: 'Eszközök',
        aura1Colour: 'Aura 1 szín',
        aura2RadiusShape: 'Aura 2 sugár / alak',
        aura2Colour: 'Aura 2 szín',
        language: 'Nyelv',
        showReady: 'Kész-üzenet betöltéskor',
      },
      notes: {
        ownersShared: 'Közös a DeathTrackerrel: ha itt módosítod, ott is módosul.',
        ownersAlone:
          'A DeathTracker nincs telepítve, így ezeket a HealthColors kezeli, hacsak nincs Ki értékre állítva.',
        tintOn: 'Az árnyalat mód aktív: ezek akkor lépnek életbe, amikor visszaváltasz Aura 1-re.',
        deathSavesElsewhere:
          'A halálmentőket és a 0 ÉP jelölőket a(z) {owner} kezeli, ezért ezek a beállítások nincsenek használatban.',
        sandbox:
          'A Beacon lapokhoz a halálmentők élő szinkronizálásához Mod Script Sandbox v{version} kell (ebben a játékban: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Halálmentők és 0 ÉP jelölők',
        colours: 'Életerőszínek',
        effects: 'Sebző és gyógyító effektek',
      },
      off: 'Ki',
      notInstalled: '{name} (nincs telepítve)',
      usage: 'Használat: **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Ezt a parancsot csak a KM használhatja.',
      unknown: 'Ismeretlen opció: "{option}". A menühöz írd be: **!aura**.',
      updating: 'Tokenek frissítése…',
      barSet: 'Az életerősáv beállítva: {bar}. Minden token frissítése…',
      barInvalid:
        'Érvénytelen sáv: "{bar}". Használd a **!aura bar 1**, 2, 3 vagy 4 parancsot (a 4. sávhoz a Maximum Token Bubbles/Bars értékének 4-nek kell lennie).',
      handoutRebuilt: 'A súgó segédanyag újraépítve.',
      handoutFailed: 'Nem sikerült létrehozni a súgó segédanyagot. Nézd meg az API konzolt.',
      stateReset: 'Minden beállítás visszaállt az alapértékre.',
      notToken: 'Egy szkript olyasmit kért a HealthColorstól, ami nem token.',
      setUsage: 'Használat: **!aura set <setting> <value>**. Beállítások: {settings}.',
      setUnknown: 'Ismeretlen beállítás: "{setting}".',
      setDone: '{setting} mostantól: {value}.',
      setInvalid: 'A(z) {setting} nem állítható erre: "{value}". Lehetséges: {allowed}. Továbbra is: {current}.',
      languageSet: 'A HealthColors nyelve mostantól: {language}.',
      languageUnknown: 'Ismeretlen nyelv: "{language}". Használd az alábbi kódok egyikét: {codes}.',
    },
    refresh: {
      start: '{count} token frissítése…',
      done: 'A tokenek frissítése kész.',
      selectFirst:
        'Előbb jelölj ki egy vagy több tokent, majd nyomd meg a **Kijelöltek frissítése** gombot (vagy futtasd: **!aura update**).',
      updated: '{count} token frissítve:',
    },
    install: {
      creatingHurt: 'Az alapértelmezett sebző effekt létrehozása (-DefaultHurt).',
      creatingHeal: 'Az alapértelmezett gyógyító effekt létrehozása (-DefaultHeal).',
      resetAll:
        'Teljes visszaállítás: alapértékek visszaállítva, alapértelmezett effektek újraépítve és minden token frissítve.',
    },
    oneClick: {
      title: 'One-Click beállítások',
      none: 'One-Click beállítások betöltve: semmi sem változott.',
      applied: 'Alkalmazott One-Click beállítások:',
    },
    fx: {
      unknownHeal:
        'Ismeretlen gyógyító effekt: "{name}". Használj hex színt (pl. FDDC5C), beépített effektet, például glow-holy, vagy egyéni effekt nevét vagy azonosítóját a **!aura listfx** listából. Marad: "{current}".',
      unknownHurt:
        'Ismeretlen sebző effekt: "{name}". Használj hex színt (pl. FF0000), beépített effektet, például explode-blood, vagy egyéni effekt nevét vagy azonosítóját a **!aura listfx** listából. Marad: "{current}".',
      missingHeal:
        'A(z) "{name}" gyógyító effekt nem található. Javítsd a **!aura heal <effect>** paranccsal (lásd **!aura listfx**); addig az alapértelmezett gyógyító effekt játszódik le.',
      missingHurt:
        'A(z) "{name}" sebző effekt nem található. Javítsd a **!aura hurt <effect>** paranccsal (lásd **!aura listfx**); addig az alapértelmezett sebző effekt játszódik le.',
      missingUseHeal:
        '"{character}" karakter "{name}" gyógyító effektje nem található. Javítsd a karakter USEHEAL attribútumát; addig az alapértelmezett gyógyító effekt játszódik le.',
      missingUseBlood:
        '"{character}" karakter "{name}" sebző effektje nem található. Javítsd a karakter USEBLOOD attribútumát; addig az alapértelmezett sebző effekt játszódik le.',
      recreating: 'Az alapértelmezett sebző és gyógyító effektek újralétrehozása.',
      list: {
        title: 'Gyógyító és sebző effektek',
        current: 'Most: gyógyítás **{heal}**, sebzés **{hurt}**',
        colSet: 'Beállítás',
        colName: 'Egyéni effekt',
        colId: 'Azonosító',
        empty: 'Ebben a játékban még nincsenek egyéni effektek (az Effects menüben hozhatod létre őket).',
        builtin: 'A beépített effektek neve típus-szín, például glow-holy vagy explode-blood.',
        types: 'Típusok: {list}',
        colours: 'Színek: {list}',
        howTo:
          'Effektet a **!aura heal <effect>** vagy a **!aura hurt <effect>** paranccsal állíthatsz be; egy 6 jegyű hex szín ehelyett az alapértelmezett kitörést színezi át.',
      },
    },
    deathSaves: {
      enabled:
        'A halálmentő-integráció be van kapcsolva. A halálmentő jelölők mostantól automatikusan követik a figyelt mezőket.',
      disabled: 'A halálmentő-integráció ki van kapcsolva.',
      markerMissingDying:
        'A(z) "{tag}" haldokló jelölő nem jelölő ebben a játékban, ezért nem fog megjelenni. Futtasd a **!aura deathsaves markers** parancsot a helyes címkékért, majd: **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'A(z) "{tag}" stabil jelölő nem jelölő ebben a játékban, ezért nem fog megjelenni. Futtasd a **!aura deathsaves markers** parancsot a helyes címkékért, majd: **!aura deathsaves stablemarker <tag>**.',
      isOff: 'A halálmentő-integráció ki van kapcsolva. Előbb kapcsold be: **!aura deathsaves on**.',
      handledBy:
        'A halálmentőket a(z) {owner} kezeli, nem a HealthColors. Módosítás: **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Jelölj ki tokeneket, majd futtasd: **!aura deathsaves sync**.',
      syncQueued:
        'Halálmentő-szinkronizálás sorba állítva {synced} játékos karakterhez. Kihagyva: {npcs} NJK és {unlinked} nem kapcsolt vagy hiányzó kijelölés.',
      successSet: 'A halálmentő siker mező(k) beállítva: "{fields}".',
      failureSet: 'A halálmentő kudarc mező(k) beállítva: "{fields}".',
      dyingDisabled: 'Haldokló jelölő kikapcsolva.',
      stableDisabled: 'Stabil jelölő kikapcsolva.',
      dyingSet: 'Haldokló jelölő beállítva: "{tag}".',
      stableSet: 'Stabil jelölő beállítva: "{tag}".',
      dyingSetMissing:
        'Haldokló jelölő beállítva: "{tag}", de ez nem jelölő ebben a játékban, így nem fog megjelenni. Futtasd a **!aura deathsaves markers** parancsot a pontos címkéért (az egyéni jelölők így néznek ki: Name::id).',
      stableSetMissing:
        'Stabil jelölő beállítva: "{tag}", de ez nem jelölő ebben a játékban, így nem fog megjelenni. Futtasd a **!aura deathsaves markers** parancsot a pontos címkéért (az egyéni jelölők így néznek ki: Name::id).',
      usage:
        'Halálmentők: használható on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync vagy debug.',
      markers: {
        title: 'Kampányjelölők',
        intro: 'A gombokkal állíthatod be a **haldokló** vagy a **stabil** jelölőt.',
        colMarker: 'Jelölő',
        colButtons: 'Beállítás mint',
        colTag: 'Címke',
        empty: 'Nem található kampányjelölő.',
        noImage: '(nincs)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: a halálmentők nem legacy attribútumként tárolódnak (Beacon lap, például D&D 2024).',
        'A HealthColors a sheet-item API-n keresztül olvassa őket, amely csak **Mod Script Sandbox v{version}** vagy újabb esetén ad vissza **élő** értékeket.',
      ],
      beaconOld: [
        'Ez a játék **Mod Script Sandbox {sandbox}** alatt fut, ezért az olvasások a lap alapértékeit adják vissza (gyakran mind 0), és a jelölők NEM követik a lapot.',
        'Válts itt: Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, majd Restart. Az API konzol indítási sávjában ezután ennek kell állnia: **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Ez a sandbox nem jelentette a verzióját, ezért nézd meg az API konzol indítási sávját:',
        '**Sandbox [v1.0 …]**: az olvasások a lap alapértékeit adják vissza (gyakran mind 0), és a jelölők NEM követik a lapot. Válts itt: Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, majd Restart.',
        '**Sandbox [v1.5 …]**: minden rendben; hagyd figyelmen kívül ezt az értesítést.',
      ],
      beaconOnce:
        'Sandbox-indításonként egyszer jelenik meg. A **!aura deathsaves debug** minden tokenhez megmutatja ezeket a részleteket.',
      unknown: 'ismeretlen',
    },
    debug: {
      title: 'Halálmentő hibakeresés',
      selectForDebug: 'Jelölj ki egy tokent, majd futtasd: **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Karakter',
      isPlayer: 'Játékos karakter',
      bar: 'Életerősáv',
      barValue: '{bar}: érték "{value}", maximum "{max}"',
      on: 'Halálmentő-integráció bekapcsolva',
      successFields: 'Siker mezők',
      failureFields: 'Kudarc mezők',
      resolved: 'Kiolvasott értékek',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Sheet-item API (getSheetItem)',
      available: 'elérhető',
      notAvailable: 'nem elérhető',
      legacy: 'Legacy attribútumok',
      legacyValue: 'Összesen {total}; legacy attribútumként tárolt figyelt mezők: {hits}/{watched}',
      markersNow: 'Jelenlegi jelölők',
      beaconOld:
        'Ezen a lapon (Beacon) a halálmentők nem legacy attribútumok, és ez a játék Mod Script Sandbox {sandbox} alatt fut. Az élő olvasáshoz v{version} kell: v1.0 alatt az értékek a lap alapértékeiként olvasódnak, és a jelölők nem követik a lapot.',
      beaconUnknown:
        'Ezen a lapon (Beacon) a halálmentők nem legacy attribútumok. Az élő olvasáshoz Mod Script Sandbox v{version} kell; ez a sandbox nem jelentette a verzióját, ezért nézd meg az API konzol indítási sávját.',
      beaconOk:
        'Ezen a lapon (Beacon) a halálmentők nem legacy attribútumok; élőben, a sheet-item API-n keresztül olvasódnak.',
      attrs: {
        selectFirst: 'Jelölj ki egy tokent, majd futtasd: **!aura deathsaves attrs [filter]**.',
        notLinked: 'A kijelölt token nincs karakterhez kapcsolva.',
        none: '"{character}" karakternek nincs "{filter}" szűrőnek megfelelő legacy attribútuma. A Beacon lapok (például D&D 2024) sok mezőt a legacy attribútumokon kívül tárolnak, ezért azok itt nem jelennek meg.',
        header: '{character}: {count} attribútum felel meg ennek: "{filter}"',
      },
      watch: {
        selectFirst:
          'Jelölj ki tokeneket, majd futtasd: **!aura deathsaves watch** (vagy watch reset, illetve watch off).',
        noFields: 'Nincsenek figyelendő halálmentő mezők. Előbb állítsd be a siker és kudarc mezőket.',
        disabled: 'A halálmentők élő figyelése kikapcsolva: {character}.',
        enabled: '{character}: élő figyelés bekapcsolva; kezdőértékek rögzítve ({summary}).',
        reset: '{character}: kezdőértékek újra rögzítve ({summary}).',
        noChange: '{character}: élő figyelés bekapcsolva, nem változott semmi ({summary}).',
        statusTitle: 'Halálmentő-figyelés',
        configured: 'Figyelt mezők',
        active: 'Figyelt karakterek',
        noneActive: 'Egyetlen karakter sincs figyelés alatt.',
        newValue: '{field}: új érték "{value}"',
        registered: '{field}: mostantól létezik, értéke "{value}"',
        gone: '{field}: már nem létezik',
        cleared: '{field}: érték törölve (korábban "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Nyelv',
        desc: 'A menük, üzenetek és a súgó segédanyag nyelve.',
      },
      showReadyMessage: {
        label: 'Kész-üzenet megjelenítése betöltéskor',
        desc: 'Az API sandbox minden indulásakor rövid kártyát suttog a KM-nek Menü és Súgó gombokkal.',
      },
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Súgó és referencia',
      overview: {
        heading: 'Áttekintés',
        body: 'A HealthColors minden tokent az életereje szerint színez, így mindenki egy pillantással látja, mennyire sérült. **Aura módban** Aura 1 életerőgyűrűt rajzol; **árnyalat módban** az egész tokent átszínezi. A színek a kiválasztott paletta mentén haladnak az egészségestől a sérültig, 0 ÉP-nél feketére, a maximális ÉP felett kékre váltanak. A beállítások menüjéhez írd be: **!aura**. Ez a segédanyag csak a KM-nek szól, és minden alkalommal újraépül, amikor a szkript betöltődik vagy egy beállítás megváltozik.',
      },
      commands: {
        heading: 'Parancsok',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
        sections: {
          general: 'Általános',
          owners: 'Ki mit kezel (közös a DeathTrackerrel)',
          health: 'Életerő követése',
          aura: 'Aura 1 életerőgyűrű (aura mód)',
          reference: 'Referenciaértékek (tokenekre nem alkalmazva)',
          names: 'Névtáblák',
          fx: 'Effektek és hang',
          deathSaves: 'Halálmentő-integráció (opcionális, csak JK-k)',
        },
        menu: 'A KM beállítási menüjének megnyitása.',
        settings: 'A beállítások csak olvasható másolatának közzététele a játék csetjében.',
        handout: 'Ennek a súgó segédanyagnak az újraépítése.',
        onOff:
          'A HealthColors be- vagy kikapcsolása az egész játékban. Kikapcsoláskor minden tokenről leveszi az auráját vagy árnyalatát, bekapcsoláskor visszateszi az életerőszíneket.',
        forceall:
          'Az Objects réteg összes tokenjének újraszínezése. Amíg a HealthColors ki van kapcsolva, ehelyett leveszi róluk a színeit.',
        update: 'Csak a kijelölt tokenek újraszínezése.',
        reset: 'Minden beállítás visszaállítása az alapértékre.',
        resetAll: 'Az alapértékek visszaállítása, az alapértelmezett effektek újraépítése és minden token frissítése.',
        set: 'Egy beállítás módosítása, például language vagy showReadyMessage.',
        ownerDeathSaves: 'Ki követi a halálmentőket, és ki teszi fel a haldokló, stabil és halott jelölőket.',
        ownerColours: 'Ki színezi a tokeneket az életerő szerint (aura vagy árnyalat).',
        ownerEffects: 'Ki játssza le a sebző és gyógyító effekteket.',
        bar: 'Az ÉP-t tároló tokensáv kiválasztása. A 4. sávhoz a Maximum Token Bubbles/Bars értékének 4-nek kell lennie.',
        tint: 'Váltás az Aura 1 mód és az árnyalat mód között.',
        palette: 'Az életerő-színpaletta kiválasztása.',
        perc: 'Az az ÉP %, amelyen vagy amely alatt a szín megjelenik: 0 = soha, 100 = mindig.',
        pcNpc: 'Életerő követése játékos karakterek vagy NJK-k tokenjein.',
        dead: 'A halott jelölő (Piros X) hozzáadása NJK-khoz vagy JK-khoz 0 ÉP-nél.',
        oneoff: 'Karakterhez nem kapcsolt tokenek követése is.',
        size: 'A gyűrű sugara oldalegységben (általában láb) a token szélén túl. Alapérték 0,35.',
        a1shape:
          'A gyűrű alakja: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border vagy Hex Border.',
        opacity: 'A gyűrű átlátszatlansága százalékban. 100 = tömör.',
        lock: 'Az Aura 1 szerkesztésének tiltása (vagy engedélyezése) az irányító játékosok számára.',
        a1tint: 'Aura 1 szín referencia (aura módban a gyűrű az életerő szerint színeződik).',
        a2size: 'Aura 2 sugár referencia.',
        a2shape: 'Aura 2 alak referencia (a Roll20 hat alakjának bármelyike).',
        a2tint: 'Aura 2 szín referencia.',
        gmpc: 'A KM látja a JK névtáblákat: Igen = mindig, Nem = soha, Ki = a Roll20 beállítás marad.',
        gmnpc: 'A KM látja az NJK névtáblákat.',
        pcpc: 'A játékosok látják a JK névtáblákat.',
        pcnpc: 'A játékosok látják az NJK névtáblákat.',
        fx: 'A gyógyító és sebző részecske-effektek be- vagy kikapcsolása.',
        heal: 'Gyógyító effekt: hex szín, beépített effekt (glow-holy), egyéni effekt neve vagy azonosítója, vagy default.',
        hurt: 'Sebző effekt: ugyanazok a fajták, mint a gyógyításnál (pl. explode-blood).',
        listfx: 'Egyéni effektek listája Gyógyítás és Sebzés gombokkal, valamint a beépített effektek nevei.',
        resetFx: 'A -DefaultHeal és -DefaultHurt egyéni effektek újraépítése.',
        deadfx:
          'Jukebox szám(ok), amely(ek) egy token halálakor szól(nak) (vesszővel elválasztva véletlenszerű választáshoz), vagy None.',
        dsOnOff: 'A halálmentő-integráció be- vagy kikapcsolása.',
        dsSuccess: 'Siker mező(k) neve.',
        dsFailure: 'Kudarc mező(k) neve.',
        dsDying: 'Jelölő haldokló JK-hoz (alapértelmezés skull).',
        dsStable: 'Jelölő stabil JK-hoz (alapértelmezés green).',
        dsMarkers: 'A játék állapotjelölő-címkéinek listája.',
        dsSync: 'A kijelölt tokenek halálmentő jelölőinek újbóli ellenőrzése most.',
        dsDebug: 'Diagnosztikai jelentés a kijelölt tokenekről.',
        dsWatch: 'Hibakereső figyelő a figyelt mezőkhöz.',
        dsWatchStatus: 'Hibakeresés: a figyelt mezők és karakterek megjelenítése.',
        dsAttrs: 'Hibakeresés: a kijelölt karakter legacy attribútumainak listája.',
      },
      shapes: {
        heading: 'Aura alakok és megjelenés',
        intro: 'Aura módban a HealthColors kezeli az Aura 1-et minden színezett tokenen, és beállítja:',
        colSetting: 'Beállítás',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
        radius: 'Sugár',
        radiusDesc: 'Oldalegységek a token szélén túl (láb egy szokásos 5 ft-os rácson).',
        shape: 'Alak',
        shapeDesc:
          '**Auto** = Hex hatszögrácsos oldalakon, ha a sugár legalább egy rácsmező, egyébként Circle. **Auto Border** = a körvonalas változatok. **Keep** = a token alakja soha nem változik. Vagy válaszd ezek egyikét: Circle, Square, Hex, Circle Border, Square Border vagy Hex Border. A Border alakok körvonalat rajzolnak a token árnyékolása nélkül. A kétszavas alakok szóközzel vagy anélkül is beírhatók.',
        opacity: 'Átlátszatlanság',
        opacityDesc: '100 alatt a térkép átlátszik a gyűrűn.',
        lock: 'Zárolás a játékosok elől',
        lockDesc: 'Megakadályozza, hogy az irányító játékosok szerkesszék az Aura 1-et, amíg a HealthColors kezeli.',
        after:
          'Ezek bármelyikének módosítása azonnal frissít minden tokent. Aura módban az Aura 1 kézi módosításai visszaállnak, amikor az ÉP változik vagy a token mentésre kerül (a **Keep** alakkal magad kezelheted az alakokat). Az árnyalat módra váltás törli az Aura 1-et, alakját visszaállítja Circle-re (kivéve Keep esetén), és a játékosok újra szerkeszthetik. Az Aura 2-höz a HealthColors soha nem nyúl. Az aura módra váltás törli a HealthColors által beállított árnyalatot; ezután nem nyúl a token árnyalatához, így az általad vagy egy másik Mod által beállított árnyalat megmarad.',
      },
      palettes: {
        heading: 'Színpaletták',
        intro:
          'Választás: **!aura palette <name>**; minden token azonnal frissül. A színek fokozatosan mennek át a Magas (100 % ÉP) szinttől a Közepesen (50 %) át az Alacsonyig (épp 0 felett).',
        colPalette: 'Paletta',
        colHigh: 'Magas (100 %)',
        colMid: 'Közepes (50 %)',
        colLow: 'Alacsony (közel 0)',
        colDead: 'Halott (0 ÉP)',
        inUse: '(használatban)',
        above: 'A maximális ÉP felett (ideiglenes ÉP) a szín mindig kék:',
      },
      attributes: {
        heading: 'Attribútum-referencia',
        intro:
          'A HealthColors ezeket az attribútumokat adja a karakterhez, amikor először feldolgozza (USECOLOR értéke **YES**, a többié **DEFAULT**). Az Attributes and Abilities fülön szerkesztheted őket, ha egy karakternek el kell térnie a globális beállításoktól.',
        colAttribute: 'Attribútum',
        colControls: 'Mit szabályoz',
        colValues: 'Értékek',
        useColor: 'Életerőszín',
        useColorValues: 'YES = a karakter színezése életerő szerint · NO = a tokenjei soha nem színeződnek.',
        useBlood: 'Sebző effekt',
        useBloodValues:
          'DEFAULT = globális sebző effekt · OFF vagy NO = semmilyen HealthColors effekt ennek a karakternek · hex szín · egy vagy több effektnév (beépített vagy egyéni), vesszővel elválasztva.',
        useHeal: 'Gyógyító effekt',
        useHealValues:
          'DEFAULT = globális gyógyító effekt · OFF vagy NO = nincs gyógyító effekt ennek a karakternek · hex szín · egy vagy több effektnév, vesszővel elválasztva.',
        after:
          'Egy lista, például splatter-blood, Bone Shards, minden elemet lejátszik. Egy már nem létező egyéni effekt helyett az alapértelmezett effekt játszódik le, és a KM egyszer értesítést kap.',
      },
      integrations: {
        heading: 'Opcionális integrációk',
        detected: '(észlelve)',
        notInstalled: '(nincs telepítve)',
        on: '(be)',
        off: '(ki)',
        deathSaves: 'Halálmentő-integráció',
        deathSavesBody:
          'Alapból ki van kapcsolva; a **!aura deathsaves on** paranccsal kapcsolható be. A 0 ÉP-s játékos karaktereknél **haldokló** (alapértelmezés skull), 3 siker után **stabil** (alapértelmezés green), 3 kudarc után **halott** (Piros X) jelölőt mutat, automatikusan követve a figyelt halálmentő mezőket. Az NJK-k az egyszerű halott jelölőt kapják. A szabályok sorrendben: legalább 3 kudarc = halott, különben legalább 3 siker = stabil, különben haldokló. A 0 ÉP fölé gyógyítás törli a jelölőket.',
        deathSavesFields:
          'Figyelt mezők: siker {success}, kudarc {failure}. Egyéni jelölő, például Unconscious pontos címkéjét a **!aura deathsaves markers** paranccsal kapod meg. A D&D 2024 (Beacon) lapokhoz Mod Script Sandbox v{version} kell (Game Settings → Mod Scripts). Ez a játék: {sandbox}.',
        tokenMod:
          'Ha a TokenMod telepítve van, a HealthColors figyeli a token-módosításait, így a !token-mod paranccsal beállított ÉP ugyanúgy frissíti a színeket, jelölőket és effekteket, mint egy kézi módosítás.',
        smartAoe:
          'Ha a SmartAoE telepítve van, a HealthColors figyeli a token-módosításait, így a területi sebzés és gyógyítás újraszínezi a tokeneket és frissíti a halott jelölőket. Ha egy AoE-nél be van állítva zeroHPmarker, a SmartAoE jelölője lesz használva: a HealthColors nem tesz halott (vagy haldokló) jelölőt olyan 0 ÉP-s tokenre, amelyen már van SmartAoE 0 ÉP jelölő. A halálhang ettől még megszólal.',
        deathTracker:
          'A HealthColors és a DeathTracker 1.0 vagy újabb egyaránt képes a halálmentőket követni a haldokló, stabil és halott jelölőkkel, a tokeneket az életerő szerint színezni, valamint sebző és gyógyító effekteket lejátszani. A menü Ki mit kezel része mindegyikhez HealthColors, DeathTracker vagy Ki értéket választ, és a DeathTracker beállításai ugyanezt a választást mutatják: ha bármelyik Modban módosítod, mindkettőben módosul. Kezdetben a DeathTracker kezeli a halálmentőket, a HealthColors pedig a színeket és az effekteket; DeathTracker nélkül a HealthColors kezeli mindhármat. A halálhang és a névtáblák mindig a HealthColorshoz, a bloodied jelölő mindig a DeathTrackerhez tartozik.',
        attributeScripts: 'AlterBars, ChatSetAttr és más attribútum-szkriptek',
        attributeScriptsBody:
          'Az attribútumfigyelő észleli azokat a szkripteket, amelyek a tokensáv helyett az ÉP attribútumot módosítják; nincs mit beállítani.',
        oneClick: 'One-Click telepítési beállítások',
        oneClickBody:
          'Minden beállítás előre megadható a One-Click telepítési párbeszédablakban. Az értékek az első indításkor és a párbeszédablak minden mentésekor érvényesülnek; a játékon belüli !aura módosítások a mentések között megmaradnak.',
        api: 'Szkript API',
        apiBody:
          'Más szkriptek a HealthColors.update(token, prev) hívással kérhetik a HealthColorst egy token újraszínezésére, ahol a prev a token korábbi értékei (vagy semmi).',
      },
      tips: {
        heading: 'Tippek és hibaelhárítás',
        items: [
          '**Az aura láthatósága:** a gyűrű sugara oldalegységben értendő a token szélétől. Az alapértelmezett 0,35 visszafogottnak tűnhet; növeld (pl. 3-ra), vagy használj Border alakot a markánsabb gyűrűhöz.',
          '**Kézi módosítások:** aura módban az Aura 1 színének, sugarának vagy alakjának kézi módosításai visszaállnak, amikor az ÉP változik vagy a token mentésre kerül. A Keep alakkal magad kezelheted az alakokat, árnyalat módban pedig az Aura 1 szabad marad.',
          '**Auto alak:** az Auto hatszögrácsos oldalakon (függőleges vagy vízszintes) Hex alakot használ, ha a sugár legalább egy rácsmező (pl. 5 ft), egyébként Circle alakot. A Roll20 a hatszög és négyzet aurákat egész rácsmezőkben rajzolja, így kis sugárnál ezekkel az alakokkal alig vagy egyáltalán nem látszik semmi.',
          '**Frissítés 2.3-as vagy régebbi verzióról:** ha az Aura 1 alakja Keep, a régi Circle alapértéket átállítottuk, hogy a meglévő alakok ne változzanak. Válaszd az Auto vagy egy másik alakot, hogy a HealthColors kezelje.',
          '**Palettaváltás:** a paletta, a sugár, az alak, az átlátszatlanság vagy a játékosok elől való zárolás módosítása azonnal frissít minden tokent.',
          '**Egyedi tokenek:** kapcsold be a Nem kapcsolt tokenek követése opciót, hogy a karakterhez nem kapcsolt tokenek is színeződjenek.',
          '**Hiányzó maximális ÉP:** az a token, amelynek életerősávjában nincs maximum, színezetlen marad, amíg maximumot nem kap.',
          '**4. sáv:** a 4. sáv csak akkor működik, ha a Game Settings → Maximum Token Bubbles/Bars értéke 4.',
          '**"A(z) … effekt nem található":** egy általad választott egyéni effekt (globális gyógyító vagy sebző, vagy egy karakter USEBLOOD vagy USEHEAL értéke) már nem létezik. Futtasd a !aura listfx parancsot, és válassz érvényes effektet; addig az alapértelmezett kitörés játszódik le.',
          '**Hibásak az effektszínek:** egyes sandbox- és böngészőkombinációk pontatlanul jelenítik meg az effektszíneket. A HealthColors frissíti az alapértelmezett effektjeit, és azonosító alapján hozza létre őket, hogy a színek stabilak maradjanak; a !aura reset-fx újraépíti őket.',
          '**Nem frissülnek a halálmentő jelölők:** D&D 2024 lapoknál állítsd a játékot Mod Script Sandbox v1.5-re. Használd a tokenen a !aura deathsaves debug parancsot, és az újbóli ellenőrzéshez a !aura deathsaves sync parancsot.',
          '**Ez a segédanyag:** a szkript betöltésekor és minden beállítás-módosítás után újraépül. Ha eltűnik, futtasd a !aura handout parancsot.',
        ],
      },
      current: {
        heading: 'Jelenlegi beállítások',
        colSetting: 'Beállítás',
        colValue: 'Érték',
        enabled: 'Bekapcsolva',
        healthBar: 'Életerősáv',
        mode: 'Mód',
        palette: 'Paletta',
        perc: 'Megjelenítés ennyi ÉP % és alatta (JK / NJK)',
        track: 'JK / NJK követése',
        dead: 'Halott jelölő JK / NJK',
        radius: 'Aura 1 sugár (egység)',
        shape: 'Aura 1 alak',
        opacity: 'Aura 1 átlátszatlanság %',
        lock: 'Aura 1 zárolása (játékosok)',
        oneOff: 'Nem kapcsolt tokenek követése',
        fx: 'Gyógyító / sebző effektek',
        deathSound: 'Halálhang',
        deathSaves: 'Halálmentő-integráció',
        language: 'Nyelv',
        showReady: 'Kész-üzenet betöltéskor',
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A HealthColors ezeken a nyelveken beszél. A menü, az üzenetek és ez a segédanyag a **!aura set language <code>** paranccsal vagy a One-Click Language beállítással választott nyelvet használja.',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját nyelvű név',
      },
      credits: {
        heading: 'Készítők',
        body: 'Eredeti szerző: DXWarlock · 1.7.1-es módosítás: Surok · 2-es verzió: MidNiteShadow7.',
        maintainer: 'Karbantartó',
      },
    },
  };

  // HealthColors text in Italian.

  var localeIt = {
    common: {
      yes: 'Sì',
      no: 'No',
      off: 'Disattivo',
      none: 'nessuno',
      on: 'attivo',
      unnamedToken: '(token senza nome)',
      unnamed: '(senza nome)',
      any: '(qualsiasi)',
      missing: '(mancante)',
      notFound: '(non trovato)',
      noneConfigured: '(nessuno configurato)',
      characterNotFound: '(personaggio non trovato)',
      unknownCharacter: 'Personaggio sconosciuto ({id})',
      fields: '{count} campi',
      tint: 'Tinta',
      aura1: 'Aura 1',
      redX: 'X rossa',
    },
    welcome: {
      body: '**HealthColors {version}** è pronto. Colora i token in base alla salute quando i loro PF cambiano. Apri il menu per scegliere la barra della salute, l’aura o la tinta e chi gestisce cosa con DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** è pronto.',
      hint: 'Per vedere un breve riquadro di avvio ogni volta che parte la sandbox API, attiva "{setting}" nel menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aiuto',
      hideReady: 'Nascondi all’avvio',
      refreshAll: 'Aggiorna tutti',
      updateSelected: 'Aggiorna selezionati',
      postSettings: 'Pubblica impostazioni',
      openHelp: 'Apri Aiuto',
      rebuildHelp: 'Ricrea Aiuto',
      listFx: 'Elenco effetti',
      syncSelected: 'Sincronizza selezionati',
      markers: 'Segnalini',
      heal: 'Cura',
      hurt: 'Ferita',
      dying: 'Morente',
      stable: 'Stabile',
      open: 'Apri',
    },
    tips: {
      updateSelected: 'Ricolora ora i token selezionati',
      refreshAll: 'Ricolora tutti i token della pagina',
      postSettings: 'Pubblica in chat una copia in sola lettura di queste impostazioni',
      tint: 'Passa dall’anello Aura 1 alla tinta del token e viceversa',
      perc: '0 = mai, 100 = sempre',
      names: 'Sì = mostra sempre, No = nascondi sempre, Disattivo = lascia com’è l’impostazione del token',
    },
    prompts: {
      healthBar: 'Barra della salute',
      palette: 'Tavolozza',
      pcPercent: 'Percentuale PG',
      npcPercent: 'Percentuale PNG',
      setting: 'Impostazione',
      radius: 'Raggio in unità di pagina',
      shape: 'Forma',
      opacity: 'Opacità % (1-100)',
      healFx: 'Effetto cura (colore hex o nome effetto o default)',
      hurtFx: 'Effetto ferita (colore hex o nome effetto o default)',
      deathSound: 'Traccia del Jukebox o None',
      successFields: 'Campi successo separati da virgole',
      failureFields: 'Campi fallimento separati da virgole',
      dyingMarker: 'Segnalino morente',
      stableMarker: 'Segnalino stabile',
      colour: 'Colore (hex a 6 cifre)',
      language: 'Lingua',
      ownerDeathSaves: 'Tiri salvezza contro morte e segnalini a 0 PF',
      ownerColours: 'Colori della salute',
      ownerEffects: 'Effetti di ferita e cura',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Impostazioni HealthColors',
      sections: {
        owners: 'Chi gestisce cosa',
        general: 'Generale',
        tracking: 'Monitoraggio e segnalini',
        names: 'Targhette dei nomi',
        aura: 'Anello Aura 1',
        fx: 'Effetti e suono',
        deathSaves: 'Integrazione tiri salvezza contro morte',
        reference: 'Valori di riferimento (non applicati)',
      },
      rows: {
        enabled: 'Attivo',
        healthBar: 'Barra della salute',
        colourWith: 'Colora con',
        palette: 'Tavolozza',
        showAtOrBelow: 'Mostra con % di PF o meno',
        percValue: 'PG {pc} / PNG {npc}',
        oneOff: 'Monitora token non collegati',
        trackPcNpc: 'Monitora PG / PNG',
        deadPcNpc: 'Segnalino morto PG / PNG',
        pcs: 'PG',
        npcs: 'PNG',
        gmSees: 'Il GM vede',
        playersSee: 'I giocatori vedono',
        radius: 'Raggio (unità)',
        shape: 'Forma',
        opacity: 'Opacità %',
        lock: 'Blocca per i giocatori',
        fx: 'Effetti cura / ferita',
        healFx: 'Effetto cura',
        hurtFx: 'Effetto ferita',
        deathSound: 'Suono di morte',
        fxList: 'Elenco effetti',
        successFields: 'Campi successo',
        failureFields: 'Campi fallimento',
        dyingStable: 'Segnalino morente / stabile',
        deadMarker: 'Segnalino morto',
        tools: 'Strumenti',
        aura1Colour: 'Colore Aura 1',
        aura2RadiusShape: 'Raggio / forma Aura 2',
        aura2Colour: 'Colore Aura 2',
        language: 'Lingua',
        showReady: 'Messaggio di avvio al caricamento',
      },
      notes: {
        ownersShared: 'Condiviso con DeathTracker: modificarli qui li modifica anche lì.',
        ownersAlone: 'DeathTracker non è installato, quindi li gestisce HealthColors, salvo se impostati su Disattivo.',
        tintOn: 'La modalità tinta è attiva: queste valgono quando torni ad Aura 1.',
        deathSavesElsewhere:
          'I tiri salvezza contro morte e i segnalini a 0 PF sono gestiti da {owner}, quindi queste impostazioni non vengono usate.',
        sandbox:
          'Le schede Beacon richiedono Mod Script Sandbox v{version} per sincronizzare dal vivo i tiri salvezza contro morte (questa partita: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Tiri salvezza contro morte e segnalini a 0 PF',
        colours: 'Colori della salute',
        effects: 'Effetti di ferita e cura',
      },
      off: 'Disattivo',
      notInstalled: '{name} (non installato)',
      usage: 'Usa **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Devi essere un GM per usare questo comando.',
      unknown: 'Opzione sconosciuta "{option}". Digita **!aura** per il menu.',
      updating: 'Aggiornamento dei token…',
      barSet: 'Barra della salute impostata su {bar}. Aggiornamento di tutti i token…',
      barInvalid:
        'Barra non valida "{bar}". Usa **!aura bar 1**, 2, 3 o 4 (la barra 4 richiede Maximum Token Bubbles/Bars impostato su 4).',
      handoutRebuilt: 'Dispensa di aiuto ricreata.',
      handoutFailed: 'Impossibile creare la dispensa di aiuto. Controlla la console API.',
      stateReset: 'Tutte le impostazioni sono tornate ai valori predefiniti.',
      notToken: 'Uno script ha chiesto a HealthColors di aggiornare qualcosa che non è un token.',
      setUsage: 'Usa **!aura set <setting> <value>**. Impostazioni: {settings}.',
      setUnknown: 'Impostazione sconosciuta "{setting}".',
      setDone: '{setting} ora è {value}.',
      setInvalid: 'Impossibile impostare {setting} su "{value}". Usa: {allowed}. Resta {current}.',
      languageSet: 'HealthColors ora parla {language}.',
      languageUnknown: 'Lingua sconosciuta "{language}". Usa uno di questi codici: {codes}.',
    },
    refresh: {
      start: 'Aggiornamento di {count} token…',
      done: 'Aggiornamento dei token completato.',
      selectFirst:
        'Seleziona prima uno o più token, poi premi **Aggiorna selezionati** (oppure esegui **!aura update**).',
      updated: '{count} token aggiornati:',
    },
    install: {
      creatingHurt: 'Creazione dell’effetto ferita predefinito (-DefaultHurt).',
      creatingHeal: 'Creazione dell’effetto cura predefinito (-DefaultHeal).',
      resetAll:
        'Ripristino completo: valori predefiniti ripristinati, effetti predefiniti ricreati e tutti i token aggiornati.',
    },
    oneClick: {
      title: 'Opzioni One-Click',
      none: 'Opzioni One-Click caricate: nessuna impostazione modificata.',
      applied: 'Opzioni One-Click applicate:',
    },
    fx: {
      unknownHeal:
        'Effetto cura sconosciuto "{name}". Usa un colore hex (es. FDDC5C), un effetto integrato come glow-holy, oppure il nome o l’id di un effetto personalizzato da **!aura listfx**. Resta "{current}".',
      unknownHurt:
        'Effetto ferita sconosciuto "{name}". Usa un colore hex (es. FF0000), un effetto integrato come explode-blood, oppure il nome o l’id di un effetto personalizzato da **!aura listfx**. Resta "{current}".',
      missingHeal:
        'Effetto cura "{name}" non trovato. Correggilo con **!aura heal <effect>** (vedi **!aura listfx**); nel frattempo viene usato l’effetto cura predefinito.',
      missingHurt:
        'Effetto ferita "{name}" non trovato. Correggilo con **!aura hurt <effect>** (vedi **!aura listfx**); nel frattempo viene usato l’effetto ferita predefinito.',
      missingUseHeal:
        'Effetto cura "{name}" per "{character}" non trovato. Correggi l’attributo USEHEAL di quel personaggio; nel frattempo viene usato l’effetto cura predefinito.',
      missingUseBlood:
        'Effetto ferita "{name}" per "{character}" non trovato. Correggi l’attributo USEBLOOD di quel personaggio; nel frattempo viene usato l’effetto ferita predefinito.',
      recreating: 'Ricreazione degli effetti di ferita e cura predefiniti.',
      list: {
        title: 'Effetti di cura e ferita',
        current: 'Ora: cura **{heal}**, ferita **{hurt}**',
        colSet: 'Imposta',
        colName: 'Effetto personalizzato',
        colId: 'Id',
        empty: 'Nessun effetto personalizzato in questa partita (creali nel menu Effects).',
        builtin: 'Gli effetti integrati si chiamano tipo-colore, ad esempio glow-holy o explode-blood.',
        types: 'Tipi: {list}',
        colours: 'Colori: {list}',
        howTo:
          'Impostane uno con **!aura heal <effect>** o **!aura hurt <effect>**; un colore hex a 6 cifre ricolora invece l’esplosione predefinita.',
      },
    },
    deathSaves: {
      enabled:
        'Integrazione tiri salvezza contro morte attiva. Ora i segnalini seguono automaticamente i campi monitorati.',
      disabled: 'Integrazione tiri salvezza contro morte disattivata.',
      markerMissingDying:
        'Il segnalino morente "{tag}" non esiste in questa partita, quindi non verrà mostrato. Esegui **!aura deathsaves markers** per i tag corretti, poi **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Il segnalino stabile "{tag}" non esiste in questa partita, quindi non verrà mostrato. Esegui **!aura deathsaves markers** per i tag corretti, poi **!aura deathsaves stablemarker <tag>**.',
      isOff: 'L’integrazione tiri salvezza contro morte è disattivata. Attivala prima con **!aura deathsaves on**.',
      handledBy:
        'I tiri salvezza contro morte sono gestiti da {owner}, non da HealthColors. Cambialo con **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Seleziona i token, poi esegui **!aura deathsaves sync**.',
      syncQueued:
        'Sincronizzazione dei tiri salvezza contro morte in coda per {synced} personaggi giocanti. Saltati {npcs} PNG e {unlinked} selezioni non collegate o mancanti.',
      successSet: 'Campi successo dei tiri salvezza impostati su "{fields}".',
      failureSet: 'Campi fallimento dei tiri salvezza impostati su "{fields}".',
      dyingDisabled: 'Segnalino morente disattivato.',
      stableDisabled: 'Segnalino stabile disattivato.',
      dyingSet: 'Segnalino morente impostato su "{tag}".',
      stableSet: 'Segnalino stabile impostato su "{tag}".',
      dyingSetMissing:
        'Segnalino morente impostato su "{tag}", ma non esiste in questa partita e non verrà mostrato. Esegui **!aura deathsaves markers** per trovare il tag esatto (i segnalini personalizzati hanno la forma Name::id).',
      stableSetMissing:
        'Segnalino stabile impostato su "{tag}", ma non esiste in questa partita e non verrà mostrato. Esegui **!aura deathsaves markers** per trovare il tag esatto (i segnalini personalizzati hanno la forma Name::id).',
      usage:
        'Tiri salvezza contro morte: usa on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync o debug.',
      markers: {
        title: 'Segnalini della campagna',
        intro: 'Usa i pulsanti per impostare il segnalino **morente** o **stabile**.',
        colMarker: 'Segnalino',
        colButtons: 'Imposta come',
        colTag: 'Tag',
        empty: 'Nessun segnalino della campagna trovato.',
        noImage: '(nessuno)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: i tiri salvezza contro morte non sono salvati come attributi legacy (una scheda Beacon come D&D 2024).',
        'HealthColors li legge tramite l’API sheet-item, che restituisce valori **dal vivo** solo su **Mod Script Sandbox v{version}** o successiva.',
      ],
      beaconOld: [
        'Questa partita usa **Mod Script Sandbox {sandbox}**, quindi le letture restituiscono i valori predefiniti della scheda (spesso tutti 0) e i segnalini NON seguiranno la scheda.',
        'Cambia in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, poi Restart. Il banner di avvio della console API dovrebbe poi mostrare **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Questa sandbox non ha comunicato la sua versione, quindi controlla il banner di avvio della console API:',
        '**Sandbox [v1.0 …]**: le letture restituiscono i valori predefiniti della scheda (spesso tutti 0) e i segnalini NON seguiranno la scheda. Cambia in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, poi Restart.',
        '**Sandbox [v1.5 …]**: è tutto a posto; ignora questo avviso.',
      ],
      beaconOnce:
        'Mostrato una volta per ogni avvio della sandbox. **!aura deathsaves debug** mostra questi dettagli per ogni token.',
      unknown: 'sconosciuta',
    },
    debug: {
      title: 'Debug dei tiri salvezza contro morte',
      selectForDebug: 'Seleziona un token, poi esegui **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Personaggio',
      isPlayer: 'Personaggio giocante',
      bar: 'Barra della salute',
      barValue: '{bar}: valore "{value}", massimo "{max}"',
      on: 'Integrazione tiri salvezza contro morte attiva',
      successFields: 'Campi successo',
      failureFields: 'Campi fallimento',
      resolved: 'Valori letti',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API sheet-item (getSheetItem)',
      available: 'disponibile',
      notAvailable: 'non disponibile',
      legacy: 'Attributi legacy',
      legacyValue: '{total} in tutto; campi monitorati salvati come attributi legacy: {hits}/{watched}',
      markersNow: 'Segnalini attuali',
      beaconOld:
        'Su questa scheda (Beacon) i tiri salvezza contro morte non sono attributi legacy e questa partita usa Mod Script Sandbox {sandbox}. La lettura dal vivo richiede v{version}: su v1.0 i valori risultano quelli predefiniti della scheda e i segnalini non la seguiranno.',
      beaconUnknown:
        'Su questa scheda (Beacon) i tiri salvezza contro morte non sono attributi legacy. La lettura dal vivo richiede Mod Script Sandbox v{version}; questa sandbox non ha comunicato la sua versione, quindi controlla il banner di avvio della console API.',
      beaconOk:
        'Su questa scheda (Beacon) i tiri salvezza contro morte non sono attributi legacy; vengono letti dal vivo tramite l’API sheet-item.',
      attrs: {
        selectFirst: 'Seleziona un token, poi esegui **!aura deathsaves attrs [filter]**.',
        notLinked: 'Il token selezionato non è collegato a un personaggio.',
        none: 'Nessun attributo legacy su "{character}" corrispondente a "{filter}". Le schede Beacon (come D&D 2024) tengono molti campi fuori dagli attributi legacy, quindi qui non compaiono.',
        header: '{character}: {count} attributi corrispondenti a "{filter}"',
      },
      watch: {
        selectFirst: 'Seleziona i token, poi esegui **!aura deathsaves watch** (oppure watch reset o watch off).',
        noFields: 'Nessun campo dei tiri salvezza da monitorare. Imposta prima i campi successo e fallimento.',
        disabled: 'Monitoraggio dal vivo dei tiri salvezza disattivato per {character}.',
        enabled: '{character}: monitoraggio dal vivo attivo; valori iniziali registrati ({summary}).',
        reset: '{character}: valori iniziali registrati di nuovo ({summary}).',
        noChange: '{character}: monitoraggio dal vivo attivo, nulla è cambiato ({summary}).',
        statusTitle: 'Monitoraggio tiri salvezza',
        configured: 'Campi monitorati',
        active: 'Personaggi monitorati',
        noneActive: 'Nessun personaggio è monitorato.',
        newValue: '{field}: nuovo valore "{value}"',
        registered: '{field}: ora presente come "{value}"',
        gone: '{field}: non più presente',
        cleared: '{field}: valore cancellato (era "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Lingua',
        desc: 'Lingua di menu, messaggi e dispensa di aiuto.',
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: 'Sussurra al GM un breve riquadro con i pulsanti Menu e Aiuto ogni volta che parte la sandbox API.',
      },
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Aiuto e riferimento',
      overview: {
        heading: 'Panoramica',
        body: 'HealthColors colora ogni token in base alla sua salute, così tutti vedono a colpo d’occhio quanto è ferito. In **modalità aura** disegna un anello della salute con Aura 1; in **modalità tinta** colora l’intero token. I colori passano da sano a ferito lungo la tavolozza scelta, diventano neri a 0 PF e blu sopra i PF massimi. Digita **!aura** per il menu delle impostazioni. Questa dispensa è solo per il GM e viene ricreata ogni volta che lo script si carica o un’impostazione cambia.',
      },
      commands: {
        heading: 'Comandi',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
        sections: {
          general: 'Generale',
          owners: 'Chi gestisce cosa (condiviso con DeathTracker)',
          health: 'Monitoraggio della salute',
          aura: 'Anello della salute Aura 1 (modalità aura)',
          reference: 'Valori di riferimento (non applicati ai token)',
          names: 'Targhette dei nomi',
          fx: 'Effetti e suono',
          deathSaves: 'Integrazione tiri salvezza contro morte (facoltativa, solo PG)',
        },
        menu: 'Apre il menu delle impostazioni del GM.',
        settings: 'Pubblica in chat una copia in sola lettura delle impostazioni.',
        handout: 'Ricrea questa dispensa di aiuto.',
        onOff:
          'Attiva o disattiva HealthColors per tutta la partita. Disattivandolo, toglie la sua aura o tinta da tutti i token; attivandolo, ripristina i colori della salute.',
        forceall:
          'Ricolora tutti i token del livello Objects. Mentre HealthColors è disattivato, toglie invece i suoi colori dai token.',
        update: 'Ricolora solo i token selezionati.',
        reset: 'Riporta tutte le impostazioni ai valori predefiniti.',
        resetAll: 'Ripristina i valori predefiniti, ricrea gli effetti predefiniti e aggiorna tutti i token.',
        set: 'Cambia un’impostazione, come language o showReadyMessage.',
        ownerDeathSaves:
          'Chi tiene traccia dei tiri salvezza contro morte e imposta i segnalini morente, stabile e morto.',
        ownerColours: 'Chi colora i token in base alla salute (aura o tinta).',
        ownerEffects: 'Chi riproduce gli effetti di ferita e cura.',
        bar: 'Sceglie la barra del token che contiene i PF. La barra 4 richiede Maximum Token Bubbles/Bars impostato su 4.',
        tint: 'Passa dalla modalità Aura 1 alla modalità tinta e viceversa.',
        palette: 'Sceglie la tavolozza dei colori della salute.',
        perc: 'Percentuale di PF dalla quale (e sotto la quale) compare il colore: 0 = mai, 100 = sempre.',
        pcNpc: 'Monitora la salute sui token dei personaggi giocanti o dei PNG.',
        dead: 'Aggiunge il segnalino morto (X rossa) a PNG o PG a 0 PF.',
        oneoff: 'Monitora anche i token non collegati a un personaggio.',
        size: 'Raggio dell’anello in unità di pagina (di solito piedi) oltre il bordo del token. Predefinito 0,35.',
        a1shape:
          'Forma dell’anello: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border o Hex Border.',
        opacity: 'Opacità dell’anello in percentuale. 100 = pieno.',
        lock: 'Impedisce (o consente) ai giocatori che controllano il token di modificare Aura 1.',
        a1tint: 'Riferimento del colore di Aura 1 (la modalità aura colora l’anello in base alla salute).',
        a2size: 'Riferimento del raggio di Aura 2.',
        a2shape: 'Riferimento della forma di Aura 2 (una qualsiasi delle sei forme di Roll20).',
        a2tint: 'Riferimento del colore di Aura 2.',
        gmpc: 'Il GM vede le targhette dei PG: Sì = sempre, No = mai, Disattivo = lascia l’impostazione di Roll20.',
        gmnpc: 'Il GM vede le targhette dei PNG.',
        pcpc: 'I giocatori vedono le targhette dei PG.',
        pcnpc: 'I giocatori vedono le targhette dei PNG.',
        fx: 'Attiva o disattiva gli effetti particellari di cura e ferita.',
        heal: 'Effetto cura: un colore hex, un effetto integrato (glow-holy), il nome o l’id di un effetto personalizzato, oppure default.',
        hurt: 'Effetto ferita: gli stessi tipi della cura (es. explode-blood).',
        listfx: 'Elenca gli effetti personalizzati con i pulsanti Cura e Ferita, più i nomi degli effetti integrati.',
        resetFx: 'Ricrea gli effetti personalizzati -DefaultHeal e -DefaultHurt.',
        deadfx:
          'Tracce del Jukebox da riprodurre quando un token muore (separate da virgole per sceglierne una a caso), oppure None.',
        dsOnOff: 'Attiva o disattiva l’integrazione tiri salvezza contro morte.',
        dsSuccess: 'Nomi dei campi successo.',
        dsFailure: 'Nomi dei campi fallimento.',
        dsDying: 'Segnalino per un PG morente (predefinito skull).',
        dsStable: 'Segnalino per un PG stabile (predefinito green).',
        dsMarkers: 'Elenca i tag dei segnalini di stato della partita.',
        dsSync: 'Ricontrolla ora i segnalini dei tiri salvezza dei token selezionati.',
        dsDebug: 'Rapporto diagnostico per i token selezionati.',
        dsWatch: 'Monitoraggio di debug per i campi monitorati.',
        dsWatchStatus: 'Debug: mostra i campi e i personaggi monitorati.',
        dsAttrs: 'Debug: elenca gli attributi legacy del personaggio selezionato.',
      },
      shapes: {
        heading: 'Forme e aspetto dell’aura',
        intro: 'In modalità aura HealthColors gestisce Aura 1 su ogni token colorato e imposta:',
        colSetting: 'Impostazione',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
        radius: 'Raggio',
        radiusDesc: 'Unità di pagina oltre il bordo del token (piedi su una griglia standard da 5 ft).',
        shape: 'Forma',
        shapeDesc:
          '**Auto** = Hex sulle pagine a griglia esagonale quando il raggio è almeno una cella, altrimenti Circle. **Auto Border** = le versioni a contorno. **Keep** = non cambia mai la forma del token. Oppure scegli Circle, Square, Hex, Circle Border, Square Border o Hex Border. Le forme Border disegnano un contorno senza ombreggiare il token. Le forme di due parole si possono scrivere con o senza spazio.',
        opacity: 'Opacità',
        opacityDesc: 'Sotto 100 la mappa si vede attraverso l’anello.',
        lock: 'Blocco giocatori',
        lockDesc:
          'Impedisce ai giocatori che controllano il token di modificare Aura 1 mentre la gestisce HealthColors.',
        after:
          'Cambiare uno di questi valori aggiorna subito tutti i token. In modalità aura le modifiche manuali ad Aura 1 vengono ripristinate quando i PF cambiano o il token viene salvato (usa la forma **Keep** per gestire le forme da solo). Passare alla modalità tinta svuota Aura 1, riporta la sua forma a Circle (salvo Keep) e permette di nuovo ai giocatori di modificarla. HealthColors non tocca mai Aura 2. Passare alla modalità aura cancella la tinta impostata da HealthColors; da quel momento non tocca più la tinta del token, quindi una tinta impostata da te o da un altro Mod resta.',
      },
      palettes: {
        heading: 'Tavolozze di colori',
        intro:
          'Scegli con **!aura palette <name>**; tutti i token si aggiornano subito. I colori sfumano da Alto (100 % PF) a Medio (50 %) fino a Basso (appena sopra 0).',
        colPalette: 'Tavolozza',
        colHigh: 'Alto (100 %)',
        colMid: 'Medio (50 %)',
        colLow: 'Basso (vicino a 0)',
        colDead: 'Morto (0 PF)',
        inUse: '(in uso)',
        above: 'Sopra i PF massimi (PF temporanei) il colore è sempre blu:',
      },
      attributes: {
        heading: 'Riferimento degli attributi',
        intro:
          'HealthColors aggiunge questi attributi a un personaggio la prima volta che lo elabora (USECOLOR come **YES**, gli altri come **DEFAULT**). Modificali nella sezione Attributes and Abilities della scheda per far differire un personaggio dalle impostazioni globali.',
        colAttribute: 'Attributo',
        colControls: 'Controlla',
        colValues: 'Valori',
        useColor: 'Colore della salute',
        useColorValues: 'YES = colora questo personaggio in base alla salute · NO = non colorare mai i suoi token.',
        useBlood: 'Effetto ferita',
        useBloodValues:
          'DEFAULT = effetto ferita globale · OFF o NO = nessun effetto HealthColors per questo personaggio · un colore hex · uno o più nomi di effetti (integrati o personalizzati), separati da virgole.',
        useHeal: 'Effetto cura',
        useHealValues:
          'DEFAULT = effetto cura globale · OFF o NO = nessun effetto cura per questo personaggio · un colore hex · uno o più nomi di effetti, separati da virgole.',
        after:
          'Un elenco come splatter-blood, Bone Shards riproduce ogni voce. Un effetto personalizzato che non esiste più ricade sull’effetto predefinito e il GM viene avvisato una volta.',
      },
      integrations: {
        heading: 'Integrazioni facoltative',
        detected: '(rilevato)',
        notInstalled: '(non installato)',
        on: '(attivo)',
        off: '(disattivo)',
        deathSaves: 'Integrazione tiri salvezza contro morte',
        deathSavesBody:
          'Disattivata per impostazione predefinita; attivala con **!aura deathsaves on**. Per i personaggi giocanti a 0 PF mostra **morente** (predefinito skull), **stabile** dopo 3 successi (predefinito green) e **morto** dopo 3 fallimenti (X rossa), seguendo automaticamente i campi monitorati dei tiri salvezza. I PNG mantengono il semplice segnalino morto. Regole in ordine: 3 o più fallimenti = morto, altrimenti 3 o più successi = stabile, altrimenti morente. Una cura che riporta sopra 0 PF rimuove i segnalini.',
        deathSavesFields:
          'Campi monitorati: successo {success}, fallimento {failure}. Per un segnalino personalizzato come Unconscious, ricava il tag esatto da **!aura deathsaves markers**. Le schede D&D 2024 (Beacon) richiedono Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Questa partita: {sandbox}.',
        tokenMod:
          'Quando TokenMod è installato, HealthColors ascolta le sue modifiche ai token, così i PF impostati con !token-mod aggiornano colori, segnalini ed effetti come una modifica manuale.',
        smartAoe:
          'Quando SmartAoE è installato, HealthColors ascolta le sue modifiche ai token, così i danni e le cure ad area ricolorano i token e aggiornano i segnalini morto. Se un’AoE ha impostato zeroHPmarker, viene usato il segnalino di SmartAoE: HealthColors non aggiunge alcun segnalino morto (o morente) a un token a 0 PF che ha già un segnalino 0 PF di SmartAoE. Il suono di morte viene comunque riprodotto.',
        deathTracker:
          'HealthColors e DeathTracker 1.0 o successivo possono entrambi tenere traccia dei tiri salvezza contro morte con i segnalini morente, stabile e morto, colorare i token in base alla salute e riprodurre gli effetti di ferita e cura. Chi gestisce cosa nel menu sceglie HealthColors, DeathTracker o Disattivo per ciascuno, e le impostazioni di DeathTracker mostrano la stessa scelta: cambiarla in una delle due Mod la cambia per entrambe. All’inizio DeathTracker gestisce i tiri salvezza e HealthColors colori ed effetti; senza DeathTracker, HealthColors gestisce tutti e tre. Il suono di morte e le targhette sono sempre di HealthColors, e il segnalino sanguinante sempre di DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr e altri script per attributi',
        attributeScriptsBody:
          'Gli script che cambiano l’attributo dei PF invece della barra del token vengono rilevati dal listener degli attributi; non serve configurare nulla.',
        oneClick: 'Opzioni di installazione One-Click',
        oneClickBody:
          'Ogni impostazione può essere definita in anticipo nella finestra di installazione One-Click. I valori si applicano al primo avvio e ogni volta che la finestra viene salvata; le modifiche fatte in partita con !aura restano tra un salvataggio e l’altro.',
        api: 'API dello script',
        apiBody:
          'Altri script possono chiedere a HealthColors di ricolorare un token con HealthColors.update(token, prev), dove prev sono i valori precedenti del token (o niente).',
      },
      tips: {
        heading: 'Consigli e risoluzione dei problemi',
        items: [
          '**Visibilità dell’aura:** il raggio dell’anello è in unità di pagina dal bordo del token. Il valore predefinito 0,35 può risultare poco visibile; aumentalo (es. 3) o usa una forma Border per un anello più marcato.',
          '**Modifiche manuali:** in modalità aura, le modifiche manuali a colore, raggio o forma di Aura 1 vengono ripristinate quando i PF cambiano o il token viene salvato. Usa la forma Keep per gestire le forme da solo, oppure la modalità tinta per lasciare libera Aura 1.',
          '**Forma Auto:** Auto usa Hex sulle pagine a griglia esagonale (verticale o orizzontale) quando il raggio è almeno una cella (es. 5 ft), altrimenti Circle. Roll20 disegna le aure esagonali e quadrate in celle intere, quindi con queste forme un raggio piccolo mostra poco o nulla.',
          '**Aggiornato dalla 2.3 o precedente:** se la forma di Aura 1 mostra Keep, il vecchio Circle predefinito è stato cambiato per non alterare le forme esistenti. Scegli Auto o un’altra forma per farla gestire a HealthColors.',
          '**Cambi di tavolozza:** cambiare tavolozza, raggio, forma, opacità o blocco giocatori aggiorna subito tutti i token.',
          '**Token non collegati:** attiva Monitora token non collegati per colorare i token non collegati a un personaggio.',
          '**PF massimi mancanti:** un token senza massimo nella barra della salute resta senza colore finché non viene impostato un massimo.',
          '**Barra 4:** la barra 4 funziona solo quando Game Settings → Maximum Token Bubbles/Bars è impostato su 4.',
          '**"Effetto … non trovato":** un effetto personalizzato scelto (cura o ferita globale, oppure USEBLOOD o USEHEAL di un personaggio) non esiste più. Esegui !aura listfx e scegli un effetto valido; nel frattempo viene usata l’esplosione predefinita.',
          '**I colori degli effetti sembrano sbagliati:** alcune combinazioni di sandbox e browser disegnano i colori degli effetti in modo impreciso. HealthColors aggiorna i suoi effetti predefiniti e li genera per id per mantenere stabili i colori; !aura reset-fx li ricrea.',
          '**I segnalini dei tiri salvezza non si aggiornano:** sulle schede D&D 2024 passa la partita a Mod Script Sandbox v1.5. Usa !aura deathsaves debug sul token e !aura deathsaves sync per ricontrollare.',
          '**Questa dispensa:** viene ricreata quando lo script si carica e dopo ogni modifica alle impostazioni. Esegui !aura handout se scompare.',
        ],
      },
      current: {
        heading: 'Impostazioni attuali',
        colSetting: 'Impostazione',
        colValue: 'Valore',
        enabled: 'Attivo',
        healthBar: 'Barra della salute',
        mode: 'Modalità',
        palette: 'Tavolozza',
        perc: 'Mostra con % di PF o meno (PG / PNG)',
        track: 'Monitora PG / PNG',
        dead: 'Segnalino morto su PG / PNG',
        radius: 'Raggio Aura 1 (unità)',
        shape: 'Forma Aura 1',
        opacity: 'Opacità Aura 1 %',
        lock: 'Blocca Aura 1 (giocatori)',
        oneOff: 'Monitora token non collegati',
        fx: 'Effetti cura / ferita',
        deathSound: 'Suono di morte',
        deathSaves: 'Integrazione tiri salvezza contro morte',
        language: 'Lingua',
        showReady: 'Messaggio di avvio al caricamento',
      },
      languages: {
        heading: 'Lingue',
        body: 'HealthColors parla queste lingue. Il menu, i messaggi e questa dispensa usano quella scelta con **!aura set language <code>** o con l’opzione One-Click Language.',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Riconoscimenti',
        body: 'Autore originale DXWarlock · modifica 1.7.1 di Surok · versione 2 di MidNiteShadow7.',
        maintainer: 'Mantenuto da',
      },
    },
  };

  // HealthColors text in Japanese.

  var localeJa = {
    common: {
      yes: 'はい',
      no: 'いいえ',
      off: 'オフ',
      none: 'なし',
      on: 'オン',
      unnamedToken: '(名前のないトークン)',
      unnamed: '(名前なし)',
      any: '(任意)',
      missing: '(欠落)',
      notFound: '(見つかりません)',
      noneConfigured: '(未設定)',
      characterNotFound: '(キャラクターが見つかりません)',
      unknownCharacter: '不明なキャラクター ({id})',
      fields: '{count} 個のフィールド',
      tint: '色合い',
      aura1: 'オーラ1',
      redX: '赤い X',
    },
    welcome: {
      body: '**HealthColors {version}** の準備ができました。HP の変化に合わせて、トークンを体力に応じて色分けします。メニューを開いて、体力バー、オーラか色合いか、DeathTracker との役割分担を選んでください。',
    },
    ready: {
      body: '**HealthColors {version}** の準備ができました。',
      hint: 'API サンドボックスの起動ごとに短い準備完了カードを表示するには、メニューで「{setting}」をオンにしてください。',
    },
    buttons: {
      menu: 'メニュー',
      help: 'ヘルプ',
      hideReady: '起動時に隠す',
      refreshAll: 'すべて更新',
      updateSelected: '選択中を更新',
      postSettings: '設定を投稿',
      openHelp: 'ヘルプを開く',
      rebuildHelp: 'ヘルプを再作成',
      listFx: 'エフェクト一覧',
      syncSelected: '選択中を同期',
      markers: 'マーカー',
      heal: '回復',
      hurt: 'ダメージ',
      dying: '瀕死',
      stable: '安定',
      open: '開く',
    },
    tips: {
      updateSelected: '選択中のトークンを今すぐ色付けし直す',
      refreshAll: 'ページ上のすべてのトークンを色付けし直す',
      postSettings: 'この設定の閲覧専用コピーをゲームチャットに投稿する',
      tint: 'オーラ1のリングとトークンの色合いを切り替える',
      perc: '0 = 表示しない、100 = 常に表示',
      names: 'はい = 常に表示、いいえ = 常に非表示、オフ = トークンの設定をそのままにする',
    },
    prompts: {
      healthBar: '体力バー',
      palette: 'パレット',
      pcPercent: 'PC のパーセント',
      npcPercent: 'NPC のパーセント',
      setting: '設定',
      radius: 'ページ単位での半径',
      shape: '形',
      opacity: '不透明度 % (1-100)',
      healFx: '回復エフェクト (16進カラーまたはエフェクト名または default)',
      hurtFx: 'ダメージエフェクト (16進カラーまたはエフェクト名または default)',
      deathSound: 'Jukebox のトラックまたは None',
      successFields: '成功フィールド (コンマ区切り)',
      failureFields: '失敗フィールド (コンマ区切り)',
      dyingMarker: '瀕死マーカー',
      stableMarker: '安定マーカー',
      colour: '色 (6桁の16進数)',
      language: '言語',
      ownerDeathSaves: '死亡セーヴと HP 0 のマーカー',
      ownerColours: '体力の色',
      ownerEffects: 'ダメージと回復のエフェクト',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors の設定',
      sections: {
        owners: '役割分担',
        general: '全般',
        tracking: '追跡とマーカー',
        names: 'ネームプレート',
        aura: 'オーラ1のリング',
        fx: 'エフェクトとサウンド',
        deathSaves: '死亡セーヴ連携',
        reference: '参照値 (適用されません)',
      },
      rows: {
        enabled: '有効',
        healthBar: '体力バー',
        colourWith: '色付けの方法',
        palette: 'パレット',
        showAtOrBelow: '表示する HP % (以下)',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'リンクなしトークンを追跡',
        trackPcNpc: 'PC / NPC を追跡',
        deadPcNpc: '死亡マーカー PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'GM に表示',
        playersSee: 'プレイヤーに表示',
        radius: '半径 (単位)',
        shape: '形',
        opacity: '不透明度 %',
        lock: 'プレイヤーの編集をロック',
        fx: '回復 / ダメージ エフェクト',
        healFx: '回復エフェクト',
        hurtFx: 'ダメージエフェクト',
        deathSound: '死亡時のサウンド',
        fxList: 'エフェクト一覧',
        successFields: '成功フィールド',
        failureFields: '失敗フィールド',
        dyingStable: '瀕死 / 安定マーカー',
        deadMarker: '死亡マーカー',
        tools: 'ツール',
        aura1Colour: 'オーラ1の色',
        aura2RadiusShape: 'オーラ2の半径 / 形',
        aura2Colour: 'オーラ2の色',
        language: '言語',
        showReady: '起動時の準備完了メッセージ',
      },
      notes: {
        ownersShared: 'DeathTracker と共有: ここで変更すると DeathTracker 側も変わります。',
        ownersAlone: 'DeathTracker がインストールされていないため、オフにしない限り HealthColors が担当します。',
        tintOn: '色合いモードがオンです: これらはオーラ1に戻したときに適用されます。',
        deathSavesElsewhere: '死亡セーヴと HP 0 のマーカーは {owner} が担当しているため、これらの設定は使われません。',
        sandbox:
          'Beacon シートで死亡セーヴをリアルタイム同期するには Mod Script Sandbox v{version} が必要です (このゲーム: {sandbox})。',
      },
    },
    owners: {
      areas: {
        deathSaves: '死亡セーヴと HP 0 のマーカー',
        colours: '体力の色',
        effects: 'ダメージと回復のエフェクト',
      },
      off: 'オフ',
      notInstalled: '{name} (未インストール)',
      usage: '**!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>** を使ってください。',
    },
    commands: {
      notGm: 'このコマンドは GM のみ使用できます。',
      unknown: '不明なオプション「{option}」です。メニューは **!aura** と入力してください。',
      updating: 'トークンを更新中…',
      barSet: '体力バーを {bar} に設定しました。すべてのトークンを更新中…',
      barInvalid:
        '無効なバー「{bar}」です。**!aura bar 1**、2、3、4 のいずれかを使ってください (バー4には Maximum Token Bubbles/Bars [トークンのバブル/バーの最大数] を 4 に設定する必要があります)。',
      handoutRebuilt: 'ヘルプのハンドアウトを再作成しました。',
      handoutFailed: 'ヘルプのハンドアウトを作成できませんでした。API コンソールを確認してください。',
      stateReset: 'すべての設定を初期値に戻しました。',
      notToken: 'あるスクリプトが、トークンではないものの更新を HealthColors に依頼しました。',
      setUsage: '**!aura set <setting> <value>** を使ってください。設定: {settings}。',
      setUnknown: '不明な設定「{setting}」です。',
      setDone: '{setting} は {value} になりました。',
      setInvalid: '{setting} を「{value}」にはできません。使える値: {allowed}。{current} のままです。',
      languageSet: 'HealthColors は {language} で表示します。',
      languageUnknown: '不明な言語「{language}」です。次のコードのいずれかを使ってください: {codes}。',
    },
    refresh: {
      start: '{count} 個のトークンを更新中…',
      done: 'トークンの更新が完了しました。',
      selectFirst:
        '先にトークンを1つ以上選択してから、**選択中を更新** を押してください (または **!aura update** を実行)。',
      updated: '{count} 個のトークンを更新しました:',
    },
    install: {
      creatingHurt: '既定のダメージエフェクト (-DefaultHurt) を作成しています。',
      creatingHeal: '既定の回復エフェクト (-DefaultHeal) を作成しています。',
      resetAll: '全リセット: 初期値を復元し、既定のエフェクトを再作成し、すべてのトークンを更新しました。',
    },
    oneClick: {
      title: 'One-Click オプション',
      none: 'One-Click オプションを読み込みました: 変更された設定はありません。',
      applied: '適用した One-Click オプション:',
    },
    fx: {
      unknownHeal:
        '不明な回復エフェクト「{name}」です。16進カラー (例: FDDC5C)、glow-holy などの組み込みエフェクト、または **!aura listfx** にあるカスタムエフェクトの名前か id を使ってください。「{current}」のままにします。',
      unknownHurt:
        '不明なダメージエフェクト「{name}」です。16進カラー (例: FF0000)、explode-blood などの組み込みエフェクト、または **!aura listfx** にあるカスタムエフェクトの名前か id を使ってください。「{current}」のままにします。',
      missingHeal:
        '回復エフェクト「{name}」が見つかりませんでした。**!aura heal <effect>** で修正してください (**!aura listfx** を参照)。代わりに既定の回復エフェクトを再生します。',
      missingHurt:
        'ダメージエフェクト「{name}」が見つかりませんでした。**!aura hurt <effect>** で修正してください (**!aura listfx** を参照)。代わりに既定のダメージエフェクトを再生します。',
      missingUseHeal:
        '「{character}」の回復エフェクト「{name}」が見つかりませんでした。そのキャラクターの USEHEAL 属性を修正してください。代わりに既定の回復エフェクトを再生します。',
      missingUseBlood:
        '「{character}」のダメージエフェクト「{name}」が見つかりませんでした。そのキャラクターの USEBLOOD 属性を修正してください。代わりに既定のダメージエフェクトを再生します。',
      recreating: '既定のダメージと回復のエフェクトを再作成しています。',
      list: {
        title: '回復とダメージのエフェクト',
        current: '現在: 回復 **{heal}**、ダメージ **{hurt}**',
        colSet: '設定',
        colName: 'カスタムエフェクト',
        colId: 'Id',
        empty: 'このゲームにはまだカスタムエフェクトがありません (Effects メニューで作成してください)。',
        builtin: '組み込みエフェクトは「種類-色」の名前です。例: glow-holy、explode-blood。',
        types: '種類: {list}',
        colours: '色: {list}',
        howTo:
          '**!aura heal <effect>** または **!aura hurt <effect>** で設定します。6桁の16進カラーを指定すると、代わりに既定のバーストの色を変えます。',
      },
    },
    deathSaves: {
      enabled: '死亡セーヴ連携がオンになりました。死亡セーヴのマーカーは監視フィールドに自動で追従します。',
      disabled: '死亡セーヴ連携はオフです。',
      markerMissingDying:
        '瀕死マーカー「{tag}」はこのゲームのマーカーではないため表示されません。**!aura deathsaves markers** で正しいタグを確認し、**!aura deathsaves dyingmarker <tag>** を実行してください。',
      markerMissingStable:
        '安定マーカー「{tag}」はこのゲームのマーカーではないため表示されません。**!aura deathsaves markers** で正しいタグを確認し、**!aura deathsaves stablemarker <tag>** を実行してください。',
      isOff: '死亡セーヴ連携はオフです。先に **!aura deathsaves on** でオンにしてください。',
      handledBy:
        '死亡セーヴは HealthColors ではなく {owner} が担当しています。**!aura owner deathsaves HealthColors** で変更できます。',
      selectForSync: 'トークンを選択してから **!aura deathsaves sync** を実行してください。',
      syncQueued:
        '{synced} 人のプレイヤーキャラクターの死亡セーヴ同期を予約しました。NPC {npcs} 体と、リンクなしまたは存在しない選択 {unlinked} 件をスキップしました。',
      successSet: '死亡セーヴの成功フィールドを「{fields}」に設定しました。',
      failureSet: '死亡セーヴの失敗フィールドを「{fields}」に設定しました。',
      dyingDisabled: '瀕死マーカーをオフにしました。',
      stableDisabled: '安定マーカーをオフにしました。',
      dyingSet: '瀕死マーカーを「{tag}」に設定しました。',
      stableSet: '安定マーカーを「{tag}」に設定しました。',
      dyingSetMissing:
        '瀕死マーカーを「{tag}」に設定しましたが、このゲームのマーカーではないため表示されません。**!aura deathsaves markers** で正確なタグを確認してください (カスタムマーカーは Name::id の形式です)。',
      stableSetMissing:
        '安定マーカーを「{tag}」に設定しましたが、このゲームのマーカーではないため表示されません。**!aura deathsaves markers** で正確なタグを確認してください (カスタムマーカーは Name::id の形式です)。',
      usage:
        '死亡セーヴ: on、off、toggle、success <field,…>、failure <field,…>、dyingmarker <marker>、stablemarker <marker>、markers、attrs <filter>、watch [status|reset|off]、watchstatus、sync、debug のいずれかを使ってください。',
      markers: {
        title: 'キャンペーンのマーカー',
        intro: 'ボタンで **瀕死** または **安定** のマーカーを設定します。',
        colMarker: 'マーカー',
        colButtons: '設定先',
        colTag: 'タグ',
        empty: 'キャンペーンのマーカーが見つかりません。',
        noImage: '(なし)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: 死亡セーヴがレガシー属性として保存されていません (D&D 2024 などの Beacon シート)。',
        'HealthColors はシートアイテム API で読み取りますが、**リアルタイム** の値を返すのは **Mod Script Sandbox v{version}** 以降だけです。',
      ],
      beaconOld: [
        'このゲームは **Mod Script Sandbox {sandbox}** で動作しているため、読み取りはシートの既定値 (多くはすべて 0) を返し、マーカーはシートに追従しません。',
        'Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** に切り替えて Restart してください。その後、API コンソールの起動バナーに **Sandbox [v1.5 …]** と表示されるはずです。',
      ],
      beaconUnknown: [
        'このサンドボックスはバージョンを報告しなかったため、API コンソールの起動バナーを確認してください:',
        '**Sandbox [v1.0 …]**: 読み取りはシートの既定値 (多くはすべて 0) を返し、マーカーはシートに追従しません。Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** に切り替えて Restart してください。',
        '**Sandbox [v1.5 …]**: 設定は問題ありません。この通知は無視してください。',
      ],
      beaconOnce:
        'サンドボックスの起動ごとに1回表示されます。**!aura deathsaves debug** で各トークンの詳細を確認できます。',
      unknown: '不明',
    },
    debug: {
      title: '死亡セーヴのデバッグ',
      selectForDebug: 'トークンを選択してから **!aura deathsaves debug** を実行してください。',
      token: 'トークン',
      character: 'キャラクター',
      isPlayer: 'プレイヤーキャラクター',
      bar: '体力バー',
      barValue: '{bar}: 値「{value}」、最大「{max}」',
      on: '死亡セーヴ連携オン',
      successFields: '成功フィールド',
      failureFields: '失敗フィールド',
      resolved: '読み取った値',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'シートアイテム API (getSheetItem)',
      available: '利用可能',
      notAvailable: '利用不可',
      legacy: 'レガシー属性',
      legacyValue: '合計 {total}。レガシー属性として保存された監視フィールド: {hits}/{watched}',
      markersNow: '現在のマーカー',
      beaconOld:
        'このシート (Beacon) では死亡セーヴがレガシー属性ではなく、このゲームは Mod Script Sandbox {sandbox} で動作しています。リアルタイムの読み取りには v{version} が必要です。v1.0 では値がシートの既定値として読まれ、マーカーはシートに追従しません。',
      beaconUnknown:
        'このシート (Beacon) では死亡セーヴがレガシー属性ではありません。リアルタイムの読み取りには Mod Script Sandbox v{version} が必要です。このサンドボックスはバージョンを報告しなかったため、API コンソールの起動バナーを確認してください。',
      beaconOk:
        'このシート (Beacon) では死亡セーヴがレガシー属性ではありません。シートアイテム API でリアルタイムに読み取ります。',
      attrs: {
        selectFirst: 'トークンを選択してから **!aura deathsaves attrs [filter]** を実行してください。',
        notLinked: '選択したトークンはキャラクターにリンクされていません。',
        none: '「{character}」に「{filter}」に一致するレガシー属性はありません。Beacon シート (D&D 2024 など) は多くのフィールドをレガシー属性の外に持つため、ここには表示されません。',
        header: '{character}: 「{filter}」に一致する属性 {count} 個',
      },
      watch: {
        selectFirst:
          'トークンを選択してから **!aura deathsaves watch** を実行してください (または watch reset、watch off)。',
        noFields: '監視する死亡セーヴのフィールドがありません。先に成功と失敗のフィールドを設定してください。',
        disabled: '{character} の死亡セーヴのリアルタイム監視をオフにしました。',
        enabled: '{character}: リアルタイム監視オン。開始時の値を記録しました ({summary})。',
        reset: '{character}: 開始時の値を記録し直しました ({summary})。',
        noChange: '{character}: リアルタイム監視オン、変化なし ({summary})。',
        statusTitle: '死亡セーヴの監視',
        configured: '監視フィールド',
        active: '監視中のキャラクター',
        noneActive: '監視中のキャラクターはいません。',
        newValue: '{field}: 新しい値「{value}」',
        registered: '{field}: 「{value}」として出現',
        gone: '{field}: 存在しなくなりました',
        cleared: '{field}: 値が消去されました (以前は「{value}」)',
        changed: '{field}: 「{from}」→「{to}」',
      },
    },
    settings: {
      language: {
        label: '言語',
        desc: 'メニュー、メッセージ、ヘルプのハンドアウトの言語。',
      },
      showReadyMessage: {
        label: '起動時に準備完了メッセージを表示',
        desc: 'API サンドボックスの起動ごとに、メニューとヘルプのボタン付きの短いカードを GM にささやきます。',
      },
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: 'ヘルプとリファレンス',
      overview: {
        heading: '概要',
        body: 'HealthColors は各トークンを体力に応じて色分けし、どれだけ傷ついているかを誰でもひと目で分かるようにします。**オーラモード** ではオーラ1で体力リングを描き、**色合いモード** ではトークン全体に色を付けます。色は選んだパレットに沿って無傷から重傷へと変わり、HP 0 で黒、最大 HP を超えると青になります。設定メニューは **!aura** と入力してください。このハンドアウトは GM 専用で、スクリプトの読み込み時や設定の変更時に毎回再作成されます。',
      },
      commands: {
        heading: 'コマンド',
        colCommand: 'コマンド',
        colDesc: '説明',
        sections: {
          general: '全般',
          owners: '役割分担 (DeathTracker と共有)',
          health: '体力の追跡',
          aura: 'オーラ1の体力リング (オーラモード)',
          reference: '参照値 (トークンには適用されません)',
          names: 'ネームプレート',
          fx: 'エフェクトとサウンド',
          deathSaves: '死亡セーヴ連携 (任意、PC のみ)',
        },
        menu: 'GM 設定メニューを開きます。',
        settings: '設定の閲覧専用コピーをゲームチャットに投稿します。',
        handout: 'このヘルプのハンドアウトを再作成します。',
        onOff:
          'ゲーム全体で HealthColors をオン/オフします。オフにするとすべてのトークンから HealthColors のオーラまたは色合いを外し、オンにすると体力の色を元に戻します。',
        forceall:
          'Objects レイヤーのすべてのトークンを色付けし直します。HealthColors がオフの間は、代わりに HealthColors の色をトークンから外します。',
        update: '選択中のトークンだけを色付けし直します。',
        reset: 'すべての設定を初期値に戻します。',
        resetAll: '初期値を復元し、既定のエフェクトを再作成し、すべてのトークンを更新します。',
        set: 'language や showReadyMessage などの設定を変更します。',
        ownerDeathSaves: '死亡セーヴを追跡し、瀕死・安定・死亡のマーカーを付ける担当。',
        ownerColours: 'トークンを体力に応じて色付けする担当 (オーラまたは色合い)。',
        ownerEffects: 'ダメージと回復のエフェクトを再生する担当。',
        bar: 'HP を入れるトークンのバーを選びます。バー4には Maximum Token Bubbles/Bars [トークンのバブル/バーの最大数] を 4 に設定する必要があります。',
        tint: 'オーラ1モードと色合いモードを切り替えます。',
        palette: '体力の色パレットを選びます。',
        perc: '色を表示する HP % (この値以下): 0 = 表示しない、100 = 常に表示。',
        pcNpc: 'プレイヤーキャラクターまたは NPC のトークンで体力を追跡します。',
        dead: 'HP 0 の NPC または PC に死亡マーカー (赤い X) を付けます。',
        oneoff: 'キャラクターにリンクされていないトークンも追跡します。',
        size: 'トークンの縁から外側へのリングの半径 (ページ単位、通常はフィート)。既定値 0.35。',
        a1shape: 'リングの形: Auto、Auto Border、Keep、Circle、Square、Hex、Circle Border、Square Border、Hex Border。',
        opacity: 'リングの不透明度 (パーセント)。100 = 不透明。',
        lock: '操作権を持つプレイヤーによるオーラ1の編集を禁止 (または許可) します。',
        a1tint: 'オーラ1の色の参照値 (オーラモードではリングを体力で色付けします)。',
        a2size: 'オーラ2の半径の参照値。',
        a2shape: 'オーラ2の形の参照値 (Roll20 の6種類の形のいずれか)。',
        a2tint: 'オーラ2の色の参照値。',
        gmpc: 'GM に PC のネームプレートを表示: はい = 常に、いいえ = 表示しない、オフ = Roll20 の設定のまま。',
        gmnpc: 'GM に NPC のネームプレートを表示。',
        pcpc: 'プレイヤーに PC のネームプレートを表示。',
        pcnpc: 'プレイヤーに NPC のネームプレートを表示。',
        fx: '回復とダメージのパーティクルエフェクトをオン/オフします。',
        heal: '回復エフェクト: 16進カラー、組み込みエフェクト (glow-holy)、カスタムエフェクトの名前か id、または default。',
        hurt: 'ダメージエフェクト: 回復と同じ種類が使えます (例: explode-blood)。',
        listfx: '回復とダメージのボタン付きでカスタムエフェクトを一覧表示し、組み込みエフェクトの名前も表示します。',
        resetFx: 'カスタムエフェクト -DefaultHeal と -DefaultHurt を再作成します。',
        deadfx: 'トークンが死亡したときに再生する Jukebox のトラック (コンマで区切るとランダムに1つ)、または None。',
        dsOnOff: '死亡セーヴ連携をオン/オフします。',
        dsSuccess: '成功フィールドの名前。',
        dsFailure: '失敗フィールドの名前。',
        dsDying: '瀕死の PC のマーカー (既定は skull)。',
        dsStable: '安定した PC のマーカー (既定は green)。',
        dsMarkers: 'ゲームのステータスマーカーのタグを一覧表示します。',
        dsSync: '選択中のトークンの死亡セーヴのマーカーを今すぐ確認し直します。',
        dsDebug: '選択中のトークンの診断レポート。',
        dsWatch: '監視フィールドのデバッグ用ウォッチャー。',
        dsWatchStatus: 'デバッグ: 監視中のフィールドとキャラクターを表示します。',
        dsAttrs: 'デバッグ: 選択中のキャラクターのレガシー属性を一覧表示します。',
      },
      shapes: {
        heading: 'オーラの形と見た目',
        intro: 'オーラモードでは HealthColors が色付けするすべてのトークンのオーラ1を管理し、次を設定します:',
        colSetting: '設定',
        colCommand: 'コマンド',
        colDesc: '説明',
        radius: '半径',
        radiusDesc: 'トークンの縁から外側へのページ単位 (標準の 5 ft グリッドではフィート)。',
        shape: '形',
        shapeDesc:
          '**Auto** = 六角グリッドのページで半径が1マス以上なら Hex、それ以外は Circle。**Auto Border** = その輪郭版。**Keep** = トークンの形を一切変えません。または Circle、Square、Hex、Circle Border、Square Border、Hex Border から選びます。Border の形はトークンを塗らずに輪郭だけを描きます。2語の形はスペースあり・なしのどちらでも入力できます。',
        opacity: '不透明度',
        opacityDesc: '100 未満ではリング越しにマップが透けて見えます。',
        lock: 'プレイヤーロック',
        lockDesc: 'HealthColors が管理している間、操作権を持つプレイヤーによるオーラ1の編集を禁止します。',
        after:
          'これらを変更すると、すべてのトークンがすぐに更新されます。オーラモードでオーラ1を手動で変更しても、HP が変わるかトークンが保存されると元に戻ります (形を自分で管理するには形を **Keep** にします)。色合いモードに切り替えるとオーラ1が消去され、形が Circle に戻り (Keep を除く)、プレイヤーが再び編集できるようになります。オーラ2には HealthColors は一切触れません。オーラモードに切り替えると、HealthColors が設定した色合いが消去されます。その後はトークンの色合いに触れないため、自分や他の Mod が設定した色合いはそのまま残ります。',
      },
      palettes: {
        heading: '色パレット',
        intro:
          '**!aura palette <name>** で選びます。すべてのトークンがすぐに更新されます。色は 高 (HP 100 %) から 中 (50 %)、低 (0 の直前) へと滑らかに変化します。',
        colPalette: 'パレット',
        colHigh: '高 (100 %)',
        colMid: '中 (50 %)',
        colLow: '低 (0 付近)',
        colDead: '死亡 (HP 0)',
        inUse: '(使用中)',
        above: '最大 HP を超えると (一時的 HP)、色は常に青です:',
      },
      attributes: {
        heading: '属性リファレンス',
        intro:
          'HealthColors はキャラクターを初めて処理するときにこれらの属性を追加します (USECOLOR は **YES**、その他は **DEFAULT**)。Attributes and Abilities タブで編集すると、そのキャラクターだけ全体設定と変えられます。',
        colAttribute: '属性',
        colControls: '対象',
        colValues: '値',
        useColor: '体力の色',
        useColorValues: 'YES = このキャラクターを体力で色付け · NO = トークンを色付けしない。',
        useBlood: 'ダメージエフェクト',
        useBloodValues:
          'DEFAULT = 全体のダメージエフェクト · OFF または NO = このキャラクターには HealthColors のエフェクトを一切使わない · 16進カラー · コンマ区切りの1つ以上のエフェクト名 (組み込みまたはカスタム)。',
        useHeal: '回復エフェクト',
        useHealValues:
          'DEFAULT = 全体の回復エフェクト · OFF または NO = このキャラクターには回復エフェクトなし · 16進カラー · コンマ区切りの1つ以上のエフェクト名。',
        after:
          'splatter-blood, Bone Shards のような一覧は、すべての項目を再生します。存在しなくなったカスタムエフェクトは既定のエフェクトに置き換えられ、GM に1回だけ通知されます。',
      },
      integrations: {
        heading: '任意の連携',
        detected: '(検出)',
        notInstalled: '(未インストール)',
        on: '(オン)',
        off: '(オフ)',
        deathSaves: '死亡セーヴ連携',
        deathSavesBody:
          '既定ではオフです。**!aura deathsaves on** でオンにします。HP 0 のプレイヤーキャラクターに **瀕死** (既定は skull)、成功3回で **安定** (既定は green)、失敗3回で **死亡** (赤い X) を表示し、監視する死亡セーヴのフィールドに自動で追従します。NPC は通常の死亡マーカーのままです。判定順: 失敗3回以上 = 死亡、そうでなく成功3回以上 = 安定、それ以外は瀕死。HP 0 より上に回復するとマーカーは消えます。',
        deathSavesFields:
          '監視フィールド: 成功 {success}、失敗 {failure}。Unconscious のようなカスタムマーカーは、**!aura deathsaves markers** で正確なタグを確認してください。D&D 2024 (Beacon) シートには Mod Script Sandbox v{version} が必要です (Game Settings → Mod Scripts)。このゲーム: {sandbox}。',
        tokenMod:
          'TokenMod がインストールされていると、HealthColors はそのトークン変更を受け取るため、!token-mod で設定した HP も手動編集と同じように色、マーカー、エフェクトを更新します。',
        smartAoe:
          'SmartAoE がインストールされていると、HealthColors はそのトークン変更を受け取るため、範囲ダメージや範囲回復でもトークンの色と死亡マーカーが更新されます。AoE に zeroHPmarker が設定されている場合は SmartAoE のマーカーが使われます: SmartAoE の HP 0 マーカーがすでに付いている HP 0 のトークンには、HealthColors は死亡 (または瀕死) マーカーを付けません。死亡時のサウンドは再生されます。',
        deathTracker:
          'HealthColors と DeathTracker 1.0 以降は、どちらも瀕死・安定・死亡マーカーでの死亡セーヴの追跡、体力によるトークンの色付け、ダメージと回復のエフェクト再生ができます。メニューの「役割分担」でそれぞれ HealthColors、DeathTracker、オフを選び、DeathTracker の設定にも同じ選択が表示されます: どちらの Mod で変更しても両方に反映されます。初期状態では DeathTracker が死亡セーヴを、HealthColors が色とエフェクトを担当します。DeathTracker がなければ HealthColors が3つすべてを担当します。死亡時のサウンドとネームプレートは常に HealthColors、重傷 (bloodied) マーカーは常に DeathTracker の担当です。',
        attributeScripts: 'AlterBars、ChatSetAttr などの属性スクリプト',
        attributeScriptsBody:
          'トークンのバーではなく HP 属性を変更するスクリプトも属性リスナーが拾います。設定は不要です。',
        oneClick: 'One-Click インストールのオプション',
        oneClickBody:
          'すべての設定は One-Click インストールのダイアログで事前に指定できます。値は初回起動時とダイアログを保存するたびに適用され、ゲーム内の !aura による変更は保存の間も維持されます。',
        api: 'スクリプト API',
        apiBody:
          '他のスクリプトは HealthColors.update(token, prev) で HealthColors にトークンの再色付けを依頼できます。prev はトークンの以前の値 (または省略) です。',
      },
      tips: {
        heading: 'ヒントとトラブルシューティング',
        items: [
          '**オーラの見え方:** リングの半径はトークンの縁からのページ単位です。既定の 0.35 は控えめに見えることがあります。値を上げる (例: 3) か、Border の形を使うとリングがはっきりします。',
          '**手動の変更:** オーラモードでは、オーラ1の色・半径・形を手動で変えても、HP が変わるかトークンが保存されると元に戻ります。形を自分で管理するには Keep を、オーラ1を自由に使うには色合いモードを使ってください。',
          '**Auto の形:** Auto は、六角グリッド (縦または横) のページで半径が1マス (例: 5 ft) 以上なら Hex を、それ以外は Circle を使います。Roll20 は六角形と四角形のオーラをマス単位で描くため、半径が小さいとこれらの形ではほとんど何も表示されません。',
          '**2.3 以前からのアップグレード:** オーラ1の形が Keep になっている場合、既存の形を変えないよう旧既定値の Circle から切り替えられています。HealthColors に管理させるには Auto などの形を選んでください。',
          '**パレットの変更:** パレット、半径、形、不透明度、プレイヤーロックを変えると、すべてのトークンがすぐに更新されます。',
          '**リンクなしのトークン:** キャラクターにリンクされていないトークンを色付けするには、「リンクなしトークンを追跡」をオンにしてください。',
          '**最大 HP がない:** 体力バーに最大値がないトークンは、最大値が設定されるまで色付けされません。',
          '**バー4:** バー4は Game Settings → Maximum Token Bubbles/Bars が 4 のときだけ使えます。',
          '**「エフェクト … が見つかりませんでした」:** 選んだカスタムエフェクト (全体の回復・ダメージ、またはキャラクターの USEBLOOD・USEHEAL) がもう存在しません。!aura listfx を実行して有効なエフェクトを選んでください。それまでは既定のバーストが再生されます。',
          '**エフェクトの色がおかしい:** サンドボックスとブラウザの組み合わせによっては、エフェクトの色が不正確に描かれます。HealthColors は既定のエフェクトを更新し、id で生成して色を安定させています。!aura reset-fx で再作成できます。',
          '**死亡セーヴのマーカーが更新されない:** D&D 2024 シートではゲームを Mod Script Sandbox v1.5 に切り替えてください。トークンに !aura deathsaves debug を使い、!aura deathsaves sync で再確認します。',
          '**このハンドアウト:** スクリプトの読み込み時と設定の変更ごとに再作成されます。見当たらない場合は !aura handout を実行してください。',
        ],
      },
      current: {
        heading: '現在の設定',
        colSetting: '設定',
        colValue: '値',
        enabled: '有効',
        healthBar: '体力バー',
        mode: 'モード',
        palette: 'パレット',
        perc: '表示する HP % 以下 (PC / NPC)',
        track: 'PC / NPC を追跡',
        dead: 'PC / NPC に死亡マーカー',
        radius: 'オーラ1の半径 (単位)',
        shape: 'オーラ1の形',
        opacity: 'オーラ1の不透明度 %',
        lock: 'オーラ1をロック (プレイヤー)',
        oneOff: 'リンクなしトークンを追跡',
        fx: '回復 / ダメージ エフェクト',
        deathSound: '死亡時のサウンド',
        deathSaves: '死亡セーヴ連携',
        language: '言語',
        showReady: '起動時の準備完了メッセージ',
      },
      languages: {
        heading: '言語',
        body: 'HealthColors は次の言語に対応しています。メニュー、メッセージ、このハンドアウトは **!aura set language <code>** または One-Click の Language オプションで選んだ言語を使います。',
        switch: 'コードをクリックするとその言語に切り替わります。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語での表記',
      },
      credits: {
        heading: 'クレジット',
        body: '原作者 DXWarlock · 1.7.1 改変 Surok · バージョン2 MidNiteShadow7。',
        maintainer: 'メンテナー',
      },
    },
  };

  // HealthColors text in Korean.

  var localeKo = {
    common: {
      yes: '예',
      no: '아니요',
      off: '끔',
      none: '없음',
      on: '켬',
      unnamedToken: '(이름 없는 토큰)',
      unnamed: '(이름 없음)',
      any: '(모두)',
      missing: '(누락)',
      notFound: '(찾을 수 없음)',
      noneConfigured: '(설정 안 됨)',
      characterNotFound: '(캐릭터를 찾을 수 없음)',
      unknownCharacter: '알 수 없는 캐릭터 ({id})',
      fields: '필드 {count}개',
      tint: '색조',
      aura1: '오라 1',
      redX: '빨간 X',
    },
    welcome: {
      body: '**HealthColors {version}** 준비가 끝났습니다. HP가 바뀔 때마다 토큰을 체력에 따라 색칠합니다. 메뉴를 열어 체력 바, 오라 또는 색조, 그리고 DeathTracker와의 역할 분담을 선택하세요.',
    },
    ready: {
      body: '**HealthColors {version}** 준비가 끝났습니다.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 메뉴에서 "{setting}"을(를) 켜세요.',
    },
    buttons: {
      menu: '메뉴',
      help: '도움말',
      hideReady: '시작 시 숨기기',
      refreshAll: '모두 새로 고침',
      updateSelected: '선택 항목 업데이트',
      postSettings: '설정 게시',
      openHelp: '도움말 열기',
      rebuildHelp: '도움말 다시 만들기',
      listFx: '효과 목록',
      syncSelected: '선택 항목 동기화',
      markers: '마커',
      heal: '치유',
      hurt: '피해',
      dying: '빈사',
      stable: '안정',
      open: '열기',
    },
    tips: {
      updateSelected: '선택한 토큰을 지금 다시 색칠합니다',
      refreshAll: '페이지의 모든 토큰을 다시 색칠합니다',
      postSettings: '이 설정의 읽기 전용 사본을 게임 채팅에 게시합니다',
      tint: '오라 1 링과 토큰 색조 사이를 전환합니다',
      perc: '0 = 표시 안 함, 100 = 항상 표시',
      names: '예 = 항상 표시, 아니요 = 항상 숨김, 끔 = 토큰 설정을 그대로 둠',
    },
    prompts: {
      healthBar: '체력 바',
      palette: '팔레트',
      pcPercent: 'PC 퍼센트',
      npcPercent: 'NPC 퍼센트',
      setting: '설정',
      radius: '페이지 단위 반경',
      shape: '모양',
      opacity: '불투명도 % (1-100)',
      healFx: '치유 효과 (16진수 색상 또는 효과 이름 또는 default)',
      hurtFx: '피해 효과 (16진수 색상 또는 효과 이름 또는 default)',
      deathSound: 'Jukebox 트랙 또는 None',
      successFields: '성공 필드 (쉼표로 구분)',
      failureFields: '실패 필드 (쉼표로 구분)',
      dyingMarker: '빈사 마커',
      stableMarker: '안정 마커',
      colour: '색상 (6자리 16진수)',
      language: '언어',
      ownerDeathSaves: '죽음 내성 굴림과 HP 0 마커',
      ownerColours: '체력 색상',
      ownerEffects: '피해 및 치유 효과',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors 설정',
      sections: {
        owners: '역할 분담',
        general: '일반',
        tracking: '추적 및 마커',
        names: '이름표',
        aura: '오라 1 링',
        fx: '효과 및 소리',
        deathSaves: '죽음 내성 연동',
        reference: '참고 값 (적용되지 않음)',
      },
      rows: {
        enabled: '사용',
        healthBar: '체력 바',
        colourWith: '색칠 방식',
        palette: '팔레트',
        showAtOrBelow: '표시할 HP % (이하)',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: '연결 안 된 토큰 추적',
        trackPcNpc: 'PC / NPC 추적',
        deadPcNpc: '사망 마커 PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'GM에게 표시',
        playersSee: '플레이어에게 표시',
        radius: '반경 (단위)',
        shape: '모양',
        opacity: '불투명도 %',
        lock: '플레이어 편집 잠금',
        fx: '치유 / 피해 효과',
        healFx: '치유 효과',
        hurtFx: '피해 효과',
        deathSound: '사망 소리',
        fxList: '효과 목록',
        successFields: '성공 필드',
        failureFields: '실패 필드',
        dyingStable: '빈사 / 안정 마커',
        deadMarker: '사망 마커',
        tools: '도구',
        aura1Colour: '오라 1 색상',
        aura2RadiusShape: '오라 2 반경 / 모양',
        aura2Colour: '오라 2 색상',
        language: '언어',
        showReady: '시작 시 준비 메시지',
      },
      notes: {
        ownersShared: 'DeathTracker와 공유됩니다. 여기서 바꾸면 DeathTracker에서도 바뀝니다.',
        ownersAlone: 'DeathTracker가 설치되어 있지 않으므로, 끔으로 설정하지 않는 한 HealthColors가 담당합니다.',
        tintOn: '색조 모드가 켜져 있습니다. 이 설정은 오라 1로 다시 전환할 때 적용됩니다.',
        deathSavesElsewhere: '죽음 내성 굴림과 HP 0 마커는 {owner}이(가) 담당하므로 이 설정은 사용되지 않습니다.',
        sandbox:
          'Beacon 시트에서 죽음 내성을 실시간으로 동기화하려면 Mod Script Sandbox v{version}이(가) 필요합니다 (이 게임: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: '죽음 내성 굴림과 HP 0 마커',
        colours: '체력 색상',
        effects: '피해 및 치유 효과',
      },
      off: '끔',
      notInstalled: '{name} (설치 안 됨)',
      usage: '**!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**를 사용하세요.',
    },
    commands: {
      notGm: '이 명령은 GM만 사용할 수 있습니다.',
      unknown: '알 수 없는 옵션 "{option}"입니다. 메뉴를 보려면 **!aura**를 입력하세요.',
      updating: '토큰 업데이트 중…',
      barSet: '체력 바를 {bar}(으)로 설정했습니다. 모든 토큰을 새로 고치는 중…',
      barInvalid:
        '잘못된 바 "{bar}"입니다. **!aura bar 1**, 2, 3 또는 4를 사용하세요 (바 4는 Maximum Token Bubbles/Bars [토큰 버블/바 최대 개수]를 4로 설정해야 합니다).',
      handoutRebuilt: '도움말 핸드아웃을 다시 만들었습니다.',
      handoutFailed: '도움말 핸드아웃을 만들 수 없습니다. API 콘솔을 확인하세요.',
      stateReset: '모든 설정이 기본값으로 돌아갔습니다.',
      notToken: '어떤 스크립트가 토큰이 아닌 것을 업데이트하도록 HealthColors에 요청했습니다.',
      setUsage: '**!aura set <setting> <value>**를 사용하세요. 설정: {settings}.',
      setUnknown: '알 수 없는 설정 "{setting}"입니다.',
      setDone: '{setting}이(가) 이제 {value}입니다.',
      setInvalid:
        '{setting}을(를) "{value}"(으)로 설정할 수 없습니다. 사용할 수 있는 값: {allowed}. 여전히 {current}입니다.',
      languageSet: 'HealthColors가 이제 {language}(으)로 표시됩니다.',
      languageUnknown: '알 수 없는 언어 "{language}"입니다. 다음 코드 중 하나를 사용하세요: {codes}.',
    },
    refresh: {
      start: '토큰 {count}개를 새로 고치는 중…',
      done: '토큰 새로 고침을 마쳤습니다.',
      selectFirst: '먼저 토큰을 하나 이상 선택한 다음 **선택 항목 업데이트**를 누르세요 (또는 **!aura update** 실행).',
      updated: '토큰 {count}개를 업데이트했습니다:',
    },
    install: {
      creatingHurt: '기본 피해 효과(-DefaultHurt)를 만드는 중입니다.',
      creatingHeal: '기본 치유 효과(-DefaultHeal)를 만드는 중입니다.',
      resetAll: '전체 초기화: 기본값을 복원하고, 기본 효과를 다시 만들고, 모든 토큰을 새로 고쳤습니다.',
    },
    oneClick: {
      title: 'One-Click 옵션',
      none: 'One-Click 옵션을 불러왔습니다. 바뀐 설정은 없습니다.',
      applied: '적용된 One-Click 옵션:',
    },
    fx: {
      unknownHeal:
        '알 수 없는 치유 효과 "{name}"입니다. 16진수 색상(예: FDDC5C), glow-holy 같은 기본 제공 효과, 또는 **!aura listfx**에 있는 사용자 지정 효과 이름이나 id를 사용하세요. "{current}"을(를) 유지합니다.',
      unknownHurt:
        '알 수 없는 피해 효과 "{name}"입니다. 16진수 색상(예: FF0000), explode-blood 같은 기본 제공 효과, 또는 **!aura listfx**에 있는 사용자 지정 효과 이름이나 id를 사용하세요. "{current}"을(를) 유지합니다.',
      missingHeal:
        '치유 효과 "{name}"을(를) 찾을 수 없습니다. **!aura heal <effect>**로 고치세요 (**!aura listfx** 참고). 대신 기본 치유 효과가 재생됩니다.',
      missingHurt:
        '피해 효과 "{name}"을(를) 찾을 수 없습니다. **!aura hurt <effect>**로 고치세요 (**!aura listfx** 참고). 대신 기본 피해 효과가 재생됩니다.',
      missingUseHeal:
        '"{character}"의 치유 효과 "{name}"을(를) 찾을 수 없습니다. 해당 캐릭터의 USEHEAL 속성을 고치세요. 대신 기본 치유 효과가 재생됩니다.',
      missingUseBlood:
        '"{character}"의 피해 효과 "{name}"을(를) 찾을 수 없습니다. 해당 캐릭터의 USEBLOOD 속성을 고치세요. 대신 기본 피해 효과가 재생됩니다.',
      recreating: '기본 피해 및 치유 효과를 다시 만드는 중입니다.',
      list: {
        title: '치유 및 피해 효과',
        current: '현재: 치유 **{heal}**, 피해 **{hurt}**',
        colSet: '설정',
        colName: '사용자 지정 효과',
        colId: 'Id',
        empty: '이 게임에는 아직 사용자 지정 효과가 없습니다 (Effects 메뉴에서 만드세요).',
        builtin: '기본 제공 효과의 이름은 종류-색상 형식입니다. 예: glow-holy, explode-blood.',
        types: '종류: {list}',
        colours: '색상: {list}',
        howTo:
          '**!aura heal <effect>** 또는 **!aura hurt <effect>**로 설정하세요. 6자리 16진수 색상을 쓰면 대신 기본 폭발 효과의 색을 바꿉니다.',
      },
    },
    deathSaves: {
      enabled: '죽음 내성 연동이 켜졌습니다. 이제 죽음 내성 마커가 감시 필드를 자동으로 따릅니다.',
      disabled: '죽음 내성 연동이 꺼졌습니다.',
      markerMissingDying:
        '빈사 마커 "{tag}"은(는) 이 게임의 마커가 아니므로 표시되지 않습니다. **!aura deathsaves markers**로 올바른 태그를 확인한 다음 **!aura deathsaves dyingmarker <tag>**를 실행하세요.',
      markerMissingStable:
        '안정 마커 "{tag}"은(는) 이 게임의 마커가 아니므로 표시되지 않습니다. **!aura deathsaves markers**로 올바른 태그를 확인한 다음 **!aura deathsaves stablemarker <tag>**를 실행하세요.',
      isOff: '죽음 내성 연동이 꺼져 있습니다. 먼저 **!aura deathsaves on**으로 켜세요.',
      handledBy:
        '죽음 내성은 HealthColors가 아니라 {owner}이(가) 담당합니다. **!aura owner deathsaves HealthColors**로 바꿀 수 있습니다.',
      selectForSync: '토큰을 선택한 다음 **!aura deathsaves sync**를 실행하세요.',
      syncQueued:
        '플레이어 캐릭터 {synced}명의 죽음 내성 동기화를 예약했습니다. NPC {npcs}명과, 연결되지 않았거나 찾을 수 없는 선택 항목 {unlinked}개는 건너뛰었습니다.',
      successSet: '죽음 내성 성공 필드를 "{fields}"(으)로 설정했습니다.',
      failureSet: '죽음 내성 실패 필드를 "{fields}"(으)로 설정했습니다.',
      dyingDisabled: '빈사 마커를 껐습니다.',
      stableDisabled: '안정 마커를 껐습니다.',
      dyingSet: '빈사 마커를 "{tag}"(으)로 설정했습니다.',
      stableSet: '안정 마커를 "{tag}"(으)로 설정했습니다.',
      dyingSetMissing:
        '빈사 마커를 "{tag}"(으)로 설정했지만, 이 게임의 마커가 아니므로 표시되지 않습니다. **!aura deathsaves markers**로 정확한 태그를 찾으세요 (사용자 지정 마커는 Name::id 형식입니다).',
      stableSetMissing:
        '안정 마커를 "{tag}"(으)로 설정했지만, 이 게임의 마커가 아니므로 표시되지 않습니다. **!aura deathsaves markers**로 정확한 태그를 찾으세요 (사용자 지정 마커는 Name::id 형식입니다).',
      usage:
        '죽음 내성: on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync 또는 debug를 사용하세요.',
      markers: {
        title: '캠페인 마커',
        intro: '버튼으로 **빈사** 또는 **안정** 마커를 설정하세요.',
        colMarker: '마커',
        colButtons: '다음으로 설정',
        colTag: '태그',
        empty: '캠페인 마커를 찾을 수 없습니다.',
        noImage: '(없음)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: 죽음 내성이 레거시 속성으로 저장되지 않습니다 (D&D 2024 같은 Beacon 시트).',
        'HealthColors는 시트 항목 API로 이를 읽는데, 이 API는 **Mod Script Sandbox v{version}** 이상에서만 **실시간** 값을 돌려줍니다.',
      ],
      beaconOld: [
        '이 게임은 **Mod Script Sandbox {sandbox}**에서 실행되므로, 읽기 결과가 시트 기본값(대개 모두 0)이며 마커가 시트를 따르지 않습니다.',
        'Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**로 바꾼 다음 Restart하세요. 그러면 API 콘솔 시작 배너에 **Sandbox [v1.5 …]**가 표시되어야 합니다.',
      ],
      beaconUnknown: [
        '이 샌드박스는 버전을 알려 주지 않았으니 API 콘솔 시작 배너를 확인하세요:',
        '**Sandbox [v1.0 …]**: 읽기 결과가 시트 기본값(대개 모두 0)이며 마커가 시트를 따르지 않습니다. Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**로 바꾼 다음 Restart하세요.',
        '**Sandbox [v1.5 …]**: 준비가 끝났습니다. 이 알림은 무시하세요.',
      ],
      beaconOnce:
        '샌드박스가 시작될 때마다 한 번 표시됩니다. **!aura deathsaves debug**로 각 토큰의 자세한 내용을 볼 수 있습니다.',
      unknown: '알 수 없음',
    },
    debug: {
      title: '죽음 내성 디버그',
      selectForDebug: '토큰을 선택한 다음 **!aura deathsaves debug**를 실행하세요.',
      token: '토큰',
      character: '캐릭터',
      isPlayer: '플레이어 캐릭터',
      bar: '체력 바',
      barValue: '{bar}: 값 "{value}", 최대 "{max}"',
      on: '죽음 내성 연동 켜짐',
      successFields: '성공 필드',
      failureFields: '실패 필드',
      resolved: '읽은 값',
      sandbox: 'Mod Script Sandbox',
      sheetItem: '시트 항목 API (getSheetItem)',
      available: '사용 가능',
      notAvailable: '사용 불가',
      legacy: '레거시 속성',
      legacyValue: '전체 {total}개. 레거시 속성으로 저장된 감시 필드: {hits}/{watched}',
      markersNow: '현재 마커',
      beaconOld:
        '이 시트(Beacon)에서는 죽음 내성이 레거시 속성이 아니며, 이 게임은 Mod Script Sandbox {sandbox}에서 실행됩니다. 실시간 읽기에는 v{version}이(가) 필요합니다. v1.0에서는 값이 시트 기본값으로 읽혀 마커가 시트를 따르지 않습니다.',
      beaconUnknown:
        '이 시트(Beacon)에서는 죽음 내성이 레거시 속성이 아닙니다. 실시간 읽기에는 Mod Script Sandbox v{version}이(가) 필요합니다. 이 샌드박스는 버전을 알려 주지 않았으니 API 콘솔 시작 배너를 확인하세요.',
      beaconOk: '이 시트(Beacon)에서는 죽음 내성이 레거시 속성이 아니며, 시트 항목 API로 실시간으로 읽습니다.',
      attrs: {
        selectFirst: '토큰을 선택한 다음 **!aura deathsaves attrs [filter]**를 실행하세요.',
        notLinked: '선택한 토큰이 캐릭터에 연결되어 있지 않습니다.',
        none: '"{character}"에 "{filter}"와(과) 일치하는 레거시 속성이 없습니다. Beacon 시트(D&D 2024 등)는 많은 필드를 레거시 속성 밖에 두므로 여기에 나타나지 않습니다.',
        header: '{character}: "{filter}"와(과) 일치하는 속성 {count}개',
      },
      watch: {
        selectFirst: '토큰을 선택한 다음 **!aura deathsaves watch**를 실행하세요 (또는 watch reset, watch off).',
        noFields: '감시할 죽음 내성 필드가 없습니다. 먼저 성공 및 실패 필드를 설정하세요.',
        disabled: '{character}의 죽음 내성 실시간 감시를 껐습니다.',
        enabled: '{character}: 실시간 감시 켜짐. 시작 값을 기록했습니다 ({summary}).',
        reset: '{character}: 시작 값을 다시 기록했습니다 ({summary}).',
        noChange: '{character}: 실시간 감시 켜짐, 바뀐 것 없음 ({summary}).',
        statusTitle: '죽음 내성 감시',
        configured: '감시 필드',
        active: '감시 중인 캐릭터',
        noneActive: '감시 중인 캐릭터가 없습니다.',
        newValue: '{field}: 새 값 "{value}"',
        registered: '{field}: 이제 "{value}"(으)로 존재',
        gone: '{field}: 더 이상 존재하지 않음',
        cleared: '{field}: 값이 지워짐 (이전 값 "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: '언어',
        desc: '메뉴, 메시지, 도움말 핸드아웃에 쓰는 언어입니다.',
      },
      showReadyMessage: {
        label: '시작 시 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴와 도움말 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
    },
    handout: {
      versionLabel: '버전',
      subtitle: '도움말 및 참고',
      overview: {
        heading: '개요',
        body: 'HealthColors는 각 토큰을 체력에 따라 색칠해, 얼마나 다쳤는지 모두가 한눈에 볼 수 있게 합니다. **오라 모드**에서는 오라 1로 체력 링을 그리고, **색조 모드**에서는 토큰 전체에 색조를 입힙니다. 색은 선택한 팔레트를 따라 건강에서 부상으로 바뀌며, HP 0에서는 검은색, 최대 HP를 넘으면 파란색이 됩니다. 설정 메뉴는 **!aura**를 입력하세요. 이 핸드아웃은 GM 전용이며, 스크립트가 로드되거나 설정이 바뀔 때마다 다시 만들어집니다.',
      },
      commands: {
        heading: '명령',
        colCommand: '명령',
        colDesc: '설명',
        sections: {
          general: '일반',
          owners: '역할 분담 (DeathTracker와 공유)',
          health: '체력 추적',
          aura: '오라 1 체력 링 (오라 모드)',
          reference: '참고 값 (토큰에 적용되지 않음)',
          names: '이름표',
          fx: '효과 및 소리',
          deathSaves: '죽음 내성 연동 (선택 사항, PC 전용)',
        },
        menu: 'GM 설정 메뉴를 엽니다.',
        settings: '설정의 읽기 전용 사본을 게임 채팅에 게시합니다.',
        handout: '이 도움말 핸드아웃을 다시 만듭니다.',
        onOff:
          '게임 전체에서 HealthColors를 켜거나 끕니다. 끄면 모든 토큰에서 HealthColors의 오라나 색조를 없애고, 켜면 체력 색상을 되돌립니다.',
        forceall:
          'Objects 레이어의 모든 토큰을 다시 색칠합니다. HealthColors가 꺼져 있으면 대신 토큰에서 HealthColors의 색을 없앱니다.',
        update: '선택한 토큰만 다시 색칠합니다.',
        reset: '모든 설정을 기본값으로 되돌립니다.',
        resetAll: '기본값을 복원하고, 기본 효과를 다시 만들고, 모든 토큰을 새로 고칩니다.',
        set: 'language나 showReadyMessage 같은 설정을 바꿉니다.',
        ownerDeathSaves: '죽음 내성을 추적하고 빈사, 안정, 사망 마커를 붙이는 담당.',
        ownerColours: '토큰을 체력에 따라 색칠하는 담당 (오라 또는 색조).',
        ownerEffects: '피해 및 치유 효과를 재생하는 담당.',
        bar: 'HP가 들어 있는 토큰 바를 선택합니다. 바 4는 Maximum Token Bubbles/Bars [토큰 버블/바 최대 개수]를 4로 설정해야 합니다.',
        tint: '오라 1 모드와 색조 모드를 전환합니다.',
        palette: '체력 색상 팔레트를 선택합니다.',
        perc: '색이 표시되는 HP % (이하): 0 = 표시 안 함, 100 = 항상 표시.',
        pcNpc: '플레이어 캐릭터 또는 NPC 토큰의 체력을 추적합니다.',
        dead: 'HP 0인 NPC 또는 PC에 사망 마커(빨간 X)를 붙입니다.',
        oneoff: '캐릭터에 연결되지 않은 토큰도 추적합니다.',
        size: '토큰 가장자리 밖으로 그리는 링의 반경 (페이지 단위, 보통 피트). 기본값 0.35.',
        a1shape: '링 모양: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border 또는 Hex Border.',
        opacity: '링 불투명도 (퍼센트). 100 = 불투명.',
        lock: '토큰을 조종하는 플레이어가 오라 1을 편집하지 못하게 (또는 하게) 합니다.',
        a1tint: '오라 1 색상 참고 값 (오라 모드는 링을 체력에 따라 색칠합니다).',
        a2size: '오라 2 반경 참고 값.',
        a2shape: '오라 2 모양 참고 값 (Roll20의 여섯 가지 모양 중 하나).',
        a2tint: '오라 2 색상 참고 값.',
        gmpc: 'GM에게 PC 이름표 표시: 예 = 항상, 아니요 = 표시 안 함, 끔 = Roll20 설정 유지.',
        gmnpc: 'GM에게 NPC 이름표 표시.',
        pcpc: '플레이어에게 PC 이름표 표시.',
        pcnpc: '플레이어에게 NPC 이름표 표시.',
        fx: '치유 및 피해 파티클 효과를 켜거나 끕니다.',
        heal: '치유 효과: 16진수 색상, 기본 제공 효과(glow-holy), 사용자 지정 효과 이름이나 id, 또는 default.',
        hurt: '피해 효과: 치유와 같은 종류를 쓸 수 있습니다 (예: explode-blood).',
        listfx: '치유 및 피해 버튼과 함께 사용자 지정 효과를 나열하고, 기본 제공 효과 이름도 보여 줍니다.',
        resetFx: '사용자 지정 효과 -DefaultHeal과 -DefaultHurt를 다시 만듭니다.',
        deadfx: '토큰이 죽을 때 재생할 Jukebox 트랙 (쉼표로 구분하면 무작위로 하나), 또는 None.',
        dsOnOff: '죽음 내성 연동을 켜거나 끕니다.',
        dsSuccess: '성공 필드 이름.',
        dsFailure: '실패 필드 이름.',
        dsDying: '빈사 상태 PC의 마커 (기본값 skull).',
        dsStable: '안정 상태 PC의 마커 (기본값 green).',
        dsMarkers: '게임의 상태 마커 태그를 나열합니다.',
        dsSync: '선택한 토큰의 죽음 내성 마커를 지금 다시 확인합니다.',
        dsDebug: '선택한 토큰의 진단 보고서.',
        dsWatch: '감시 필드용 디버그 감시기.',
        dsWatchStatus: '디버그: 감시 중인 필드와 캐릭터를 표시합니다.',
        dsAttrs: '디버그: 선택한 캐릭터의 레거시 속성을 나열합니다.',
      },
      shapes: {
        heading: '오라 모양과 모습',
        intro: '오라 모드에서 HealthColors는 색칠하는 모든 토큰의 오라 1을 관리하며 다음을 설정합니다:',
        colSetting: '설정',
        colCommand: '명령',
        colDesc: '설명',
        radius: '반경',
        radiusDesc: '토큰 가장자리 밖으로의 페이지 단위 (표준 5 ft 격자에서는 피트).',
        shape: '모양',
        shapeDesc:
          '**Auto** = 육각 격자 페이지에서 반경이 한 칸 이상이면 Hex, 그렇지 않으면 Circle. **Auto Border** = 그 윤곽선 버전. **Keep** = 토큰의 모양을 절대 바꾸지 않음. 또는 Circle, Square, Hex, Circle Border, Square Border, Hex Border 중에서 고르세요. Border 모양은 토큰을 칠하지 않고 윤곽선만 그립니다. 두 단어로 된 모양은 띄어쓰기 없이 입력해도 됩니다.',
        opacity: '불투명도',
        opacityDesc: '100 미만이면 링 너머로 지도가 비쳐 보입니다.',
        lock: '플레이어 잠금',
        lockDesc: 'HealthColors가 관리하는 동안 토큰을 조종하는 플레이어가 오라 1을 편집하지 못하게 합니다.',
        after:
          '이 값 중 하나를 바꾸면 모든 토큰을 바로 새로 고칩니다. 오라 모드에서 오라 1을 직접 바꾸면 HP가 바뀌거나 토큰이 저장될 때 원래대로 돌아갑니다 (모양을 직접 관리하려면 모양을 **Keep**으로 하세요). 색조 모드로 전환하면 오라 1이 지워지고, 모양이 Circle로 돌아가며 (Keep 제외), 플레이어가 다시 편집할 수 있습니다. HealthColors는 오라 2를 절대 건드리지 않습니다. 오라 모드로 전환하면 HealthColors가 설정한 색조가 지워집니다. 그 뒤로는 토큰의 색조를 건드리지 않으므로 직접 설정하거나 다른 Mod가 설정한 색조는 그대로 남습니다.',
      },
      palettes: {
        heading: '색상 팔레트',
        intro:
          '**!aura palette <name>**으로 선택하면 모든 토큰을 바로 새로 고칩니다. 색은 높음(HP 100 %)에서 중간(50 %)을 거쳐 낮음(0 바로 위)까지 부드럽게 이어집니다.',
        colPalette: '팔레트',
        colHigh: '높음 (100 %)',
        colMid: '중간 (50 %)',
        colLow: '낮음 (0 근처)',
        colDead: '사망 (HP 0)',
        inUse: '(사용 중)',
        above: '최대 HP를 넘으면 (임시 HP) 색은 항상 파란색입니다:',
      },
      attributes: {
        heading: '속성 참고',
        intro:
          'HealthColors는 캐릭터를 처음 처리할 때 이 속성들을 추가합니다 (USECOLOR는 **YES**, 나머지는 **DEFAULT**). Attributes and Abilities 탭에서 편집하면 그 캐릭터만 전역 설정과 다르게 할 수 있습니다.',
        colAttribute: '속성',
        colControls: '제어 대상',
        colValues: '값',
        useColor: '체력 색상',
        useColorValues: 'YES = 이 캐릭터를 체력에 따라 색칠 · NO = 토큰을 절대 색칠하지 않음.',
        useBlood: '피해 효과',
        useBloodValues:
          'DEFAULT = 전역 피해 효과 · OFF 또는 NO = 이 캐릭터에는 HealthColors 효과를 전혀 쓰지 않음 · 16진수 색상 · 쉼표로 구분한 효과 이름 하나 이상 (기본 제공 또는 사용자 지정).',
        useHeal: '치유 효과',
        useHealValues:
          'DEFAULT = 전역 치유 효과 · OFF 또는 NO = 이 캐릭터에는 치유 효과 없음 · 16진수 색상 · 쉼표로 구분한 효과 이름 하나 이상.',
        after:
          'splatter-blood, Bone Shards 같은 목록은 모든 항목을 재생합니다. 더 이상 없는 사용자 지정 효과는 기본 효과로 대체되며, GM에게 한 번 알립니다.',
      },
      integrations: {
        heading: '선택적 연동',
        detected: '(감지됨)',
        notInstalled: '(설치 안 됨)',
        on: '(켬)',
        off: '(끔)',
        deathSaves: '죽음 내성 연동',
        deathSavesBody:
          '기본적으로 꺼져 있으며 **!aura deathsaves on**으로 켭니다. HP 0인 플레이어 캐릭터에게 **빈사**(기본값 skull), 성공 3회 후 **안정**(기본값 green), 실패 3회 후 **사망**(빨간 X)을 표시하며, 감시하는 죽음 내성 필드를 자동으로 따릅니다. NPC는 일반 사망 마커를 유지합니다. 판정 순서: 실패 3회 이상 = 사망, 아니면 성공 3회 이상 = 안정, 그 외에는 빈사. HP 0 위로 치유되면 마커가 지워집니다.',
        deathSavesFields:
          '감시 필드: 성공 {success}, 실패 {failure}. Unconscious 같은 사용자 지정 마커는 **!aura deathsaves markers**에서 정확한 태그를 확인하세요. D&D 2024 (Beacon) 시트에는 Mod Script Sandbox v{version}이(가) 필요합니다 (Game Settings → Mod Scripts). 이 게임: {sandbox}.',
        tokenMod:
          'TokenMod가 설치되어 있으면 HealthColors가 그 토큰 변경을 받아들이므로, !token-mod로 설정한 HP도 직접 편집한 것처럼 색상, 마커, 효과를 업데이트합니다.',
        smartAoe:
          'SmartAoE가 설치되어 있으면 HealthColors가 그 토큰 변경을 받아들이므로, 범위 피해와 치유로도 토큰 색과 사망 마커가 업데이트됩니다. AoE에 zeroHPmarker가 설정되어 있으면 SmartAoE의 마커를 대신 씁니다. 이미 SmartAoE의 HP 0 마커가 있는 HP 0 토큰에는 HealthColors가 사망(또는 빈사) 마커를 붙이지 않습니다. 사망 소리는 그대로 재생됩니다.',
        deathTracker:
          'HealthColors와 DeathTracker 1.0 이상은 둘 다 빈사, 안정, 사망 마커로 죽음 내성을 추적하고, 토큰을 체력에 따라 색칠하고, 피해 및 치유 효과를 재생할 수 있습니다. 메뉴의 역할 분담에서 각각 HealthColors, DeathTracker 또는 끔을 고르며, DeathTracker의 설정에도 같은 선택이 표시됩니다. 어느 Mod에서 바꾸든 양쪽 모두 바뀝니다. 처음에는 DeathTracker가 죽음 내성을, HealthColors가 색상과 효과를 담당합니다. DeathTracker가 없으면 HealthColors가 셋 다 담당합니다. 사망 소리와 이름표는 항상 HealthColors, 중상(bloodied) 마커는 항상 DeathTracker 담당입니다.',
        attributeScripts: 'AlterBars, ChatSetAttr 및 기타 속성 스크립트',
        attributeScriptsBody:
          '토큰 바 대신 HP 속성을 바꾸는 스크립트도 속성 리스너가 감지합니다. 따로 설정할 것은 없습니다.',
        oneClick: 'One-Click 설치 옵션',
        oneClickBody:
          '모든 설정은 One-Click 설치 대화 상자에서 미리 정할 수 있습니다. 값은 처음 시작할 때와 대화 상자를 저장할 때마다 적용되며, 게임 안에서 !aura로 바꾼 내용은 저장 사이에도 유지됩니다.',
        api: '스크립트 API',
        apiBody:
          '다른 스크립트는 HealthColors.update(token, prev)로 HealthColors에 토큰을 다시 색칠하도록 요청할 수 있습니다. prev는 토큰의 이전 값(또는 생략)입니다.',
      },
      tips: {
        heading: '팁 및 문제 해결',
        items: [
          '**오라가 잘 안 보일 때:** 링 반경은 토큰 가장자리부터의 페이지 단위입니다. 기본값 0.35는 눈에 잘 띄지 않을 수 있으니, 값을 올리거나 (예: 3) Border 모양을 써서 링을 더 뚜렷하게 하세요.',
          '**직접 변경:** 오라 모드에서 오라 1의 색, 반경, 모양을 직접 바꾸면 HP가 바뀌거나 토큰이 저장될 때 원래대로 돌아갑니다. 모양을 직접 관리하려면 Keep을, 오라 1을 자유롭게 쓰려면 색조 모드를 쓰세요.',
          '**Auto 모양:** Auto는 육각 격자(세로 또는 가로) 페이지에서 반경이 한 칸(예: 5 ft) 이상이면 Hex를, 그렇지 않으면 Circle을 씁니다. Roll20은 육각형과 사각형 오라를 칸 단위로 그리므로, 반경이 작으면 이 모양으로는 거의 또는 전혀 보이지 않습니다.',
          '**2.3 이하에서 업그레이드:** 오라 1 모양이 Keep으로 되어 있다면, 기존 모양이 바뀌지 않도록 예전 기본값 Circle에서 바뀐 것입니다. HealthColors가 관리하게 하려면 Auto나 다른 모양을 고르세요.',
          '**팔레트 변경:** 팔레트, 반경, 모양, 불투명도, 플레이어 잠금을 바꾸면 모든 토큰을 바로 새로 고칩니다.',
          '**연결 안 된 토큰:** 캐릭터에 연결되지 않은 토큰을 색칠하려면 "연결 안 된 토큰 추적"을 켜세요.',
          '**최대 HP 없음:** 체력 바에 최대값이 없는 토큰은 최대값이 설정될 때까지 색칠되지 않습니다.',
          '**바 4:** 바 4는 Game Settings → Maximum Token Bubbles/Bars가 4일 때만 작동합니다.',
          '**"효과 …을(를) 찾을 수 없습니다":** 선택한 사용자 지정 효과(전역 치유 또는 피해, 또는 캐릭터의 USEBLOOD나 USEHEAL)가 더 이상 없습니다. !aura listfx를 실행해 올바른 효과를 고르세요. 그동안에는 기본 폭발 효과가 재생됩니다.',
          '**효과 색이 이상할 때:** 일부 샌드박스와 브라우저 조합에서는 효과 색이 부정확하게 그려집니다. HealthColors는 기본 효과를 업데이트하고 id로 생성해 색을 안정적으로 유지합니다. !aura reset-fx로 다시 만들 수 있습니다.',
          '**죽음 내성 마커가 업데이트되지 않음:** D&D 2024 시트에서는 게임을 Mod Script Sandbox v1.5로 바꾸세요. 토큰에 !aura deathsaves debug를 쓰고, !aura deathsaves sync로 다시 확인하세요.',
          '**이 핸드아웃:** 스크립트가 로드될 때와 설정이 바뀔 때마다 다시 만들어집니다. 사라졌다면 !aura handout을 실행하세요.',
        ],
      },
      current: {
        heading: '현재 설정',
        colSetting: '설정',
        colValue: '값',
        enabled: '사용',
        healthBar: '체력 바',
        mode: '모드',
        palette: '팔레트',
        perc: '표시할 HP % 이하 (PC / NPC)',
        track: 'PC / NPC 추적',
        dead: 'PC / NPC 사망 마커',
        radius: '오라 1 반경 (단위)',
        shape: '오라 1 모양',
        opacity: '오라 1 불투명도 %',
        lock: '오라 1 잠금 (플레이어)',
        oneOff: '연결 안 된 토큰 추적',
        fx: '치유 / 피해 효과',
        deathSound: '사망 소리',
        deathSaves: '죽음 내성 연동',
        language: '언어',
        showReady: '시작 시 준비 메시지',
      },
      languages: {
        heading: '언어',
        body: 'HealthColors는 다음 언어를 지원합니다. 메뉴, 메시지, 이 핸드아웃은 **!aura set language <code>** 또는 One-Click Language 옵션으로 고른 언어를 씁니다.',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colCode: '코드',
        colName: '언어',
        colNative: '현지어 이름',
      },
      credits: {
        heading: '만든 사람',
        body: '원저자 DXWarlock · 1.7.1 수정 Surok · 버전 2 MidNiteShadow7.',
        maintainer: '관리자',
      },
    },
  };

  // HealthColors text in Polish.

  var localePl = {
    common: {
      yes: 'Tak',
      no: 'Nie',
      off: 'Wył.',
      none: 'brak',
      on: 'wł.',
      unnamedToken: '(żeton bez nazwy)',
      unnamed: '(bez nazwy)',
      any: '(dowolny)',
      missing: '(brak)',
      notFound: '(nie znaleziono)',
      noneConfigured: '(nic nie skonfigurowano)',
      characterNotFound: '(nie znaleziono postaci)',
      unknownCharacter: 'Nieznana postać ({id})',
      fields: 'pola: {count}',
      tint: 'Zabarwienie',
      aura1: 'Aura 1',
      redX: 'Czerwony X',
    },
    welcome: {
      body: '**HealthColors {version}** jest gotowy. Koloruje żetony według zdrowia, gdy zmieniają się ich PW. Otwórz menu, aby wybrać pasek zdrowia, aurę lub zabarwienie oraz podział zadań z DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** jest gotowy.',
      hint: 'Aby przy każdym starcie piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Pomoc',
      hideReady: 'Ukryj przy starcie',
      refreshAll: 'Odśwież wszystkie',
      updateSelected: 'Aktualizuj zaznaczone',
      postSettings: 'Wyślij ustawienia',
      openHelp: 'Otwórz pomoc',
      rebuildHelp: 'Odbuduj pomoc',
      listFx: 'Lista efektów',
      syncSelected: 'Synchronizuj zaznaczone',
      markers: 'Znaczniki',
      heal: 'Leczenie',
      hurt: 'Obrażenia',
      dying: 'Umierający',
      stable: 'Stabilny',
      open: 'Otwórz',
    },
    tips: {
      updateSelected: 'Pokoloruj teraz ponownie zaznaczone żetony',
      refreshAll: 'Pokoloruj ponownie wszystkie żetony na stronie',
      postSettings: 'Wyślij na czat gry kopię tych ustawień tylko do odczytu',
      tint: 'Przełącz między pierścieniem Aury 1 a zabarwieniem żetonu',
      perc: '0 = nigdy, 100 = zawsze',
      names: 'Tak = zawsze pokazuj, Nie = zawsze ukrywaj, Wył. = zostaw ustawienie żetonu',
    },
    prompts: {
      healthBar: 'Pasek zdrowia',
      palette: 'Paleta',
      pcPercent: 'Procent BG',
      npcPercent: 'Procent BN',
      setting: 'Ustawienie',
      radius: 'Promień w jednostkach strony',
      shape: 'Kształt',
      opacity: 'Krycie % (1-100)',
      healFx: 'Efekt leczenia (kolor hex lub nazwa efektu lub default)',
      hurtFx: 'Efekt obrażeń (kolor hex lub nazwa efektu lub default)',
      deathSound: 'Utwór z Jukebox lub None',
      successFields: 'Pola sukcesów rozdzielone przecinkami',
      failureFields: 'Pola porażek rozdzielone przecinkami',
      dyingMarker: 'Znacznik umierającego',
      stableMarker: 'Znacznik stabilnego',
      colour: 'Kolor (6-cyfrowy hex)',
      language: 'Język',
      ownerDeathSaves: 'Rzuty obronne przed śmiercią i znaczniki przy 0 PW',
      ownerColours: 'Kolory zdrowia',
      ownerEffects: 'Efekty obrażeń i leczenia',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Ustawienia HealthColors',
      sections: {
        owners: 'Kto czym się zajmuje',
        general: 'Ogólne',
        tracking: 'Śledzenie i znaczniki',
        names: 'Tabliczki z nazwami',
        aura: 'Pierścień Aury 1',
        fx: 'Efekty i dźwięk',
        deathSaves: 'Integracja rzutów obronnych przed śmiercią',
        reference: 'Wartości poglądowe (niestosowane)',
      },
      rows: {
        enabled: 'Włączony',
        healthBar: 'Pasek zdrowia',
        colourWith: 'Sposób kolorowania',
        palette: 'Paleta',
        showAtOrBelow: 'Pokazuj przy PW % lub niżej',
        percValue: 'BG {pc} / BN {npc}',
        oneOff: 'Śledź niepowiązane żetony',
        trackPcNpc: 'Śledź BG / BN',
        deadPcNpc: 'Znacznik śmierci BG / BN',
        pcs: 'BG',
        npcs: 'BN',
        gmSees: 'MG widzi',
        playersSee: 'Gracze widzą',
        radius: 'Promień (jednostki)',
        shape: 'Kształt',
        opacity: 'Krycie %',
        lock: 'Blokada dla graczy',
        fx: 'Efekty leczenia / obrażeń',
        healFx: 'Efekt leczenia',
        hurtFx: 'Efekt obrażeń',
        deathSound: 'Dźwięk śmierci',
        fxList: 'Lista efektów',
        successFields: 'Pola sukcesów',
        failureFields: 'Pola porażek',
        dyingStable: 'Znacznik umierającego / stabilnego',
        deadMarker: 'Znacznik śmierci',
        tools: 'Narzędzia',
        aura1Colour: 'Kolor Aury 1',
        aura2RadiusShape: 'Promień / kształt Aury 2',
        aura2Colour: 'Kolor Aury 2',
        language: 'Język',
        showReady: 'Komunikat gotowości przy starcie',
      },
      notes: {
        ownersShared: 'Wspólne z DeathTracker: zmiana tutaj zmienia je również tam.',
        ownersAlone:
          'DeathTracker nie jest zainstalowany, więc HealthColors obsługuje te obszary, chyba że ustawisz Wył.',
        tintOn: 'Tryb zabarwienia jest włączony: te ustawienia działają po powrocie do Aury 1.',
        deathSavesElsewhere:
          'Rzutami obronnymi przed śmiercią i znacznikami przy 0 PW zajmuje się {owner}, więc te ustawienia nie są używane.',
        sandbox:
          'Karty Beacon wymagają Mod Script Sandbox v{version} do synchronizacji rzutów obronnych przed śmiercią na żywo (ta gra: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Rzuty obronne przed śmiercią i znaczniki przy 0 PW',
        colours: 'Kolory zdrowia',
        effects: 'Efekty obrażeń i leczenia',
      },
      off: 'Wył.',
      notInstalled: '{name} (nie zainstalowano)',
      usage: 'Użyj **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Musisz być MG, aby użyć tego polecenia.',
      unknown: 'Nieznana opcja „{option}”. Wpisz **!aura**, aby otworzyć menu.',
      updating: 'Aktualizowanie żetonów…',
      barSet: 'Pasek zdrowia ustawiony na {bar}. Odświeżanie wszystkich żetonów…',
      barInvalid:
        'Nieprawidłowy pasek „{bar}”. Użyj **!aura bar 1**, 2, 3 lub 4 (pasek 4 wymaga ustawienia Maximum Token Bubbles/Bars na 4).',
      handoutRebuilt: 'Materiał pomocy został utworzony ponownie.',
      handoutFailed: 'Nie udało się utworzyć materiału pomocy. Sprawdź konsolę API.',
      stateReset: 'Wszystkie ustawienia wróciły do wartości domyślnych.',
      notToken: 'Skrypt poprosił HealthColors o aktualizację czegoś, co nie jest żetonem.',
      setUsage: 'Użyj **!aura set <setting> <value>**. Ustawienia: {settings}.',
      setUnknown: 'Nieznane ustawienie „{setting}”.',
      setDone: '{setting} ma teraz wartość {value}.',
      setInvalid: 'Nie można ustawić {setting} na „{value}”. Użyj: {allowed}. Nadal jest {current}.',
      languageSet: 'HealthColors mówi teraz w języku: {language}.',
      languageUnknown: 'Nieznany język „{language}”. Użyj jednego z tych kodów: {codes}.',
    },
    refresh: {
      start: 'Odświeżanie żetonów: {count}…',
      done: 'Zakończono odświeżanie żetonów.',
      selectFirst:
        'Najpierw zaznacz jeden lub więcej żetonów, potem naciśnij **Aktualizuj zaznaczone** (albo uruchom **!aura update**).',
      updated: 'Zaktualizowano żetony ({count}):',
    },
    install: {
      creatingHurt: 'Tworzenie domyślnego efektu obrażeń (-DefaultHurt).',
      creatingHeal: 'Tworzenie domyślnego efektu leczenia (-DefaultHeal).',
      resetAll:
        'Pełny reset: przywrócono wartości domyślne, ponownie utworzono domyślne efekty i odświeżono wszystkie żetony.',
    },
    oneClick: {
      title: 'Opcje One-Click',
      none: 'Wczytano opcje One-Click: żadne ustawienie się nie zmieniło.',
      applied: 'Zastosowane opcje One-Click:',
    },
    fx: {
      unknownHeal:
        'Nieznany efekt leczenia „{name}”. Użyj koloru hex (np. FDDC5C), wbudowanego efektu, takiego jak glow-holy, albo nazwy lub id własnego efektu z **!aura listfx**. Pozostaje „{current}”.',
      unknownHurt:
        'Nieznany efekt obrażeń „{name}”. Użyj koloru hex (np. FF0000), wbudowanego efektu, takiego jak explode-blood, albo nazwy lub id własnego efektu z **!aura listfx**. Pozostaje „{current}”.',
      missingHeal:
        'Nie znaleziono efektu leczenia „{name}”. Popraw go przez **!aura heal <effect>** (zobacz **!aura listfx**); zamiast niego odtwarzany jest domyślny efekt leczenia.',
      missingHurt:
        'Nie znaleziono efektu obrażeń „{name}”. Popraw go przez **!aura hurt <effect>** (zobacz **!aura listfx**); zamiast niego odtwarzany jest domyślny efekt obrażeń.',
      missingUseHeal:
        'Nie znaleziono efektu leczenia „{name}” dla „{character}”. Popraw atrybut USEHEAL tej postaci; zamiast niego odtwarzany jest domyślny efekt leczenia.',
      missingUseBlood:
        'Nie znaleziono efektu obrażeń „{name}” dla „{character}”. Popraw atrybut USEBLOOD tej postaci; zamiast niego odtwarzany jest domyślny efekt obrażeń.',
      recreating: 'Ponowne tworzenie domyślnych efektów obrażeń i leczenia.',
      list: {
        title: 'Efekty leczenia i obrażeń',
        current: 'Teraz: leczenie **{heal}**, obrażenia **{hurt}**',
        colSet: 'Ustaw',
        colName: 'Własny efekt',
        colId: 'Id',
        empty: 'W tej grze nie ma jeszcze własnych efektów (utwórz je w menu Effects).',
        builtin: 'Wbudowane efekty mają nazwy w formie typ-kolor, na przykład glow-holy lub explode-blood.',
        types: 'Typy: {list}',
        colours: 'Kolory: {list}',
        howTo:
          'Ustaw efekt przez **!aura heal <effect>** lub **!aura hurt <effect>**; 6-cyfrowy kolor hex zamiast tego zmienia kolor domyślnego wybuchu.',
      },
    },
    deathSaves: {
      enabled:
        'Integracja rzutów obronnych przed śmiercią jest włączona. Znaczniki śledzą teraz automatycznie obserwowane pola.',
      disabled: 'Integracja rzutów obronnych przed śmiercią jest wyłączona.',
      markerMissingDying:
        'Znacznik umierającego „{tag}” nie jest znacznikiem w tej grze, więc nie będzie widoczny. Uruchom **!aura deathsaves markers**, aby poznać właściwe tagi, a potem **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Znacznik stabilnego „{tag}” nie jest znacznikiem w tej grze, więc nie będzie widoczny. Uruchom **!aura deathsaves markers**, aby poznać właściwe tagi, a potem **!aura deathsaves stablemarker <tag>**.',
      isOff:
        'Integracja rzutów obronnych przed śmiercią jest wyłączona. Najpierw włącz ją przez **!aura deathsaves on**.',
      handledBy:
        'Rzutami obronnymi przed śmiercią zajmuje się {owner}, nie HealthColors. Zmień to przez **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Zaznacz żetony, a potem uruchom **!aura deathsaves sync**.',
      syncQueued:
        'Synchronizacja rzutów obronnych przed śmiercią zaplanowana dla bohaterów graczy: {synced}. Pominięto BN: {npcs} oraz niepowiązane lub brakujące zaznaczenia: {unlinked}.',
      successSet: 'Pola sukcesów rzutów obronnych przed śmiercią ustawione na „{fields}”.',
      failureSet: 'Pola porażek rzutów obronnych przed śmiercią ustawione na „{fields}”.',
      dyingDisabled: 'Znacznik umierającego wyłączony.',
      stableDisabled: 'Znacznik stabilnego wyłączony.',
      dyingSet: 'Znacznik umierającego ustawiony na „{tag}”.',
      stableSet: 'Znacznik stabilnego ustawiony na „{tag}”.',
      dyingSetMissing:
        'Znacznik umierającego ustawiony na „{tag}”, ale nie jest to znacznik w tej grze i nie będzie widoczny. Uruchom **!aura deathsaves markers**, aby znaleźć dokładny tag (własne znaczniki wyglądają jak Name::id).',
      stableSetMissing:
        'Znacznik stabilnego ustawiony na „{tag}”, ale nie jest to znacznik w tej grze i nie będzie widoczny. Uruchom **!aura deathsaves markers**, aby znaleźć dokładny tag (własne znaczniki wyglądają jak Name::id).',
      usage:
        'Rzuty obronne przed śmiercią: użyj on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync lub debug.',
      markers: {
        title: 'Znaczniki kampanii',
        intro: 'Użyj przycisków, aby ustawić znacznik **umierającego** lub **stabilnego**.',
        colMarker: 'Znacznik',
        colButtons: 'Ustaw jako',
        colTag: 'Tag',
        empty: 'Nie znaleziono znaczników kampanii.',
        noImage: '(brak)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: rzuty obronne przed śmiercią nie są zapisane jako atrybuty legacy (karta Beacon, np. D&D 2024).',
        'HealthColors odczytuje je przez API sheet-item, które zwraca wartości **na żywo** tylko w **Mod Script Sandbox v{version}** lub nowszej.',
      ],
      beaconOld: [
        'Ta gra działa na **Mod Script Sandbox {sandbox}**, więc odczyty zwracają domyślne wartości karty (często same 0), a znaczniki NIE będą podążać za kartą.',
        'Przełącz w Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, a potem Restart. Baner startowy konsoli API powinien wtedy pokazywać **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Ta piaskownica nie podała swojej wersji, więc sprawdź baner startowy konsoli API:',
        '**Sandbox [v1.0 …]**: odczyty zwracają domyślne wartości karty (często same 0), a znaczniki NIE będą podążać za kartą. Przełącz w Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, a potem Restart.',
        '**Sandbox [v1.5 …]**: wszystko gotowe; zignoruj ten komunikat.',
      ],
      beaconOnce:
        'Pokazywane raz na każde uruchomienie piaskownicy. **!aura deathsaves debug** pokazuje te szczegóły dla każdego żetonu.',
      unknown: 'nieznana',
    },
    debug: {
      title: 'Debugowanie rzutów obronnych przed śmiercią',
      selectForDebug: 'Zaznacz żeton, a potem uruchom **!aura deathsaves debug**.',
      token: 'Żeton',
      character: 'Postać',
      isPlayer: 'Bohater gracza',
      bar: 'Pasek zdrowia',
      barValue: '{bar}: wartość „{value}”, maks. „{max}”',
      on: 'Integracja rzutów obronnych przed śmiercią włączona',
      successFields: 'Pola sukcesów',
      failureFields: 'Pola porażek',
      resolved: 'Odczytane wartości',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API sheet-item (getSheetItem)',
      available: 'dostępne',
      notAvailable: 'niedostępne',
      legacy: 'Atrybuty legacy',
      legacyValue: '{total} łącznie; obserwowane pola zapisane jako atrybuty legacy: {hits}/{watched}',
      markersNow: 'Obecne znaczniki',
      beaconOld:
        'Na tej karcie (Beacon) rzuty obronne przed śmiercią nie są atrybutami legacy, a ta gra działa na Mod Script Sandbox {sandbox}. Odczyt na żywo wymaga v{version}: w v1.0 wartości są odczytywane jako domyślne wartości karty i znaczniki nie będą podążać za kartą.',
      beaconUnknown:
        'Na tej karcie (Beacon) rzuty obronne przed śmiercią nie są atrybutami legacy. Odczyt na żywo wymaga Mod Script Sandbox v{version}; ta piaskownica nie podała swojej wersji, więc sprawdź baner startowy konsoli API.',
      beaconOk:
        'Na tej karcie (Beacon) rzuty obronne przed śmiercią nie są atrybutami legacy; są odczytywane na żywo przez API sheet-item.',
      attrs: {
        selectFirst: 'Zaznacz żeton, a potem uruchom **!aura deathsaves attrs [filter]**.',
        notLinked: 'Zaznaczony żeton nie jest powiązany z postacią.',
        none: 'Brak atrybutów legacy w „{character}” pasujących do „{filter}”. Karty Beacon (np. D&D 2024) trzymają wiele pól poza atrybutami legacy, więc tu się nie pojawiają.',
        header: '{character}: atrybuty pasujące do „{filter}”: {count}',
      },
      watch: {
        selectFirst: 'Zaznacz żetony, a potem uruchom **!aura deathsaves watch** (albo watch reset lub watch off).',
        noFields: 'Brak pól rzutów obronnych przed śmiercią do obserwowania. Najpierw ustaw pola sukcesów i porażek.',
        disabled: 'Obserwacja na żywo rzutów obronnych przed śmiercią wyłączona dla {character}.',
        enabled: '{character}: obserwacja na żywo włączona; zapisano wartości początkowe ({summary}).',
        reset: '{character}: ponownie zapisano wartości początkowe ({summary}).',
        noChange: '{character}: obserwacja na żywo włączona, nic się nie zmieniło ({summary}).',
        statusTitle: 'Obserwacja rzutów obronnych przed śmiercią',
        configured: 'Obserwowane pola',
        active: 'Obserwowane postacie',
        noneActive: 'Żadna postać nie jest obserwowana.',
        newValue: '{field}: nowa wartość „{value}”',
        registered: '{field}: teraz obecne jako „{value}”',
        gone: '{field}: już nie istnieje',
        cleared: '{field}: wartość wyczyszczona (było „{value}”)',
        changed: '{field}: „{from}” → „{to}”',
      },
    },
    settings: {
      language: {
        label: 'Język',
        desc: 'Język menu, komunikatów i materiału pomocy.',
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy starcie',
        desc: 'Przy każdym starcie piaskownicy API szepcz MG krótką kartę z przyciskami Menu i Pomoc.',
      },
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Pomoc i informacje',
      overview: {
        heading: 'Przegląd',
        body: 'HealthColors koloruje każdy żeton według jego zdrowia, aby wszyscy od razu widzieli, jak bardzo jest ranny. W **trybie aury** rysuje pierścień zdrowia za pomocą Aury 1; w **trybie zabarwienia** barwi cały żeton. Kolory przechodzą od zdrowego do rannego wzdłuż wybranej palety, przy 0 PW stają się czarne, a powyżej maks. PW niebieskie. Wpisz **!aura**, aby otworzyć menu ustawień. Ten materiał jest tylko dla MG i jest tworzony od nowa przy każdym wczytaniu skryptu lub zmianie ustawienia.',
      },
      commands: {
        heading: 'Polecenia',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
        sections: {
          general: 'Ogólne',
          owners: 'Kto czym się zajmuje (wspólne z DeathTracker)',
          health: 'Śledzenie zdrowia',
          aura: 'Pierścień zdrowia Aury 1 (tryb aury)',
          reference: 'Wartości poglądowe (niestosowane do żetonów)',
          names: 'Tabliczki z nazwami',
          fx: 'Efekty i dźwięk',
          deathSaves: 'Integracja rzutów obronnych przed śmiercią (opcjonalna, tylko BG)',
        },
        menu: 'Otwiera menu ustawień MG.',
        settings: 'Wysyła na czat gry kopię ustawień tylko do odczytu.',
        handout: 'Tworzy od nowa ten materiał pomocy.',
        onOff:
          'Włącza lub wyłącza HealthColors w całej grze. Wyłączenie usuwa jego aurę lub zabarwienie ze wszystkich żetonów, a włączenie przywraca kolory zdrowia.',
        forceall:
          'Ponownie koloruje wszystkie żetony na warstwie Objects. Gdy HealthColors jest wyłączony, zamiast tego usuwa z nich swoje kolory.',
        update: 'Ponownie koloruje tylko zaznaczone żetony.',
        reset: 'Przywraca wszystkie ustawienia do wartości domyślnych.',
        resetAll: 'Przywraca wartości domyślne, tworzy ponownie domyślne efekty i odświeża wszystkie żetony.',
        set: 'Zmienia ustawienie, np. language lub showReadyMessage.',
        ownerDeathSaves:
          'Kto śledzi rzuty obronne przed śmiercią i nadaje znaczniki umierającego, stabilnego i martwego.',
        ownerColours: 'Kto koloruje żetony według zdrowia (aura lub zabarwienie).',
        ownerEffects: 'Kto odtwarza efekty obrażeń i leczenia.',
        bar: 'Wybiera pasek żetonu, w którym są PW. Pasek 4 wymaga ustawienia Maximum Token Bubbles/Bars na 4.',
        tint: 'Przełącza między trybem Aury 1 a trybem zabarwienia.',
        palette: 'Wybiera paletę kolorów zdrowia.',
        perc: 'PW %, przy którym lub poniżej którego pojawia się kolor: 0 = nigdy, 100 = zawsze.',
        pcNpc: 'Śledzi zdrowie na żetonach bohaterów graczy lub BN.',
        dead: 'Dodaje znacznik śmierci (czerwony X) BN lub BG przy 0 PW.',
        oneoff: 'Śledzi także żetony niepowiązane z postacią.',
        size: 'Promień pierścienia w jednostkach strony (zwykle stopach) poza krawędzią żetonu. Domyślnie 0.35.',
        a1shape:
          'Kształt pierścienia: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border lub Hex Border.',
        opacity: 'Krycie pierścienia w procentach. 100 = pełne.',
        lock: 'Blokuje (lub pozwala) graczom kontrolującym żeton edytować Aurę 1.',
        a1tint: 'Poglądowy kolor Aury 1 (tryb aury koloruje pierścień według zdrowia).',
        a2size: 'Poglądowy promień Aury 2.',
        a2shape: 'Poglądowy kształt Aury 2 (dowolny z sześciu kształtów Roll20).',
        a2tint: 'Poglądowy kolor Aury 2.',
        gmpc: 'MG widzi tabliczki BG: Tak = zawsze, Nie = nigdy, Wył. = zostaw ustawienie Roll20.',
        gmnpc: 'MG widzi tabliczki BN.',
        pcpc: 'Gracze widzą tabliczki BG.',
        pcnpc: 'Gracze widzą tabliczki BN.',
        fx: 'Włącza lub wyłącza efekty cząsteczkowe leczenia i obrażeń.',
        heal: 'Efekt leczenia: kolor hex, wbudowany efekt (glow-holy), nazwa lub id własnego efektu, albo default.',
        hurt: 'Efekt obrażeń: te same rodzaje co przy leczeniu (np. explode-blood).',
        listfx: 'Wyświetla własne efekty z przyciskami Leczenie i Obrażenia oraz nazwy efektów wbudowanych.',
        resetFx: 'Tworzy ponownie własne efekty -DefaultHeal i -DefaultHurt.',
        deadfx: 'Utwory z Jukebox odtwarzane, gdy żeton ginie (rozdziel przecinkami, by losować jeden), albo None.',
        dsOnOff: 'Włącza lub wyłącza integrację rzutów obronnych przed śmiercią.',
        dsSuccess: 'Nazwy pól sukcesów.',
        dsFailure: 'Nazwy pól porażek.',
        dsDying: 'Znacznik umierającego BG (domyślnie skull).',
        dsStable: 'Znacznik stabilnego BG (domyślnie green).',
        dsMarkers: 'Wyświetla tagi znaczników stanu w grze.',
        dsSync: 'Sprawdza teraz ponownie znaczniki rzutów obronnych przed śmiercią zaznaczonych żetonów.',
        dsDebug: 'Raport diagnostyczny dla zaznaczonych żetonów.',
        dsWatch: 'Obserwator debugowania dla obserwowanych pól.',
        dsWatchStatus: 'Debugowanie: pokazuje obserwowane pola i postacie.',
        dsAttrs: 'Debugowanie: wyświetla atrybuty legacy zaznaczonej postaci.',
      },
      shapes: {
        heading: 'Kształty i wygląd aury',
        intro: 'W trybie aury HealthColors zarządza Aurą 1 na każdym kolorowanym żetonie i ustawia:',
        colSetting: 'Ustawienie',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
        radius: 'Promień',
        radiusDesc: 'Jednostki strony poza krawędzią żetonu (stopy na standardowej siatce 5 ft).',
        shape: 'Kształt',
        shapeDesc:
          '**Auto** = Hex na stronach z siatką heksagonalną, gdy promień ma co najmniej jedno pole, w przeciwnym razie Circle. **Auto Border** = wersje konturowe. **Keep** = nigdy nie zmieniaj kształtu żetonu. Albo wybierz Circle, Square, Hex, Circle Border, Square Border lub Hex Border. Kształty Border rysują kontur bez cieniowania żetonu. Kształty dwuwyrazowe można wpisać ze spacją lub bez.',
        opacity: 'Krycie',
        opacityDesc: 'Poniżej 100 mapa prześwituje przez pierścień.',
        lock: 'Blokada dla graczy',
        lockDesc: 'Uniemożliwia graczom kontrolującym żeton edycję Aury 1, gdy zarządza nią HealthColors.',
        after:
          'Zmiana któregokolwiek z tych ustawień od razu odświeża wszystkie żetony. Ręczne zmiany Aury 1 w trybie aury są cofane, gdy zmieniają się PW lub żeton zostaje zapisany (użyj kształtu **Keep**, aby samemu zarządzać kształtami). Przełączenie na tryb zabarwienia czyści Aurę 1, przywraca jej kształt Circle (chyba że Keep) i znów pozwala graczom ją edytować. HealthColors nigdy nie zmienia Aury 2. Przełączenie na tryb aury usuwa zabarwienie ustawione przez HealthColors; potem nie rusza on zabarwienia żetonu, więc zabarwienie ustawione przez ciebie lub inny Mod pozostaje.',
      },
      palettes: {
        heading: 'Palety kolorów',
        intro:
          'Wybierz przez **!aura palette <name>**; wszystkie żetony od razu się odświeżają. Kolory płynnie przechodzą od Wysokiego (100 % PW) przez Średni (50 %) do Niskiego (tuż powyżej 0).',
        colPalette: 'Paleta',
        colHigh: 'Wysoki (100 %)',
        colMid: 'Średni (50 %)',
        colLow: 'Niski (blisko 0)',
        colDead: 'Martwy (0 PW)',
        inUse: '(w użyciu)',
        above: 'Powyżej maks. PW (tymczasowe PW) kolor jest zawsze niebieski:',
      },
      attributes: {
        heading: 'Opis atrybutów',
        intro:
          'HealthColors dodaje te atrybuty do postaci, gdy przetwarza ją po raz pierwszy (USECOLOR jako **YES**, pozostałe jako **DEFAULT**). Edytuj je na karcie Attributes and Abilities, aby dana postać różniła się od ustawień globalnych.',
        colAttribute: 'Atrybut',
        colControls: 'Steruje',
        colValues: 'Wartości',
        useColor: 'Kolor zdrowia',
        useColorValues: 'YES = koloruj tę postać według zdrowia · NO = nigdy nie koloruj jej żetonów.',
        useBlood: 'Efekt obrażeń',
        useBloodValues:
          'DEFAULT = globalny efekt obrażeń · OFF lub NO = żadnych efektów HealthColors dla tej postaci · kolor hex · jedna lub więcej nazw efektów (wbudowanych lub własnych), rozdzielonych przecinkami.',
        useHeal: 'Efekt leczenia',
        useHealValues:
          'DEFAULT = globalny efekt leczenia · OFF lub NO = brak efektu leczenia dla tej postaci · kolor hex · jedna lub więcej nazw efektów, rozdzielonych przecinkami.',
        after:
          'Lista taka jak splatter-blood, Bone Shards odtwarza każdą pozycję. Własny efekt, który już nie istnieje, zostaje zastąpiony efektem domyślnym, a MG dostaje jednorazową informację.',
      },
      integrations: {
        heading: 'Opcjonalne integracje',
        detected: '(wykryto)',
        notInstalled: '(nie zainstalowano)',
        on: '(wł.)',
        off: '(wył.)',
        deathSaves: 'Integracja rzutów obronnych przed śmiercią',
        deathSavesBody:
          'Domyślnie wyłączona; włącz ją przez **!aura deathsaves on**. Dla bohaterów graczy przy 0 PW pokazuje **umierający** (domyślnie skull), **stabilny** po 3 sukcesach (domyślnie green) i **martwy** po 3 porażkach (czerwony X), automatycznie śledząc obserwowane pola rzutów obronnych przed śmiercią. BN zachowują zwykły znacznik śmierci. Reguły po kolei: 3 lub więcej porażek = martwy, w przeciwnym razie 3 lub więcej sukcesów = stabilny, w przeciwnym razie umierający. Leczenie powyżej 0 PW usuwa znaczniki.',
        deathSavesFields:
          'Obserwowane pola: sukces {success}, porażka {failure}. Dla własnego znacznika, np. Unconscious, sprawdź dokładny tag w **!aura deathsaves markers**. Karty D&D 2024 (Beacon) wymagają Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Ta gra: {sandbox}.',
        tokenMod:
          'Gdy TokenMod jest zainstalowany, HealthColors nasłuchuje jego zmian żetonów, więc PW ustawione przez !token-mod aktualizują kolory, znaczniki i efekty tak jak ręczna edycja.',
        smartAoe:
          'Gdy SmartAoE jest zainstalowany, HealthColors nasłuchuje jego zmian żetonów, więc obrażenia i leczenie obszarowe ponownie kolorują żetony i aktualizują znaczniki śmierci. Jeśli AoE ma ustawiony zeroHPmarker, używany jest znacznik SmartAoE: HealthColors nie dodaje znacznika śmierci (ani umierającego) do żetonu przy 0 PW, który ma już znacznik 0 PW od SmartAoE. Dźwięk śmierci i tak jest odtwarzany.',
        deathTracker:
          'HealthColors i DeathTracker 1.0 lub nowszy mogą oba śledzić rzuty obronne przed śmiercią ze znacznikami umierającego, stabilnego i martwego, kolorować żetony według zdrowia oraz odtwarzać efekty obrażeń i leczenia. Opcja Kto czym się zajmuje w menu wybiera dla każdego obszaru HealthColors, DeathTracker lub Wył., a ustawienia DeathTracker pokazują ten sam wybór: zmiana w którymkolwiek Modzie zmienia go w obu. Na początku DeathTracker zajmuje się rzutami obronnymi przed śmiercią, a HealthColors kolorami i efektami; bez DeathTracker HealthColors obsługuje wszystkie trzy. Dźwięk śmierci i tabliczki z nazwami zawsze należą do HealthColors, a znacznik ciężko rannego (bloodied) zawsze do DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr i inne skrypty atrybutów',
        attributeScriptsBody:
          'Skrypty, które zmieniają atrybut PW zamiast paska żetonu, są wychwytywane przez nasłuch atrybutów; niczego nie trzeba konfigurować.',
        oneClick: 'Opcje instalacji One-Click',
        oneClickBody:
          'Każde ustawienie można określić z góry w oknie instalacji One-Click. Wartości są stosowane przy pierwszym uruchomieniu i przy każdym zapisaniu okna; zmiany wprowadzone w grze przez !aura są zachowywane między zapisami.',
        api: 'API skryptu',
        apiBody:
          'Inne skrypty mogą poprosić HealthColors o ponowne pokolorowanie żetonu przez HealthColors.update(token, prev), gdzie prev to poprzednie wartości żetonu (lub nic).',
      },
      tips: {
        heading: 'Wskazówki i rozwiązywanie problemów',
        items: [
          '**Widoczność aury:** promień pierścienia jest podany w jednostkach strony od krawędzi żetonu. Domyślne 0.35 może wyglądać skromnie; zwiększ go (np. 3) lub użyj kształtu Border, aby pierścień był wyraźniejszy.',
          '**Ręczne zmiany:** w trybie aury ręczne zmiany koloru, promienia lub kształtu Aury 1 są cofane, gdy zmieniają się PW lub żeton zostaje zapisany. Użyj kształtu Keep, aby samemu zarządzać kształtami, albo trybu zabarwienia, aby Aura 1 była wolna.',
          '**Kształt Auto:** Auto używa Hex na stronach z siatką heksagonalną (pionową lub poziomą), gdy promień ma co najmniej jedno pole (np. 5 ft), a w przeciwnym razie Circle. Roll20 rysuje aury heksagonalne i kwadratowe w całych polach, więc przy małym promieniu te kształty pokazują niewiele lub nic.',
          '**Aktualizacja z 2.3 lub starszej:** jeśli kształt Aury 1 pokazuje Keep, dawny domyślny Circle został przełączony, aby istniejące kształty się nie zmieniły. Wybierz Auto lub inny kształt, aby HealthColors nim zarządzał.',
          '**Zmiany palety:** zmiana palety, promienia, kształtu, krycia lub blokady dla graczy od razu odświeża wszystkie żetony.',
          '**Pojedyncze żetony:** włącz Śledź niepowiązane żetony, aby kolorować żetony niepowiązane z postacią.',
          '**Brak maks. PW:** żeton bez maksimum w pasku zdrowia pozostaje niepokolorowany, dopóki maksimum nie zostanie ustawione.',
          '**Pasek 4:** pasek 4 działa tylko wtedy, gdy Game Settings → Maximum Token Bubbles/Bars jest ustawione na 4.',
          '**„Nie znaleziono efektu …”:** wybrany własny efekt (globalne leczenie lub obrażenia albo USEBLOOD lub USEHEAL postaci) już nie istnieje. Uruchom !aura listfx i wybierz prawidłowy efekt; w międzyczasie odtwarzany jest domyślny wybuch.',
          '**Kolory efektów wyglądają źle:** niektóre połączenia piaskownicy i przeglądarki rysują kolory efektów niedokładnie. HealthColors aktualizuje swoje domyślne efekty i tworzy je według id, aby kolory były stabilne; !aura reset-fx tworzy je ponownie.',
          '**Znaczniki rzutów obronnych przed śmiercią się nie aktualizują:** na kartach D&D 2024 przełącz grę na Mod Script Sandbox v1.5. Użyj !aura deathsaves debug na żetonie oraz !aura deathsaves sync, aby sprawdzić ponownie.',
          '**Ten materiał:** jest tworzony od nowa przy wczytaniu skryptu i po każdej zmianie ustawień. Uruchom !aura handout, jeśli zniknie.',
        ],
      },
      current: {
        heading: 'Bieżące ustawienia',
        colSetting: 'Ustawienie',
        colValue: 'Wartość',
        enabled: 'Włączony',
        healthBar: 'Pasek zdrowia',
        mode: 'Tryb',
        palette: 'Paleta',
        perc: 'Pokazuj przy PW % lub niżej (BG / BN)',
        track: 'Śledź BG / BN',
        dead: 'Znacznik śmierci na BG / BN',
        radius: 'Promień Aury 1 (jednostki)',
        shape: 'Kształt Aury 1',
        opacity: 'Krycie Aury 1 %',
        lock: 'Blokada Aury 1 (gracze)',
        oneOff: 'Śledź niepowiązane żetony',
        fx: 'Efekty leczenia / obrażeń',
        deathSound: 'Dźwięk śmierci',
        deathSaves: 'Integracja rzutów obronnych przed śmiercią',
        language: 'Język',
        showReady: 'Komunikat gotowości przy starcie',
      },
      languages: {
        heading: 'Języki',
        body: 'HealthColors mówi w tych językach. Menu, komunikaty i ten materiał używają języka wybranego przez **!aura set language <code>** lub opcję One-Click Language.',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
      },
      credits: {
        heading: 'Autorzy',
        body: 'Pierwotny autor DXWarlock · edycja 1.7.1: Surok · wersja 2: MidNiteShadow7.',
        maintainer: 'Opiekun',
      },
    },
  };

  // HealthColors text in European Portuguese.

  var localePtPT = {
    common: {
      yes: 'Sim',
      no: 'Não',
      off: 'Desligado',
      none: 'nenhum',
      on: 'ligado',
      unnamedToken: '(token sem nome)',
      unnamed: '(sem nome)',
      any: '(qualquer)',
      missing: '(em falta)',
      notFound: '(não encontrado)',
      noneConfigured: '(nenhum configurado)',
      characterNotFound: '(personagem não encontrada)',
      unknownCharacter: 'Personagem desconhecida ({id})',
      fields: '{count} campos',
      tint: 'Tonalidade',
      aura1: 'Aura 1',
      redX: 'X vermelho',
    },
    welcome: {
      body: 'O **HealthColors {version}** está pronto. Colore os tokens conforme a saúde à medida que os seus PV mudam. Abra o menu para escolher a barra de saúde, a aura ou a tonalidade e quem trata de quê com o DeathTracker.',
    },
    ready: {
      body: 'O **HealthColors {version}** está pronto.',
      hint: 'Para ver um pequeno cartão de arranque sempre que a sandbox da API inicia, ative "{setting}" no menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      hideReady: 'Ocultar no arranque',
      refreshAll: 'Atualizar todos',
      updateSelected: 'Atualizar selecionados',
      postSettings: 'Publicar definições',
      openHelp: 'Abrir ajuda',
      rebuildHelp: 'Recriar ajuda',
      listFx: 'Listar efeitos',
      syncSelected: 'Sincronizar selecionados',
      markers: 'Marcadores',
      heal: 'Cura',
      hurt: 'Dano',
      dying: 'Moribundo',
      stable: 'Estável',
      open: 'Abrir',
    },
    tips: {
      updateSelected: 'Voltar a colorir agora os tokens selecionados',
      refreshAll: 'Voltar a colorir todos os tokens da página',
      postSettings: 'Publicar no chat do jogo uma cópia só de leitura destas definições',
      tint: 'Alternar entre o anel da Aura 1 e a tonalidade do token',
      perc: '0 = nunca, 100 = sempre',
      names: 'Sim = mostrar sempre, Não = ocultar sempre, Desligado = deixar a definição do token',
    },
    prompts: {
      healthBar: 'Barra de saúde',
      palette: 'Paleta',
      pcPercent: 'Percentagem de PJ',
      npcPercent: 'Percentagem de PNJ',
      setting: 'Definição',
      radius: 'Raio em unidades da página',
      shape: 'Forma',
      opacity: 'Opacidade % (1-100)',
      healFx: 'Efeito de cura (cor hex ou nome do efeito ou default)',
      hurtFx: 'Efeito de dano (cor hex ou nome do efeito ou default)',
      deathSound: 'Faixa do Jukebox ou None',
      successFields: 'Campos de sucesso separados por vírgulas',
      failureFields: 'Campos de falha separados por vírgulas',
      dyingMarker: 'Marcador de moribundo',
      stableMarker: 'Marcador de estável',
      colour: 'Cor (hex de 6 dígitos)',
      language: 'Idioma',
      ownerDeathSaves: 'Salvaguardas contra a morte e marcadores a 0 PV',
      ownerColours: 'Cores de saúde',
      ownerEffects: 'Efeitos de dano e cura',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Definições do HealthColors',
      sections: {
        owners: 'Quem trata de quê',
        general: 'Geral',
        tracking: 'Acompanhamento e marcadores',
        names: 'Placas de nome',
        aura: 'Anel da Aura 1',
        fx: 'Efeitos e som',
        deathSaves: 'Integração de salvaguardas contra a morte',
        reference: 'Valores de referência (não aplicados)',
      },
      rows: {
        enabled: 'Ativo',
        healthBar: 'Barra de saúde',
        colourWith: 'Colorir com',
        palette: 'Paleta',
        showAtOrBelow: 'Mostrar a PV % ou menos',
        percValue: 'PJ {pc} / PNJ {npc}',
        oneOff: 'Acompanhar tokens não ligados',
        trackPcNpc: 'Acompanhar PJ / PNJ',
        deadPcNpc: 'Marcador de morto PJ / PNJ',
        pcs: 'PJ',
        npcs: 'PNJ',
        gmSees: 'O Mestre vê',
        playersSee: 'Os jogadores veem',
        radius: 'Raio (unidades)',
        shape: 'Forma',
        opacity: 'Opacidade %',
        lock: 'Bloquear para jogadores',
        fx: 'Efeitos de cura / dano',
        healFx: 'Efeito de cura',
        hurtFx: 'Efeito de dano',
        deathSound: 'Som de morte',
        fxList: 'Lista de efeitos',
        successFields: 'Campos de sucesso',
        failureFields: 'Campos de falha',
        dyingStable: 'Marcador de moribundo / estável',
        deadMarker: 'Marcador de morto',
        tools: 'Ferramentas',
        aura1Colour: 'Cor da Aura 1',
        aura2RadiusShape: 'Raio / forma da Aura 2',
        aura2Colour: 'Cor da Aura 2',
        language: 'Idioma',
        showReady: 'Mensagem de arranque ao carregar',
      },
      notes: {
        ownersShared: 'Partilhado com o DeathTracker: alterá-los aqui também os altera lá.',
        ownersAlone:
          'O DeathTracker não está instalado, por isso o HealthColors trata destes, salvo se estiverem em Desligado.',
        tintOn: 'O modo de tonalidade está ativo: estes aplicam-se quando voltar à Aura 1.',
        deathSavesElsewhere:
          'As salvaguardas contra a morte e os marcadores a 0 PV são tratados por {owner}, por isso estas definições não são usadas.',
        sandbox:
          'As fichas Beacon precisam do Mod Script Sandbox v{version} para sincronizar as salvaguardas contra a morte em tempo real (este jogo: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Salvaguardas contra a morte e marcadores a 0 PV',
        colours: 'Cores de saúde',
        effects: 'Efeitos de dano e cura',
      },
      off: 'Desligado',
      notInstalled: '{name} (não instalado)',
      usage: 'Use **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Só o Mestre pode usar este comando.',
      unknown: 'Opção desconhecida "{option}". Escreva **!aura** para o menu.',
      updating: 'A atualizar tokens…',
      barSet: 'Barra de saúde definida como {bar}. A atualizar todos os tokens…',
      barInvalid:
        'Barra inválida "{bar}". Use **!aura bar 1**, 2, 3 ou 4 (a barra 4 precisa de Maximum Token Bubbles/Bars definido como 4).',
      handoutRebuilt: 'Folheto de ajuda recriado.',
      handoutFailed: 'Não foi possível criar o folheto de ajuda. Veja a consola da API.',
      stateReset: 'Todas as definições voltaram aos valores predefinidos.',
      notToken: 'Um script pediu ao HealthColors para atualizar algo que não é um token.',
      setUsage: 'Use **!aura set <setting> <value>**. Definições: {settings}.',
      setUnknown: 'Definição desconhecida "{setting}".',
      setDone: '{setting} é agora {value}.',
      setInvalid: 'Não é possível definir {setting} como "{value}". Use: {allowed}. Continua a ser {current}.',
      languageSet: 'O HealthColors fala agora {language}.',
      languageUnknown: 'Idioma desconhecido "{language}". Use um destes códigos: {codes}.',
    },
    refresh: {
      start: 'A atualizar {count} tokens…',
      done: 'Atualização dos tokens concluída.',
      selectFirst:
        'Selecione primeiro um ou mais tokens e depois prima **Atualizar selecionados** (ou execute **!aura update**).',
      updated: '{count} token(s) atualizado(s):',
    },
    install: {
      creatingHurt: 'A criar o efeito de dano predefinido (-DefaultHurt).',
      creatingHeal: 'A criar o efeito de cura predefinido (-DefaultHeal).',
      resetAll:
        'Reposição total: valores predefinidos repostos, efeitos predefinidos recriados e todos os tokens atualizados.',
    },
    oneClick: {
      title: 'Opções One-Click',
      none: 'Opções One-Click carregadas: nenhuma definição foi alterada.',
      applied: 'Opções One-Click aplicadas:',
    },
    fx: {
      unknownHeal:
        'Efeito de cura desconhecido "{name}". Use uma cor hex (p. ex. FDDC5C), um efeito incorporado como glow-holy, ou o nome ou id de um efeito personalizado de **!aura listfx**. Mantém-se "{current}".',
      unknownHurt:
        'Efeito de dano desconhecido "{name}". Use uma cor hex (p. ex. FF0000), um efeito incorporado como explode-blood, ou o nome ou id de um efeito personalizado de **!aura listfx**. Mantém-se "{current}".',
      missingHeal:
        'O efeito de cura "{name}" não foi encontrado. Corrija-o com **!aura heal <effect>** (veja **!aura listfx**); entretanto é reproduzido o efeito de cura predefinido.',
      missingHurt:
        'O efeito de dano "{name}" não foi encontrado. Corrija-o com **!aura hurt <effect>** (veja **!aura listfx**); entretanto é reproduzido o efeito de dano predefinido.',
      missingUseHeal:
        'O efeito de cura "{name}" de "{character}" não foi encontrado. Corrija o atributo USEHEAL dessa personagem; entretanto é reproduzido o efeito de cura predefinido.',
      missingUseBlood:
        'O efeito de dano "{name}" de "{character}" não foi encontrado. Corrija o atributo USEBLOOD dessa personagem; entretanto é reproduzido o efeito de dano predefinido.',
      recreating: 'A recriar os efeitos de dano e cura predefinidos.',
      list: {
        title: 'Efeitos de cura e dano',
        current: 'Agora: cura **{heal}**, dano **{hurt}**',
        colSet: 'Definir',
        colName: 'Efeito personalizado',
        colId: 'Id',
        empty: 'Ainda não há efeitos personalizados neste jogo (crie-os no menu Effects).',
        builtin: 'Os efeitos incorporados chamam-se tipo-cor, por exemplo glow-holy ou explode-blood.',
        types: 'Tipos: {list}',
        colours: 'Cores: {list}',
        howTo:
          'Defina um com **!aura heal <effect>** ou **!aura hurt <effect>**; uma cor hex de 6 dígitos muda antes a cor da explosão predefinida.',
      },
    },
    deathSaves: {
      enabled:
        'A integração de salvaguardas contra a morte está ativa. Os marcadores seguem agora automaticamente os campos vigiados.',
      disabled: 'A integração de salvaguardas contra a morte está desativada.',
      markerMissingDying:
        'O marcador de moribundo "{tag}" não é um marcador deste jogo, por isso não será mostrado. Execute **!aura deathsaves markers** para ver as etiquetas corretas e depois **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'O marcador de estável "{tag}" não é um marcador deste jogo, por isso não será mostrado. Execute **!aura deathsaves markers** para ver as etiquetas corretas e depois **!aura deathsaves stablemarker <tag>**.',
      isOff:
        'A integração de salvaguardas contra a morte está desativada. Ative-a primeiro com **!aura deathsaves on**.',
      handledBy:
        'As salvaguardas contra a morte são tratadas por {owner}, não pelo HealthColors. Altere isto com **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Selecione tokens e depois execute **!aura deathsaves sync**.',
      syncQueued:
        'Sincronização das salvaguardas contra a morte agendada para {synced} personagem(ns) de jogador. Ignorados {npcs} PNJ e {unlinked} seleção(ões) não ligada(s) ou em falta.',
      successSet: 'Campo(s) de sucesso das salvaguardas definido(s) como "{fields}".',
      failureSet: 'Campo(s) de falha das salvaguardas definido(s) como "{fields}".',
      dyingDisabled: 'Marcador de moribundo desativado.',
      stableDisabled: 'Marcador de estável desativado.',
      dyingSet: 'Marcador de moribundo definido como "{tag}".',
      stableSet: 'Marcador de estável definido como "{tag}".',
      dyingSetMissing:
        'Marcador de moribundo definido como "{tag}", mas não é um marcador deste jogo e não será mostrado. Execute **!aura deathsaves markers** para encontrar a etiqueta exata (os marcadores personalizados têm a forma Name::id).',
      stableSetMissing:
        'Marcador de estável definido como "{tag}", mas não é um marcador deste jogo e não será mostrado. Execute **!aura deathsaves markers** para encontrar a etiqueta exata (os marcadores personalizados têm a forma Name::id).',
      usage:
        'Salvaguardas contra a morte: use on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync ou debug.',
      markers: {
        title: 'Marcadores da campanha',
        intro: 'Use os botões para definir o marcador de **moribundo** ou **estável**.',
        colMarker: 'Marcador',
        colButtons: 'Definir como',
        colTag: 'Etiqueta',
        empty: 'Não foram encontrados marcadores da campanha.',
        noImage: '(nenhum)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: as salvaguardas contra a morte não estão guardadas como atributos legacy (uma ficha Beacon, como D&D 2024).',
        'O HealthColors lê-as através da API sheet-item, que só devolve valores **em tempo real** no **Mod Script Sandbox v{version}** ou posterior.',
      ],
      beaconOld: [
        'Este jogo usa o **Mod Script Sandbox {sandbox}**, por isso as leituras devolvem os valores predefinidos da ficha (muitas vezes tudo 0) e os marcadores NÃO vão seguir a ficha.',
        'Mude em Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** e depois Restart. O banner de arranque da consola da API deverá então mostrar **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Esta sandbox não indicou a sua versão, por isso verifique o banner de arranque da consola da API:',
        '**Sandbox [v1.0 …]**: as leituras devolvem os valores predefinidos da ficha (muitas vezes tudo 0) e os marcadores NÃO vão seguir a ficha. Mude em Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** e depois Restart.',
        '**Sandbox [v1.5 …]**: está tudo pronto; ignore este aviso.',
      ],
      beaconOnce:
        'Mostrado uma vez por cada arranque da sandbox. **!aura deathsaves debug** mostra estes detalhes para cada token.',
      unknown: 'desconhecida',
    },
    debug: {
      title: 'Depuração das salvaguardas contra a morte',
      selectForDebug: 'Selecione um token e depois execute **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Personagem',
      isPlayer: 'Personagem de jogador',
      bar: 'Barra de saúde',
      barValue: '{bar}: valor "{value}", máximo "{max}"',
      on: 'Integração de salvaguardas contra a morte ativa',
      successFields: 'Campos de sucesso',
      failureFields: 'Campos de falha',
      resolved: 'Valores lidos',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API sheet-item (getSheetItem)',
      available: 'disponível',
      notAvailable: 'indisponível',
      legacy: 'Atributos legacy',
      legacyValue: '{total} no total; campos vigiados guardados como atributos legacy: {hits}/{watched}',
      markersNow: 'Marcadores atuais',
      beaconOld:
        'Nesta ficha (Beacon) as salvaguardas contra a morte não são atributos legacy e este jogo usa o Mod Script Sandbox {sandbox}. A leitura em tempo real precisa da v{version}: na v1.0 os valores são lidos como predefinições da ficha e os marcadores não vão seguir a ficha.',
      beaconUnknown:
        'Nesta ficha (Beacon) as salvaguardas contra a morte não são atributos legacy. A leitura em tempo real precisa do Mod Script Sandbox v{version}; esta sandbox não indicou a sua versão, por isso verifique o banner de arranque da consola da API.',
      beaconOk:
        'Nesta ficha (Beacon) as salvaguardas contra a morte não são atributos legacy; são lidas em tempo real através da API sheet-item.',
      attrs: {
        selectFirst: 'Selecione um token e depois execute **!aura deathsaves attrs [filter]**.',
        notLinked: 'O token selecionado não está ligado a uma personagem.',
        none: 'Não há atributos legacy em "{character}" que correspondam a "{filter}". As fichas Beacon (como D&D 2024) guardam muitos campos fora dos atributos legacy, por isso não aparecem aqui.',
        header: '{character}: {count} atributo(s) correspondente(s) a "{filter}"',
      },
      watch: {
        selectFirst: 'Selecione tokens e depois execute **!aura deathsaves watch** (ou watch reset ou watch off).',
        noFields: 'Não há campos de salvaguardas para vigiar. Defina primeiro os campos de sucesso e de falha.',
        disabled: 'Vigilância em tempo real das salvaguardas desativada para {character}.',
        enabled: '{character}: vigilância em tempo real ativa; valores iniciais registados ({summary}).',
        reset: '{character}: valores iniciais registados novamente ({summary}).',
        noChange: '{character}: vigilância em tempo real ativa, nada mudou ({summary}).',
        statusTitle: 'Vigilância das salvaguardas',
        configured: 'Campos vigiados',
        active: 'Personagens vigiadas',
        noneActive: 'Nenhuma personagem está a ser vigiada.',
        newValue: '{field}: novo valor "{value}"',
        registered: '{field}: agora presente como "{value}"',
        gone: '{field}: já não está presente',
        cleared: '{field}: valor apagado (era "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, das mensagens e do folheto de ajuda.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de arranque ao carregar',
        desc: 'Sussurrar ao Mestre um pequeno cartão com os botões Menu e Ajuda sempre que a sandbox da API inicia.',
      },
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Ajuda e referência',
      overview: {
        heading: 'Visão geral',
        body: 'O HealthColors colore cada token conforme a sua saúde, para que todos vejam num relance quão ferido está. No **modo aura** desenha um anel de saúde com a Aura 1; no **modo tonalidade** tinge o token inteiro. As cores passam de saudável a ferido ao longo da paleta escolhida, ficam pretas a 0 PV e azuis acima dos PV máximos. Escreva **!aura** para o menu de definições. Este folheto é só para o Mestre e é recriado sempre que o script carrega ou uma definição muda.',
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'O que faz',
        sections: {
          general: 'Geral',
          owners: 'Quem trata de quê (partilhado com o DeathTracker)',
          health: 'Acompanhamento da saúde',
          aura: 'Anel de saúde da Aura 1 (modo aura)',
          reference: 'Valores de referência (não aplicados aos tokens)',
          names: 'Placas de nome',
          fx: 'Efeitos e som',
          deathSaves: 'Integração de salvaguardas contra a morte (opcional, só PJ)',
        },
        menu: 'Abre o menu de definições do Mestre.',
        settings: 'Publica no chat do jogo uma cópia só de leitura das definições.',
        handout: 'Recria este folheto de ajuda.',
        onOff:
          'Liga ou desliga o HealthColors em todo o jogo. Desligar retira a sua aura ou tonalidade de todos os tokens; ligar repõe as cores de saúde.',
        forceall:
          'Volta a colorir todos os tokens da camada Objects. Com o HealthColors desligado, retira-lhes antes as suas cores.',
        update: 'Volta a colorir só os tokens selecionados.',
        reset: 'Repõe todas as definições nos valores predefinidos.',
        resetAll: 'Repõe as predefinições, recria os efeitos predefinidos e atualiza todos os tokens.',
        set: 'Altera uma definição, como language ou showReadyMessage.',
        ownerDeathSaves:
          'Quem acompanha as salvaguardas contra a morte e coloca os marcadores de moribundo, estável e morto.',
        ownerColours: 'Quem colore os tokens conforme a saúde (aura ou tonalidade).',
        ownerEffects: 'Quem reproduz os efeitos de dano e cura.',
        bar: 'Escolhe a barra do token que contém os PV. A barra 4 precisa de Maximum Token Bubbles/Bars definido como 4.',
        tint: 'Alterna entre o modo Aura 1 e o modo tonalidade.',
        palette: 'Escolhe a paleta de cores de saúde.',
        perc: 'Percentagem de PV igual ou inferior à qual a cor aparece: 0 = nunca, 100 = sempre.',
        pcNpc: 'Acompanha a saúde nos tokens de personagens de jogador ou de PNJ.',
        dead: 'Adiciona o marcador de morto (X vermelho) a PNJ ou PJ a 0 PV.',
        oneoff: 'Acompanha também tokens não ligados a uma personagem.',
        size: 'Raio do anel em unidades da página (normalmente pés) para lá da borda do token. Predefinição 0.35.',
        a1shape:
          'Forma do anel: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border ou Hex Border.',
        opacity: 'Opacidade do anel em percentagem. 100 = sólido.',
        lock: 'Impede (ou permite) que os jogadores que controlam o token editem a Aura 1.',
        a1tint: 'Referência da cor da Aura 1 (o modo aura colore o anel conforme a saúde).',
        a2size: 'Referência do raio da Aura 2.',
        a2shape: 'Referência da forma da Aura 2 (qualquer uma das seis formas do Roll20).',
        a2tint: 'Referência da cor da Aura 2.',
        gmpc: 'O Mestre vê as placas de nome dos PJ: Sim = sempre, Não = nunca, Desligado = deixar a definição do Roll20.',
        gmnpc: 'O Mestre vê as placas de nome dos PNJ.',
        pcpc: 'Os jogadores veem as placas de nome dos PJ.',
        pcnpc: 'Os jogadores veem as placas de nome dos PNJ.',
        fx: 'Liga ou desliga os efeitos de partículas de cura e dano.',
        heal: 'Efeito de cura: uma cor hex, um efeito incorporado (glow-holy), o nome ou id de um efeito personalizado, ou default.',
        hurt: 'Efeito de dano: os mesmos tipos que a cura (p. ex. explode-blood).',
        listfx: 'Lista os efeitos personalizados com botões Cura e Dano, mais os nomes dos efeitos incorporados.',
        resetFx: 'Recria os efeitos personalizados -DefaultHeal e -DefaultHurt.',
        deadfx: 'Faixa(s) do Jukebox a tocar quando um token morre (separe com vírgulas para uma aleatória), ou None.',
        dsOnOff: 'Liga ou desliga a integração de salvaguardas contra a morte.',
        dsSuccess: 'Nome(s) do(s) campo(s) de sucesso.',
        dsFailure: 'Nome(s) do(s) campo(s) de falha.',
        dsDying: 'Marcador de um PJ moribundo (predefinição skull).',
        dsStable: 'Marcador de um PJ estável (predefinição green).',
        dsMarkers: 'Lista as etiquetas dos marcadores de estado do jogo.',
        dsSync: 'Verifica de novo agora os marcadores das salvaguardas dos tokens selecionados.',
        dsDebug: 'Relatório de diagnóstico dos tokens selecionados.',
        dsWatch: 'Vigilância de depuração dos campos vigiados.',
        dsWatchStatus: 'Depuração: mostra os campos e as personagens vigiadas.',
        dsAttrs: 'Depuração: lista os atributos legacy da personagem selecionada.',
      },
      shapes: {
        heading: 'Formas e aspeto da aura',
        intro: 'No modo aura, o HealthColors gere a Aura 1 em cada token colorido e define:',
        colSetting: 'Definição',
        colCommand: 'Comando',
        colDesc: 'O que faz',
        radius: 'Raio',
        radiusDesc: 'Unidades da página para lá da borda do token (pés numa grelha padrão de 5 ft).',
        shape: 'Forma',
        shapeDesc:
          '**Auto** = Hex em páginas com grelha hexagonal quando o raio é pelo menos uma célula, caso contrário Circle. **Auto Border** = as versões em contorno. **Keep** = nunca altera a forma do token. Ou escolha Circle, Square, Hex, Circle Border, Square Border ou Hex Border. As formas Border desenham um contorno sem sombrear o token. As formas de duas palavras podem ser escritas com ou sem espaço.',
        opacity: 'Opacidade',
        opacityDesc: 'Abaixo de 100, o mapa vê-se através do anel.',
        lock: 'Bloqueio de jogadores',
        lockDesc: 'Impede que os jogadores que controlam o token editem a Aura 1 enquanto o HealthColors a gere.',
        after:
          'Alterar qualquer um destes atualiza logo todos os tokens. No modo aura, as alterações manuais à Aura 1 são revertidas quando os PV mudam ou o token é guardado (use a forma **Keep** para gerir as formas manualmente). Mudar para o modo tonalidade limpa a Aura 1, repõe a sua forma em Circle (exceto com Keep) e volta a deixar os jogadores editá-la. O HealthColors nunca mexe na Aura 2. Mudar para o modo aura limpa a tonalidade que o HealthColors tinha aplicado; depois disso, não mexe na tonalidade do token, pelo que uma tonalidade aplicada por si ou por outro Mod se mantém.',
      },
      palettes: {
        heading: 'Paletas de cores',
        intro:
          'Escolha com **!aura palette <name>**; todos os tokens são atualizados de imediato. As cores passam suavemente de Alto (100 % PV) por Médio (50 %) até Baixo (logo acima de 0).',
        colPalette: 'Paleta',
        colHigh: 'Alto (100 %)',
        colMid: 'Médio (50 %)',
        colLow: 'Baixo (perto de 0)',
        colDead: 'Morto (0 PV)',
        inUse: '(em uso)',
        above: 'Acima dos PV máximos (PV temporários) a cor é sempre azul:',
      },
      attributes: {
        heading: 'Referência de atributos',
        intro:
          'O HealthColors adiciona estes atributos a uma personagem na primeira vez que a processa (USECOLOR como **YES**, os outros como **DEFAULT**). Edite-os no separador Attributes and Abilities para que uma personagem seja diferente das definições globais.',
        colAttribute: 'Atributo',
        colControls: 'Controla',
        colValues: 'Valores',
        useColor: 'Cor de saúde',
        useColorValues: 'YES = colorir esta personagem conforme a saúde · NO = nunca colorir os seus tokens.',
        useBlood: 'Efeito de dano',
        useBloodValues:
          'DEFAULT = efeito de dano global · OFF ou NO = nenhum efeito do HealthColors para esta personagem · uma cor hex · um ou mais nomes de efeitos (incorporados ou personalizados), separados por vírgulas.',
        useHeal: 'Efeito de cura',
        useHealValues:
          'DEFAULT = efeito de cura global · OFF ou NO = nenhum efeito de cura para esta personagem · uma cor hex · um ou mais nomes de efeitos, separados por vírgulas.',
        after:
          'Uma lista como splatter-blood, Bone Shards reproduz todas as entradas. Um efeito personalizado que já não existe é substituído pelo efeito predefinido, e o Mestre é avisado uma vez.',
      },
      integrations: {
        heading: 'Integrações opcionais',
        detected: '(detetado)',
        notInstalled: '(não instalado)',
        on: '(ligado)',
        off: '(desligado)',
        deathSaves: 'Integração de salvaguardas contra a morte',
        deathSavesBody:
          'Desligada por predefinição; ative-a com **!aura deathsaves on**. Para personagens de jogador a 0 PV mostra **moribundo** (predefinição skull), **estável** após 3 sucessos (predefinição green) e **morto** após 3 falhas (X vermelho), seguindo automaticamente os campos de salvaguardas vigiados. Os PNJ mantêm o marcador de morto simples. Regras por ordem: 3 ou mais falhas = morto, senão 3 ou mais sucessos = estável, senão moribundo. Curar acima de 0 PV remove os marcadores.',
        deathSavesFields:
          'Campos vigiados: sucesso {success}, falha {failure}. Para um marcador personalizado como Unconscious, obtenha a etiqueta exata em **!aura deathsaves markers**. As fichas D&D 2024 (Beacon) precisam do Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Este jogo: {sandbox}.',
        tokenMod:
          'Quando o TokenMod está instalado, o HealthColors ouve as suas alterações aos tokens, por isso os PV definidos com !token-mod atualizam cores, marcadores e efeitos como uma edição manual.',
        smartAoe:
          'Quando o SmartAoE está instalado, o HealthColors ouve as suas alterações aos tokens, por isso o dano e a cura em área voltam a colorir os tokens e atualizam os marcadores de morto. Se uma AoE tiver um zeroHPmarker definido, é usado o marcador do SmartAoE: o HealthColors não adiciona marcador de morto (nem de moribundo) a um token a 0 PV que já tenha um marcador de 0 PV do SmartAoE. O som de morte continua a tocar.',
        deathTracker:
          'O HealthColors e o DeathTracker 1.0 ou posterior podem ambos acompanhar as salvaguardas contra a morte com os marcadores de moribundo, estável e morto, colorir os tokens conforme a saúde e reproduzir efeitos de dano e cura. Quem trata de quê, no menu, escolhe HealthColors, DeathTracker ou Desligado para cada um, e as definições do DeathTracker mostram a mesma escolha: alterá-la em qualquer dos Mods altera-a em ambos. Inicialmente, o DeathTracker trata das salvaguardas e o HealthColors das cores e dos efeitos; sem o DeathTracker, o HealthColors trata dos três. O som de morte e as placas de nome são sempre do HealthColors, e o marcador de ensanguentado (bloodied) sempre do DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr e outros scripts de atributos',
        attributeScriptsBody:
          'Os scripts que alteram o atributo de PV em vez da barra do token são detetados pelo ouvinte de atributos; não é preciso configurar nada.',
        oneClick: 'Opções de instalação One-Click',
        oneClickBody:
          'Todas as definições podem ser fixadas antecipadamente na janela de instalação One-Click. Os valores são aplicados no primeiro arranque e sempre que a janela é guardada; as alterações feitas no jogo com !aura mantêm-se entre gravações.',
        api: 'API do script',
        apiBody:
          'Outros scripts podem pedir ao HealthColors que volte a colorir um token com HealthColors.update(token, prev), em que prev são os valores anteriores do token (ou nada).',
      },
      tips: {
        heading: 'Dicas e resolução de problemas',
        items: [
          '**Visibilidade da aura:** o raio do anel é em unidades da página a partir da borda do token. O valor predefinido 0.35 pode parecer discreto; aumente-o (p. ex. 3) ou use uma forma Border para um anel mais marcado.',
          '**Alterações manuais:** no modo aura, as alterações manuais à cor, ao raio ou à forma da Aura 1 são revertidas quando os PV mudam ou o token é guardado. Use a forma Keep para gerir as formas manualmente, ou o modo tonalidade para deixar a Aura 1 livre.',
          '**Forma Auto:** Auto usa Hex em páginas com grelha hexagonal (vertical ou horizontal) quando o raio é pelo menos uma célula (p. ex. 5 ft), e Circle nos outros casos. O Roll20 desenha auras hexagonais e quadradas em células inteiras, por isso um raio pequeno mostra pouco ou nada com essas formas.',
          '**Atualizado a partir da 2.3 ou anterior:** se a forma da Aura 1 mostrar Keep, o antigo Circle predefinido foi trocado para que as formas existentes não mudassem. Escolha Auto ou outra forma para o HealthColors a gerir.',
          '**Mudanças de paleta:** alterar a paleta, o raio, a forma, a opacidade ou o bloqueio de jogadores atualiza logo todos os tokens.',
          '**Tokens avulsos:** ative Acompanhar tokens não ligados para colorir tokens não ligados a uma personagem.',
          '**PV máximos em falta:** um token sem máximo na barra de saúde fica sem cor até ser definido um máximo.',
          '**Barra 4:** a barra 4 só funciona quando Game Settings → Maximum Token Bubbles/Bars está definido como 4.',
          '**"Efeito … não foi encontrado":** um efeito personalizado que escolheu (cura ou dano global, ou USEBLOOD ou USEHEAL de uma personagem) já não existe. Execute !aura listfx e escolha um efeito válido; entretanto é reproduzida a explosão predefinida.',
          '**As cores dos efeitos parecem erradas:** algumas combinações de sandbox e navegador desenham as cores dos efeitos com pouca precisão. O HealthColors atualiza os seus efeitos predefinidos e gera-os por id para manter as cores estáveis; !aura reset-fx recria-os.',
          '**Os marcadores das salvaguardas não atualizam:** nas fichas D&D 2024 mude o jogo para o Mod Script Sandbox v1.5. Use !aura deathsaves debug no token e !aura deathsaves sync para verificar de novo.',
          '**Este folheto:** é recriado quando o script carrega e após cada alteração de definições. Execute !aura handout se desaparecer.',
        ],
      },
      current: {
        heading: 'Definições atuais',
        colSetting: 'Definição',
        colValue: 'Valor',
        enabled: 'Ativo',
        healthBar: 'Barra de saúde',
        mode: 'Modo',
        palette: 'Paleta',
        perc: 'Mostrar a PV % ou menos (PJ / PNJ)',
        track: 'Acompanhar PJ / PNJ',
        dead: 'Marcador de morto em PJ / PNJ',
        radius: 'Raio da Aura 1 (unidades)',
        shape: 'Forma da Aura 1',
        opacity: 'Opacidade da Aura 1 %',
        lock: 'Bloquear Aura 1 (jogadores)',
        oneOff: 'Acompanhar tokens não ligados',
        fx: 'Efeitos de cura / dano',
        deathSound: 'Som de morte',
        deathSaves: 'Integração de salvaguardas contra a morte',
        language: 'Idioma',
        showReady: 'Mensagem de arranque ao carregar',
      },
      languages: {
        heading: 'Idiomas',
        body: 'O HealthColors fala estes idiomas. O menu, as mensagens e este folheto usam o escolhido com **!aura set language <code>** ou com a opção One-Click Language.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Créditos',
        body: 'Autor original DXWarlock · edição 1.7.1 por Surok · versão 2 por MidNiteShadow7.',
        maintainer: 'Mantido por',
      },
    },
  };

  // HealthColors text in Brazilian Portuguese.

  var localePtBR = {
    common: {
      yes: 'Sim',
      no: 'Não',
      off: 'Desativado',
      none: 'nenhum',
      on: 'ativado',
      unnamedToken: '(token sem nome)',
      unnamed: '(sem nome)',
      any: '(qualquer)',
      missing: '(ausente)',
      notFound: '(não encontrado)',
      noneConfigured: '(nenhum configurado)',
      characterNotFound: '(personagem não encontrado)',
      unknownCharacter: 'Personagem desconhecido ({id})',
      fields: '{count} campos',
      tint: 'Tonalidade',
      aura1: 'Aura 1',
      redX: 'X vermelho',
    },
    welcome: {
      body: 'O **HealthColors {version}** está pronto. Ele colore os tokens de acordo com a saúde conforme os PV mudam. Abra o menu para escolher a barra de saúde, a aura ou a tonalidade e quem cuida do quê com o DeathTracker.',
    },
    ready: {
      body: 'O **HealthColors {version}** está pronto.',
      hint: 'Para ver um pequeno cartão de inicialização toda vez que a sandbox da API iniciar, ative "{setting}" no menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      hideReady: 'Ocultar ao iniciar',
      refreshAll: 'Atualizar todos',
      updateSelected: 'Atualizar selecionados',
      postSettings: 'Postar configurações',
      openHelp: 'Abrir ajuda',
      rebuildHelp: 'Recriar ajuda',
      listFx: 'Listar efeitos',
      syncSelected: 'Sincronizar selecionados',
      markers: 'Marcadores',
      heal: 'Cura',
      hurt: 'Dano',
      dying: 'Morrendo',
      stable: 'Estável',
      open: 'Abrir',
    },
    tips: {
      updateSelected: 'Colorir de novo os tokens selecionados agora',
      refreshAll: 'Colorir de novo todos os tokens da página',
      postSettings: 'Postar no chat do jogo uma cópia somente leitura destas configurações',
      tint: 'Alternar entre o anel da Aura 1 e a tonalidade do token',
      perc: '0 = nunca, 100 = sempre',
      names: 'Sim = sempre mostrar, Não = sempre ocultar, Desativado = manter a configuração do token',
    },
    prompts: {
      healthBar: 'Barra de saúde',
      palette: 'Paleta',
      pcPercent: 'Porcentagem de PJ',
      npcPercent: 'Porcentagem de PdM',
      setting: 'Configuração',
      radius: 'Raio em unidades da página',
      shape: 'Forma',
      opacity: 'Opacidade % (1-100)',
      healFx: 'Efeito de cura (cor hex ou nome do efeito ou default)',
      hurtFx: 'Efeito de dano (cor hex ou nome do efeito ou default)',
      deathSound: 'Faixa do Jukebox ou None',
      successFields: 'Campos de sucesso separados por vírgulas',
      failureFields: 'Campos de falha separados por vírgulas',
      dyingMarker: 'Marcador de morrendo',
      stableMarker: 'Marcador de estável',
      colour: 'Cor (hex de 6 dígitos)',
      language: 'Idioma',
      ownerDeathSaves: 'Testes contra a morte e marcadores com 0 PV',
      ownerColours: 'Cores de saúde',
      ownerEffects: 'Efeitos de dano e cura',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Configurações do HealthColors',
      sections: {
        owners: 'Quem cuida do quê',
        general: 'Geral',
        tracking: 'Acompanhamento e marcadores',
        names: 'Placas de nome',
        aura: 'Anel da Aura 1',
        fx: 'Efeitos e som',
        deathSaves: 'Integração de testes contra a morte',
        reference: 'Valores de referência (não aplicados)',
      },
      rows: {
        enabled: 'Ativado',
        healthBar: 'Barra de saúde',
        colourWith: 'Colorir com',
        palette: 'Paleta',
        showAtOrBelow: 'Mostrar com PV % ou menos',
        percValue: 'PJ {pc} / PdM {npc}',
        oneOff: 'Acompanhar tokens não vinculados',
        trackPcNpc: 'Acompanhar PJ / PdM',
        deadPcNpc: 'Marcador de morto PJ / PdM',
        pcs: 'PJ',
        npcs: 'PdM',
        gmSees: 'O Mestre vê',
        playersSee: 'Os jogadores veem',
        radius: 'Raio (unidades)',
        shape: 'Forma',
        opacity: 'Opacidade %',
        lock: 'Bloquear para jogadores',
        fx: 'Efeitos de cura / dano',
        healFx: 'Efeito de cura',
        hurtFx: 'Efeito de dano',
        deathSound: 'Som de morte',
        fxList: 'Lista de efeitos',
        successFields: 'Campos de sucesso',
        failureFields: 'Campos de falha',
        dyingStable: 'Marcador de morrendo / estável',
        deadMarker: 'Marcador de morto',
        tools: 'Ferramentas',
        aura1Colour: 'Cor da Aura 1',
        aura2RadiusShape: 'Raio / forma da Aura 2',
        aura2Colour: 'Cor da Aura 2',
        language: 'Idioma',
        showReady: 'Mensagem de inicialização ao carregar',
      },
      notes: {
        ownersShared: 'Compartilhado com o DeathTracker: alterar aqui também altera lá.',
        ownersAlone:
          'O DeathTracker não está instalado, então o HealthColors cuida disso, a menos que esteja em Desativado.',
        tintOn: 'O modo tonalidade está ativado: estas opções valem quando você voltar para a Aura 1.',
        deathSavesElsewhere:
          'Os testes contra a morte e os marcadores com 0 PV são tratados por {owner}, então estas configurações não são usadas.',
        sandbox:
          'Fichas Beacon precisam do Mod Script Sandbox v{version} para sincronizar os testes contra a morte em tempo real (este jogo: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Testes contra a morte e marcadores com 0 PV',
        colours: 'Cores de saúde',
        effects: 'Efeitos de dano e cura',
      },
      off: 'Desativado',
      notInstalled: '{name} (não instalado)',
      usage: 'Use **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Você precisa ser o Mestre para usar este comando.',
      unknown: 'Opção desconhecida "{option}". Digite **!aura** para abrir o menu.',
      updating: 'Atualizando tokens…',
      barSet: 'Barra de saúde definida como {bar}. Atualizando todos os tokens…',
      barInvalid:
        'Barra inválida "{bar}". Use **!aura bar 1**, 2, 3 ou 4 (a barra 4 precisa de Maximum Token Bubbles/Bars definido como 4).',
      handoutRebuilt: 'Folheto de ajuda recriado.',
      handoutFailed: 'Não foi possível criar o folheto de ajuda. Veja o console da API.',
      stateReset: 'Todas as configurações voltaram ao padrão.',
      notToken: 'Um script pediu ao HealthColors para atualizar algo que não é um token.',
      setUsage: 'Use **!aura set <setting> <value>**. Configurações: {settings}.',
      setUnknown: 'Configuração desconhecida "{setting}".',
      setDone: '{setting} agora é {value}.',
      setInvalid: 'Não é possível definir {setting} como "{value}". Use: {allowed}. Continua sendo {current}.',
      languageSet: 'O HealthColors agora fala {language}.',
      languageUnknown: 'Idioma desconhecido "{language}". Use um destes códigos: {codes}.',
    },
    refresh: {
      start: 'Atualizando {count} tokens…',
      done: 'Atualização dos tokens concluída.',
      selectFirst:
        'Selecione um ou mais tokens primeiro e depois clique em **Atualizar selecionados** (ou execute **!aura update**).',
      updated: '{count} token(s) atualizado(s):',
    },
    install: {
      creatingHurt: 'Criando o efeito de dano padrão (-DefaultHurt).',
      creatingHeal: 'Criando o efeito de cura padrão (-DefaultHeal).',
      resetAll: 'Redefinição completa: padrões restaurados, efeitos padrão recriados e todos os tokens atualizados.',
    },
    oneClick: {
      title: 'Opções One-Click',
      none: 'Opções One-Click carregadas: nenhuma configuração foi alterada.',
      applied: 'Opções One-Click aplicadas:',
    },
    fx: {
      unknownHeal:
        'Efeito de cura desconhecido "{name}". Use uma cor hex (ex.: FDDC5C), um efeito embutido como glow-holy, ou o nome ou id de um efeito personalizado de **!aura listfx**. Mantendo "{current}".',
      unknownHurt:
        'Efeito de dano desconhecido "{name}". Use uma cor hex (ex.: FF0000), um efeito embutido como explode-blood, ou o nome ou id de um efeito personalizado de **!aura listfx**. Mantendo "{current}".',
      missingHeal:
        'O efeito de cura "{name}" não foi encontrado. Corrija com **!aura heal <effect>** (veja **!aura listfx**); enquanto isso, o efeito de cura padrão é usado.',
      missingHurt:
        'O efeito de dano "{name}" não foi encontrado. Corrija com **!aura hurt <effect>** (veja **!aura listfx**); enquanto isso, o efeito de dano padrão é usado.',
      missingUseHeal:
        'O efeito de cura "{name}" de "{character}" não foi encontrado. Corrija o atributo USEHEAL desse personagem; enquanto isso, o efeito de cura padrão é usado.',
      missingUseBlood:
        'O efeito de dano "{name}" de "{character}" não foi encontrado. Corrija o atributo USEBLOOD desse personagem; enquanto isso, o efeito de dano padrão é usado.',
      recreating: 'Recriando os efeitos de dano e cura padrão.',
      list: {
        title: 'Efeitos de cura e dano',
        current: 'Agora: cura **{heal}**, dano **{hurt}**',
        colSet: 'Definir',
        colName: 'Efeito personalizado',
        colId: 'Id',
        empty: 'Ainda não há efeitos personalizados neste jogo (crie-os no menu Effects).',
        builtin: 'Os efeitos embutidos se chamam tipo-cor, por exemplo glow-holy ou explode-blood.',
        types: 'Tipos: {list}',
        colours: 'Cores: {list}',
        howTo:
          'Defina um com **!aura heal <effect>** ou **!aura hurt <effect>**; uma cor hex de 6 dígitos muda, em vez disso, a cor da explosão padrão.',
      },
    },
    deathSaves: {
      enabled:
        'A integração de testes contra a morte está ativada. Os marcadores agora acompanham automaticamente os campos monitorados.',
      disabled: 'A integração de testes contra a morte está desativada.',
      markerMissingDying:
        'O marcador de morrendo "{tag}" não é um marcador deste jogo, então não vai aparecer. Execute **!aura deathsaves markers** para ver as tags certas e depois **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'O marcador de estável "{tag}" não é um marcador deste jogo, então não vai aparecer. Execute **!aura deathsaves markers** para ver as tags certas e depois **!aura deathsaves stablemarker <tag>**.',
      isOff: 'A integração de testes contra a morte está desativada. Ative-a primeiro com **!aura deathsaves on**.',
      handledBy:
        'Os testes contra a morte são tratados por {owner}, não pelo HealthColors. Altere com **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Selecione tokens e depois execute **!aura deathsaves sync**.',
      syncQueued:
        'Sincronização dos testes contra a morte agendada para {synced} personagem(ns) de jogador. Ignorados {npcs} PdM e {unlinked} seleção(ões) não vinculada(s) ou ausente(s).',
      successSet: 'Campo(s) de sucesso dos testes contra a morte definido(s) como "{fields}".',
      failureSet: 'Campo(s) de falha dos testes contra a morte definido(s) como "{fields}".',
      dyingDisabled: 'Marcador de morrendo desativado.',
      stableDisabled: 'Marcador de estável desativado.',
      dyingSet: 'Marcador de morrendo definido como "{tag}".',
      stableSet: 'Marcador de estável definido como "{tag}".',
      dyingSetMissing:
        'Marcador de morrendo definido como "{tag}", mas não é um marcador deste jogo e não vai aparecer. Execute **!aura deathsaves markers** para encontrar a tag exata (marcadores personalizados têm a forma Name::id).',
      stableSetMissing:
        'Marcador de estável definido como "{tag}", mas não é um marcador deste jogo e não vai aparecer. Execute **!aura deathsaves markers** para encontrar a tag exata (marcadores personalizados têm a forma Name::id).',
      usage:
        'Testes contra a morte: use on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync ou debug.',
      markers: {
        title: 'Marcadores da campanha',
        intro: 'Use os botões para definir o marcador de **morrendo** ou **estável**.',
        colMarker: 'Marcador',
        colButtons: 'Definir como',
        colTag: 'Tag',
        empty: 'Nenhum marcador da campanha encontrado.',
        noImage: '(nenhum)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: os testes contra a morte não são salvos como atributos legados (uma ficha Beacon, como D&D 2024).',
        'O HealthColors os lê pela API sheet-item, que só retorna valores **em tempo real** no **Mod Script Sandbox v{version}** ou posterior.',
      ],
      beaconOld: [
        'Este jogo roda no **Mod Script Sandbox {sandbox}**, então as leituras retornam os valores padrão da ficha (muitas vezes tudo 0) e os marcadores NÃO vão acompanhar a ficha.',
        'Mude em Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** e depois Restart. O banner de inicialização do console da API deve então mostrar **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Esta sandbox não informou a versão, então confira o banner de inicialização do console da API:',
        '**Sandbox [v1.0 …]**: as leituras retornam os valores padrão da ficha (muitas vezes tudo 0) e os marcadores NÃO vão acompanhar a ficha. Mude em Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** e depois Restart.',
        '**Sandbox [v1.5 …]**: está tudo certo; ignore este aviso.',
      ],
      beaconOnce:
        'Mostrado uma vez a cada inicialização da sandbox. **!aura deathsaves debug** mostra esses detalhes para cada token.',
      unknown: 'desconhecida',
    },
    debug: {
      title: 'Depuração dos testes contra a morte',
      selectForDebug: 'Selecione um token e depois execute **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Personagem',
      isPlayer: 'Personagem de jogador',
      bar: 'Barra de saúde',
      barValue: '{bar}: valor "{value}", máximo "{max}"',
      on: 'Integração de testes contra a morte ativada',
      successFields: 'Campos de sucesso',
      failureFields: 'Campos de falha',
      resolved: 'Valores lidos',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API sheet-item (getSheetItem)',
      available: 'disponível',
      notAvailable: 'indisponível',
      legacy: 'Atributos legados',
      legacyValue: '{total} no total; campos monitorados salvos como atributos legados: {hits}/{watched}',
      markersNow: 'Marcadores atuais',
      beaconOld:
        'Nesta ficha (Beacon) os testes contra a morte não são atributos legados e este jogo roda no Mod Script Sandbox {sandbox}. A leitura em tempo real precisa da v{version}: na v1.0 os valores são lidos como padrões da ficha e os marcadores não vão acompanhar a ficha.',
      beaconUnknown:
        'Nesta ficha (Beacon) os testes contra a morte não são atributos legados. A leitura em tempo real precisa do Mod Script Sandbox v{version}; esta sandbox não informou a versão, então confira o banner de inicialização do console da API.',
      beaconOk:
        'Nesta ficha (Beacon) os testes contra a morte não são atributos legados; eles são lidos em tempo real pela API sheet-item.',
      attrs: {
        selectFirst: 'Selecione um token e depois execute **!aura deathsaves attrs [filter]**.',
        notLinked: 'O token selecionado não está vinculado a um personagem.',
        none: 'Nenhum atributo legado em "{character}" corresponde a "{filter}". Fichas Beacon (como D&D 2024) guardam muitos campos fora dos atributos legados, então eles não aparecem aqui.',
        header: '{character}: {count} atributo(s) correspondente(s) a "{filter}"',
      },
      watch: {
        selectFirst: 'Selecione tokens e depois execute **!aura deathsaves watch** (ou watch reset ou watch off).',
        noFields:
          'Não há campos de testes contra a morte para monitorar. Defina primeiro os campos de sucesso e de falha.',
        disabled: 'Monitoramento em tempo real dos testes contra a morte desativado para {character}.',
        enabled: '{character}: monitoramento em tempo real ativado; valores iniciais registrados ({summary}).',
        reset: '{character}: valores iniciais registrados de novo ({summary}).',
        noChange: '{character}: monitoramento em tempo real ativado, nada mudou ({summary}).',
        statusTitle: 'Monitoramento dos testes contra a morte',
        configured: 'Campos monitorados',
        active: 'Personagens monitorados',
        noneActive: 'Nenhum personagem está sendo monitorado.',
        newValue: '{field}: novo valor "{value}"',
        registered: '{field}: agora presente como "{value}"',
        gone: '{field}: não está mais presente',
        cleared: '{field}: valor apagado (era "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, das mensagens e do folheto de ajuda.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de inicialização ao carregar',
        desc: 'Sussurrar ao Mestre um pequeno cartão com os botões Menu e Ajuda toda vez que a sandbox da API iniciar.',
      },
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Ajuda e referência',
      overview: {
        heading: 'Visão geral',
        body: 'O HealthColors colore cada token de acordo com a saúde, para que todos vejam num relance o quanto ele está ferido. No **modo aura** ele desenha um anel de saúde com a Aura 1; no **modo tonalidade** ele tinge o token inteiro. As cores vão de saudável a ferido ao longo da paleta escolhida, ficam pretas com 0 PV e azuis acima dos PV máximos. Digite **!aura** para o menu de configurações. Este folheto é só para o Mestre e é recriado toda vez que o script carrega ou uma configuração muda.',
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'O que faz',
        sections: {
          general: 'Geral',
          owners: 'Quem cuida do quê (compartilhado com o DeathTracker)',
          health: 'Acompanhamento de saúde',
          aura: 'Anel de saúde da Aura 1 (modo aura)',
          reference: 'Valores de referência (não aplicados aos tokens)',
          names: 'Placas de nome',
          fx: 'Efeitos e som',
          deathSaves: 'Integração de testes contra a morte (opcional, só PJ)',
        },
        menu: 'Abre o menu de configurações do Mestre.',
        settings: 'Posta no chat do jogo uma cópia somente leitura das configurações.',
        handout: 'Recria este folheto de ajuda.',
        onOff:
          'Liga ou desliga o HealthColors no jogo inteiro. Desligar tira a aura ou tonalidade dele de todos os tokens; ligar traz de volta as cores de saúde.',
        forceall:
          'Colore de novo todos os tokens da camada Objects. Com o HealthColors desligado, tira as cores dele dos tokens em vez disso.',
        update: 'Colore de novo só os tokens selecionados.',
        reset: 'Volta todas as configurações ao padrão.',
        resetAll: 'Restaura os padrões, recria os efeitos padrão e atualiza todos os tokens.',
        set: 'Altera uma configuração, como language ou showReadyMessage.',
        ownerDeathSaves: 'Quem acompanha os testes contra a morte e coloca os marcadores de morrendo, estável e morto.',
        ownerColours: 'Quem colore os tokens de acordo com a saúde (aura ou tonalidade).',
        ownerEffects: 'Quem reproduz os efeitos de dano e cura.',
        bar: 'Escolhe a barra do token que guarda os PV. A barra 4 precisa de Maximum Token Bubbles/Bars definido como 4.',
        tint: 'Alterna entre o modo Aura 1 e o modo tonalidade.',
        palette: 'Escolhe a paleta de cores de saúde.',
        perc: 'Porcentagem de PV igual ou abaixo da qual a cor aparece: 0 = nunca, 100 = sempre.',
        pcNpc: 'Acompanha a saúde nos tokens de personagens de jogador ou de PdM.',
        dead: 'Adiciona o marcador de morto (X vermelho) a PdM ou PJ com 0 PV.',
        oneoff: 'Também acompanha tokens não vinculados a um personagem.',
        size: 'Raio do anel em unidades da página (geralmente pés) além da borda do token. Padrão 0.35.',
        a1shape:
          'Forma do anel: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border ou Hex Border.',
        opacity: 'Opacidade do anel em porcentagem. 100 = sólido.',
        lock: 'Impede (ou permite) que os jogadores que controlam o token editem a Aura 1.',
        a1tint: 'Referência da cor da Aura 1 (o modo aura colore o anel de acordo com a saúde).',
        a2size: 'Referência do raio da Aura 2.',
        a2shape: 'Referência da forma da Aura 2 (qualquer uma das seis formas do Roll20).',
        a2tint: 'Referência da cor da Aura 2.',
        gmpc: 'O Mestre vê as placas de nome dos PJ: Sim = sempre, Não = nunca, Desativado = manter a configuração do Roll20.',
        gmnpc: 'O Mestre vê as placas de nome dos PdM.',
        pcpc: 'Os jogadores veem as placas de nome dos PJ.',
        pcnpc: 'Os jogadores veem as placas de nome dos PdM.',
        fx: 'Liga ou desliga os efeitos de partículas de cura e dano.',
        heal: 'Efeito de cura: uma cor hex, um efeito embutido (glow-holy), o nome ou id de um efeito personalizado, ou default.',
        hurt: 'Efeito de dano: os mesmos tipos da cura (ex.: explode-blood).',
        listfx: 'Lista os efeitos personalizados com botões Cura e Dano, além dos nomes dos efeitos embutidos.',
        resetFx: 'Recria os efeitos personalizados -DefaultHeal e -DefaultHurt.',
        deadfx: 'Faixa(s) do Jukebox a tocar quando um token morre (separe com vírgulas para uma aleatória), ou None.',
        dsOnOff: 'Liga ou desliga a integração de testes contra a morte.',
        dsSuccess: 'Nome(s) do(s) campo(s) de sucesso.',
        dsFailure: 'Nome(s) do(s) campo(s) de falha.',
        dsDying: 'Marcador de um PJ morrendo (padrão skull).',
        dsStable: 'Marcador de um PJ estável (padrão green).',
        dsMarkers: 'Lista as tags dos marcadores de status do jogo.',
        dsSync: 'Confere de novo agora os marcadores dos testes contra a morte dos tokens selecionados.',
        dsDebug: 'Relatório de diagnóstico dos tokens selecionados.',
        dsWatch: 'Observador de depuração para os campos monitorados.',
        dsWatchStatus: 'Depuração: mostra os campos e os personagens monitorados.',
        dsAttrs: 'Depuração: lista os atributos legados do personagem selecionado.',
      },
      shapes: {
        heading: 'Formas e aparência da aura',
        intro: 'No modo aura, o HealthColors controla a Aura 1 em todo token colorido e define:',
        colSetting: 'Configuração',
        colCommand: 'Comando',
        colDesc: 'O que faz',
        radius: 'Raio',
        radiusDesc: 'Unidades da página além da borda do token (pés numa grade padrão de 5 ft).',
        shape: 'Forma',
        shapeDesc:
          '**Auto** = Hex em páginas com grade hexagonal quando o raio tem pelo menos uma célula, senão Circle. **Auto Border** = as versões em contorno. **Keep** = nunca muda a forma do token. Ou escolha Circle, Square, Hex, Circle Border, Square Border ou Hex Border. As formas Border desenham um contorno sem sombrear o token. Formas de duas palavras podem ser digitadas com ou sem o espaço.',
        opacity: 'Opacidade',
        opacityDesc: 'Abaixo de 100, o mapa aparece através do anel.',
        lock: 'Bloqueio de jogadores',
        lockDesc: 'Impede que os jogadores que controlam o token editem a Aura 1 enquanto o HealthColors a controla.',
        after:
          'Alterar qualquer um destes atualiza todos os tokens na hora. No modo aura, mudanças manuais na Aura 1 são desfeitas quando os PV mudam ou o token é salvo (use a forma **Keep** para controlar as formas você mesmo). Mudar para o modo tonalidade limpa a Aura 1, volta a forma dela para Circle (a menos que seja Keep) e deixa os jogadores editá-la de novo. O HealthColors nunca mexe na Aura 2. Mudar para o modo aura limpa a tonalidade que o HealthColors tinha aplicado; depois disso ele não mexe na tonalidade do token, então uma tonalidade aplicada por você ou por outro Mod permanece.',
      },
      palettes: {
        heading: 'Paletas de cores',
        intro:
          'Escolha com **!aura palette <name>**; todos os tokens são atualizados na hora. As cores passam suavemente de Alto (100 % PV) por Médio (50 %) até Baixo (logo acima de 0).',
        colPalette: 'Paleta',
        colHigh: 'Alto (100 %)',
        colMid: 'Médio (50 %)',
        colLow: 'Baixo (perto de 0)',
        colDead: 'Morto (0 PV)',
        inUse: '(em uso)',
        above: 'Acima dos PV máximos (PV temporários) a cor é sempre azul:',
      },
      attributes: {
        heading: 'Referência de atributos',
        intro:
          'O HealthColors adiciona estes atributos a um personagem na primeira vez que o processa (USECOLOR como **YES**, os outros como **DEFAULT**). Edite-os na aba Attributes and Abilities para que um personagem seja diferente das configurações globais.',
        colAttribute: 'Atributo',
        colControls: 'Controla',
        colValues: 'Valores',
        useColor: 'Cor de saúde',
        useColorValues: 'YES = colorir este personagem de acordo com a saúde · NO = nunca colorir os tokens dele.',
        useBlood: 'Efeito de dano',
        useBloodValues:
          'DEFAULT = efeito de dano global · OFF ou NO = nenhum efeito do HealthColors para este personagem · uma cor hex · um ou mais nomes de efeitos (embutidos ou personalizados), separados por vírgulas.',
        useHeal: 'Efeito de cura',
        useHealValues:
          'DEFAULT = efeito de cura global · OFF ou NO = nenhum efeito de cura para este personagem · uma cor hex · um ou mais nomes de efeitos, separados por vírgulas.',
        after:
          'Uma lista como splatter-blood, Bone Shards reproduz todos os itens. Um efeito personalizado que não existe mais é trocado pelo efeito padrão, e o Mestre é avisado uma vez.',
      },
      integrations: {
        heading: 'Integrações opcionais',
        detected: '(detectado)',
        notInstalled: '(não instalado)',
        on: '(ativado)',
        off: '(desativado)',
        deathSaves: 'Integração de testes contra a morte',
        deathSavesBody:
          'Desativada por padrão; ative com **!aura deathsaves on**. Para personagens de jogador com 0 PV, mostra **morrendo** (padrão skull), **estável** após 3 sucessos (padrão green) e **morto** após 3 falhas (X vermelho), acompanhando automaticamente os campos de testes contra a morte monitorados. PdM mantêm o marcador de morto simples. Regras em ordem: 3 ou mais falhas = morto, senão 3 ou mais sucessos = estável, senão morrendo. Curar acima de 0 PV remove os marcadores.',
        deathSavesFields:
          'Campos monitorados: sucesso {success}, falha {failure}. Para um marcador personalizado como Unconscious, pegue a tag exata em **!aura deathsaves markers**. Fichas D&D 2024 (Beacon) precisam do Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Este jogo: {sandbox}.',
        tokenMod:
          'Quando o TokenMod está instalado, o HealthColors escuta as mudanças que ele faz nos tokens, então PV definidos com !token-mod atualizam cores, marcadores e efeitos como uma edição manual.',
        smartAoe:
          'Quando o SmartAoE está instalado, o HealthColors escuta as mudanças que ele faz nos tokens, então dano e cura em área colorem os tokens de novo e atualizam os marcadores de morto. Se uma AoE tiver um zeroHPmarker definido, o marcador do SmartAoE é usado: o HealthColors não adiciona marcador de morto (nem de morrendo) a um token com 0 PV que já tenha um marcador de 0 PV do SmartAoE. O som de morte continua tocando.',
        deathTracker:
          'O HealthColors e o DeathTracker 1.0 ou posterior podem ambos acompanhar os testes contra a morte com os marcadores de morrendo, estável e morto, colorir os tokens de acordo com a saúde e reproduzir efeitos de dano e cura. Quem cuida do quê, no menu, escolhe HealthColors, DeathTracker ou Desativado para cada um, e as configurações do DeathTracker mostram a mesma escolha: mudar em qualquer um dos Mods muda nos dois. No início, o DeathTracker cuida dos testes contra a morte e o HealthColors das cores e dos efeitos; sem o DeathTracker, o HealthColors cuida dos três. O som de morte e as placas de nome são sempre do HealthColors, e o marcador de sangrando (bloodied) sempre do DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr e outros scripts de atributos',
        attributeScriptsBody:
          'Scripts que mudam o atributo de PV em vez da barra do token são detectados pelo ouvinte de atributos; não é preciso configurar nada.',
        oneClick: 'Opções de instalação One-Click',
        oneClickBody:
          'Toda configuração pode ser definida antecipadamente na janela de instalação One-Click. Os valores são aplicados na primeira inicialização e sempre que a janela é salva; mudanças feitas no jogo com !aura são mantidas entre um salvamento e outro.',
        api: 'API do script',
        apiBody:
          'Outros scripts podem pedir ao HealthColors para colorir um token de novo com HealthColors.update(token, prev), em que prev são os valores anteriores do token (ou nada).',
      },
      tips: {
        heading: 'Dicas e solução de problemas',
        items: [
          '**Visibilidade da aura:** o raio do anel é em unidades da página a partir da borda do token. O padrão 0.35 pode parecer discreto; aumente (ex.: 3) ou use uma forma Border para um anel mais forte.',
          '**Mudanças manuais:** no modo aura, mudanças manuais na cor, no raio ou na forma da Aura 1 são desfeitas quando os PV mudam ou o token é salvo. Use a forma Keep para controlar as formas você mesmo, ou o modo tonalidade para deixar a Aura 1 livre.',
          '**Forma Auto:** Auto usa Hex em páginas com grade hexagonal (vertical ou horizontal) quando o raio tem pelo menos uma célula (ex.: 5 ft), e Circle nos outros casos. O Roll20 desenha auras hexagonais e quadradas em células inteiras, então um raio pequeno mostra pouco ou nada com essas formas.',
          '**Atualizado da 2.3 ou anterior:** se a forma da Aura 1 mostrar Keep, o antigo padrão Circle foi trocado para que as formas existentes não mudassem. Escolha Auto ou outra forma para o HealthColors controlá-la.',
          '**Mudanças de paleta:** mudar a paleta, o raio, a forma, a opacidade ou o bloqueio de jogadores atualiza todos os tokens na hora.',
          '**Tokens avulsos:** ative Acompanhar tokens não vinculados para colorir tokens que não estão vinculados a um personagem.',
          '**PV máximos ausentes:** um token sem máximo na barra de saúde fica sem cor até que um máximo seja definido.',
          '**Barra 4:** a barra 4 só funciona quando Game Settings → Maximum Token Bubbles/Bars está definido como 4.',
          '**"Efeito … não foi encontrado":** um efeito personalizado que você escolheu (cura ou dano global, ou USEBLOOD ou USEHEAL de um personagem) não existe mais. Execute !aura listfx e escolha um efeito válido; enquanto isso, a explosão padrão é usada.',
          '**As cores dos efeitos parecem erradas:** algumas combinações de sandbox e navegador desenham as cores dos efeitos de forma imprecisa. O HealthColors atualiza seus efeitos padrão e os gera por id para manter as cores estáveis; !aura reset-fx os recria.',
          '**Os marcadores dos testes contra a morte não atualizam:** em fichas D&D 2024, mude o jogo para o Mod Script Sandbox v1.5. Use !aura deathsaves debug no token e !aura deathsaves sync para conferir de novo.',
          '**Este folheto:** ele é recriado quando o script carrega e depois de cada mudança de configuração. Execute !aura handout se ele sumir.',
        ],
      },
      current: {
        heading: 'Configurações atuais',
        colSetting: 'Configuração',
        colValue: 'Valor',
        enabled: 'Ativado',
        healthBar: 'Barra de saúde',
        mode: 'Modo',
        palette: 'Paleta',
        perc: 'Mostrar com PV % ou menos (PJ / PdM)',
        track: 'Acompanhar PJ / PdM',
        dead: 'Marcador de morto em PJ / PdM',
        radius: 'Raio da Aura 1 (unidades)',
        shape: 'Forma da Aura 1',
        opacity: 'Opacidade da Aura 1 %',
        lock: 'Bloquear Aura 1 (jogadores)',
        oneOff: 'Acompanhar tokens não vinculados',
        fx: 'Efeitos de cura / dano',
        deathSound: 'Som de morte',
        deathSaves: 'Integração de testes contra a morte',
        language: 'Idioma',
        showReady: 'Mensagem de inicialização ao carregar',
      },
      languages: {
        heading: 'Idiomas',
        body: 'O HealthColors fala estes idiomas. O menu, as mensagens e este folheto usam o idioma escolhido com **!aura set language <code>** ou com a opção One-Click Language.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Créditos',
        body: 'Autor original DXWarlock · edição 1.7.1 por Surok · versão 2 por MidNiteShadow7.',
        maintainer: 'Mantido por',
      },
    },
  };

  // HealthColors text in Russian.

  var localeRu = {
    common: {
      yes: 'Да',
      no: 'Нет',
      off: 'Выкл.',
      none: 'нет',
      on: 'вкл.',
      unnamedToken: '(безымянный токен)',
      unnamed: '(без имени)',
      any: '(любой)',
      missing: '(отсутствует)',
      notFound: '(не найдено)',
      noneConfigured: '(не настроено)',
      characterNotFound: '(персонаж не найден)',
      unknownCharacter: 'Неизвестный персонаж ({id})',
      fields: 'полей: {count}',
      tint: 'Оттенок',
      aura1: 'Аура 1',
      redX: 'Красный крест',
    },
    welcome: {
      body: '**HealthColors {version}** готов к работе. Он окрашивает токены по здоровью при изменении их HP. Откройте меню, чтобы выбрать полосу здоровья, ауру или оттенок, а также кто чем занимается вместе с DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** готов к работе.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите в меню «{setting}».',
    },
    buttons: {
      menu: 'Меню',
      help: 'Справка',
      hideReady: 'Скрыть при запуске',
      refreshAll: 'Обновить все',
      updateSelected: 'Обновить выбранные',
      postSettings: 'Показать настройки',
      openHelp: 'Открыть справку',
      rebuildHelp: 'Пересоздать справку',
      listFx: 'Список эффектов',
      syncSelected: 'Синхр. выбранные',
      markers: 'Маркеры',
      heal: 'Лечение',
      hurt: 'Урон',
      dying: 'При смерти',
      stable: 'Стабилен',
      open: 'Открыть',
    },
    tips: {
      updateSelected: 'Перекрасить выбранные токены сейчас',
      refreshAll: 'Перекрасить все токены на странице',
      postSettings: 'Отправить в чат игры копию этих настроек только для чтения',
      tint: 'Переключить между кольцом Ауры 1 и оттенком токена',
      perc: '0 = никогда, 100 = всегда',
      names: 'Да = всегда показывать, Нет = всегда скрывать, Выкл. = не трогать настройку токена',
    },
    prompts: {
      healthBar: 'Полоса здоровья',
      palette: 'Палитра',
      pcPercent: 'Процент для PC',
      npcPercent: 'Процент для NPC',
      setting: 'Настройка',
      radius: 'Радиус в единицах страницы',
      shape: 'Форма',
      opacity: 'Непрозрачность % (1-100)',
      healFx: 'Эффект лечения (hex-цвет или имя эффекта или default)',
      hurtFx: 'Эффект урона (hex-цвет или имя эффекта или default)',
      deathSound: 'Трек Jukebox или None',
      successFields: 'Поля успехов через запятую',
      failureFields: 'Поля провалов через запятую',
      dyingMarker: 'Маркер «при смерти»',
      stableMarker: 'Маркер «стабилен»',
      colour: 'Цвет (6-значный hex)',
      language: 'Язык',
      ownerDeathSaves: 'Спасброски от смерти и маркеры при 0 HP',
      ownerColours: 'Цвета здоровья',
      ownerEffects: 'Эффекты урона и лечения',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Настройки HealthColors',
      sections: {
        owners: 'Кто чем занимается',
        general: 'Общие',
        tracking: 'Отслеживание и маркеры',
        names: 'Таблички с именами',
        aura: 'Кольцо Ауры 1',
        fx: 'Эффекты и звук',
        deathSaves: 'Интеграция спасбросков от смерти',
        reference: 'Справочные значения (не применяются)',
      },
      rows: {
        enabled: 'Включено',
        healthBar: 'Полоса здоровья',
        colourWith: 'Чем окрашивать',
        palette: 'Палитра',
        showAtOrBelow: 'Показывать при HP % не выше',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Отслеживать несвязанные токены',
        trackPcNpc: 'Отслеживать PC / NPC',
        deadPcNpc: 'Маркер смерти PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'Мастер видит',
        playersSee: 'Игроки видят',
        radius: 'Радиус (единицы)',
        shape: 'Форма',
        opacity: 'Непрозрачность %',
        lock: 'Блокировка для игроков',
        fx: 'Эффекты лечения / урона',
        healFx: 'Эффект лечения',
        hurtFx: 'Эффект урона',
        deathSound: 'Звук смерти',
        fxList: 'Список эффектов',
        successFields: 'Поля успехов',
        failureFields: 'Поля провалов',
        dyingStable: 'Маркер «при смерти» / «стабилен»',
        deadMarker: 'Маркер смерти',
        tools: 'Инструменты',
        aura1Colour: 'Цвет Ауры 1',
        aura2RadiusShape: 'Радиус / форма Ауры 2',
        aura2Colour: 'Цвет Ауры 2',
        language: 'Язык',
        showReady: 'Сообщение о готовности при запуске',
      },
      notes: {
        ownersShared: 'Общие с DeathTracker: изменение здесь меняет их и там.',
        ownersAlone: 'DeathTracker не установлен, поэтому HealthColors занимается этим, если не выбрано «Выкл.».',
        tintOn: 'Включён режим оттенка: эти настройки применятся, когда вы вернётесь к Ауре 1.',
        deathSavesElsewhere:
          'Спасброски от смерти и маркеры при 0 HP обрабатывает {owner}, поэтому эти настройки не используются.',
        sandbox:
          'Листам Beacon для синхронизации спасбросков от смерти в реальном времени нужен Mod Script Sandbox v{version} (в этой игре: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Спасброски от смерти и маркеры при 0 HP',
        colours: 'Цвета здоровья',
        effects: 'Эффекты урона и лечения',
      },
      off: 'Выкл.',
      notInstalled: '{name} (не установлен)',
      usage: 'Используйте **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Эта команда доступна только мастеру.',
      unknown: 'Неизвестный параметр «{option}». Введите **!aura**, чтобы открыть меню.',
      updating: 'Обновление токенов…',
      barSet: 'Полоса здоровья: {bar}. Обновляю все токены…',
      barInvalid:
        'Неверная полоса «{bar}». Используйте **!aura bar 1**, 2, 3 или 4 (для полосы 4 параметр Maximum Token Bubbles/Bars должен быть равен 4).',
      handoutRebuilt: 'Раздаточный материал справки пересоздан.',
      handoutFailed: 'Не удалось создать раздаточный материал справки. Смотрите консоль API.',
      stateReset: 'Все настройки сброшены к значениям по умолчанию.',
      notToken: 'Скрипт попросил HealthColors обновить объект, который не является токеном.',
      setUsage: 'Используйте **!aura set <setting> <value>**. Настройки: {settings}.',
      setUnknown: 'Неизвестная настройка «{setting}».',
      setDone: '{setting}: теперь {value}.',
      setInvalid:
        'Нельзя задать для {setting} значение «{value}». Используйте: {allowed}. Значение по-прежнему {current}.',
      languageSet: 'Язык HealthColors: {language}.',
      languageUnknown: 'Неизвестный язык «{language}». Используйте один из этих кодов: {codes}.',
    },
    refresh: {
      start: 'Обновляю токены: {count}…',
      done: 'Обновление токенов завершено.',
      selectFirst:
        'Сначала выберите один или несколько токенов, затем нажмите **Обновить выбранные** (или выполните **!aura update**).',
      updated: 'Обновлено токенов ({count}):',
    },
    install: {
      creatingHurt: 'Создаю эффект урона по умолчанию (-DefaultHurt).',
      creatingHeal: 'Создаю эффект лечения по умолчанию (-DefaultHeal).',
      resetAll:
        'Полный сброс: настройки по умолчанию восстановлены, эффекты по умолчанию пересозданы, все токены обновлены.',
    },
    oneClick: {
      title: 'Параметры One-Click',
      none: 'Параметры One-Click загружены: настройки не изменились.',
      applied: 'Применены параметры One-Click:',
    },
    fx: {
      unknownHeal:
        'Неизвестный эффект лечения «{name}». Укажите hex-цвет (например, FDDC5C), встроенный эффект, например glow-holy, или имя либо id своего эффекта из **!aura listfx**. Оставляю «{current}».',
      unknownHurt:
        'Неизвестный эффект урона «{name}». Укажите hex-цвет (например, FF0000), встроенный эффект, например explode-blood, или имя либо id своего эффекта из **!aura listfx**. Оставляю «{current}».',
      missingHeal:
        'Эффект лечения «{name}» не найден. Исправьте его командой **!aura heal <effect>** (см. **!aura listfx**); пока воспроизводится эффект лечения по умолчанию.',
      missingHurt:
        'Эффект урона «{name}» не найден. Исправьте его командой **!aura hurt <effect>** (см. **!aura listfx**); пока воспроизводится эффект урона по умолчанию.',
      missingUseHeal:
        'Эффект лечения «{name}» для «{character}» не найден. Исправьте атрибут USEHEAL этого персонажа; пока воспроизводится эффект лечения по умолчанию.',
      missingUseBlood:
        'Эффект урона «{name}» для «{character}» не найден. Исправьте атрибут USEBLOOD этого персонажа; пока воспроизводится эффект урона по умолчанию.',
      recreating: 'Пересоздаю эффекты урона и лечения по умолчанию.',
      list: {
        title: 'Эффекты лечения и урона',
        current: 'Сейчас: лечение **{heal}**, урон **{hurt}**',
        colSet: 'Задать',
        colName: 'Свой эффект',
        colId: 'Id',
        empty: 'В этой игре пока нет своих эффектов (создайте их в меню Effects).',
        builtin: 'Встроенные эффекты называются тип-цвет, например glow-holy или explode-blood.',
        types: 'Типы: {list}',
        colours: 'Цвета: {list}',
        howTo:
          'Задайте эффект командой **!aura heal <effect>** или **!aura hurt <effect>**; 6-значный hex-цвет вместо этого перекрашивает вспышку по умолчанию.',
      },
    },
    deathSaves: {
      enabled:
        'Интеграция спасбросков от смерти включена. Маркеры спасбросков от смерти теперь автоматически следуют за отслеживаемыми полями.',
      disabled: 'Интеграция спасбросков от смерти выключена.',
      markerMissingDying:
        'Маркера «при смерти» «{tag}» нет в этой игре, поэтому он не будет показан. Выполните **!aura deathsaves markers**, чтобы узнать правильные теги, затем **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Маркера «стабилен» «{tag}» нет в этой игре, поэтому он не будет показан. Выполните **!aura deathsaves markers**, чтобы узнать правильные теги, затем **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Интеграция спасбросков от смерти выключена. Сначала включите её командой **!aura deathsaves on**.',
      handledBy:
        'Спасброски от смерти обрабатывает {owner}, а не HealthColors. Измените это командой **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Выберите токены, затем выполните **!aura deathsaves sync**.',
      syncQueued:
        'Синхронизация спасбросков поставлена в очередь для персонажей игроков: {synced}. Пропущено NPC: {npcs}, несвязанных или отсутствующих выбранных объектов: {unlinked}.',
      successSet: 'Поля успехов спасбросков: «{fields}».',
      failureSet: 'Поля провалов спасбросков: «{fields}».',
      dyingDisabled: 'Маркер «при смерти» выключен.',
      stableDisabled: 'Маркер «стабилен» выключен.',
      dyingSet: 'Маркер «при смерти»: «{tag}».',
      stableSet: 'Маркер «стабилен»: «{tag}».',
      dyingSetMissing:
        'Маркер «при смерти» задан как «{tag}», но такого маркера нет в этой игре, и он не будет показан. Выполните **!aura deathsaves markers**, чтобы найти точный тег (свои маркеры выглядят как Name::id).',
      stableSetMissing:
        'Маркер «стабилен» задан как «{tag}», но такого маркера нет в этой игре, и он не будет показан. Выполните **!aura deathsaves markers**, чтобы найти точный тег (свои маркеры выглядят как Name::id).',
      usage:
        'Спасброски от смерти: используйте on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync или debug.',
      markers: {
        title: 'Маркеры кампании',
        intro: 'Кнопками задайте маркер **при смерти** или **стабилен**.',
        colMarker: 'Маркер',
        colButtons: 'Задать как',
        colTag: 'Тег',
        empty: 'Маркеры кампании не найдены.',
        noImage: '(нет)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: спасброски от смерти не хранятся как устаревшие атрибуты (лист Beacon, например D&D 2024).',
        'HealthColors читает их через API элементов листа, который возвращает **актуальные** значения только в **Mod Script Sandbox v{version}** или новее.',
      ],
      beaconOld: [
        'Эта игра работает на **Mod Script Sandbox {sandbox}**, поэтому чтение возвращает значения листа по умолчанию (часто все 0), и маркеры НЕ будут следовать за листом.',
        'Переключите в Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, затем Restart. После этого стартовый баннер консоли API должен показывать **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Эта песочница не сообщила свою версию, поэтому проверьте стартовый баннер консоли API:',
        '**Sandbox [v1.0 …]**: чтение возвращает значения листа по умолчанию (часто все 0), и маркеры НЕ будут следовать за листом. Переключите в Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, затем Restart.',
        '**Sandbox [v1.5 …]**: всё настроено; не обращайте внимания на это сообщение.',
      ],
      beaconOnce:
        'Показывается один раз за запуск песочницы. **!aura deathsaves debug** показывает эти сведения для каждого токена.',
      unknown: 'неизвестно',
    },
    debug: {
      title: 'Отладка спасбросков от смерти',
      selectForDebug: 'Выберите токен, затем выполните **!aura deathsaves debug**.',
      token: 'Токен',
      character: 'Персонаж',
      isPlayer: 'Персонаж игрока',
      bar: 'Полоса здоровья',
      barValue: '{bar}: значение «{value}», максимум «{max}»',
      on: 'Интеграция спасбросков от смерти включена',
      successFields: 'Поля успехов',
      failureFields: 'Поля провалов',
      resolved: 'Прочитанные значения',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API элементов листа (getSheetItem)',
      available: 'доступен',
      notAvailable: 'недоступен',
      legacy: 'Устаревшие атрибуты',
      legacyValue: 'Всего {total}; отслеживаемые поля, хранящиеся как устаревшие атрибуты: {hits}/{watched}',
      markersNow: 'Текущие маркеры',
      beaconOld:
        'На этом листе (Beacon) спасброски от смерти не являются устаревшими атрибутами, а игра работает на Mod Script Sandbox {sandbox}. Для чтения в реальном времени нужна v{version}: в v1.0 значения читаются как значения листа по умолчанию, и маркеры не будут следовать за листом.',
      beaconUnknown:
        'На этом листе (Beacon) спасброски от смерти не являются устаревшими атрибутами. Для чтения в реальном времени нужен Mod Script Sandbox v{version}; эта песочница не сообщила свою версию, поэтому проверьте стартовый баннер консоли API.',
      beaconOk:
        'На этом листе (Beacon) спасброски от смерти не являются устаревшими атрибутами; они читаются в реальном времени через API элементов листа.',
      attrs: {
        selectFirst: 'Выберите токен, затем выполните **!aura deathsaves attrs [filter]**.',
        notLinked: 'Выбранный токен не связан с персонажем.',
        none: 'У «{character}» нет устаревших атрибутов, подходящих под «{filter}». Листы Beacon (например, D&D 2024) хранят многие поля вне устаревших атрибутов, поэтому их здесь нет.',
        header: '{character}: атрибутов, подходящих под «{filter}»: {count}',
      },
      watch: {
        selectFirst: 'Выберите токены, затем выполните **!aura deathsaves watch** (или watch reset, или watch off).',
        noFields: 'Нет полей спасбросков для отслеживания. Сначала задайте поля успехов и провалов.',
        disabled: 'Отслеживание спасбросков в реальном времени выключено для {character}.',
        enabled: '{character}: отслеживание включено; начальные значения записаны ({summary}).',
        reset: '{character}: начальные значения записаны заново ({summary}).',
        noChange: '{character}: отслеживание включено, ничего не изменилось ({summary}).',
        statusTitle: 'Отслеживание спасбросков',
        configured: 'Отслеживаемые поля',
        active: 'Отслеживаемые персонажи',
        noneActive: 'Ни один персонаж не отслеживается.',
        newValue: '{field}: новое значение «{value}»',
        registered: '{field}: теперь есть со значением «{value}»',
        gone: '{field}: больше нет',
        cleared: '{field}: значение очищено (было «{value}»)',
        changed: '{field}: «{from}» → «{to}»',
      },
    },
    settings: {
      language: {
        label: 'Язык',
        desc: 'Язык меню, сообщений и раздаточного материала справки.',
      },
      showReadyMessage: {
        label: 'Показывать сообщение о готовности при запуске',
        desc: 'Шептать мастеру короткую карточку с кнопками «Меню» и «Справка» при каждом запуске песочницы API.',
      },
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Справка и сведения',
      overview: {
        heading: 'Обзор',
        body: 'HealthColors окрашивает каждый токен по его здоровью, чтобы все сразу видели, насколько он ранен. В **режиме ауры** он рисует кольцо здоровья Ауры 1; в **режиме оттенка** окрашивает весь токен. Цвета меняются от здорового к раненому по выбранной палитре, становятся чёрными при 0 HP и синими выше максимума HP. Введите **!aura**, чтобы открыть меню настроек. Этот раздаточный материал предназначен только для мастера и пересоздаётся при каждой загрузке скрипта или изменении настройки.',
      },
      commands: {
        heading: 'Команды',
        colCommand: 'Команда',
        colDesc: 'Что делает',
        sections: {
          general: 'Общие',
          owners: 'Кто чем занимается (общее с DeathTracker)',
          health: 'Отслеживание здоровья',
          aura: 'Кольцо здоровья Ауры 1 (режим ауры)',
          reference: 'Справочные значения (не применяются к токенам)',
          names: 'Таблички с именами',
          fx: 'Эффекты и звук',
          deathSaves: 'Интеграция спасбросков от смерти (необязательно, только PC)',
        },
        menu: 'Открыть меню настроек мастера.',
        settings: 'Отправить в чат игры копию настроек только для чтения.',
        handout: 'Пересоздать этот раздаточный материал справки.',
        onOff:
          'Включить или выключить HealthColors для всей игры. При выключении его аура или оттенок снимаются со всех токенов, при включении цвета здоровья возвращаются.',
        forceall:
          'Перекрасить все токены на слое объектов. Пока HealthColors выключен, вместо этого снимает с них свои цвета.',
        update: 'Перекрасить только выбранные токены.',
        reset: 'Сбросить все настройки к значениям по умолчанию.',
        resetAll: 'Восстановить значения по умолчанию, пересоздать эффекты по умолчанию и обновить все токены.',
        set: 'Изменить настройку, например language или showReadyMessage.',
        ownerDeathSaves: 'Кто отслеживает спасброски от смерти и ставит маркеры «при смерти», «стабилен» и смерти.',
        ownerColours: 'Кто окрашивает токены по здоровью (аура или оттенок).',
        ownerEffects: 'Кто воспроизводит эффекты урона и лечения.',
        bar: 'Выбрать полосу токена с HP. Для полосы 4 параметр Maximum Token Bubbles/Bars должен быть равен 4.',
        tint: 'Переключить между режимом Ауры 1 и режимом оттенка.',
        palette: 'Выбрать палитру цветов здоровья.',
        perc: 'HP %, при котором и ниже показывается цвет: 0 = никогда, 100 = всегда.',
        pcNpc: 'Отслеживать здоровье токенов персонажей игроков или NPC.',
        dead: 'Ставить маркер смерти (Красный крест) NPC или PC при 0 HP.',
        oneoff: 'Также отслеживать токены, не связанные с персонажем.',
        size: 'Радиус кольца в единицах страницы (обычно футах) от края токена. По умолчанию 0.35.',
        a1shape:
          'Форма кольца: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border или Hex Border.',
        opacity: 'Непрозрачность кольца в процентах. 100 = сплошное.',
        lock: 'Запретить (или разрешить) управляющим игрокам менять Ауру 1.',
        a1tint: 'Справочный цвет Ауры 1 (в режиме ауры кольцо окрашивается по здоровью).',
        a2size: 'Справочный радиус Ауры 2.',
        a2shape: 'Справочная форма Ауры 2 (любая из шести форм Roll20).',
        a2tint: 'Справочный цвет Ауры 2.',
        gmpc: 'Мастер видит таблички PC: Да = всегда, Нет = никогда, Выкл. = оставить настройку Roll20.',
        gmnpc: 'Мастер видит таблички NPC.',
        pcpc: 'Игроки видят таблички PC.',
        pcnpc: 'Игроки видят таблички NPC.',
        fx: 'Включить или выключить эффекты частиц лечения и урона.',
        heal: 'Эффект лечения: hex-цвет, встроенный эффект (glow-holy), имя или id своего эффекта либо default.',
        hurt: 'Эффект урона: те же варианты, что и для лечения (например, explode-blood).',
        listfx: 'Показать свои эффекты с кнопками «Лечение» и «Урон», а также имена встроенных эффектов.',
        resetFx: 'Пересоздать свои эффекты -DefaultHeal и -DefaultHurt.',
        deadfx:
          'Трек Jukebox, который звучит при смерти токена (несколько треков через запятую — играет случайный), или None.',
        dsOnOff: 'Включить или выключить интеграцию спасбросков от смерти.',
        dsSuccess: 'Имя (имена) полей успехов.',
        dsFailure: 'Имя (имена) полей провалов.',
        dsDying: 'Маркер для PC при смерти (по умолчанию skull).',
        dsStable: 'Маркер для стабильного PC (по умолчанию green).',
        dsMarkers: 'Показать теги маркеров состояния в игре.',
        dsSync: 'Заново проверить маркеры спасбросков у выбранных токенов.',
        dsDebug: 'Диагностический отчёт по выбранным токенам.',
        dsWatch: 'Отладочное наблюдение за отслеживаемыми полями.',
        dsWatchStatus: 'Отладка: показать отслеживаемые поля и персонажей.',
        dsAttrs: 'Отладка: показать устаревшие атрибуты выбранного персонажа.',
      },
      shapes: {
        heading: 'Формы и вид ауры',
        intro: 'В режиме ауры HealthColors управляет Аурой 1 на каждом окрашенном токене и задаёт:',
        colSetting: 'Настройка',
        colCommand: 'Команда',
        colDesc: 'Что делает',
        radius: 'Радиус',
        radiusDesc: 'Единицы страницы от края токена (футы на стандартной сетке 5 футов).',
        shape: 'Форма',
        shapeDesc:
          '**Auto** = Hex на страницах с шестиугольной сеткой, если радиус не меньше одной клетки, иначе Circle. **Auto Border** = то же в виде контура. **Keep** = никогда не менять форму токена. Либо выберите Circle, Square, Hex, Circle Border, Square Border или Hex Border. Контурные формы рисуют обводку, не затеняя токен. Формы из двух слов можно вводить с пробелом или без.',
        opacity: 'Непрозрачность',
        opacityDesc: 'Ниже 100 карта просвечивает сквозь кольцо.',
        lock: 'Блокировка для игроков',
        lockDesc: 'Не даёт управляющим игрокам менять Ауру 1, пока ею управляет HealthColors.',
        after:
          'Изменение любой из этих настроек сразу обновляет все токены. Ручные изменения Ауры 1 в режиме ауры отменяются при изменении HP или сохранении токена (выберите форму **Keep**, чтобы управлять формами самостоятельно). Переход в режим оттенка очищает Ауру 1, возвращает ей форму Circle (если не выбрано Keep) и снова разрешает игрокам её менять. Ауру 2 HealthColors никогда не трогает. Переход в режим ауры убирает оттенок, заданный HealthColors; после этого он не трогает оттенок токена, поэтому оттенок, заданный вами или другим Mod, сохраняется.',
      },
      palettes: {
        heading: 'Цветовые палитры',
        intro:
          'Выбирается командой **!aura palette <name>**; все токены сразу обновляются. Цвета плавно переходят от высокого (100 % HP) через средний (50 %) к низкому (чуть выше 0).',
        colPalette: 'Палитра',
        colHigh: 'Высокий (100 %)',
        colMid: 'Средний (50 %)',
        colLow: 'Низкий (около 0)',
        colDead: 'Смерть (0 HP)',
        inUse: '(используется)',
        above: 'Выше максимума HP (временные HP) цвет всегда синий:',
      },
      attributes: {
        heading: 'Справка по атрибутам',
        intro:
          'HealthColors добавляет эти атрибуты персонажу при первой обработке (USECOLOR со значением **YES**, остальные — **DEFAULT**). Меняйте их на вкладке Attributes and Abilities, чтобы персонаж отличался от глобальных настроек.',
        colAttribute: 'Атрибут',
        colControls: 'Управляет',
        colValues: 'Значения',
        useColor: 'Цвет здоровья',
        useColorValues: 'YES = окрашивать этого персонажа по здоровью · NO = никогда не окрашивать его токены.',
        useBlood: 'Эффект урона',
        useBloodValues:
          'DEFAULT = глобальный эффект урона · OFF или NO = никаких эффектов HealthColors для этого персонажа · hex-цвет · одно или несколько имён эффектов (встроенных или своих) через запятую.',
        useHeal: 'Эффект лечения',
        useHealValues:
          'DEFAULT = глобальный эффект лечения · OFF или NO = без эффекта лечения для этого персонажа · hex-цвет · одно или несколько имён эффектов через запятую.',
        after:
          'Список вроде splatter-blood, Bone Shards воспроизводит каждый элемент. Свой эффект, которого больше нет, заменяется эффектом по умолчанию, а мастер получает одно уведомление.',
      },
      integrations: {
        heading: 'Необязательные интеграции',
        detected: '(обнаружен)',
        notInstalled: '(не установлен)',
        on: '(вкл.)',
        off: '(выкл.)',
        deathSaves: 'Интеграция спасбросков от смерти',
        deathSavesBody:
          'По умолчанию выключена; включите её командой **!aura deathsaves on**. Для персонажей игроков при 0 HP показывает **при смерти** (по умолчанию skull), **стабилен** после 3 успехов (по умолчанию green) и **мёртв** после 3 провалов (Красный крест), автоматически следуя за отслеживаемыми полями спасбросков. У NPC остаётся обычный маркер смерти. Правила по порядку: 3 или больше провалов = мёртв, иначе 3 или больше успехов = стабилен, иначе при смерти. Лечение выше 0 HP снимает маркеры.',
        deathSavesFields:
          'Отслеживаемые поля: успехи {success}, провалы {failure}. Точный тег своего маркера, например Unconscious, узнайте через **!aura deathsaves markers**. Листам D&D 2024 (Beacon) нужен Mod Script Sandbox v{version} (Game Settings → Mod Scripts). В этой игре: {sandbox}.',
        tokenMod:
          'Если установлен TokenMod, HealthColors следит за его изменениями токенов, поэтому HP, заданные через !token-mod, обновляют цвета, маркеры и эффекты так же, как ручная правка.',
        smartAoe:
          'Если установлен SmartAoE, HealthColors следит за его изменениями токенов, поэтому урон и лечение по площади перекрашивают токены и обновляют маркеры смерти. Если у AoE задан zeroHPmarker, используется маркер SmartAoE: HealthColors не ставит маркер смерти (или «при смерти») токену с 0 HP, у которого уже есть маркер 0 HP от SmartAoE. Звук смерти всё равно звучит.',
        deathTracker:
          'HealthColors и DeathTracker 1.0 или новее оба умеют отслеживать спасброски от смерти с маркерами «при смерти», «стабилен» и смерти, окрашивать токены по здоровью и воспроизводить эффекты урона и лечения. Пункт «Кто чем занимается» в меню выбирает для каждого HealthColors, DeathTracker или «Выкл.», и настройки DeathTracker показывают тот же выбор: изменение в любом из модов меняет его для обоих. Изначально DeathTracker отвечает за спасброски, а HealthColors — за цвета и эффекты; без DeathTracker HealthColors отвечает за все три. Звук смерти и таблички с именами всегда остаются за HealthColors, а маркер «ранен» (bloodied) — за DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr и другие скрипты атрибутов',
        attributeScriptsBody:
          'Скрипты, меняющие атрибут HP, а не полосу токена, улавливаются слушателем атрибутов; ничего настраивать не нужно.',
        oneClick: 'Параметры установки One-Click',
        oneClickBody:
          'Любую настройку можно задать заранее в диалоге установки One-Click. Значения применяются при первом запуске и при каждом сохранении диалога; изменения через !aura в игре сохраняются между сохранениями.',
        api: 'API скрипта',
        apiBody:
          'Другие скрипты могут попросить HealthColors перекрасить токен через HealthColors.update(token, prev), где prev — предыдущие значения токена (или ничего).',
      },
      tips: {
        heading: 'Советы и устранение неполадок',
        items: [
          '**Видимость ауры:** радиус кольца задаётся в единицах страницы от края токена. Значение по умолчанию 0.35 может быть малозаметным; увеличьте его (например, до 3) или выберите контурную форму для более яркого кольца.',
          '**Ручные изменения:** в режиме ауры ручные изменения цвета, радиуса или формы Ауры 1 отменяются при изменении HP или сохранении токена. Выберите форму Keep, чтобы управлять формами самостоятельно, или режим оттенка, чтобы оставить Ауру 1 свободной.',
          '**Форма Auto:** Auto использует Hex на страницах с шестиугольной сеткой (вертикальной или горизонтальной), когда радиус не меньше одной клетки (например, 5 футов), и Circle в остальных случаях. Roll20 рисует шестиугольные и квадратные ауры целыми клетками, поэтому при малом радиусе эти формы почти или совсем не видны.',
          '**Обновление с 2.3 или более ранней версии:** если форма Ауры 1 показывает Keep, старое значение Circle по умолчанию было заменено, чтобы не менять существующие формы. Выберите Auto или другую форму, чтобы ею управлял HealthColors.',
          '**Смена палитры:** изменение палитры, радиуса, формы, непрозрачности или блокировки для игроков сразу обновляет все токены.',
          '**Разовые токены:** включите «Отслеживать несвязанные токены», чтобы окрашивать токены, не связанные с персонажем.',
          '**Нет максимума HP:** токен без максимума в полосе здоровья остаётся неокрашенным, пока максимум не задан.',
          '**Полоса 4:** полоса 4 работает, только если в Game Settings → Maximum Token Bubbles/Bars задано 4.',
          '**«Эффект … не найден»:** выбранного вами своего эффекта (глобального лечения или урона либо USEBLOOD или USEHEAL персонажа) больше нет. Выполните !aura listfx и выберите существующий эффект; пока воспроизводится вспышка по умолчанию.',
          '**Цвета эффектов неверные:** некоторые сочетания песочницы и браузера рисуют цвета эффектов неточно. HealthColors обновляет свои эффекты по умолчанию и вызывает их по id, чтобы цвета были стабильными; !aura reset-fx пересоздаёт их.',
          '**Маркеры спасбросков не обновляются:** на листах D&D 2024 переключите игру на Mod Script Sandbox v1.5. Выполните !aura deathsaves debug на токене и !aura deathsaves sync, чтобы проверить снова.',
          '**Этот раздаточный материал:** он пересоздаётся при загрузке скрипта и после каждого изменения настроек. Выполните !aura handout, если он пропал.',
        ],
      },
      current: {
        heading: 'Текущие настройки',
        colSetting: 'Настройка',
        colValue: 'Значение',
        enabled: 'Включено',
        healthBar: 'Полоса здоровья',
        mode: 'Режим',
        palette: 'Палитра',
        perc: 'Показывать при HP % не выше (PC / NPC)',
        track: 'Отслеживать PC / NPC',
        dead: 'Маркер смерти на PC / NPC',
        radius: 'Радиус Ауры 1 (единицы)',
        shape: 'Форма Ауры 1',
        opacity: 'Непрозрачность Ауры 1 %',
        lock: 'Блокировка Ауры 1 (игроки)',
        oneOff: 'Отслеживать несвязанные токены',
        fx: 'Эффекты лечения / урона',
        deathSound: 'Звук смерти',
        deathSaves: 'Интеграция спасбросков от смерти',
        language: 'Язык',
        showReady: 'Сообщение о готовности при запуске',
      },
      languages: {
        heading: 'Языки',
        body: 'HealthColors говорит на этих языках. Меню, сообщения и этот раздаточный материал используют язык, выбранный командой **!aura set language <code>** или параметром One-Click Language.',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Самоназвание',
      },
      credits: {
        heading: 'Авторы',
        body: 'Исходный автор DXWarlock · правка 1.7.1 от Surok · версия 2 от MidNiteShadow7.',
        maintainer: 'Сопровождает',
      },
    },
  };

  // HealthColors text in Spanish.

  var localeEs = {
    common: {
      yes: 'Sí',
      no: 'No',
      off: 'Desactivado',
      none: 'ninguno',
      on: 'activado',
      unnamedToken: '(ficha sin nombre)',
      unnamed: '(sin nombre)',
      any: '(cualquiera)',
      missing: '(falta)',
      notFound: '(no encontrado)',
      noneConfigured: '(ninguno configurado)',
      characterNotFound: '(personaje no encontrado)',
      unknownCharacter: 'Personaje desconocido ({id})',
      fields: '{count} campos',
      tint: 'Tinte',
      aura1: 'Aura 1',
      redX: 'X roja',
    },
    welcome: {
      body: '**HealthColors {version}** está listo. Colorea las fichas según su salud cuando cambian sus PG. Abre el menú para elegir la barra de salud, el aura o el tinte, y quién se encarga de qué con DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** está listo.',
      hint: 'Para ver una breve tarjeta de inicio cada vez que arranque el sandbox de la API, activa "{setting}" en el menú.',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ayuda',
      hideReady: 'Ocultar al cargar',
      refreshAll: 'Actualizar todo',
      updateSelected: 'Actualizar selección',
      postSettings: 'Publicar ajustes',
      openHelp: 'Abrir ayuda',
      rebuildHelp: 'Regenerar ayuda',
      listFx: 'Listar efectos',
      syncSelected: 'Sincronizar selección',
      markers: 'Marcadores',
      heal: 'Curación',
      hurt: 'Daño',
      dying: 'Moribundo',
      stable: 'Estable',
      open: 'Abrir',
    },
    tips: {
      updateSelected: 'Volver a colorear ahora las fichas seleccionadas',
      refreshAll: 'Volver a colorear todas las fichas de la página',
      postSettings: 'Publicar en el chat de la partida una copia de solo lectura de estos ajustes',
      tint: 'Cambiar entre el anillo del Aura 1 y el tinte de la ficha',
      perc: '0 = nunca, 100 = siempre',
      names: 'Sí = mostrar siempre, No = ocultar siempre, Desactivado = no tocar el ajuste de la ficha',
    },
    prompts: {
      healthBar: 'Barra de salud',
      palette: 'Paleta',
      pcPercent: 'Porcentaje de PJ',
      npcPercent: 'Porcentaje de PNJ',
      setting: 'Ajuste',
      radius: 'Radio en unidades de página',
      shape: 'Forma',
      opacity: 'Opacidad % (1-100)',
      healFx: 'Efecto de curación (color hex o nombre de efecto o default)',
      hurtFx: 'Efecto de daño (color hex o nombre de efecto o default)',
      deathSound: 'Pista del Jukebox o None',
      successFields: 'Campos de éxito separados por comas',
      failureFields: 'Campos de fallo separados por comas',
      dyingMarker: 'Marcador de moribundo',
      stableMarker: 'Marcador de estable',
      colour: 'Color (hex de 6 dígitos)',
      language: 'Idioma',
      ownerDeathSaves: 'Tiradas de salvación contra muerte y marcadores a 0 PG',
      ownerColours: 'Colores de salud',
      ownerEffects: 'Efectos de daño y curación',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Ajustes de HealthColors',
      sections: {
        owners: 'Quién se encarga de qué',
        general: 'General',
        tracking: 'Seguimiento y marcadores',
        names: 'Placas de nombre',
        aura: 'Anillo del Aura 1',
        fx: 'Efectos y sonido',
        deathSaves: 'Integración de salvaciones contra muerte',
        reference: 'Valores de referencia (no se aplican)',
      },
      rows: {
        enabled: 'Activado',
        healthBar: 'Barra de salud',
        colourWith: 'Colorear con',
        palette: 'Paleta',
        showAtOrBelow: 'Mostrar con % de PG o menos',
        percValue: 'PJ {pc} / PNJ {npc}',
        oneOff: 'Seguir fichas no vinculadas',
        trackPcNpc: 'Seguir PJ / PNJ',
        deadPcNpc: 'Marcador de muerte PJ / PNJ',
        pcs: 'PJ',
        npcs: 'PNJ',
        gmSees: 'El DJ ve',
        playersSee: 'Los jugadores ven',
        radius: 'Radio (unidades)',
        shape: 'Forma',
        opacity: 'Opacidad %',
        lock: 'Bloquear a los jugadores',
        fx: 'Efectos de curación / daño',
        healFx: 'Efecto de curación',
        hurtFx: 'Efecto de daño',
        deathSound: 'Sonido de muerte',
        fxList: 'Lista de efectos',
        successFields: 'Campos de éxito',
        failureFields: 'Campos de fallo',
        dyingStable: 'Marcador de moribundo / estable',
        deadMarker: 'Marcador de muerte',
        tools: 'Herramientas',
        aura1Colour: 'Color del Aura 1',
        aura2RadiusShape: 'Radio / forma del Aura 2',
        aura2Colour: 'Color del Aura 2',
        language: 'Idioma',
        showReady: 'Mensaje de inicio al cargar',
      },
      notes: {
        ownersShared: 'Compartido con DeathTracker: cambiarlos aquí también los cambia allí.',
        ownersAlone:
          'DeathTracker no está instalado, así que HealthColors se encarga de esto salvo que se ponga en Desactivado.',
        tintOn: 'El modo tinte está activo: esto se aplica cuando vuelvas al Aura 1.',
        deathSavesElsewhere:
          'De las salvaciones contra muerte y los marcadores a 0 PG se encarga {owner}, así que estos ajustes no se usan.',
        sandbox:
          'Las hojas Beacon necesitan Mod Script Sandbox v{version} para sincronizar las salvaciones contra muerte en directo (esta partida: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Tiradas de salvación contra muerte y marcadores a 0 PG',
        colours: 'Colores de salud',
        effects: 'Efectos de daño y curación',
      },
      off: 'Desactivado',
      notInstalled: '{name} (no instalado)',
      usage: 'Usa **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Debes ser DJ para usar este comando.',
      unknown: 'Opción desconocida "{option}". Escribe **!aura** para ver el menú.',
      updating: 'Actualizando fichas…',
      barSet: 'Barra de salud fijada en {bar}. Actualizando todas las fichas…',
      barInvalid:
        'Barra no válida "{bar}". Usa **!aura bar 1**, 2, 3 o 4 (la barra 4 requiere Maximum Token Bubbles/Bars en 4).',
      handoutRebuilt: 'Documento de ayuda regenerado.',
      handoutFailed: 'No se pudo crear el documento de ayuda. Consulta la consola de la API.',
      stateReset: 'Todos los ajustes han vuelto a sus valores predeterminados.',
      notToken: 'Un script pidió a HealthColors actualizar algo que no es una ficha.',
      setUsage: 'Usa **!aura set <setting> <value>**. Ajustes: {settings}.',
      setUnknown: 'Ajuste desconocido "{setting}".',
      setDone: '{setting} ahora es {value}.',
      setInvalid: 'No se puede cambiar {setting} a "{value}". Usa: {allowed}. Sigue siendo {current}.',
      languageSet: 'HealthColors ahora habla {language}.',
      languageUnknown: 'Idioma desconocido "{language}". Usa uno de estos códigos: {codes}.',
    },
    refresh: {
      start: 'Actualizando {count} fichas…',
      done: 'Actualización de fichas terminada.',
      selectFirst:
        'Selecciona primero una o más fichas y luego pulsa **Actualizar selección** (o ejecuta **!aura update**).',
      updated: '{count} ficha(s) actualizada(s):',
    },
    install: {
      creatingHurt: 'Creando el efecto de daño predeterminado (-DefaultHurt).',
      creatingHeal: 'Creando el efecto de curación predeterminado (-DefaultHeal).',
      resetAll:
        'Restablecimiento completo: valores predeterminados restaurados, efectos predeterminados regenerados y todas las fichas actualizadas.',
    },
    oneClick: {
      title: 'Opciones de One-Click',
      none: 'Opciones de One-Click cargadas: no cambió ningún ajuste.',
      applied: 'Opciones de One-Click aplicadas:',
    },
    fx: {
      unknownHeal:
        'Efecto de curación desconocido "{name}". Usa un color hex (p. ej. FDDC5C), un efecto integrado como glow-holy, o el nombre o id de un efecto personalizado de **!aura listfx**. Se mantiene "{current}".',
      unknownHurt:
        'Efecto de daño desconocido "{name}". Usa un color hex (p. ej. FF0000), un efecto integrado como explode-blood, o el nombre o id de un efecto personalizado de **!aura listfx**. Se mantiene "{current}".',
      missingHeal:
        'No se encontró el efecto de curación "{name}". Corrígelo con **!aura heal <effect>** (consulta **!aura listfx**); mientras tanto se reproduce el efecto de curación predeterminado.',
      missingHurt:
        'No se encontró el efecto de daño "{name}". Corrígelo con **!aura hurt <effect>** (consulta **!aura listfx**); mientras tanto se reproduce el efecto de daño predeterminado.',
      missingUseHeal:
        'No se encontró el efecto de curación "{name}" de "{character}". Corrige el atributo USEHEAL de ese personaje; mientras tanto se reproduce el efecto de curación predeterminado.',
      missingUseBlood:
        'No se encontró el efecto de daño "{name}" de "{character}". Corrige el atributo USEBLOOD de ese personaje; mientras tanto se reproduce el efecto de daño predeterminado.',
      recreating: 'Regenerando los efectos de daño y curación predeterminados.',
      list: {
        title: 'Efectos de curación y daño',
        current: 'Ahora: curación **{heal}**, daño **{hurt}**',
        colSet: 'Asignar',
        colName: 'Efecto personalizado',
        colId: 'Id',
        empty: 'Aún no hay efectos personalizados en esta partida (créalos en el menú Effects).',
        builtin: 'Los efectos integrados se llaman tipo-color, por ejemplo glow-holy o explode-blood.',
        types: 'Tipos: {list}',
        colours: 'Colores: {list}',
        howTo:
          'Asigna uno con **!aura heal <effect>** o **!aura hurt <effect>**; un color hex de 6 dígitos vuelve a colorear el estallido predeterminado.',
      },
    },
    deathSaves: {
      enabled:
        'La integración de salvaciones contra muerte está activada. Los marcadores de salvación siguen ahora automáticamente los campos vigilados.',
      disabled: 'La integración de salvaciones contra muerte está desactivada.',
      markerMissingDying:
        'El marcador de moribundo "{tag}" no existe en esta partida, así que no se mostrará. Ejecuta **!aura deathsaves markers** para ver las etiquetas correctas y luego **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'El marcador de estable "{tag}" no existe en esta partida, así que no se mostrará. Ejecuta **!aura deathsaves markers** para ver las etiquetas correctas y luego **!aura deathsaves stablemarker <tag>**.',
      isOff:
        'La integración de salvaciones contra muerte está desactivada. Actívala primero con **!aura deathsaves on**.',
      handledBy:
        'De las salvaciones contra muerte se encarga {owner}, no HealthColors. Cámbialo con **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Selecciona fichas y luego ejecuta **!aura deathsaves sync**.',
      syncQueued:
        'Sincronización de salvaciones en cola para {synced} personaje(s) jugador(es). Se omitieron {npcs} PNJ y {unlinked} selección(es) no vinculada(s) o inexistente(s).',
      successSet: 'Campo(s) de éxito de salvación fijado(s) en "{fields}".',
      failureSet: 'Campo(s) de fallo de salvación fijado(s) en "{fields}".',
      dyingDisabled: 'Marcador de moribundo desactivado.',
      stableDisabled: 'Marcador de estable desactivado.',
      dyingSet: 'Marcador de moribundo fijado en "{tag}".',
      stableSet: 'Marcador de estable fijado en "{tag}".',
      dyingSetMissing:
        'Marcador de moribundo fijado en "{tag}", pero no existe en esta partida y no se mostrará. Ejecuta **!aura deathsaves markers** para encontrar la etiqueta exacta (los marcadores personalizados tienen la forma Name::id).',
      stableSetMissing:
        'Marcador de estable fijado en "{tag}", pero no existe en esta partida y no se mostrará. Ejecuta **!aura deathsaves markers** para encontrar la etiqueta exacta (los marcadores personalizados tienen la forma Name::id).',
      usage:
        'Salvaciones contra muerte: usa on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync o debug.',
      markers: {
        title: 'Marcadores de la campaña',
        intro: 'Usa los botones para asignar el marcador de **moribundo** o de **estable**.',
        colMarker: 'Marcador',
        colButtons: 'Asignar como',
        colTag: 'Etiqueta',
        empty: 'No se encontraron marcadores en la campaña.',
        noImage: '(ninguno)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: las salvaciones contra muerte no se guardan como atributos legacy (una hoja Beacon como D&D 2024).',
        'HealthColors las lee mediante la API de elementos de hoja, que solo devuelve valores **en directo** en **Mod Script Sandbox v{version}** o posterior.',
      ],
      beaconOld: [
        'Esta partida usa **Mod Script Sandbox {sandbox}**, así que las lecturas devuelven los valores predeterminados de la hoja (a menudo todo 0) y los marcadores NO seguirán la hoja.',
        'Cámbialo en Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** y luego Restart. El banner de inicio de la consola de la API debería mostrar entonces **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Este sandbox no informó de su versión, así que revisa el banner de inicio de la consola de la API:',
        '**Sandbox [v1.0 …]**: las lecturas devuelven los valores predeterminados de la hoja (a menudo todo 0) y los marcadores NO seguirán la hoja. Cámbialo en Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** y luego Restart.',
        '**Sandbox [v1.5 …]**: todo listo; ignora este aviso.',
      ],
      beaconOnce:
        'Se muestra una vez por cada inicio del sandbox. **!aura deathsaves debug** muestra estos detalles para cada ficha.',
      unknown: 'desconocida',
    },
    debug: {
      title: 'Depuración de salvaciones contra muerte',
      selectForDebug: 'Selecciona una ficha y luego ejecuta **!aura deathsaves debug**.',
      token: 'Ficha',
      character: 'Personaje',
      isPlayer: 'Personaje jugador',
      bar: 'Barra de salud',
      barValue: '{bar}: valor "{value}", máximo "{max}"',
      on: 'Integración de salvaciones contra muerte activada',
      successFields: 'Campos de éxito',
      failureFields: 'Campos de fallo',
      resolved: 'Valores leídos',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API de elementos de hoja (getSheetItem)',
      available: 'disponible',
      notAvailable: 'no disponible',
      legacy: 'Atributos legacy',
      legacyValue: '{total} en total; campos vigilados guardados como atributos legacy: {hits}/{watched}',
      markersNow: 'Marcadores actuales',
      beaconOld:
        'En esta hoja (Beacon) las salvaciones contra muerte no son atributos legacy y esta partida usa Mod Script Sandbox {sandbox}. La lectura en directo requiere v{version}: en v1.0 los valores se leen como los predeterminados de la hoja y los marcadores no seguirán la hoja.',
      beaconUnknown:
        'En esta hoja (Beacon) las salvaciones contra muerte no son atributos legacy. La lectura en directo requiere Mod Script Sandbox v{version}; este sandbox no informó de su versión, así que revisa el banner de inicio de la consola de la API.',
      beaconOk:
        'En esta hoja (Beacon) las salvaciones contra muerte no son atributos legacy; se leen en directo mediante la API de elementos de hoja.',
      attrs: {
        selectFirst: 'Selecciona una ficha y luego ejecuta **!aura deathsaves attrs [filter]**.',
        notLinked: 'La ficha seleccionada no está vinculada a un personaje.',
        none: 'No hay atributos legacy en "{character}" que coincidan con "{filter}". Las hojas Beacon (como D&D 2024) guardan muchos campos fuera de los atributos legacy, así que no aparecen aquí.',
        header: '{character}: {count} atributo(s) que coinciden con "{filter}"',
      },
      watch: {
        selectFirst: 'Selecciona fichas y luego ejecuta **!aura deathsaves watch** (o watch reset o watch off).',
        noFields: 'No hay campos de salvación que vigilar. Define primero los campos de éxito y de fallo.',
        disabled: 'Vigilancia en directo de salvaciones desactivada para {character}.',
        enabled: '{character}: vigilancia en directo activada; valores iniciales registrados ({summary}).',
        reset: '{character}: valores iniciales registrados de nuevo ({summary}).',
        noChange: '{character}: vigilancia en directo activada, nada cambió ({summary}).',
        statusTitle: 'Vigilancia de salvaciones',
        configured: 'Campos vigilados',
        active: 'Personajes vigilados',
        noneActive: 'No se está vigilando a ningún personaje.',
        newValue: '{field}: nuevo valor "{value}"',
        registered: '{field}: ahora existe como "{value}"',
        gone: '{field}: ya no existe',
        cleared: '{field}: valor borrado (era "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma de los menús, los mensajes y el documento de ayuda.',
      },
      showReadyMessage: {
        label: 'Mostrar el mensaje de inicio al cargar',
        desc: 'Susurrar al DJ una breve tarjeta con los botones Menú y Ayuda cada vez que arranque el sandbox de la API.',
      },
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Ayuda y referencia',
      overview: {
        heading: 'Resumen',
        body: 'HealthColors colorea cada ficha según su salud para que todos vean de un vistazo lo herida que está. En **modo aura** dibuja un anillo de salud en el Aura 1; en **modo tinte** tiñe la ficha entera. Los colores pasan de sano a herido según la paleta elegida, se vuelven negros a 0 PG y azules por encima de los PG máximos. Escribe **!aura** para ver el menú de ajustes. Este documento es solo para el DJ y se regenera cada vez que se carga el script o cambia un ajuste.',
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
        sections: {
          general: 'General',
          owners: 'Quién se encarga de qué (compartido con DeathTracker)',
          health: 'Seguimiento de salud',
          aura: 'Anillo de salud del Aura 1 (modo aura)',
          reference: 'Valores de referencia (no se aplican a las fichas)',
          names: 'Placas de nombre',
          fx: 'Efectos y sonido',
          deathSaves: 'Integración de salvaciones contra muerte (opcional, solo PJ)',
        },
        menu: 'Abrir el menú de ajustes del DJ.',
        settings: 'Publicar en el chat de la partida una copia de solo lectura de los ajustes.',
        handout: 'Regenerar este documento de ayuda.',
        onOff:
          'Activar o desactivar HealthColors en toda la partida. Al desactivarlo, quita su aura o tinte de todas las fichas; al activarlo, vuelve a poner los colores de salud.',
        forceall:
          'Volver a colorear todas las fichas de la capa de objetos. Mientras HealthColors está desactivado, les quita sus colores.',
        update: 'Volver a colorear solo las fichas seleccionadas.',
        reset: 'Restablecer todos los ajustes a sus valores predeterminados.',
        resetAll:
          'Restaurar los valores predeterminados, regenerar los efectos predeterminados y actualizar todas las fichas.',
        set: 'Cambiar un ajuste, como language o showReadyMessage.',
        ownerDeathSaves:
          'Quién sigue las salvaciones contra muerte y pone los marcadores de moribundo, estable y muerto.',
        ownerColours: 'Quién colorea las fichas según su salud (aura o tinte).',
        ownerEffects: 'Quién reproduce los efectos de daño y curación.',
        bar: 'Elegir la barra de la ficha que contiene los PG. La barra 4 requiere Maximum Token Bubbles/Bars en 4.',
        tint: 'Cambiar entre el modo Aura 1 y el modo tinte.',
        palette: 'Elegir la paleta de colores de salud.',
        perc: 'Porcentaje de PG a partir del cual (y por debajo) se muestra el color: 0 = nunca, 100 = siempre.',
        pcNpc: 'Seguir la salud de las fichas de personajes jugadores o de PNJ.',
        dead: 'Añadir el marcador de muerte (X roja) a PNJ o PJ a 0 PG.',
        oneoff: 'Seguir también las fichas no vinculadas a un personaje.',
        size: 'Radio del anillo en unidades de página (normalmente pies) más allá del borde de la ficha. Por defecto, 0,35.',
        a1shape:
          'Forma del anillo: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border o Hex Border.',
        opacity: 'Opacidad del anillo en porcentaje. 100 = sólido.',
        lock: 'Impedir (o permitir) que los jugadores que controlan la ficha editen el Aura 1.',
        a1tint: 'Color de referencia del Aura 1 (el modo aura colorea el anillo según la salud).',
        a2size: 'Radio de referencia del Aura 2.',
        a2shape: 'Forma de referencia del Aura 2 (cualquiera de las seis formas de Roll20).',
        a2tint: 'Color de referencia del Aura 2.',
        gmpc: 'El DJ ve las placas de nombre de los PJ: Sí = siempre, No = nunca, Desactivado = dejar el ajuste de Roll20.',
        gmnpc: 'El DJ ve las placas de nombre de los PNJ.',
        pcpc: 'Los jugadores ven las placas de nombre de los PJ.',
        pcnpc: 'Los jugadores ven las placas de nombre de los PNJ.',
        fx: 'Activar o desactivar los efectos de partículas de curación y daño.',
        heal: 'Efecto de curación: un color hex, un efecto integrado (glow-holy), el nombre o id de un efecto personalizado, o default.',
        hurt: 'Efecto de daño: los mismos tipos que la curación (p. ej. explode-blood).',
        listfx:
          'Listar los efectos personalizados con botones Curación y Daño, además de los nombres de los efectos integrados.',
        resetFx: 'Regenerar los efectos personalizados -DefaultHeal y -DefaultHurt.',
        deadfx:
          'Pista(s) del Jukebox que suenan cuando muere una ficha (sepáralas con comas para elegir una al azar), o None.',
        dsOnOff: 'Activar o desactivar la integración de salvaciones contra muerte.',
        dsSuccess: 'Nombre(s) de los campos de éxito.',
        dsFailure: 'Nombre(s) de los campos de fallo.',
        dsDying: 'Marcador para un PJ moribundo (predeterminado skull).',
        dsStable: 'Marcador para un PJ estable (predeterminado green).',
        dsMarkers: 'Listar las etiquetas de marcadores de estado de la partida.',
        dsSync: 'Volver a comprobar ahora los marcadores de salvación de las fichas seleccionadas.',
        dsDebug: 'Informe de diagnóstico de las fichas seleccionadas.',
        dsWatch: 'Vigilancia de depuración de los campos vigilados.',
        dsWatchStatus: 'Depuración: mostrar los campos y personajes vigilados.',
        dsAttrs: 'Depuración: listar los atributos legacy del personaje seleccionado.',
      },
      shapes: {
        heading: 'Formas y apariencia del aura',
        intro: 'En modo aura, HealthColors controla el Aura 1 de cada ficha coloreada y ajusta:',
        colSetting: 'Ajuste',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
        radius: 'Radio',
        radiusDesc: 'Unidades de página más allá del borde de la ficha (pies en una cuadrícula estándar de 5 pies).',
        shape: 'Forma',
        shapeDesc:
          '**Auto** = Hex en páginas con cuadrícula hexagonal cuando el radio es de al menos una casilla, si no Circle. **Auto Border** = las versiones de contorno. **Keep** = no cambiar nunca la forma de la ficha. O elige Circle, Square, Hex, Circle Border, Square Border o Hex Border. Las formas de borde dibujan un contorno sin sombrear la ficha. Las formas de dos palabras pueden escribirse con o sin espacio.',
        opacity: 'Opacidad',
        opacityDesc: 'Por debajo de 100 el mapa se ve a través del anillo.',
        lock: 'Bloqueo de jugadores',
        lockDesc: 'Impide que los jugadores que controlan la ficha editen el Aura 1 mientras HealthColors la gestiona.',
        after:
          'Cambiar cualquiera de estos ajustes actualiza todas las fichas al instante. En modo aura, los cambios manuales del Aura 1 se deshacen cuando cambian los PG o se guarda la ficha (usa la forma **Keep** para gestionar las formas tú mismo). Pasar al modo tinte borra el Aura 1, devuelve su forma a Circle (salvo con Keep) y permite de nuevo que los jugadores la editen. HealthColors nunca toca el Aura 2. Pasar al modo aura borra el tinte que había puesto HealthColors; después ya no toca el tinte de la ficha, así que se conserva el que pongas tú u otro Mod.',
      },
      palettes: {
        heading: 'Paletas de colores',
        intro:
          'Elige con **!aura palette <name>**; todas las fichas se actualizan al instante. Los colores se mezclan suavemente desde Alto (100 % de PG), pasando por Medio (50 %), hasta Bajo (justo por encima de 0).',
        colPalette: 'Paleta',
        colHigh: 'Alto (100 %)',
        colMid: 'Medio (50 %)',
        colLow: 'Bajo (casi 0)',
        colDead: 'Muerto (0 PG)',
        inUse: '(en uso)',
        above: 'Por encima de los PG máximos (PG temporales) el color siempre es azul:',
      },
      attributes: {
        heading: 'Referencia de atributos',
        intro:
          'HealthColors añade estos atributos a un personaje la primera vez que lo procesa (USECOLOR como **YES**, los demás como **DEFAULT**). Edítalos en la pestaña Attributes and Abilities de la hoja para que un personaje difiera de los ajustes globales.',
        colAttribute: 'Atributo',
        colControls: 'Controla',
        colValues: 'Valores',
        useColor: 'Color de salud',
        useColorValues: 'YES = colorear este personaje según su salud · NO = no colorear nunca sus fichas.',
        useBlood: 'Efecto de daño',
        useBloodValues:
          'DEFAULT = efecto de daño global · OFF o NO = ningún efecto de HealthColors para este personaje · un color hex · uno o más nombres de efecto (integrados o personalizados), separados por comas.',
        useHeal: 'Efecto de curación',
        useHealValues:
          'DEFAULT = efecto de curación global · OFF o NO = sin efecto de curación para este personaje · un color hex · uno o más nombres de efecto, separados por comas.',
        after:
          'Una lista como splatter-blood, Bone Shards reproduce cada entrada. Un efecto personalizado que ya no existe se sustituye por el efecto predeterminado y se avisa una vez al DJ.',
      },
      integrations: {
        heading: 'Integraciones opcionales',
        detected: '(detectado)',
        notInstalled: '(no instalado)',
        on: '(activado)',
        off: '(desactivado)',
        deathSaves: 'Integración de salvaciones contra muerte',
        deathSavesBody:
          'Desactivada por defecto; actívala con **!aura deathsaves on**. Para los personajes jugadores a 0 PG muestra **moribundo** (predeterminado skull), **estable** tras 3 éxitos (predeterminado green) y **muerto** tras 3 fallos (X roja), siguiendo automáticamente los campos de salvación vigilados. Los PNJ conservan solo el marcador de muerte. Reglas en orden: 3 o más fallos = muerto; si no, 3 o más éxitos = estable; si no, moribundo. Curar por encima de 0 PG quita los marcadores.',
        deathSavesFields:
          'Campos vigilados: éxito {success}, fallo {failure}. Para un marcador personalizado como Unconscious, obtén su etiqueta exacta con **!aura deathsaves markers**. Las hojas de D&D 2024 (Beacon) necesitan Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Esta partida: {sandbox}.',
        tokenMod:
          'Cuando TokenMod está instalado, HealthColors escucha sus cambios en las fichas, así que los PG fijados con !token-mod actualizan colores, marcadores y efectos como una edición manual.',
        smartAoe:
          'Cuando SmartAoE está instalado, HealthColors escucha sus cambios en las fichas, así que el daño y la curación de área vuelven a colorear las fichas y actualizan los marcadores de muerte. Si un AoE tiene un zeroHPmarker definido, se usa el marcador de SmartAoE: HealthColors no añade marcador de muerte (ni de moribundo) a una ficha a 0 PG que ya lleve un marcador de 0 PG de SmartAoE. El sonido de muerte sigue sonando.',
        deathTracker:
          'HealthColors y DeathTracker 1.0 o posterior pueden ambos seguir las salvaciones contra muerte con los marcadores de moribundo, estable y muerto, colorear las fichas según su salud y reproducir efectos de daño y curación. Quién se encarga de qué, en el menú, elige HealthColors, DeathTracker o Desactivado para cada uno, y los ajustes de DeathTracker muestran la misma elección: cambiarla en cualquiera de los dos Mods la cambia en ambos. Al principio DeathTracker se encarga de las salvaciones y HealthColors de los colores y efectos; sin DeathTracker, HealthColors se encarga de los tres. El sonido de muerte y las placas de nombre siempre son de HealthColors, y el marcador de malherido (bloodied) siempre de DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr y otros scripts de atributos',
        attributeScriptsBody:
          'Los scripts que cambian el atributo de PG en lugar de la barra de la ficha los detecta el oyente de atributos; no hay nada que configurar.',
        oneClick: 'Opciones de instalación One-Click',
        oneClickBody:
          'Todos los ajustes pueden fijarse de antemano en el diálogo de instalación One-Click. Los valores se aplican en el primer inicio y cada vez que se guarda el diálogo; los cambios hechos con !aura en la partida se conservan entre guardados.',
        api: 'API del script',
        apiBody:
          'Otros scripts pueden pedir a HealthColors que vuelva a colorear una ficha con HealthColors.update(token, prev), donde prev son los valores anteriores de la ficha (o nada).',
      },
      tips: {
        heading: 'Consejos y solución de problemas',
        items: [
          '**Visibilidad del aura:** el radio del anillo está en unidades de página desde el borde de la ficha. El valor predeterminado, 0,35, puede quedar discreto; súbelo (p. ej. a 3) o usa una forma de borde para un anillo más marcado.',
          '**Cambios manuales:** en modo aura, los cambios manuales de color, radio o forma del Aura 1 se deshacen cuando cambian los PG o se guarda la ficha. Usa la forma Keep para gestionar las formas tú mismo, o el modo tinte para dejar libre el Aura 1.',
          '**Forma Auto:** Auto usa Hex en páginas con cuadrícula hexagonal (vertical u horizontal) cuando el radio es de al menos una casilla (p. ej. 5 pies), y Circle en los demás casos. Roll20 dibuja las auras hexagonales y cuadradas en casillas enteras, así que con un radio pequeño esas formas apenas se ven o no se ven.',
          '**Actualizado desde 2.3 o anterior:** si la forma del Aura 1 muestra Keep, el antiguo valor predeterminado Circle se cambió para no alterar las formas existentes. Elige Auto u otra forma para que HealthColors la gestione.',
          '**Cambios de paleta:** cambiar la paleta, el radio, la forma, la opacidad o el bloqueo de jugadores actualiza todas las fichas al instante.',
          '**Fichas no vinculadas:** activa Seguir fichas no vinculadas para colorear fichas que no están vinculadas a un personaje.',
          '**Falta el máximo de PG:** una ficha sin máximo en la barra de salud queda sin colorear hasta que se fije un máximo.',
          '**Barra 4:** la barra 4 solo funciona cuando Game Settings → Maximum Token Bubbles/Bars está en 4.',
          '**"No se encontró el efecto …":** un efecto personalizado que elegiste (curación o daño global, o el USEBLOOD o USEHEAL de un personaje) ya no existe. Ejecuta !aura listfx y elige un efecto válido; mientras tanto se reproduce el estallido predeterminado.',
          '**Los colores de los efectos se ven mal:** algunas combinaciones de sandbox y navegador dibujan los colores de los efectos con imprecisión. HealthColors actualiza sus efectos predeterminados y los genera por id para mantener los colores estables; !aura reset-fx los regenera.',
          '**Los marcadores de salvación no se actualizan:** en hojas de D&D 2024 cambia la partida a Mod Script Sandbox v1.5. Usa !aura deathsaves debug en la ficha, y !aura deathsaves sync para volver a comprobar.',
          '**Este documento:** se regenera cuando se carga el script y tras cada cambio de ajuste. Ejecuta !aura handout si desaparece.',
        ],
      },
      current: {
        heading: 'Ajustes actuales',
        colSetting: 'Ajuste',
        colValue: 'Valor',
        enabled: 'Activado',
        healthBar: 'Barra de salud',
        mode: 'Modo',
        palette: 'Paleta',
        perc: 'Mostrar con % de PG o menos (PJ / PNJ)',
        track: 'Seguir PJ / PNJ',
        dead: 'Marcador de muerte en PJ / PNJ',
        radius: 'Radio del Aura 1 (unidades)',
        shape: 'Forma del Aura 1',
        opacity: 'Opacidad del Aura 1 %',
        lock: 'Bloquear Aura 1 (jugadores)',
        oneOff: 'Seguir fichas no vinculadas',
        fx: 'Efectos de curación / daño',
        deathSound: 'Sonido de muerte',
        deathSaves: 'Integración de salvaciones contra muerte',
        language: 'Idioma',
        showReady: 'Mensaje de inicio al cargar',
      },
      languages: {
        heading: 'Idiomas',
        body: 'HealthColors habla estos idiomas. El menú, los mensajes y este documento usan el elegido con **!aura set language <code>** o la opción Language de One-Click.',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
      },
      credits: {
        heading: 'Créditos',
        body: 'Autor original DXWarlock · edición 1.7.1 de Surok · versión 2 de MidNiteShadow7.',
        maintainer: 'Mantenido por',
      },
    },
  };

  // HealthColors text in Swedish.

  var localeSv = {
    common: {
      yes: 'Ja',
      no: 'Nej',
      off: 'Av',
      none: 'ingen',
      on: 'på',
      unnamedToken: '(namnlös token)',
      unnamed: '(namnlös)',
      any: '(valfri)',
      missing: '(saknas)',
      notFound: '(hittades inte)',
      noneConfigured: '(inga inställda)',
      characterNotFound: '(rollperson hittades inte)',
      unknownCharacter: 'Okänd rollperson ({id})',
      fields: '{count} fält',
      tint: 'Toning',
      aura1: 'Aura 1',
      redX: 'Rött kryss',
    },
    welcome: {
      body: '**HealthColors {version}** är redo. Den färgar tokens efter hälsa när deras HP ändras. Öppna menyn för att välja hälsostapel, aura eller toning och vem som sköter vad med DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** är redo.',
      hint: 'Slå på "{setting}" i menyn för att se ett litet redo-kort varje gång API-sandlådan startar.',
    },
    buttons: {
      menu: 'Meny',
      help: 'Hjälp',
      hideReady: 'Dölj vid start',
      refreshAll: 'Uppdatera alla',
      updateSelected: 'Uppdatera markerade',
      postSettings: 'Skicka inställningar',
      openHelp: 'Öppna hjälp',
      rebuildHelp: 'Bygg om hjälp',
      listFx: 'Lista effekter',
      syncSelected: 'Synka markerade',
      markers: 'Markörer',
      heal: 'Läkning',
      hurt: 'Skada',
      dying: 'Döende',
      stable: 'Stabil',
      open: 'Öppna',
    },
    tips: {
      updateSelected: 'Färga om de markerade tokens nu',
      refreshAll: 'Färga om alla tokens på sidan',
      postSettings: 'Skicka en skrivskyddad kopia av inställningarna till spelchatten',
      tint: 'Växla mellan Aura 1-ringen och toning av token',
      perc: '0 = aldrig, 100 = alltid',
      names: 'Ja = visa alltid, Nej = dölj alltid, Av = rör inte tokens inställning',
    },
    prompts: {
      healthBar: 'Hälsostapel',
      palette: 'Palett',
      pcPercent: 'Procent för RP',
      npcPercent: 'Procent för SLP',
      setting: 'Inställning',
      radius: 'Radie i sidenheter',
      shape: 'Form',
      opacity: 'Opacitet % (1-100)',
      healFx: 'Läkeffekt (hexfärg eller effektnamn eller default)',
      hurtFx: 'Skadeeffekt (hexfärg eller effektnamn eller default)',
      deathSound: 'Jukebox-spår eller None',
      successFields: 'Lyckandefält åtskilda med kommatecken',
      failureFields: 'Misslyckandefält åtskilda med kommatecken',
      dyingMarker: 'Döende-markör',
      stableMarker: 'Stabil-markör',
      colour: 'Färg (6-siffrig hex)',
      language: 'Språk',
      ownerDeathSaves: 'Dödsräddningsslag och 0 HP-markörer',
      ownerColours: 'Hälsofärger',
      ownerEffects: 'Skade- och läkeffekter',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors-inställningar',
      sections: {
        owners: 'Vem sköter vad',
        general: 'Allmänt',
        tracking: 'Spårning och markörer',
        names: 'Namnskyltar',
        aura: 'Aura 1-ring',
        fx: 'Effekter och ljud',
        deathSaves: 'Integration av dödsräddningsslag',
        reference: 'Referensvärden (tillämpas inte)',
      },
      rows: {
        enabled: 'Aktiverad',
        healthBar: 'Hälsostapel',
        colourWith: 'Färga med',
        palette: 'Palett',
        showAtOrBelow: 'Visa vid eller under HP %',
        percValue: 'RP {pc} / SLP {npc}',
        oneOff: 'Spåra olänkade tokens',
        trackPcNpc: 'Spåra RP / SLP',
        deadPcNpc: 'Dödsmarkör RP / SLP',
        pcs: 'RP',
        npcs: 'SLP',
        gmSees: 'SL ser',
        playersSee: 'Spelare ser',
        radius: 'Radie (enheter)',
        shape: 'Form',
        opacity: 'Opacitet %',
        lock: 'Lås för spelare',
        fx: 'Läk- / skadeeffekter',
        healFx: 'Läkeffekt',
        hurtFx: 'Skadeeffekt',
        deathSound: 'Dödsljud',
        fxList: 'Effektlista',
        successFields: 'Lyckandefält',
        failureFields: 'Misslyckandefält',
        dyingStable: 'Döende- / stabil-markör',
        deadMarker: 'Dödsmarkör',
        tools: 'Verktyg',
        aura1Colour: 'Aura 1-färg',
        aura2RadiusShape: 'Aura 2 radie / form',
        aura2Colour: 'Aura 2-färg',
        language: 'Språk',
        showReady: 'Redo-meddelande vid start',
      },
      notes: {
        ownersShared: 'Delas med DeathTracker: ändrar du dem här ändras de även där.',
        ownersAlone: 'DeathTracker är inte installerad, så HealthColors sköter dessa om de inte är satta till Av.',
        tintOn: 'Toningsläget är på: dessa gäller när du växlar tillbaka till Aura 1.',
        deathSavesElsewhere:
          'Dödsräddningsslag och 0 HP-markörer sköts av {owner}, så dessa inställningar används inte.',
        sandbox:
          'Beacon-formulär behöver Mod Script Sandbox v{version} för direktsynk av dödsräddningsslag (detta spel: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Dödsräddningsslag och 0 HP-markörer',
        colours: 'Hälsofärger',
        effects: 'Skade- och läkeffekter',
      },
      off: 'Av',
      notInstalled: '{name} (inte installerad)',
      usage: 'Använd **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Du måste vara SL för att använda det här kommandot.',
      unknown: 'Okänt alternativ "{option}". Skriv **!aura** för menyn.',
      updating: 'Uppdaterar tokens…',
      barSet: 'Hälsostapel satt till {bar}. Uppdaterar alla tokens…',
      barInvalid:
        'Ogiltig stapel "{bar}". Använd **!aura bar 1**, 2, 3 eller 4 (stapel 4 kräver att Maximum Token Bubbles/Bars är satt till 4).',
      handoutRebuilt: 'Hjälphandouten har byggts om.',
      handoutFailed: 'Kunde inte skapa hjälphandouten. Se API-konsolen.',
      stateReset: 'Alla inställningar är återställda till standard.',
      notToken: 'Ett skript bad HealthColors uppdatera något som inte är en token.',
      setUsage: 'Använd **!aura set <setting> <value>**. Inställningar: {settings}.',
      setUnknown: 'Okänd inställning "{setting}".',
      setDone: '{setting} är nu {value}.',
      setInvalid: 'Kan inte ändra {setting} till "{value}". Använd: {allowed}. Den är fortfarande {current}.',
      languageSet: 'HealthColors talar nu {language}.',
      languageUnknown: 'Okänt språk "{language}". Använd en av dessa koder: {codes}.',
    },
    refresh: {
      start: 'Uppdaterar {count} tokens…',
      done: 'Uppdateringen av tokens är klar.',
      selectFirst:
        'Markera en eller flera tokens först och tryck sedan på **Uppdatera markerade** (eller kör **!aura update**).',
      updated: 'Uppdaterade {count} token(s):',
    },
    install: {
      creatingHurt: 'Skapar standardeffekten för skada (-DefaultHurt).',
      creatingHeal: 'Skapar standardeffekten för läkning (-DefaultHeal).',
      resetAll:
        'Fullständig återställning: standardvärden återställda, standardeffekter ombyggda och alla tokens uppdaterade.',
    },
    oneClick: {
      title: 'One-Click-alternativ',
      none: 'One-Click-alternativ inlästa: inga inställningar ändrades.',
      applied: 'Tillämpade One-Click-alternativ:',
    },
    fx: {
      unknownHeal:
        'Okänd läkeffekt "{name}". Använd en hexfärg (t.ex. FDDC5C), en inbyggd effekt som glow-holy eller namnet eller id:t på en egen effekt från **!aura listfx**. Behåller "{current}".',
      unknownHurt:
        'Okänd skadeeffekt "{name}". Använd en hexfärg (t.ex. FF0000), en inbyggd effekt som explode-blood eller namnet eller id:t på en egen effekt från **!aura listfx**. Behåller "{current}".',
      missingHeal:
        'Läkeffekten "{name}" hittades inte. Rätta den med **!aura heal <effect>** (se **!aura listfx**); standardeffekten för läkning spelas i stället.',
      missingHurt:
        'Skadeeffekten "{name}" hittades inte. Rätta den med **!aura hurt <effect>** (se **!aura listfx**); standardeffekten för skada spelas i stället.',
      missingUseHeal:
        'Läkeffekten "{name}" för "{character}" hittades inte. Rätta attributet USEHEAL på den rollpersonen; standardeffekten för läkning spelas i stället.',
      missingUseBlood:
        'Skadeeffekten "{name}" för "{character}" hittades inte. Rätta attributet USEBLOOD på den rollpersonen; standardeffekten för skada spelas i stället.',
      recreating: 'Återskapar standardeffekterna för skada och läkning.',
      list: {
        title: 'Läk- och skadeeffekter',
        current: 'Nu: läkning **{heal}**, skada **{hurt}**',
        colSet: 'Välj',
        colName: 'Egen effekt',
        colId: 'Id',
        empty: 'Inga egna effekter i det här spelet än (skapa dem i menyn Effects).',
        builtin: 'Inbyggda effekter heter typ-färg, till exempel glow-holy eller explode-blood.',
        types: 'Typer: {list}',
        colours: 'Färger: {list}',
        howTo:
          'Välj en med **!aura heal <effect>** eller **!aura hurt <effect>**; en 6-siffrig hexfärg färgar i stället om standardutbrottet.',
      },
    },
    deathSaves: {
      enabled: 'Integration av dödsräddningsslag är på. Markörerna följer nu de bevakade fälten automatiskt.',
      disabled: 'Integration av dödsräddningsslag är av.',
      markerMissingDying:
        'Döende-markören "{tag}" finns inte i det här spelet, så den visas inte. Kör **!aura deathsaves markers** för rätt taggar och sedan **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Stabil-markören "{tag}" finns inte i det här spelet, så den visas inte. Kör **!aura deathsaves markers** för rätt taggar och sedan **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Integration av dödsräddningsslag är av. Slå på den först med **!aura deathsaves on**.',
      handledBy:
        'Dödsräddningsslag sköts av {owner}, inte HealthColors. Ändra det med **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Markera tokens och kör sedan **!aura deathsaves sync**.',
      syncQueued:
        'Synk av dödsräddningsslag köad för {synced} rollperson(er). Hoppade över {npcs} SLP och {unlinked} olänkade eller saknade markeringar.',
      successSet: 'Lyckandefält för dödsräddningsslag satt till "{fields}".',
      failureSet: 'Misslyckandefält för dödsräddningsslag satt till "{fields}".',
      dyingDisabled: 'Döende-markören avstängd.',
      stableDisabled: 'Stabil-markören avstängd.',
      dyingSet: 'Döende-markören satt till "{tag}".',
      stableSet: 'Stabil-markören satt till "{tag}".',
      dyingSetMissing:
        'Döende-markören satt till "{tag}", men den finns inte i det här spelet och visas inte. Kör **!aura deathsaves markers** för att hitta exakt tagg (egna markörer ser ut som Name::id).',
      stableSetMissing:
        'Stabil-markören satt till "{tag}", men den finns inte i det här spelet och visas inte. Kör **!aura deathsaves markers** för att hitta exakt tagg (egna markörer ser ut som Name::id).',
      usage:
        'Dödsräddningsslag: använd on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync eller debug.',
      markers: {
        title: 'Kampanjmarkörer',
        intro: 'Använd knapparna för att välja markör för **döende** eller **stabil**.',
        colMarker: 'Markör',
        colButtons: 'Välj som',
        colTag: 'Tagg',
        empty: 'Inga kampanjmarkörer hittades.',
        noImage: '(ingen)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: dödsräddningsslag lagras inte som äldre attribut (ett Beacon-formulär som D&D 2024).',
        'HealthColors läser dem via formulärobjekt-API:t, som bara returnerar **aktuella** värden i **Mod Script Sandbox v{version}** eller senare.',
      ],
      beaconOld: [
        'Det här spelet kör **Mod Script Sandbox {sandbox}**, så läsningar ger formulärets standardvärden (ofta alla 0) och markörerna följer INTE formuläret.',
        'Byt i Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** och välj sedan Restart. API-konsolens startbanner ska då visa **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Den här sandlådan rapporterade inte sin version, så kontrollera API-konsolens startbanner:',
        '**Sandbox [v1.0 …]**: läsningar ger formulärets standardvärden (ofta alla 0) och markörerna följer INTE formuläret. Byt i Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** och välj sedan Restart.',
        '**Sandbox [v1.5 …]**: allt är klart; bortse från det här meddelandet.',
      ],
      beaconOnce: 'Visas en gång per sandlådestart. **!aura deathsaves debug** visar dessa detaljer för varje token.',
      unknown: 'okänd',
    },
    debug: {
      title: 'Felsökning av dödsräddningsslag',
      selectForDebug: 'Markera en token och kör sedan **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Rollperson',
      isPlayer: 'Spelares rollperson',
      bar: 'Hälsostapel',
      barValue: '{bar}: värde "{value}", max "{max}"',
      on: 'Integration av dödsräddningsslag på',
      successFields: 'Lyckandefält',
      failureFields: 'Misslyckandefält',
      resolved: 'Lästa värden',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Formulärobjekt-API (getSheetItem)',
      available: 'tillgängligt',
      notAvailable: 'inte tillgängligt',
      legacy: 'Äldre attribut',
      legacyValue: '{total} totalt; bevakade fält lagrade som äldre attribut: {hits}/{watched}',
      markersNow: 'Aktuella markörer',
      beaconOld:
        'Dödsräddningsslag är inte äldre attribut på det här formuläret (Beacon) och spelet kör Mod Script Sandbox {sandbox}. Direktläsning kräver v{version}: i v1.0 läses värdena som formulärets standardvärden och markörerna följer inte formuläret.',
      beaconUnknown:
        'Dödsräddningsslag är inte äldre attribut på det här formuläret (Beacon). Direktläsning kräver Mod Script Sandbox v{version}; den här sandlådan rapporterade inte sin version, så kontrollera API-konsolens startbanner.',
      beaconOk:
        'Dödsräddningsslag är inte äldre attribut på det här formuläret (Beacon); de läses direkt via formulärobjekt-API:t.',
      attrs: {
        selectFirst: 'Markera en token och kör sedan **!aura deathsaves attrs [filter]**.',
        notLinked: 'Den markerade token är inte länkad till en rollperson.',
        none: 'Inga äldre attribut på "{character}" matchar "{filter}". Beacon-formulär (som D&D 2024) har många fält utanför de äldre attributen, så de visas inte här.',
        header: '{character}: {count} attribut som matchar "{filter}"',
      },
      watch: {
        selectFirst: 'Markera tokens och kör sedan **!aura deathsaves watch** (eller watch reset eller watch off).',
        noFields: 'Inga fält för dödsräddningsslag att bevaka. Ange lyckande- och misslyckandefälten först.',
        disabled: 'Direktbevakning av dödsräddningsslag avstängd för {character}.',
        enabled: '{character}: direktbevakning på; startvärden sparade ({summary}).',
        reset: '{character}: startvärden sparade på nytt ({summary}).',
        noChange: '{character}: direktbevakning på, inget ändrades ({summary}).',
        statusTitle: 'Bevakning av dödsräddningsslag',
        configured: 'Bevakade fält',
        active: 'Bevakade rollpersoner',
        noneActive: 'Inga rollpersoner bevakas.',
        newValue: '{field}: nytt värde "{value}"',
        registered: '{field}: finns nu som "{value}"',
        gone: '{field}: finns inte längre',
        cleared: '{field}: värdet rensat (var "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Språk',
        desc: 'Språk för menyer, meddelanden och hjälphandouten.',
      },
      showReadyMessage: {
        label: 'Visa redo-meddelandet vid start',
        desc: 'Viska ett litet kort med knapparna Meny och Hjälp till SL varje gång API-sandlådan startar.',
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hjälp och referens',
      overview: {
        heading: 'Översikt',
        body: 'HealthColors färgar varje token efter dess hälsa så att alla med en blick ser hur skadad den är. I **auraläge** ritar den en hälsoring med Aura 1; i **toningsläge** tonas hela token. Färgerna går från frisk till skadad längs den valda paletten, blir svarta vid 0 HP och blå över max-HP. Skriv **!aura** för inställningsmenyn. Den här handouten är bara för SL och byggs om varje gång skriptet laddas eller en inställning ändras.',
      },
      commands: {
        heading: 'Kommandon',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
        sections: {
          general: 'Allmänt',
          owners: 'Vem sköter vad (delas med DeathTracker)',
          health: 'Hälsospårning',
          aura: 'Aura 1-hälsoring (auraläge)',
          reference: 'Referensvärden (tillämpas inte på tokens)',
          names: 'Namnskyltar',
          fx: 'Effekter och ljud',
          deathSaves: 'Integration av dödsräddningsslag (valfri, endast RP)',
        },
        menu: 'Öppna SL:s inställningsmeny.',
        settings: 'Skicka en skrivskyddad kopia av inställningarna till spelchatten.',
        handout: 'Bygg om den här hjälphandouten.',
        onOff:
          'Slå på eller av HealthColors för hela spelet. Av tar bort dess aura eller toning från alla tokens; på lägger tillbaka hälsofärgerna.',
        forceall:
          'Färga om alla tokens på objektlagret. När HealthColors är avslaget tar det i stället bort sina färger från dem.',
        update: 'Färga bara om de markerade tokens.',
        reset: 'Återställ alla inställningar till standard.',
        resetAll: 'Återställ standardvärdena, bygg om standardeffekterna och uppdatera alla tokens.',
        set: 'Ändra en inställning, till exempel language eller showReadyMessage.',
        ownerDeathSaves: 'Vem som spårar dödsräddningsslag och sätter markörerna för döende, stabil och död.',
        ownerColours: 'Vem som färgar tokens efter hälsa (aura eller toning).',
        ownerEffects: 'Vem som spelar skade- och läkeffekterna.',
        bar: 'Välj den tokenstapel som håller HP. Stapel 4 kräver att Maximum Token Bubbles/Bars är satt till 4.',
        tint: 'Växla mellan Aura 1-läge och toningsläge.',
        palette: 'Välj färgpalett för hälsa.',
        perc: 'HP % vid eller under vilken färgen visas: 0 = aldrig, 100 = alltid.',
        pcNpc: 'Spåra hälsa på tokens för spelares rollpersoner eller SLP.',
        dead: 'Lägg dödsmarkören (Rött kryss) på SLP eller RP vid 0 HP.',
        oneoff: 'Spåra även tokens som inte är länkade till en rollperson.',
        size: 'Ringens radie i sidenheter (oftast fot) utanför tokenkanten. Standard 0.35.',
        a1shape:
          'Ringens form: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border eller Hex Border.',
        opacity: 'Ringens opacitet i procent. 100 = helt ogenomskinlig.',
        lock: 'Hindra (eller tillåt) kontrollerande spelare att redigera Aura 1.',
        a1tint: 'Referensfärg för Aura 1 (auraläget färgar ringen efter hälsa).',
        a2size: 'Referensradie för Aura 2.',
        a2shape: 'Referensform för Aura 2 (någon av Roll20:s sex former).',
        a2tint: 'Referensfärg för Aura 2.',
        gmpc: 'SL ser RP:s namnskyltar: Ja = alltid, Nej = aldrig, Av = behåll Roll20-inställningen.',
        gmnpc: 'SL ser SLP:s namnskyltar.',
        pcpc: 'Spelare ser RP:s namnskyltar.',
        pcnpc: 'Spelare ser SLP:s namnskyltar.',
        fx: 'Slå på eller av partikeleffekterna för läkning och skada.',
        heal: 'Läkeffekt: en hexfärg, en inbyggd effekt (glow-holy), namn eller id på en egen effekt, eller default.',
        hurt: 'Skadeeffekt: samma typer som för läkning (t.ex. explode-blood).',
        listfx: 'Lista egna effekter med knapparna Läkning och Skada, samt namnen på de inbyggda effekterna.',
        resetFx: 'Bygg om de egna effekterna -DefaultHeal och -DefaultHurt.',
        deadfx: 'Jukebox-spår som spelas när en token dör (separera med kommatecken för slumpvis val), eller None.',
        dsOnOff: 'Slå på eller av integrationen av dödsräddningsslag.',
        dsSuccess: 'Namn på lyckandefält.',
        dsFailure: 'Namn på misslyckandefält.',
        dsDying: 'Markör för en döende RP (standard skull).',
        dsStable: 'Markör för en stabil RP (standard green).',
        dsMarkers: 'Lista spelets taggar för statusmarkörer.',
        dsSync: 'Kontrollera markörerna för dödsräddningsslag på de markerade tokens igen nu.',
        dsDebug: 'Diagnosrapport för de markerade tokens.',
        dsWatch: 'Felsökningsbevakning av de bevakade fälten.',
        dsWatchStatus: 'Felsökning: visa bevakade fält och rollpersoner.',
        dsAttrs: 'Felsökning: lista den markerade rollpersonens äldre attribut.',
      },
      shapes: {
        heading: 'Auraformer och utseende',
        intro: 'I auraläge tar HealthColors hand om Aura 1 på varje färgad token och ställer in:',
        colSetting: 'Inställning',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
        radius: 'Radie',
        radiusDesc: 'Sidenheter utanför tokenkanten (fot på ett vanligt 5-fotsrutnät).',
        shape: 'Form',
        shapeDesc:
          '**Auto** = Hex på sidor med hexrutnät när radien är minst en ruta, annars Circle. **Auto Border** = konturversionerna. **Keep** = ändra aldrig tokens form. Eller välj Circle, Square, Hex, Circle Border, Square Border eller Hex Border. Konturformer ritar en kontur utan att skugga token. Former med två ord kan skrivas med eller utan mellanslag.',
        opacity: 'Opacitet',
        opacityDesc: 'Under 100 syns kartan genom ringen.',
        lock: 'Spelarlås',
        lockDesc: 'Hindrar kontrollerande spelare att redigera Aura 1 medan HealthColors sköter den.',
        after:
          'Ändrar du någon av dessa uppdateras alla tokens direkt. Manuella ändringar av Aura 1 i auraläge återställs när HP ändras eller token sparas (använd formen **Keep** för att sköta formerna själv). Byte till toningsläge rensar Aura 1, sätter tillbaka formen till Circle (om inte Keep) och låter spelarna redigera den igen. HealthColors rör aldrig Aura 2. Byte till auraläge tar bort toningen som HealthColors hade satt; därefter låter det tokens toning vara, så en toning från dig eller en annan Mod blir kvar.',
      },
      palettes: {
        heading: 'Färgpaletter',
        intro:
          'Välj med **!aura palette <name>**; alla tokens uppdateras direkt. Färgerna övergår mjukt från Hög (100 % HP) via Mellan (50 %) till Låg (strax över 0).',
        colPalette: 'Palett',
        colHigh: 'Hög (100 %)',
        colMid: 'Mellan (50 %)',
        colLow: 'Låg (nära 0)',
        colDead: 'Död (0 HP)',
        inUse: '(används)',
        above: 'Över max-HP (tillfälliga HP) är färgen alltid blå:',
      },
      attributes: {
        heading: 'Attributreferens',
        intro:
          'HealthColors lägger till dessa attribut på en rollperson första gången den behandlas (USECOLOR som **YES**, övriga som **DEFAULT**). Redigera dem på fliken Attributes and Abilities för att låta en rollperson avvika från de globala inställningarna.',
        colAttribute: 'Attribut',
        colControls: 'Styr',
        colValues: 'Värden',
        useColor: 'Hälsofärg',
        useColorValues: 'YES = färga den här rollpersonen efter hälsa · NO = färga aldrig dess tokens.',
        useBlood: 'Skadeeffekt',
        useBloodValues:
          'DEFAULT = global skadeeffekt · OFF eller NO = inga HealthColors-effekter alls för den här rollpersonen · en hexfärg · ett eller flera effektnamn (inbyggda eller egna), åtskilda med kommatecken.',
        useHeal: 'Läkeffekt',
        useHealValues:
          'DEFAULT = global läkeffekt · OFF eller NO = ingen läkeffekt för den här rollpersonen · en hexfärg · ett eller flera effektnamn, åtskilda med kommatecken.',
        after:
          'En lista som splatter-blood, Bone Shards spelar varje post. En egen effekt som inte längre finns ersätts av standardeffekten, och SL får veta det en gång.',
      },
      integrations: {
        heading: 'Valfria integrationer',
        detected: '(upptäckt)',
        notInstalled: '(inte installerad)',
        on: '(på)',
        off: '(av)',
        deathSaves: 'Integration av dödsräddningsslag',
        deathSavesBody:
          'Av som standard; slå på den med **!aura deathsaves on**. För spelares rollpersoner vid 0 HP visas **döende** (standard skull), **stabil** efter 3 lyckanden (standard green) och **död** efter 3 misslyckanden (Rött kryss), och markörerna följer de bevakade fälten automatiskt. SLP behåller den vanliga dödsmarkören. Regler i ordning: 3 eller fler misslyckanden = död, annars 3 eller fler lyckanden = stabil, annars döende. Läkning över 0 HP tar bort markörerna.',
        deathSavesFields:
          'Bevakade fält: lyckande {success}, misslyckande {failure}. För en egen markör som Unconscious får du den exakta taggen med **!aura deathsaves markers**. D&D 2024-formulär (Beacon) behöver Mod Script Sandbox v{version} (Game Settings → Mod Scripts). Detta spel: {sandbox}.',
        tokenMod:
          'När TokenMod är installerad lyssnar HealthColors på dess tokenändringar, så HP som sätts med !token-mod uppdaterar färger, markörer och effekter precis som en manuell ändring.',
        smartAoe:
          'När SmartAoE är installerad lyssnar HealthColors på dess tokenändringar, så skada och läkning över ett område färgar om tokens och uppdaterar dödsmarkörer. Om en AoE har en zeroHPmarker inställd används SmartAoE:s markör i stället: HealthColors lägger ingen dödsmarkör (eller döende-markör) på en token vid 0 HP som redan har en 0 HP-markör från SmartAoE. Dödsljudet spelas ändå.',
        deathTracker:
          'HealthColors och DeathTracker 1.0 eller senare kan båda spåra dödsräddningsslag med markörerna för döende, stabil och död, färga tokens efter hälsa och spela skade- och läkeffekter. Vem sköter vad i menyn väljer HealthColors, DeathTracker eller Av för varje del, och DeathTrackers inställningar visar samma val: ändrar du det i den ena Mod ändras det i båda. Från början sköter DeathTracker dödsräddningsslagen och HealthColors färger och effekter; utan DeathTracker sköter HealthColors alla tre. Dödsljudet och namnskyltarna sköts alltid av HealthColors, och bloodied-markören alltid av DeathTracker.',
        attributeScripts: 'AlterBars, ChatSetAttr och andra attributskript',
        attributeScriptsBody:
          'Skript som ändrar HP-attributet i stället för tokenstapeln fångas upp av attributlyssnaren; inget behöver ställas in.',
        oneClick: 'One-Click-installationsalternativ',
        oneClickBody:
          'Alla inställningar kan ställas in i förväg i One-Click-installationsdialogen. Värdena tillämpas vid första start och varje gång dialogen sparas; ändringar gjorda med !aura i spelet behålls mellan sparningar.',
        api: 'Skript-API',
        apiBody:
          'Andra skript kan be HealthColors färga om en token med HealthColors.update(token, prev), där prev är tokens tidigare värden (eller ingenting).',
      },
      tips: {
        heading: 'Tips och felsökning',
        items: [
          '**Aurans synlighet:** ringens radie anges i sidenheter från tokenkanten. Standardvärdet 0.35 kan se diskret ut; höj det (t.ex. till 3) eller använd en konturform för en tydligare ring.',
          '**Manuella ändringar:** i auraläge återställs manuella ändringar av färg, radie eller form på Aura 1 när HP ändras eller token sparas. Använd formen Keep för att sköta formerna själv, eller toningsläget för att lämna Aura 1 fri.',
          '**Formen Auto:** Auto använder Hex på sidor med hexrutnät (vertikalt eller horisontellt) när radien är minst en ruta (t.ex. 5 fot), och Circle i övrigt. Roll20 ritar hex- och kvadratiska auror i hela rutor, så en liten radie syns knappt eller inte alls med de formerna.',
          '**Uppgraderat från 2.3 eller tidigare:** om formen för Aura 1 visar Keep har den gamla standardformen Circle bytts så att befintliga former inte ändrades. Välj Auto eller en annan form så att HealthColors sköter den.',
          '**Palettbyten:** ändrar du palett, radie, form, opacitet eller spelarlås uppdateras alla tokens direkt.',
          '**Fristående tokens:** slå på Spåra olänkade tokens för att färga tokens som inte är länkade till en rollperson.',
          '**Max-HP saknas:** en token utan max i hälsostapeln lämnas ofärgad tills ett max har satts.',
          '**Stapel 4:** stapel 4 fungerar bara när Game Settings → Maximum Token Bubbles/Bars är satt till 4.',
          '**"Effekten … hittades inte":** en egen effekt du valt (global läkning eller skada, eller en rollpersons USEBLOOD eller USEHEAL) finns inte längre. Kör !aura listfx och välj en giltig effekt; standardutbrottet spelas under tiden.',
          '**Effektfärgerna ser fel ut:** vissa kombinationer av sandlåda och webbläsare ritar effektfärger felaktigt. HealthColors uppdaterar sina standardeffekter och skapar dem via id för att hålla färgerna stabila; !aura reset-fx bygger om dem.',
          '**Markörerna för dödsräddningsslag uppdateras inte:** på D&D 2024-formulär byter du spelet till Mod Script Sandbox v1.5. Använd !aura deathsaves debug på token och !aura deathsaves sync för att kontrollera igen.',
          '**Den här handouten:** den byggs om när skriptet laddas och efter varje inställningsändring. Kör !aura handout om den försvinner.',
        ],
      },
      current: {
        heading: 'Aktuella inställningar',
        colSetting: 'Inställning',
        colValue: 'Värde',
        enabled: 'Aktiverad',
        healthBar: 'Hälsostapel',
        mode: 'Läge',
        palette: 'Palett',
        perc: 'Visa vid eller under HP % (RP / SLP)',
        track: 'Spåra RP / SLP',
        dead: 'Dödsmarkör på RP / SLP',
        radius: 'Aura 1 radie (enheter)',
        shape: 'Aura 1 form',
        opacity: 'Aura 1 opacitet %',
        lock: 'Lås Aura 1 (spelare)',
        oneOff: 'Spåra olänkade tokens',
        fx: 'Läk- / skadeeffekter',
        deathSound: 'Dödsljud',
        deathSaves: 'Integration av dödsräddningsslag',
        language: 'Språk',
        showReady: 'Redo-meddelande vid start',
      },
      languages: {
        heading: 'Språk',
        body: 'HealthColors talar dessa språk. Menyn, meddelandena och den här handouten använder det språk som valts med **!aura set language <code>** eller One-Click-alternativet Language.',
        switch: 'Klicka på en kod för att byta till det språket.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
      },
      credits: {
        heading: 'Tack till',
        body: 'Ursprunglig upphovsperson DXWarlock · 1.7.1-ändring av Surok · version 2 av MidNiteShadow7.',
        maintainer: 'Underhålls av',
      },
    },
  };

  // HealthColors text in Turkish.

  var localeTr = {
    common: {
      yes: 'Evet',
      no: 'Hayır',
      off: 'Kapalı',
      none: 'yok',
      on: 'açık',
      unnamedToken: '(adsız token)',
      unnamed: '(adsız)',
      any: '(herhangi)',
      missing: '(eksik)',
      notFound: '(bulunamadı)',
      noneConfigured: '(ayarlanmamış)',
      characterNotFound: '(karakter bulunamadı)',
      unknownCharacter: 'Bilinmeyen karakter ({id})',
      fields: '{count} alan',
      tint: 'Renk tonu',
      aura1: 'Aura 1',
      redX: 'Kırmızı X',
    },
    welcome: {
      body: "**HealthColors {version}** hazır. Token'ları HP değiştikçe sağlık durumuna göre renklendirir. Sağlık çubuğunu, aura ya da renk tonunu ve DeathTracker ile hangi işi kimin yapacağını seçmek için menüyü açın.",
    },
    ready: {
      body: '**HealthColors {version}** hazır.',
      hint: 'API sandbox her başladığında kısa bir hazır kartı görmek için menüden "{setting}" seçeneğini açın.',
    },
    buttons: {
      menu: 'Menü',
      help: 'Yardım',
      hideReady: 'Açılışta gizle',
      refreshAll: 'Tümünü yenile',
      updateSelected: 'Seçilenleri güncelle',
      postSettings: 'Ayarları paylaş',
      openHelp: 'Yardımı aç',
      rebuildHelp: 'Yardımı yeniden oluştur',
      listFx: 'Efektleri listele',
      syncSelected: 'Seçilenleri eşitle',
      markers: 'İşaretler',
      heal: 'İyileşme',
      hurt: 'Hasar',
      dying: 'Ölmekte',
      stable: 'Stabil',
      open: 'Aç',
    },
    tips: {
      updateSelected: "Seçili token'ları şimdi yeniden renklendir",
      refreshAll: "Sayfadaki tüm token'ları yeniden renklendir",
      postSettings: 'Bu ayarların salt okunur bir kopyasını oyun sohbetine gönder',
      tint: 'Aura 1 halkası ile token renk tonu arasında geçiş yap',
      perc: '0 = asla, 100 = her zaman',
      names: 'Evet = her zaman göster, Hayır = her zaman gizle, Kapalı = token ayarına dokunma',
    },
    prompts: {
      healthBar: 'Sağlık çubuğu',
      palette: 'Palet',
      pcPercent: 'OK yüzdesi',
      npcPercent: 'OOK yüzdesi',
      setting: 'Ayar',
      radius: 'Sayfa biriminde yarıçap',
      shape: 'Şekil',
      opacity: 'Opaklık % (1-100)',
      healFx: 'İyileşme efekti (hex renk veya efekt adı veya default)',
      hurtFx: 'Hasar efekti (hex renk veya efekt adı veya default)',
      deathSound: 'Jukebox parçası veya None',
      successFields: 'Virgülle ayrılmış başarı alanları',
      failureFields: 'Virgülle ayrılmış başarısızlık alanları',
      dyingMarker: 'Ölmekte işareti',
      stableMarker: 'Stabil işareti',
      colour: 'Renk (6 haneli hex)',
      language: 'Dil',
      ownerDeathSaves: 'Ölüm kurtarma zarları ve 0 HP işaretleri',
      ownerColours: 'Sağlık renkleri',
      ownerEffects: 'Hasar ve iyileşme efektleri',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors ayarları',
      sections: {
        owners: 'Hangi işi kim yapar',
        general: 'Genel',
        tracking: 'Takip ve işaretler',
        names: 'İsim etiketleri',
        aura: 'Aura 1 halkası',
        fx: 'Efektler ve ses',
        deathSaves: 'Ölüm Kurtarma Entegrasyonu',
        reference: 'Referans değerler (uygulanmaz)',
      },
      rows: {
        enabled: 'Etkin',
        healthBar: 'Sağlık çubuğu',
        colourWith: 'Renklendirme',
        palette: 'Palet',
        showAtOrBelow: 'HP % bu değer veya altındaysa göster',
        percValue: 'OK {pc} / OOK {npc}',
        oneOff: "Bağlantısız token'ları takip et",
        trackPcNpc: 'OK / OOK takibi',
        deadPcNpc: 'Ölü işareti OK / OOK',
        pcs: 'OK',
        npcs: 'OOK',
        gmSees: 'GM görür',
        playersSee: 'Oyuncular görür',
        radius: 'Yarıçap (birim)',
        shape: 'Şekil',
        opacity: 'Opaklık %',
        lock: 'Oyunculara kilitle',
        fx: 'İyileşme / hasar efektleri',
        healFx: 'İyileşme efekti',
        hurtFx: 'Hasar efekti',
        deathSound: 'Ölüm sesi',
        fxList: 'Efekt listesi',
        successFields: 'Başarı alanları',
        failureFields: 'Başarısızlık alanları',
        dyingStable: 'Ölmekte / stabil işareti',
        deadMarker: 'Ölü işareti',
        tools: 'Araçlar',
        aura1Colour: 'Aura 1 rengi',
        aura2RadiusShape: 'Aura 2 yarıçapı / şekli',
        aura2Colour: 'Aura 2 rengi',
        language: 'Dil',
        showReady: 'Açılışta hazır mesajı',
      },
      notes: {
        ownersShared: 'DeathTracker ile ortak: burada değiştirmek orada da değiştirir.',
        ownersAlone: 'DeathTracker kurulu değil, bu yüzden Kapalı yapılmadıkça bunları HealthColors yürütür.',
        tintOn: "Renk tonu modu açık: bunlar Aura 1'e geri döndüğünüzde uygulanır.",
        deathSavesElsewhere:
          'Ölüm kurtarma zarlarını ve 0 HP işaretlerini {owner} yürütüyor, bu yüzden bu ayarlar kullanılmaz.',
        sandbox:
          'Beacon karakter sayfaları, ölüm kurtarma zarlarının canlı eşitlenmesi için Mod Script Sandbox v{version} gerektirir (bu oyun: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Ölüm kurtarma zarları ve 0 HP işaretleri',
        colours: 'Sağlık renkleri',
        effects: 'Hasar ve iyileşme efektleri',
      },
      off: 'Kapalı',
      notInstalled: '{name} (kurulu değil)',
      usage: '**!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>** kullanın.',
    },
    commands: {
      notGm: 'Bu komutu kullanmak için GM olmalısınız.',
      unknown: 'Bilinmeyen seçenek "{option}". Menü için **!aura** yazın.',
      updating: "Token'lar güncelleniyor…",
      barSet: "Sağlık çubuğu {bar} olarak ayarlandı. Tüm token'lar yenileniyor…",
      barInvalid:
        'Geçersiz çubuk "{bar}". **!aura bar 1**, 2, 3 veya 4 kullanın (çubuk 4 için Maximum Token Bubbles/Bars ayarı 4 olmalıdır).',
      handoutRebuilt: 'Yardım belgesi yeniden oluşturuldu.',
      handoutFailed: 'Yardım belgesi oluşturulamadı. API konsoluna bakın.',
      stateReset: 'Tüm ayarlar varsayılanlarına döndü.',
      notToken: "Bir betik, HealthColors'tan token olmayan bir şeyi güncellemesini istedi.",
      setUsage: '**!aura set <setting> <value>** kullanın. Ayarlar: {settings}.',
      setUnknown: 'Bilinmeyen ayar "{setting}".',
      setDone: '{setting} artık {value}.',
      setInvalid: '{setting}, "{value}" olarak ayarlanamaz. Kullanılabilir: {allowed}. Hâlâ {current}.',
      languageSet: 'HealthColors artık şu dili konuşuyor: {language}.',
      languageUnknown: 'Bilinmeyen dil "{language}". Şu kodlardan birini kullanın: {codes}.',
    },
    refresh: {
      start: '{count} token yenileniyor…',
      done: "Token'ların yenilenmesi tamamlandı.",
      selectFirst:
        'Önce bir veya daha fazla token seçin, ardından **Seçilenleri güncelle** düğmesine basın (veya **!aura update** çalıştırın).',
      updated: '{count} token güncellendi:',
    },
    install: {
      creatingHurt: 'Varsayılan hasar efekti oluşturuluyor (-DefaultHurt).',
      creatingHeal: 'Varsayılan iyileşme efekti oluşturuluyor (-DefaultHeal).',
      resetAll:
        "Tam sıfırlama: varsayılanlar geri yüklendi, varsayılan efektler yeniden oluşturuldu ve tüm token'lar yenilendi.",
    },
    oneClick: {
      title: 'One-Click seçenekleri',
      none: 'One-Click seçenekleri yüklendi: hiçbir ayar değişmedi.',
      applied: 'Uygulanan One-Click seçenekleri:',
    },
    fx: {
      unknownHeal:
        'Bilinmeyen iyileşme efekti "{name}". Bir hex renk (ör. FDDC5C), glow-holy gibi yerleşik bir efekt ya da **!aura listfx** listesinden özel bir efekt adı veya id\'si kullanın. "{current}" korunuyor.',
      unknownHurt:
        'Bilinmeyen hasar efekti "{name}". Bir hex renk (ör. FF0000), explode-blood gibi yerleşik bir efekt ya da **!aura listfx** listesinden özel bir efekt adı veya id\'si kullanın. "{current}" korunuyor.',
      missingHeal:
        'İyileşme efekti "{name}" bulunamadı. **!aura heal <effect>** ile düzeltin (bkz. **!aura listfx**); bu arada varsayılan iyileşme efekti oynatılır.',
      missingHurt:
        'Hasar efekti "{name}" bulunamadı. **!aura hurt <effect>** ile düzeltin (bkz. **!aura listfx**); bu arada varsayılan hasar efekti oynatılır.',
      missingUseHeal:
        '"{character}" için iyileşme efekti "{name}" bulunamadı. O karakterdeki USEHEAL niteliğini düzeltin; bu arada varsayılan iyileşme efekti oynatılır.',
      missingUseBlood:
        '"{character}" için hasar efekti "{name}" bulunamadı. O karakterdeki USEBLOOD niteliğini düzeltin; bu arada varsayılan hasar efekti oynatılır.',
      recreating: 'Varsayılan hasar ve iyileşme efektleri yeniden oluşturuluyor.',
      list: {
        title: 'İyileşme ve hasar efektleri',
        current: 'Şu an: iyileşme **{heal}**, hasar **{hurt}**',
        colSet: 'Ata',
        colName: 'Özel efekt',
        colId: 'Id',
        empty: 'Bu oyunda henüz özel efekt yok (Effects menüsünden oluşturun).',
        builtin: 'Yerleşik efektler tür-renk biçiminde adlandırılır, örneğin glow-holy veya explode-blood.',
        types: 'Türler: {list}',
        colours: 'Renkler: {list}',
        howTo:
          '**!aura heal <effect>** veya **!aura hurt <effect>** ile birini atayın; 6 haneli bir hex renk ise bunun yerine varsayılan patlamayı yeniden renklendirir.',
      },
    },
    deathSaves: {
      enabled:
        'Ölüm Kurtarma Entegrasyonu açık. Ölüm kurtarma işaretleri artık izlenen alanları otomatik olarak takip ediyor.',
      disabled: 'Ölüm Kurtarma Entegrasyonu kapalı.',
      markerMissingDying:
        'Ölmekte işareti "{tag}" bu oyunda bir işaret değil, bu yüzden görünmeyecek. Doğru etiketler için **!aura deathsaves markers**, ardından **!aura deathsaves dyingmarker <tag>** çalıştırın.',
      markerMissingStable:
        'Stabil işareti "{tag}" bu oyunda bir işaret değil, bu yüzden görünmeyecek. Doğru etiketler için **!aura deathsaves markers**, ardından **!aura deathsaves stablemarker <tag>** çalıştırın.',
      isOff: 'Ölüm Kurtarma Entegrasyonu kapalı. Önce **!aura deathsaves on** ile açın.',
      handledBy:
        'Ölüm kurtarma zarlarını HealthColors değil {owner} yürütüyor. **!aura owner deathsaves HealthColors** ile değiştirin.',
      selectForSync: "Token'ları seçin, ardından **!aura deathsaves sync** çalıştırın.",
      syncQueued:
        '{synced} oyuncu karakteri için ölüm kurtarma eşitlemesi sıraya alındı. {npcs} OOK ve {unlinked} bağlantısız veya eksik seçim atlandı.',
      successSet: 'Ölüm kurtarma başarı alan(lar)ı "{fields}" olarak ayarlandı.',
      failureSet: 'Ölüm kurtarma başarısızlık alan(lar)ı "{fields}" olarak ayarlandı.',
      dyingDisabled: 'Ölmekte işareti kapatıldı.',
      stableDisabled: 'Stabil işareti kapatıldı.',
      dyingSet: 'Ölmekte işareti "{tag}" olarak ayarlandı.',
      stableSet: 'Stabil işareti "{tag}" olarak ayarlandı.',
      dyingSetMissing:
        'Ölmekte işareti "{tag}" olarak ayarlandı, ancak bu oyunda böyle bir işaret yok ve görünmeyecek. Tam etiketi bulmak için **!aura deathsaves markers** çalıştırın (özel işaretler Name::id biçimindedir).',
      stableSetMissing:
        'Stabil işareti "{tag}" olarak ayarlandı, ancak bu oyunda böyle bir işaret yok ve görünmeyecek. Tam etiketi bulmak için **!aura deathsaves markers** çalıştırın (özel işaretler Name::id biçimindedir).',
      usage:
        'Ölüm kurtarma zarları: on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync veya debug kullanın.',
      markers: {
        title: 'Kampanya işaretleri',
        intro: '**Ölmekte** veya **stabil** işaretini atamak için düğmeleri kullanın.',
        colMarker: 'İşaret',
        colButtons: 'Şu olarak ata',
        colTag: 'Etiket',
        empty: 'Kampanya işareti bulunamadı.',
        noImage: '(yok)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: ölüm kurtarma zarları eski tip nitelikler olarak saklanmıyor (D&D 2024 gibi bir Beacon karakter sayfası).',
        "HealthColors bunları sayfa öğesi API'si üzerinden okur; bu API yalnızca **Mod Script Sandbox v{version}** veya sonrasında **canlı** değerler döndürür.",
      ],
      beaconOld: [
        'Bu oyun **Mod Script Sandbox {sandbox}** kullanıyor, bu yüzden okumalar sayfanın varsayılan değerlerini döndürür (çoğunlukla hepsi 0) ve işaretler sayfayı takip ETMEZ.',
        'Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** yolundan değiştirin, ardından Restart yapın. API konsolunun açılış başlığında artık **Sandbox [v1.5 …]** yazmalıdır.',
      ],
      beaconUnknown: [
        'Bu sandbox sürümünü bildirmedi, bu yüzden API konsolunun açılış başlığını kontrol edin:',
        '**Sandbox [v1.0 …]**: okumalar sayfanın varsayılan değerlerini döndürür (çoğunlukla hepsi 0) ve işaretler sayfayı takip ETMEZ. Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)** yolundan değiştirin, ardından Restart yapın.',
        '**Sandbox [v1.5 …]**: her şey hazır; bu uyarıyı yok sayın.',
      ],
      beaconOnce:
        'Her sandbox başlangıcında bir kez gösterilir. **!aura deathsaves debug** bu ayrıntıları her token için gösterir.',
      unknown: 'bilinmiyor',
    },
    debug: {
      title: 'Ölüm kurtarma hata ayıklaması',
      selectForDebug: 'Bir token seçin, ardından **!aura deathsaves debug** çalıştırın.',
      token: 'Token',
      character: 'Karakter',
      isPlayer: 'Oyuncu karakteri',
      bar: 'Sağlık çubuğu',
      barValue: '{bar}: değer "{value}", maksimum "{max}"',
      on: 'Ölüm Kurtarma Entegrasyonu açık',
      successFields: 'Başarı alanları',
      failureFields: 'Başarısızlık alanları',
      resolved: 'Okunan değerler',
      sandbox: 'Mod Script Sandbox',
      sheetItem: "Sayfa öğesi API'si (getSheetItem)",
      available: 'kullanılabilir',
      notAvailable: 'kullanılamaz',
      legacy: 'Eski tip nitelikler',
      legacyValue: 'Toplam {total}; eski tip nitelik olarak saklanan izlenen alanlar: {hits}/{watched}',
      markersNow: 'Şu anki işaretler',
      beaconOld:
        "Bu sayfada (Beacon) ölüm kurtarma zarları eski tip nitelik değil ve bu oyun Mod Script Sandbox {sandbox} kullanıyor. Canlı okuma için v{version} gerekir: v1.0'da değerler sayfanın varsayılanları olarak okunur ve işaretler sayfayı takip etmez.",
      beaconUnknown:
        'Bu sayfada (Beacon) ölüm kurtarma zarları eski tip nitelik değil. Canlı okuma için Mod Script Sandbox v{version} gerekir; bu sandbox sürümünü bildirmedi, bu yüzden API konsolunun açılış başlığını kontrol edin.',
      beaconOk:
        "Bu sayfada (Beacon) ölüm kurtarma zarları eski tip nitelik değil; sayfa öğesi API'si üzerinden canlı okunuyorlar.",
      attrs: {
        selectFirst: 'Bir token seçin, ardından **!aura deathsaves attrs [filter]** çalıştırın.',
        notLinked: 'Seçili token bir karaktere bağlı değil.',
        none: '"{character}" üzerinde "{filter}" ile eşleşen eski tip nitelik yok. Beacon sayfaları (D&D 2024 gibi) birçok alanı eski tip niteliklerin dışında tutar, bu yüzden burada görünmezler.',
        header: '{character}: "{filter}" ile eşleşen {count} nitelik',
      },
      watch: {
        selectFirst:
          "Token'ları seçin, ardından **!aura deathsaves watch** (veya watch reset ya da watch off) çalıştırın.",
        noFields: 'İzlenecek ölüm kurtarma alanı yok. Önce başarı ve başarısızlık alanlarını ayarlayın.',
        disabled: '{character} için canlı ölüm kurtarma izlemesi kapatıldı.',
        enabled: '{character}: canlı izleme açık; başlangıç değerleri kaydedildi ({summary}).',
        reset: '{character}: başlangıç değerleri yeniden kaydedildi ({summary}).',
        noChange: '{character}: canlı izleme açık, hiçbir şey değişmedi ({summary}).',
        statusTitle: 'Ölüm kurtarma izlemesi',
        configured: 'İzlenen alanlar',
        active: 'İzlenen karakterler',
        noneActive: 'İzlenen karakter yok.',
        newValue: '{field}: yeni değer "{value}"',
        registered: '{field}: artık "{value}" olarak mevcut',
        gone: '{field}: artık mevcut değil',
        cleared: '{field}: değer temizlendi (önceki "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Dil',
        desc: 'Menüler, mesajlar ve yardım belgesi için dil.',
      },
      showReadyMessage: {
        label: 'Açılışta hazır mesajını göster',
        desc: "API sandbox her başladığında GM'e Menü ve Yardım düğmeli kısa bir kart fısıldar.",
      },
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Yardım ve başvuru',
      overview: {
        heading: 'Genel bakış',
        body: "HealthColors her token'ı sağlık durumuna göre renklendirir, böylece herkes ne kadar yaralı olduğunu bir bakışta görür. **Aura modunda** bir Aura 1 sağlık halkası çizer; **renk tonu modunda** token'ın tamamını renklendirir. Renkler seçilen palet boyunca sağlıklıdan yaralıya doğru değişir, 0 HP'de siyaha ve maksimum HP'nin üstünde maviye döner. Ayarlar menüsü için **!aura** yazın. Bu belge yalnızca GM içindir ve betik her yüklendiğinde veya bir ayar değiştiğinde yeniden oluşturulur.",
      },
      commands: {
        heading: 'Komutlar',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
        sections: {
          general: 'Genel',
          owners: 'Hangi işi kim yapar (DeathTracker ile ortak)',
          health: 'Sağlık takibi',
          aura: 'Aura 1 sağlık halkası (aura modu)',
          reference: "Referans değerler (token'lara uygulanmaz)",
          names: 'İsim etiketleri',
          fx: 'Efektler ve ses',
          deathSaves: 'Ölüm Kurtarma Entegrasyonu (isteğe bağlı, yalnızca oyuncu karakterleri)',
        },
        menu: 'GM ayarlar menüsünü aç.',
        settings: 'Ayarların salt okunur bir kopyasını oyun sohbetine gönder.',
        handout: 'Bu yardım belgesini yeniden oluştur.',
        onOff:
          "HealthColors'ı tüm oyun için aç veya kapat. Kapatmak aurasını veya renk tonunu tüm token'lardan kaldırır; açmak sağlık renklerini geri getirir.",
        forceall:
          "Nesneler katmanındaki tüm token'ları yeniden renklendir. HealthColors kapalıyken bunun yerine renklerini onlardan kaldırır.",
        update: "Yalnızca seçili token'ları yeniden renklendir.",
        reset: 'Tüm ayarları varsayılanlarına sıfırla.',
        resetAll: "Varsayılanları geri yükle, varsayılan efektleri yeniden oluştur ve tüm token'ları yenile.",
        set: 'language veya showReadyMessage gibi bir ayarı değiştir.',
        ownerDeathSaves:
          'Ölüm kurtarma zarlarını kimin takip edeceği ve ölmekte, stabil ve ölü işaretlerini kimin koyacağı.',
        ownerColours: "Token'ları sağlığa göre kimin renklendireceği (aura veya renk tonu).",
        ownerEffects: 'Hasar ve iyileşme efektlerini kimin oynatacağı.',
        bar: "HP'yi tutan token çubuğunu seç. Çubuk 4 için Maximum Token Bubbles/Bars ayarı 4 olmalıdır.",
        tint: 'Aura 1 modu ile renk tonu modu arasında geçiş yap.',
        palette: 'Sağlık renk paletini seç.',
        perc: 'Rengin gösterileceği HP % eşiği (bu değer ve altı): 0 = asla, 100 = her zaman.',
        pcNpc: "Oyuncu karakteri veya OOK token'larında sağlığı takip et.",
        dead: "0 HP'deki OOK'lere veya OK'lere ölü (Kırmızı X) işaretini ekle.",
        oneoff: "Bir karaktere bağlı olmayan token'ları da takip et.",
        size: 'Token kenarının ötesinde sayfa birimiyle (genellikle feet) halka yarıçapı. Varsayılan 0,35.',
        a1shape:
          'Halka şekli: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border veya Hex Border.',
        opacity: 'Yüzde olarak halka opaklığı. 100 = tam opak.',
        lock: "Kontrol eden oyuncuların Aura 1'i düzenlemesini engelle (veya izin ver).",
        a1tint: 'Aura 1 renk referansı (aura modu halkayı sağlığa göre renklendirir).',
        a2size: 'Aura 2 yarıçap referansı.',
        a2shape: "Aura 2 şekil referansı (Roll20'nin altı şeklinden herhangi biri).",
        a2tint: 'Aura 2 renk referansı.',
        gmpc: 'GM, OK isim etiketlerini görür: Evet = her zaman, Hayır = asla, Kapalı = Roll20 ayarını değiştirme.',
        gmnpc: 'GM, OOK isim etiketlerini görür.',
        pcpc: 'Oyuncular OK isim etiketlerini görür.',
        pcnpc: 'Oyuncular OOK isim etiketlerini görür.',
        fx: 'İyileşme ve hasar parçacık efektlerini aç veya kapat.',
        heal: "İyileşme efekti: bir hex renk, yerleşik bir efekt (glow-holy), özel efekt adı veya id'si ya da default.",
        hurt: 'Hasar efekti: iyileşmeyle aynı türler (ör. explode-blood).',
        listfx: 'Özel efektleri İyileşme ve Hasar düğmeleriyle, ayrıca yerleşik efekt adlarını listele.',
        resetFx: '-DefaultHeal ve -DefaultHurt özel efektlerini yeniden oluştur.',
        deadfx: 'Bir token öldüğünde çalınacak Jukebox parça(ları) (rastgele biri için virgülle ayırın) veya None.',
        dsOnOff: 'Ölüm Kurtarma Entegrasyonunu aç veya kapat.',
        dsSuccess: 'Başarı alanı ad(lar)ı.',
        dsFailure: 'Başarısızlık alanı ad(lar)ı.',
        dsDying: 'Ölmekte olan OK için işaret (varsayılan skull).',
        dsStable: 'Stabil OK için işaret (varsayılan green).',
        dsMarkers: 'Oyunun durum işareti etiketlerini listele.',
        dsSync: "Seçili token'ların ölüm kurtarma işaretlerini şimdi yeniden kontrol et.",
        dsDebug: "Seçili token'lar için tanılama raporu.",
        dsWatch: 'İzlenen alanlar için hata ayıklama izleyicisi.',
        dsWatchStatus: 'Hata ayıklama: izlenen alanları ve karakterleri göster.',
        dsAttrs: 'Hata ayıklama: seçili karakterin eski tip niteliklerini listele.',
      },
      shapes: {
        heading: 'Aura şekilleri ve görünüm',
        intro: "Aura modunda HealthColors her renklendirilen token'daki Aura 1'i yönetir ve şunları ayarlar:",
        colSetting: 'Ayar',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
        radius: 'Yarıçap',
        radiusDesc: 'Token kenarının ötesinde sayfa birimi (standart 5 ft ızgarada feet).',
        shape: 'Şekil',
        shapeDesc:
          "**Auto** = yarıçap en az bir ızgara hücresiyse altıgen ızgaralı sayfalarda Hex, aksi halde Circle. **Auto Border** = bunların çerçeve sürümleri. **Keep** = token'ın şeklini asla değiştirme. Ya da Circle, Square, Hex, Circle Border, Square Border veya Hex Border seçin. Çerçeve şekilleri token'ı gölgelemeden bir dış çizgi çizer. İki kelimelik şekiller boşlukla veya boşluksuz yazılabilir.",
        opacity: 'Opaklık',
        opacityDesc: "100'ün altında harita halkanın içinden görünür.",
        lock: 'Oyuncu kilidi',
        lockDesc: "HealthColors yönetirken kontrol eden oyuncuların Aura 1'i düzenlemesini engeller.",
        after:
          "Bunlardan herhangi birini değiştirmek tüm token'ları hemen yeniler. Aura modunda Aura 1'e elle yapılan değişiklikler HP değiştiğinde veya token kaydedildiğinde geri alınır (şekilleri kendiniz yönetmek için **Keep** şeklini kullanın). Renk tonu moduna geçmek Aura 1'i temizler, şeklini Circle'a döndürür (Keep değilse) ve oyuncuların yeniden düzenlemesine izin verir. HealthColors Aura 2'ye asla dokunmaz. Aura moduna geçmek HealthColors'ın ayarladığı renk tonunu temizler; bundan sonra token'ın renk tonuna dokunmaz, böylece sizin veya başka bir Mod'un ayarladığı renk tonu kalır.",
      },
      palettes: {
        heading: 'Renk paletleri',
        intro:
          "**!aura palette <name>** ile seçin; tüm token'lar hemen yenilenir. Renkler Yüksek'ten (%100 HP) Orta (%50) üzerinden Düşük'e (0'ın hemen üstü) yumuşakça geçer.",
        colPalette: 'Palet',
        colHigh: 'Yüksek (%100)',
        colMid: 'Orta (%50)',
        colLow: "Düşük (0'a yakın)",
        colDead: 'Ölü (0 HP)',
        inUse: '(kullanımda)',
        above: "Maksimum HP'nin üstünde (geçici HP) renk her zaman mavidir:",
      },
      attributes: {
        heading: 'Nitelik başvurusu',
        intro:
          'HealthColors bu nitelikleri bir karakteri ilk işlediğinde ekler (USECOLOR **YES** olarak, diğerleri **DEFAULT** olarak). Bir karakterin genel ayarlardan farklı olması için bunları Attributes and Abilities sekmesinde düzenleyin.',
        colAttribute: 'Nitelik',
        colControls: 'Denetler',
        colValues: 'Değerler',
        useColor: 'Sağlık rengi',
        useColorValues: "YES = bu karakteri sağlığa göre renklendir · NO = token'larını asla renklendirme.",
        useBlood: 'Hasar efekti',
        useBloodValues:
          'DEFAULT = genel hasar efekti · OFF veya NO = bu karakter için hiçbir HealthColors efekti yok · bir hex renk · virgülle ayrılmış bir veya daha fazla efekt adı (yerleşik veya özel).',
        useHeal: 'İyileşme efekti',
        useHealValues:
          'DEFAULT = genel iyileşme efekti · OFF veya NO = bu karakter için iyileşme efekti yok · bir hex renk · virgülle ayrılmış bir veya daha fazla efekt adı.',
        after:
          "splatter-blood, Bone Shards gibi bir liste her girdiyi oynatır. Artık var olmayan özel bir efektin yerine varsayılan efekt oynatılır ve GM'e bir kez bildirilir.",
      },
      integrations: {
        heading: 'İsteğe bağlı entegrasyonlar',
        detected: '(algılandı)',
        notInstalled: '(kurulu değil)',
        on: '(açık)',
        off: '(kapalı)',
        deathSaves: 'Ölüm Kurtarma Entegrasyonu',
        deathSavesBody:
          "Varsayılan olarak kapalıdır; **!aura deathsaves on** ile açın. 0 HP'deki oyuncu karakterleri için **ölmekte** (varsayılan skull), 3 başarıdan sonra **stabil** (varsayılan green) ve 3 başarısızlıktan sonra **ölü** (Kırmızı X) gösterir ve izlenen ölüm kurtarma alanlarını otomatik olarak takip eder. OOK'ler basit ölü işaretini korur. Sırayla kurallar: 3 veya daha fazla başarısızlık = ölü, değilse 3 veya daha fazla başarı = stabil, değilse ölmekte. 0 HP'nin üstüne iyileşmek işaretleri kaldırır.",
        deathSavesFields:
          'İzlenen alanlar: başarı {success}, başarısızlık {failure}. Unconscious gibi özel bir işaretin tam etiketini **!aura deathsaves markers** ile öğrenin. D&D 2024 (Beacon) sayfaları Mod Script Sandbox v{version} gerektirir (Game Settings → Mod Scripts). Bu oyun: {sandbox}.',
        tokenMod:
          'TokenMod kuruluysa HealthColors onun token değişikliklerini dinler, böylece !token-mod ile ayarlanan HP, renkleri, işaretleri ve efektleri elle yapılan bir düzenleme gibi günceller.',
        smartAoe:
          "SmartAoE kuruluysa HealthColors onun token değişikliklerini dinler, böylece alan hasarı ve iyileşmesi token'ları yeniden renklendirir ve ölü işaretlerini günceller. Bir AoE'de zeroHPmarker ayarlıysa bunun yerine SmartAoE'nin işareti kullanılır: HealthColors, zaten bir SmartAoE 0 HP işareti taşıyan 0 HP'deki bir token'a ölü (veya ölmekte) işareti eklemez. Ölüm sesi yine de çalar.",
        deathTracker:
          "HealthColors ve DeathTracker 1.0 veya sonrası, ölüm kurtarma zarlarını ölmekte, stabil ve ölü işaretleriyle takip edebilir, token'ları sağlığa göre renklendirebilir ve hasar ve iyileşme efektlerini oynatabilir. Menüdeki Hangi işi kim yapar bölümü her biri için HealthColors, DeathTracker veya Kapalı seçer ve DeathTracker'ın ayarları da aynı seçimi gösterir: herhangi bir Mod'da değiştirmek ikisinde de değiştirir. Başlangıçta ölüm kurtarma zarlarını DeathTracker, renkleri ve efektleri HealthColors yürütür; DeathTracker olmadan üçünü de HealthColors yürütür. Ölüm sesi ve isim etiketleri her zaman HealthColors'a, bloodied işareti ise her zaman DeathTracker'a aittir.",
        attributeScripts: 'AlterBars, ChatSetAttr ve diğer nitelik betikleri',
        attributeScriptsBody:
          'Token çubuğu yerine HP niteliğini değiştiren betikler nitelik dinleyicisi tarafından yakalanır; hiçbir şey ayarlamanız gerekmez.',
        oneClick: 'One-Click kurulum seçenekleri',
        oneClickBody:
          'Her ayar One-Click kurulum penceresinde önceden belirlenebilir. Değerler ilk başlangıçta ve pencere her kaydedildiğinde uygulanır; oyun içinde !aura ile yapılan değişiklikler kayıtlar arasında korunur.',
        api: "Betik API'si",
        apiBody:
          "Diğer betikler HealthColors.update(token, prev) ile HealthColors'tan bir token'ı yeniden renklendirmesini isteyebilir; burada prev token'ın önceki değerleridir (veya hiçbir şey).",
      },
      tips: {
        heading: 'İpuçları ve sorun giderme',
        items: [
          '**Aura görünürlüğü:** halka yarıçapı token kenarından itibaren sayfa birimiyle ölçülür. Varsayılan 0,35 belli belirsiz görünebilir; artırın (ör. 3) veya daha belirgin bir halka için çerçeve şekli kullanın.',
          "**Elle değişiklikler:** aura modunda Aura 1'in rengine, yarıçapına veya şekline elle yapılan değişiklikler HP değiştiğinde veya token kaydedildiğinde geri alınır. Şekilleri kendiniz yönetmek için Keep şeklini, Aura 1'i serbest bırakmak için renk tonu modunu kullanın.",
          '**Auto şekli:** Auto, yarıçap en az bir ızgara hücresi (ör. 5 ft) olduğunda altıgen ızgaralı sayfalarda (dikey veya yatay) Hex, aksi halde Circle kullanır. Roll20 altıgen ve kare auraları tam ızgara hücreleriyle çizer, bu yüzden küçük bir yarıçap bu şekillerde çok az görünür veya hiç görünmez.',
          "**2.3 veya önceki sürümden yükseltme:** Aura 1 şekli Keep gösteriyorsa, mevcut şekiller değişmesin diye eski varsayılan Circle değiştirilmiştir. HealthColors'ın yönetmesi için Auto veya başka bir şekil seçin.",
          "**Palet değişiklikleri:** paleti, yarıçapı, şekli, opaklığı veya oyuncu kilidini değiştirmek tüm token'ları hemen yeniler.",
          "**Tekil token'lar:** bir karaktere bağlı olmayan token'ları renklendirmek için Bağlantısız token'ları takip et seçeneğini açın.",
          '**Maksimum HP eksik:** sağlık çubuğunda maksimumu olmayan bir token, maksimum ayarlanana kadar renksiz kalır.',
          '**Çubuk 4:** çubuk 4 yalnızca Game Settings → Maximum Token Bubbles/Bars 4 olarak ayarlandığında çalışır.',
          '**"Efekt … bulunamadı":** seçtiğiniz özel bir efekt (genel iyileşme veya hasar ya da bir karakterin USEBLOOD veya USEHEAL değeri) artık yok. !aura listfx çalıştırıp geçerli bir efekt seçin; bu arada varsayılan patlama oynatılır.',
          '**Efekt renkleri yanlış görünüyor:** bazı sandbox ve tarayıcı birleşimleri efekt renklerini hatalı çizer. HealthColors renkleri sabit tutmak için varsayılan efektlerini günceller ve onları id ile oluşturur; !aura reset-fx onları yeniden oluşturur.',
          "**Ölüm kurtarma işaretleri güncellenmiyor:** D&D 2024 sayfalarında oyunu Mod Script Sandbox v1.5'e geçirin. Token üzerinde !aura deathsaves debug, yeniden kontrol için !aura deathsaves sync kullanın.",
          '**Bu belge:** betik yüklendiğinde ve her ayar değişikliğinden sonra yeniden oluşturulur. Kaybolursa !aura handout çalıştırın.',
        ],
      },
      current: {
        heading: 'Geçerli ayarlar',
        colSetting: 'Ayar',
        colValue: 'Değer',
        enabled: 'Etkin',
        healthBar: 'Sağlık çubuğu',
        mode: 'Mod',
        palette: 'Palet',
        perc: 'HP % bu değer veya altındaysa göster (OK / OOK)',
        track: 'OK / OOK takibi',
        dead: 'OK / OOK üzerinde ölü işareti',
        radius: 'Aura 1 yarıçapı (birim)',
        shape: 'Aura 1 şekli',
        opacity: 'Aura 1 opaklığı %',
        lock: 'Aura 1 kilidi (oyuncular)',
        oneOff: "Bağlantısız token'ları takip et",
        fx: 'İyileşme / hasar efektleri',
        deathSound: 'Ölüm sesi',
        deathSaves: 'Ölüm Kurtarma Entegrasyonu',
        language: 'Dil',
        showReady: 'Açılışta hazır mesajı',
      },
      languages: {
        heading: 'Diller',
        body: 'HealthColors şu dilleri konuşur. Menü, mesajlar ve bu belge **!aura set language <code>** veya One-Click Language seçeneğiyle seçilen dili kullanır.',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel adı',
      },
      credits: {
        heading: 'Emeği geçenler',
        body: 'Özgün yazar DXWarlock · 1.7.1 düzenlemesi Surok · sürüm 2 MidNiteShadow7.',
        maintainer: 'Bakımını yapan',
      },
    },
  };

  // HealthColors text in Ukrainian.

  var localeUk = {
    common: {
      yes: 'Так',
      no: 'Ні',
      off: 'Вимк.',
      none: 'немає',
      on: 'увімк.',
      unnamedToken: '(токен без назви)',
      unnamed: '(без назви)',
      any: '(будь-який)',
      missing: '(відсутній)',
      notFound: '(не знайдено)',
      noneConfigured: '(не налаштовано)',
      characterNotFound: '(персонажа не знайдено)',
      unknownCharacter: 'Невідомий персонаж ({id})',
      fields: 'полів: {count}',
      tint: 'Відтінок',
      aura1: 'Аура 1',
      redX: 'Червоний хрест',
    },
    welcome: {
      body: "**HealthColors {version}** готовий до роботи. Він забарвлює токени за здоров'ям, коли змінюються їхні HP. Відкрийте меню, щоб вибрати смугу здоров'я, ауру чи відтінок, а також хто чим займається разом із DeathTracker.",
    },
    ready: {
      body: '**HealthColors {version}** готовий до роботи.',
      hint: 'Щоб під час кожного запуску пісочниці API бачити коротку картку готовності, увімкніть у меню «{setting}».',
    },
    buttons: {
      menu: 'Меню',
      help: 'Довідка',
      hideReady: 'Не показувати',
      refreshAll: 'Оновити всі',
      updateSelected: 'Оновити вибрані',
      postSettings: 'Показати налаштування',
      openHelp: 'Відкрити довідку',
      rebuildHelp: 'Перебудувати довідку',
      listFx: 'Список ефектів',
      syncSelected: 'Синхр. вибрані',
      markers: 'Маркери',
      heal: 'Лікування',
      hurt: 'Поранення',
      dying: 'При смерті',
      stable: 'Стабільний',
      open: 'Відкрити',
    },
    tips: {
      updateSelected: 'Перефарбувати вибрані токени зараз',
      refreshAll: 'Перефарбувати всі токени на сторінці',
      postSettings: 'Надіслати в чат гри копію цих налаштувань лише для читання',
      tint: 'Перемкнути між кільцем Аури 1 і відтінком токена',
      perc: '0 = ніколи, 100 = завжди',
      names: 'Так = завжди показувати, Ні = завжди приховувати, Вимк. = не змінювати налаштування токена',
    },
    prompts: {
      healthBar: "Смуга здоров'я",
      palette: 'Палітра',
      pcPercent: 'Відсоток для PC',
      npcPercent: 'Відсоток для NPC',
      setting: 'Налаштування',
      radius: 'Радіус в одиницях сторінки',
      shape: 'Форма',
      opacity: 'Непрозорість % (1-100)',
      healFx: 'Ефект лікування (hex-колір або назва ефекту або default)',
      hurtFx: 'Ефект поранення (hex-колір або назва ефекту або default)',
      deathSound: 'Трек Jukebox або None',
      successFields: 'Поля успіхів через кому',
      failureFields: 'Поля провалів через кому',
      dyingMarker: 'Маркер «при смерті»',
      stableMarker: 'Маркер «стабільний»',
      colour: 'Колір (6-значний hex)',
      language: 'Мова',
      ownerDeathSaves: 'Рятівні кидки від смерті та маркери при 0 HP',
      ownerColours: "Кольори здоров'я",
      ownerEffects: 'Ефекти поранення й лікування',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'Налаштування HealthColors',
      sections: {
        owners: 'Хто чим займається',
        general: 'Загальні',
        tracking: 'Відстеження й маркери',
        names: 'Таблички з іменами',
        aura: 'Кільце Аури 1',
        fx: 'Ефекти та звук',
        deathSaves: 'Інтеграція рятівних кидків від смерті',
        reference: 'Довідкові значення (не застосовуються)',
      },
      rows: {
        enabled: 'Увімкнено',
        healthBar: "Смуга здоров'я",
        colourWith: 'Чим забарвлювати',
        palette: 'Палітра',
        showAtOrBelow: 'Показувати при HP % не вище',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: "Відстежувати непов'язані токени",
        trackPcNpc: 'Відстежувати PC / NPC',
        deadPcNpc: 'Маркер смерті PC / NPC',
        pcs: 'PC',
        npcs: 'NPC',
        gmSees: 'Майстер бачить',
        playersSee: 'Гравці бачать',
        radius: 'Радіус (одиниці)',
        shape: 'Форма',
        opacity: 'Непрозорість %',
        lock: 'Блокування для гравців',
        fx: 'Ефекти лікування / поранення',
        healFx: 'Ефект лікування',
        hurtFx: 'Ефект поранення',
        deathSound: 'Звук смерті',
        fxList: 'Список ефектів',
        successFields: 'Поля успіхів',
        failureFields: 'Поля провалів',
        dyingStable: 'Маркер «при смерті» / «стабільний»',
        deadMarker: 'Маркер смерті',
        tools: 'Інструменти',
        aura1Colour: 'Колір Аури 1',
        aura2RadiusShape: 'Радіус / форма Аури 2',
        aura2Colour: 'Колір Аури 2',
        language: 'Мова',
        showReady: 'Повідомлення про готовність під час запуску',
      },
      notes: {
        ownersShared: 'Спільні з DeathTracker: зміна тут змінює їх і там.',
        ownersAlone: 'DeathTracker не встановлено, тому HealthColors займається цим, якщо не вибрано «Вимк.».',
        tintOn: 'Увімкнено режим відтінку: ці налаштування застосуються, коли ви повернетеся до Аури 1.',
        deathSavesElsewhere:
          'Рятівними кидками від смерті та маркерами при 0 HP займається {owner}, тому ці налаштування не використовуються.',
        sandbox:
          'Аркушам Beacon для синхронізації рятівних кидків від смерті в реальному часі потрібен Mod Script Sandbox v{version} (у цій грі: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Рятівні кидки від смерті та маркери при 0 HP',
        colours: "Кольори здоров'я",
        effects: 'Ефекти поранення й лікування',
      },
      off: 'Вимк.',
      notInstalled: '{name} (не встановлено)',
      usage: 'Використовуйте **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'Ця команда доступна лише майстрові.',
      unknown: 'Невідомий параметр «{option}». Введіть **!aura**, щоб відкрити меню.',
      updating: 'Оновлення токенів…',
      barSet: "Смуга здоров'я: {bar}. Оновлюю всі токени…",
      barInvalid:
        'Неправильна смуга «{bar}». Використовуйте **!aura bar 1**, 2, 3 або 4 (для смуги 4 параметр Maximum Token Bubbles/Bars має дорівнювати 4).',
      handoutRebuilt: 'Роздатковий матеріал довідки перебудовано.',
      handoutFailed: 'Не вдалося створити роздатковий матеріал довідки. Дивіться консоль API.',
      stateReset: 'Усі налаштування скинуто до типових значень.',
      notToken: "Скрипт попросив HealthColors оновити об'єкт, який не є токеном.",
      setUsage: 'Використовуйте **!aura set <setting> <value>**. Налаштування: {settings}.',
      setUnknown: 'Невідоме налаштування «{setting}».',
      setDone: '{setting}: тепер {value}.',
      setInvalid:
        'Не можна задати для {setting} значення «{value}». Використовуйте: {allowed}. Значення й далі {current}.',
      languageSet: 'Мова HealthColors: {language}.',
      languageUnknown: 'Невідома мова «{language}». Використовуйте один із цих кодів: {codes}.',
    },
    refresh: {
      start: 'Оновлюю токени: {count}…',
      done: 'Оновлення токенів завершено.',
      selectFirst:
        'Спочатку виберіть один або кілька токенів, потім натисніть **Оновити вибрані** (або виконайте **!aura update**).',
      updated: 'Оновлено токенів ({count}):',
    },
    install: {
      creatingHurt: 'Створюю типовий ефект поранення (-DefaultHurt).',
      creatingHeal: 'Створюю типовий ефект лікування (-DefaultHeal).',
      resetAll: 'Повне скидання: типові налаштування відновлено, типові ефекти перебудовано, усі токени оновлено.',
    },
    oneClick: {
      title: 'Параметри One-Click',
      none: 'Параметри One-Click завантажено: налаштування не змінилися.',
      applied: 'Застосовано параметри One-Click:',
    },
    fx: {
      unknownHeal:
        'Невідомий ефект лікування «{name}». Вкажіть hex-колір (наприклад, FDDC5C), вбудований ефект, як-от glow-holy, або назву чи id власного ефекту з **!aura listfx**. Залишаю «{current}».',
      unknownHurt:
        'Невідомий ефект поранення «{name}». Вкажіть hex-колір (наприклад, FF0000), вбудований ефект, як-от explode-blood, або назву чи id власного ефекту з **!aura listfx**. Залишаю «{current}».',
      missingHeal:
        'Ефект лікування «{name}» не знайдено. Виправте його командою **!aura heal <effect>** (див. **!aura listfx**); поки що відтворюється типовий ефект лікування.',
      missingHurt:
        'Ефект поранення «{name}» не знайдено. Виправте його командою **!aura hurt <effect>** (див. **!aura listfx**); поки що відтворюється типовий ефект поранення.',
      missingUseHeal:
        'Ефект лікування «{name}» для «{character}» не знайдено. Виправте атрибут USEHEAL цього персонажа; поки що відтворюється типовий ефект лікування.',
      missingUseBlood:
        'Ефект поранення «{name}» для «{character}» не знайдено. Виправте атрибут USEBLOOD цього персонажа; поки що відтворюється типовий ефект поранення.',
      recreating: 'Перестворюю типові ефекти поранення й лікування.',
      list: {
        title: 'Ефекти лікування й поранення',
        current: 'Зараз: лікування **{heal}**, поранення **{hurt}**',
        colSet: 'Задати',
        colName: 'Власний ефект',
        colId: 'Id',
        empty: 'У цій грі ще немає власних ефектів (створіть їх у меню Effects).',
        builtin: 'Вбудовані ефекти мають назви тип-колір, наприклад glow-holy або explode-blood.',
        types: 'Типи: {list}',
        colours: 'Кольори: {list}',
        howTo:
          'Задайте ефект командою **!aura heal <effect>** або **!aura hurt <effect>**; 6-значний hex-колір натомість перефарбовує типовий спалах.',
      },
    },
    deathSaves: {
      enabled:
        'Інтеграцію рятівних кидків від смерті увімкнено. Маркери рятівних кидків тепер автоматично стежать за відстежуваними полями.',
      disabled: 'Інтеграцію рятівних кидків від смерті вимкнено.',
      markerMissingDying:
        'Маркера «при смерті» «{tag}» немає в цій грі, тому його не буде видно. Виконайте **!aura deathsaves markers**, щоб дізнатися правильні теги, потім **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Маркера «стабільний» «{tag}» немає в цій грі, тому його не буде видно. Виконайте **!aura deathsaves markers**, щоб дізнатися правильні теги, потім **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Інтеграцію рятівних кидків від смерті вимкнено. Спочатку увімкніть її командою **!aura deathsaves on**.',
      handledBy:
        'Рятівними кидками від смерті займається {owner}, а не HealthColors. Змініть це командою **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Виберіть токени, потім виконайте **!aura deathsaves sync**.',
      syncQueued:
        "Синхронізацію рятівних кидків поставлено в чергу для персонажів гравців: {synced}. Пропущено NPC: {npcs}, непов'язаних або відсутніх вибраних об'єктів: {unlinked}.",
      successSet: 'Поля успіхів рятівних кидків: «{fields}».',
      failureSet: 'Поля провалів рятівних кидків: «{fields}».',
      dyingDisabled: 'Маркер «при смерті» вимкнено.',
      stableDisabled: 'Маркер «стабільний» вимкнено.',
      dyingSet: 'Маркер «при смерті»: «{tag}».',
      stableSet: 'Маркер «стабільний»: «{tag}».',
      dyingSetMissing:
        'Маркер «при смерті» задано як «{tag}», але такого маркера немає в цій грі, і його не буде видно. Виконайте **!aura deathsaves markers**, щоб знайти точний тег (власні маркери мають вигляд Name::id).',
      stableSetMissing:
        'Маркер «стабільний» задано як «{tag}», але такого маркера немає в цій грі, і його не буде видно. Виконайте **!aura deathsaves markers**, щоб знайти точний тег (власні маркери мають вигляд Name::id).',
      usage:
        'Рятівні кидки від смерті: використовуйте on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync або debug.',
      markers: {
        title: 'Маркери кампанії',
        intro: 'Кнопками задайте маркер **при смерті** або **стабільний**.',
        colMarker: 'Маркер',
        colButtons: 'Задати як',
        colTag: 'Тег',
        empty: 'Маркерів кампанії не знайдено.',
        noImage: '(немає)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: рятівні кидки від смерті не зберігаються як застарілі атрибути (аркуш Beacon, як-от D&D 2024).',
        'HealthColors читає їх через API елементів аркуша, який повертає **актуальні** значення лише в **Mod Script Sandbox v{version}** або новіших.',
      ],
      beaconOld: [
        'Ця гра працює на **Mod Script Sandbox {sandbox}**, тому читання повертає типові значення аркуша (часто всі 0), і маркери НЕ стежитимуть за аркушем.',
        'Перемкніть у Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, потім Restart. Після цього стартовий банер консолі API має показувати **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'Ця пісочниця не повідомила свою версію, тому перевірте стартовий банер консолі API:',
        '**Sandbox [v1.0 …]**: читання повертає типові значення аркуша (часто всі 0), і маркери НЕ стежитимуть за аркушем. Перемкніть у Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, потім Restart.',
        '**Sandbox [v1.5 …]**: усе налаштовано; не зважайте на це повідомлення.',
      ],
      beaconOnce:
        'Показується один раз за запуск пісочниці. **!aura deathsaves debug** показує ці відомості для кожного токена.',
      unknown: 'невідомо',
    },
    debug: {
      title: 'Налагодження рятівних кидків від смерті',
      selectForDebug: 'Виберіть токен, потім виконайте **!aura deathsaves debug**.',
      token: 'Токен',
      character: 'Персонаж',
      isPlayer: 'Персонаж гравця',
      bar: "Смуга здоров'я",
      barValue: '{bar}: значення «{value}», максимум «{max}»',
      on: 'Інтеграцію рятівних кидків від смерті увімкнено',
      successFields: 'Поля успіхів',
      failureFields: 'Поля провалів',
      resolved: 'Прочитані значення',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'API елементів аркуша (getSheetItem)',
      available: 'доступний',
      notAvailable: 'недоступний',
      legacy: 'Застарілі атрибути',
      legacyValue: 'Усього {total}; відстежувані поля, що зберігаються як застарілі атрибути: {hits}/{watched}',
      markersNow: 'Поточні маркери',
      beaconOld:
        'На цьому аркуші (Beacon) рятівні кидки від смерті не є застарілими атрибутами, а гра працює на Mod Script Sandbox {sandbox}. Для читання в реальному часі потрібна v{version}: у v1.0 значення читаються як типові значення аркуша, і маркери не стежитимуть за аркушем.',
      beaconUnknown:
        'На цьому аркуші (Beacon) рятівні кидки від смерті не є застарілими атрибутами. Для читання в реальному часі потрібен Mod Script Sandbox v{version}; ця пісочниця не повідомила свою версію, тому перевірте стартовий банер консолі API.',
      beaconOk:
        'На цьому аркуші (Beacon) рятівні кидки від смерті не є застарілими атрибутами; вони читаються в реальному часі через API елементів аркуша.',
      attrs: {
        selectFirst: 'Виберіть токен, потім виконайте **!aura deathsaves attrs [filter]**.',
        notLinked: "Вибраний токен не пов'язаний з персонажем.",
        none: 'У «{character}» немає застарілих атрибутів, що відповідають «{filter}». Аркуші Beacon (як-от D&D 2024) зберігають багато полів поза застарілими атрибутами, тому їх тут немає.',
        header: '{character}: атрибутів, що відповідають «{filter}»: {count}',
      },
      watch: {
        selectFirst: 'Виберіть токени, потім виконайте **!aura deathsaves watch** (або watch reset чи watch off).',
        noFields: 'Немає полів рятівних кидків для відстеження. Спочатку задайте поля успіхів і провалів.',
        disabled: 'Відстеження рятівних кидків у реальному часі вимкнено для {character}.',
        enabled: '{character}: відстеження увімкнено; початкові значення записано ({summary}).',
        reset: '{character}: початкові значення записано знову ({summary}).',
        noChange: '{character}: відстеження увімкнено, нічого не змінилося ({summary}).',
        statusTitle: 'Відстеження рятівних кидків',
        configured: 'Відстежувані поля',
        active: 'Відстежувані персонажі',
        noneActive: 'Жоден персонаж не відстежується.',
        newValue: '{field}: нове значення «{value}»',
        registered: '{field}: тепер є зі значенням «{value}»',
        gone: '{field}: більше немає',
        cleared: '{field}: значення очищено (було «{value}»)',
        changed: '{field}: «{from}» → «{to}»',
      },
    },
    settings: {
      language: {
        label: 'Мова',
        desc: 'Мова меню, повідомлень і роздаткового матеріалу довідки.',
      },
      showReadyMessage: {
        label: 'Показувати повідомлення про готовність під час запуску',
        desc: 'Шепотіти майстрові коротку картку з кнопками «Меню» та «Довідка» під час кожного запуску пісочниці API.',
      },
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Довідка та відомості',
      overview: {
        heading: 'Огляд',
        body: "HealthColors забарвлює кожен токен за його здоров'ям, щоб усі одразу бачили, наскільки він поранений. У **режимі аури** він малює кільце здоров'я Аури 1; у **режимі відтінку** забарвлює весь токен. Кольори змінюються від здорового до пораненого за вибраною палітрою, стають чорними при 0 HP і синіми понад максимум HP. Введіть **!aura**, щоб відкрити меню налаштувань. Цей роздатковий матеріал призначено лише для майстра; він перебудовується щоразу, коли завантажується скрипт або змінюється налаштування.",
      },
      commands: {
        heading: 'Команди',
        colCommand: 'Команда',
        colDesc: 'Що робить',
        sections: {
          general: 'Загальні',
          owners: 'Хто чим займається (спільне з DeathTracker)',
          health: "Відстеження здоров'я",
          aura: "Кільце здоров'я Аури 1 (режим аури)",
          reference: 'Довідкові значення (не застосовуються до токенів)',
          names: 'Таблички з іменами',
          fx: 'Ефекти та звук',
          deathSaves: "Інтеграція рятівних кидків від смерті (необов'язково, лише PC)",
        },
        menu: 'Відкрити меню налаштувань майстра.',
        settings: 'Надіслати в чат гри копію налаштувань лише для читання.',
        handout: 'Перебудувати цей роздатковий матеріал довідки.',
        onOff:
          "Увімкнути або вимкнути HealthColors для всієї гри. Вимкнення знімає його ауру або відтінок з усіх токенів, увімкнення повертає кольори здоров'я.",
        forceall:
          "Перефарбувати всі токени на шарі об'єктів. Поки HealthColors вимкнено, натомість знімає з них свої кольори.",
        update: 'Перефарбувати лише вибрані токени.',
        reset: 'Скинути всі налаштування до типових значень.',
        resetAll: 'Відновити типові значення, перебудувати типові ефекти й оновити всі токени.',
        set: 'Змінити налаштування, наприклад language або showReadyMessage.',
        ownerDeathSaves:
          'Хто відстежує рятівні кидки від смерті й ставить маркери «при смерті», «стабільний» і смерті.',
        ownerColours: "Хто забарвлює токени за здоров'ям (аура або відтінок).",
        ownerEffects: 'Хто відтворює ефекти поранення й лікування.',
        bar: 'Вибрати смугу токена з HP. Для смуги 4 параметр Maximum Token Bubbles/Bars має дорівнювати 4.',
        tint: 'Перемкнути між режимом Аури 1 і режимом відтінку.',
        palette: "Вибрати палітру кольорів здоров'я.",
        perc: 'HP %, за якого й нижче показується колір: 0 = ніколи, 100 = завжди.',
        pcNpc: "Відстежувати здоров'я токенів персонажів гравців або NPC.",
        dead: 'Ставити маркер смерті (Червоний хрест) NPC або PC при 0 HP.',
        oneoff: "Також відстежувати токени, не пов'язані з персонажем.",
        size: 'Радіус кільця в одиницях сторінки (зазвичай футах) від краю токена. Типово 0.35.',
        a1shape:
          'Форма кільця: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border або Hex Border.',
        opacity: 'Непрозорість кільця у відсотках. 100 = суцільне.',
        lock: 'Заборонити (або дозволити) гравцям-власникам змінювати Ауру 1.',
        a1tint: "Довідковий колір Аури 1 (у режимі аури кільце забарвлюється за здоров'ям).",
        a2size: 'Довідковий радіус Аури 2.',
        a2shape: 'Довідкова форма Аури 2 (будь-яка з шести форм Roll20).',
        a2tint: 'Довідковий колір Аури 2.',
        gmpc: 'Майстер бачить таблички PC: Так = завжди, Ні = ніколи, Вимк. = залишити налаштування Roll20.',
        gmnpc: 'Майстер бачить таблички NPC.',
        pcpc: 'Гравці бачать таблички PC.',
        pcnpc: 'Гравці бачать таблички NPC.',
        fx: 'Увімкнути або вимкнути ефекти частинок лікування й поранення.',
        heal: 'Ефект лікування: hex-колір, вбудований ефект (glow-holy), назва чи id власного ефекту або default.',
        hurt: 'Ефект поранення: ті самі варіанти, що й для лікування (наприклад, explode-blood).',
        listfx: 'Показати власні ефекти з кнопками «Лікування» та «Поранення», а також назви вбудованих ефектів.',
        resetFx: 'Перебудувати власні ефекти -DefaultHeal і -DefaultHurt.',
        deadfx: 'Трек Jukebox, що звучить, коли токен гине (кілька треків через кому — грає випадковий), або None.',
        dsOnOff: 'Увімкнути або вимкнути інтеграцію рятівних кидків від смерті.',
        dsSuccess: 'Назва (назви) полів успіхів.',
        dsFailure: 'Назва (назви) полів провалів.',
        dsDying: 'Маркер для PC при смерті (типово skull).',
        dsStable: 'Маркер для стабільного PC (типово green).',
        dsMarkers: 'Показати теги маркерів стану в грі.',
        dsSync: 'Знову перевірити маркери рятівних кидків у вибраних токенів.',
        dsDebug: 'Діагностичний звіт для вибраних токенів.',
        dsWatch: 'Налагоджувальне спостереження за відстежуваними полями.',
        dsWatchStatus: 'Налагодження: показати відстежувані поля й персонажів.',
        dsAttrs: 'Налагодження: показати застарілі атрибути вибраного персонажа.',
      },
      shapes: {
        heading: 'Форми й вигляд аури',
        intro: 'У режимі аури HealthColors керує Аурою 1 на кожному забарвленому токені й задає:',
        colSetting: 'Налаштування',
        colCommand: 'Команда',
        colDesc: 'Що робить',
        radius: 'Радіус',
        radiusDesc: 'Одиниці сторінки від краю токена (фути на стандартній сітці 5 футів).',
        shape: 'Форма',
        shapeDesc:
          '**Auto** = Hex на сторінках із шестикутною сіткою, якщо радіус не менший за одну клітинку, інакше Circle. **Auto Border** = те саме у вигляді контуру. **Keep** = ніколи не змінювати форму токена. Або виберіть Circle, Square, Hex, Circle Border, Square Border чи Hex Border. Контурні форми малюють обведення, не затіняючи токен. Форми з двох слів можна вводити з пробілом або без.',
        opacity: 'Непрозорість',
        opacityDesc: 'Нижче 100 мапу видно крізь кільце.',
        lock: 'Блокування для гравців',
        lockDesc: 'Не дає гравцям-власникам змінювати Ауру 1, поки нею керує HealthColors.',
        after:
          'Зміна будь-якого з цих налаштувань одразу оновлює всі токени. Ручні зміни Аури 1 у режимі аури скасовуються, коли змінюються HP або токен зберігається (виберіть форму **Keep**, щоб керувати формами самостійно). Перехід у режим відтінку очищає Ауру 1, повертає їй форму Circle (якщо не вибрано Keep) і знову дозволяє гравцям її змінювати. Аури 2 HealthColors ніколи не торкається. Перехід у режим аури прибирає відтінок, який задав HealthColors; після цього він не чіпає відтінок токена, тож відтінок, заданий вами або іншим Mod, залишається.',
      },
      palettes: {
        heading: 'Палітри кольорів',
        intro:
          'Вибирається командою **!aura palette <name>**; усі токени одразу оновлюються. Кольори плавно переходять від високого (100 % HP) через середній (50 %) до низького (трохи вище 0).',
        colPalette: 'Палітра',
        colHigh: 'Високий (100 %)',
        colMid: 'Середній (50 %)',
        colLow: 'Низький (біля 0)',
        colDead: 'Смерть (0 HP)',
        inUse: '(використовується)',
        above: 'Понад максимум HP (тимчасові HP) колір завжди синій:',
      },
      attributes: {
        heading: 'Довідка з атрибутів',
        intro:
          'HealthColors додає ці атрибути персонажу під час першої обробки (USECOLOR зі значенням **YES**, решту — **DEFAULT**). Змінюйте їх на вкладці Attributes and Abilities, щоб персонаж відрізнявся від глобальних налаштувань.',
        colAttribute: 'Атрибут',
        colControls: 'Керує',
        colValues: 'Значення',
        useColor: "Колір здоров'я",
        useColorValues: "YES = забарвлювати цього персонажа за здоров'ям · NO = ніколи не забарвлювати його токени.",
        useBlood: 'Ефект поранення',
        useBloodValues:
          'DEFAULT = глобальний ефект поранення · OFF або NO = жодних ефектів HealthColors для цього персонажа · hex-колір · одна або кілька назв ефектів (вбудованих чи власних) через кому.',
        useHeal: 'Ефект лікування',
        useHealValues:
          'DEFAULT = глобальний ефект лікування · OFF або NO = без ефекту лікування для цього персонажа · hex-колір · одна або кілька назв ефектів через кому.',
        after:
          'Список на кшталт splatter-blood, Bone Shards відтворює кожен елемент. Власний ефект, якого більше немає, замінюється типовим ефектом, а майстер отримує одне сповіщення.',
      },
      integrations: {
        heading: "Необов'язкові інтеграції",
        detected: '(виявлено)',
        notInstalled: '(не встановлено)',
        on: '(увімк.)',
        off: '(вимк.)',
        deathSaves: 'Інтеграція рятівних кидків від смерті',
        deathSavesBody:
          'Типово вимкнена; увімкніть її командою **!aura deathsaves on**. Для персонажів гравців при 0 HP показує **при смерті** (типово skull), **стабільний** після 3 успіхів (типово green) і **мертвий** після 3 провалів (Червоний хрест), автоматично стежачи за відстежуваними полями рятівних кидків. NPC зберігають звичайний маркер смерті. Правила по черзі: 3 або більше провалів = мертвий, інакше 3 або більше успіхів = стабільний, інакше при смерті. Лікування вище 0 HP знімає маркери.',
        deathSavesFields:
          'Відстежувані поля: успіхи {success}, провали {failure}. Точний тег власного маркера, як-от Unconscious, дізнайтеся через **!aura deathsaves markers**. Аркушам D&D 2024 (Beacon) потрібен Mod Script Sandbox v{version} (Game Settings → Mod Scripts). У цій грі: {sandbox}.',
        tokenMod:
          'Якщо встановлено TokenMod, HealthColors стежить за його змінами токенів, тому HP, задані через !token-mod, оновлюють кольори, маркери й ефекти так само, як ручне редагування.',
        smartAoe:
          'Якщо встановлено SmartAoE, HealthColors стежить за його змінами токенів, тому шкода й лікування по площі перефарбовують токени й оновлюють маркери смерті. Якщо в AoE задано zeroHPmarker, використовується маркер SmartAoE: HealthColors не ставить маркер смерті (чи «при смерті») токену з 0 HP, який уже має маркер 0 HP від SmartAoE. Звук смерті все одно лунає.',
        deathTracker:
          "HealthColors і DeathTracker 1.0 або новіший обидва вміють відстежувати рятівні кидки від смерті з маркерами «при смерті», «стабільний» і смерті, забарвлювати токени за здоров'ям і відтворювати ефекти поранення й лікування. Пункт «Хто чим займається» в меню вибирає для кожного HealthColors, DeathTracker або «Вимк.», а налаштування DeathTracker показують той самий вибір: зміна в будь-якому з модів змінює його для обох. Спочатку DeathTracker відповідає за рятівні кидки, а HealthColors — за кольори й ефекти; без DeathTracker HealthColors відповідає за всі три. Звук смерті й таблички з іменами завжди за HealthColors, а маркер «закривавлений» (bloodied) — за DeathTracker.",
        attributeScripts: 'AlterBars, ChatSetAttr та інші скрипти атрибутів',
        attributeScriptsBody:
          'Скрипти, що змінюють атрибут HP, а не смугу токена, вловлює слухач атрибутів; нічого налаштовувати не потрібно.',
        oneClick: 'Параметри встановлення One-Click',
        oneClickBody:
          'Будь-яке налаштування можна задати заздалегідь у діалозі встановлення One-Click. Значення застосовуються під час першого запуску й щоразу, коли діалог зберігається; зміни через !aura в грі зберігаються між збереженнями.',
        api: 'API скрипта',
        apiBody:
          'Інші скрипти можуть попросити HealthColors перефарбувати токен через HealthColors.update(token, prev), де prev — попередні значення токена (або нічого).',
      },
      tips: {
        heading: 'Поради й усунення несправностей',
        items: [
          '**Видимість аури:** радіус кільця задається в одиницях сторінки від краю токена. Типове значення 0.35 може бути малопомітним; збільште його (наприклад, до 3) або виберіть контурну форму для виразнішого кільця.',
          '**Ручні зміни:** у режимі аури ручні зміни кольору, радіуса чи форми Аури 1 скасовуються, коли змінюються HP або токен зберігається. Виберіть форму Keep, щоб керувати формами самостійно, або режим відтінку, щоб залишити Ауру 1 вільною.',
          '**Форма Auto:** Auto використовує Hex на сторінках із шестикутною сіткою (вертикальною чи горизонтальною), коли радіус не менший за одну клітинку (наприклад, 5 футів), і Circle в інших випадках. Roll20 малює шестикутні й квадратні аури цілими клітинками, тому за малого радіуса ці форми майже або зовсім не видно.',
          '**Оновлення з 2.3 або ранішої версії:** якщо форма Аури 1 показує Keep, старе типове значення Circle було замінено, щоб не змінювати наявні форми. Виберіть Auto або іншу форму, щоб нею керував HealthColors.',
          '**Зміна палітри:** зміна палітри, радіуса, форми, непрозорості чи блокування для гравців одразу оновлює всі токени.',
          "**Разові токени:** увімкніть «Відстежувати непов'язані токени», щоб забарвлювати токени, не пов'язані з персонажем.",
          "**Немає максимуму HP:** токен без максимуму в смузі здоров'я залишається незабарвленим, доки максимум не задано.",
          '**Смуга 4:** смуга 4 працює, лише якщо в Game Settings → Maximum Token Bubbles/Bars задано 4.',
          '**«Ефект … не знайдено»:** вибраного вами власного ефекту (глобального лікування чи поранення або USEBLOOD чи USEHEAL персонажа) більше немає. Виконайте !aura listfx і виберіть наявний ефект; поки що відтворюється типовий спалах.',
          '**Кольори ефектів неправильні:** деякі поєднання пісочниці й браузера малюють кольори ефектів неточно. HealthColors оновлює свої типові ефекти й викликає їх за id, щоб кольори були стабільними; !aura reset-fx перебудовує їх.',
          '**Маркери рятівних кидків не оновлюються:** на аркушах D&D 2024 перемкніть гру на Mod Script Sandbox v1.5. Виконайте !aura deathsaves debug на токені та !aura deathsaves sync, щоб перевірити знову.',
          '**Цей роздатковий матеріал:** він перебудовується під час завантаження скрипта й після кожної зміни налаштувань. Виконайте !aura handout, якщо він зник.',
        ],
      },
      current: {
        heading: 'Поточні налаштування',
        colSetting: 'Налаштування',
        colValue: 'Значення',
        enabled: 'Увімкнено',
        healthBar: "Смуга здоров'я",
        mode: 'Режим',
        palette: 'Палітра',
        perc: 'Показувати при HP % не вище (PC / NPC)',
        track: 'Відстежувати PC / NPC',
        dead: 'Маркер смерті на PC / NPC',
        radius: 'Радіус Аури 1 (одиниці)',
        shape: 'Форма Аури 1',
        opacity: 'Непрозорість Аури 1 %',
        lock: 'Блокування Аури 1 (гравці)',
        oneOff: "Відстежувати непов'язані токени",
        fx: 'Ефекти лікування / поранення',
        deathSound: 'Звук смерті',
        deathSaves: 'Інтеграція рятівних кидків від смерті',
        language: 'Мова',
        showReady: 'Повідомлення про готовність під час запуску',
      },
      languages: {
        heading: 'Мови',
        body: 'HealthColors розмовляє цими мовами. Меню, повідомлення й цей роздатковий матеріал використовують мову, вибрану командою **!aura set language <code>** або параметром One-Click Language.',
        switch: 'Натисніть код, щоб перемкнутися на цю мову.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Власна назва',
      },
      credits: {
        heading: 'Автори',
        body: 'Початковий автор DXWarlock · редакція 1.7.1 від Surok · версія 2 від MidNiteShadow7.',
        maintainer: 'Супроводжує',
      },
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  /**
   * Every language HealthColors speaks, in the order it is listed: code → [English name, its own
   * name ('' when it is the same), flag, the flag's country].
   */
  const LOCALES = {
    af: ['Afrikaans', '', '🇿🇦', 'South Africa'],
    ca: ['Catalan', 'Català', '🇪🇸', 'Spain'],
    'zh-TW': ['Chinese (Traditional)', '正體中文', '🇹🇼', 'Taiwan'],
    cs: ['Czech', 'Čeština', '🇨🇿', 'Czechia'],
    da: ['Danish', 'Dansk', '🇩🇰', 'Denmark'],
    nl: ['Dutch', 'Nederlands', '🇳🇱', 'the Netherlands'],
    'en-US': ['English', 'English', '🇺🇸', 'the United States'],
    fi: ['Finnish', 'Suomeksi', '🇫🇮', 'Finland'],
    fr: ['French', 'Français', '🇫🇷', 'France'],
    de: ['German', 'Deutsch', '🇩🇪', 'Germany'],
    el: ['Greek', 'Ελληνικά', '🇬🇷', 'Greece'],
    he: ['Hebrew', 'עברית', '🇮🇱', 'Israel'],
    hu: ['Hungarian', 'Magyar', '🇭🇺', 'Hungary'],
    it: ['Italian', 'Italiano', '🇮🇹', 'Italy'],
    ja: ['Japanese', '日本語', '🇯🇵', 'Japan'],
    ko: ['Korean', '한국어', '🇰🇷', 'South Korea'],
    pl: ['Polish', 'Polski', '🇵🇱', 'Poland'],
    'pt-PT': ['Portuguese (Portugal)', 'Português - Portugal', '🇵🇹', 'Portugal'],
    'pt-BR': ['Portuguese (Brazil)', 'Português - Brasil', '🇧🇷', 'Brazil'],
    ru: ['Russian', 'Русский', '🇷🇺', 'Russia'],
    es: ['Spanish', 'Español', '🇪🇸', 'Spain'],
    sv: ['Swedish', 'Svenska', '🇸🇪', 'Sweden'],
    tr: ['Turkish', 'Türkçe', '🇹🇷', 'Turkey'],
    uk: ['Ukrainian', 'Українська', '🇺🇦', 'Ukraine'],
  };

  /** What else a language needs: other codes it answers to, or right-to-left text. */
  const EXTRAS = {
    'zh-TW': { aliases: ['zh'] },
    'en-US': { aliases: ['en'] },
    he: { direction: 'rtl' },
    'pt-PT': { aliases: ['pt'] },
  };

  const LOCALE_DEFINITIONS = Object.freeze(
    Object.entries(LOCALES).map(([code, [name, nativeName, flag, country]]) => ({
      code,
      name,
      nativeName,
      direction: 'ltr',
      flag,
      flagLabel: `Flag of ${country}`,
      ...EXTRAS[code],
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

  /**
   * Keeps a range, a pair or a value ("0–100", "50 / 75", "#FF0000") in its own order in a
   * right-to-left language, with an invisible left-to-right mark at each end. Other
   * languages get the text back unchanged.
   *
   * @param {*} text Text or HTML.
   * @param {string} locale Locale code.
   * @returns {string} The same, marked for a right-to-left locale.
   */
  function markLtr(text, locale) {
    const mark = isRtl(locale) ? String.fromCodePoint(0x200e) : '';
    return `${mark}${text}${mark}`;
  }

  // Keeps code left to right inside right-to-left text.
  const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

  // The same for an id, which may be too long for its table cell and so has to wrap.
  const LTR_ID_STYLE = 'direction:ltr;unicode-bidi:embed;';

  // A chat command with the words, numbers, <values> and [choices] after it (escaped). The
  // group makes split() keep the commands.
  const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: (?:[\w-]+|&lt;[^&]*&gt;|\[[^\]]*\]))*)/i;

  // A word with a hyphen before it, such as an effect's id (not a hyphen inside a word).
  const HYPHENED_IN_TEXT = /(?<![\p{L}\p{N}])-[a-z][\w-]*/giu;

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
   * Marks the commands and ids in a piece of text as left to right.
   *
   * @param {string} text Text (no tags).
   * @returns {string} HTML.
   */
  function codeSpans(text) {
    const ltr = (style) => (code) => `<span style="${style}">${code}</span>`;
    // Every second part is a command
    return text
      .split(COMMAND_IN_TEXT)
      .map((part, i) => (i % 2 ? ltr(LTR_CODE_STYLE)(part) : part.replaceAll(HYPHENED_IN_TEXT, ltr(LTR_ID_STYLE))))
      .join('');
  }

  /**
   * Keeps the chat commands shown in a message or handout left to right, so a right-to-left
   * language does not move a command's "!" to its far end. Other languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) return html;
    // Only text is searched: a tag holds the commands of links
    const [start, ...rest] = html.split('<');
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end + 1);
      const text = part.slice(end + 1);
      // Code that already runs left to right is left alone
      return `<${tag}${tag.includes('direction:ltr;') ? text : codeSpans(text)}`;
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
   * Default values written into `state.HealthColors` on first install or after a reset.
   * Every key maps directly to a property used at runtime — changing a value here changes
   * the out-of-the-box behavior for new or reset campaigns.
   *
   * @property {boolean} auraColorOn  - Master on/off switch for the whole script.
   * @property {string}  auraBar      - Which token bar to read HP from ('bar1'|'bar2'|'bar3'|'bar4').
   * @property {boolean} auraTint     - When true, colors the token tint instead of the aura rings.
   * @property {number}  auraPercPC   - HP % threshold below which the PC aura activates (0–100).
   * @property {number}  auraPerc     - HP % threshold below which the NPC aura activates (0–100).
   * @property {boolean} PCAura       - Whether to show a health aura on player-character tokens.
   * @property {boolean} NPCAura      - Whether to show a health aura on monster/NPC tokens.
   * @property {boolean} auraDeadPC   - Whether to mark a PC token with the dead status at 0 HP.
   * @property {boolean} auraDead     - Whether to mark an NPC token with the dead status at 0 HP.
   * @property {string}  GM_PCNames   - GM visibility of PC token names ('Yes'|'No'|'Off').
   * @property {string}  PCNames      - Player visibility of PC token names ('Yes'|'No'|'Off').
   * @property {string}  GM_NPCNames  - GM visibility of NPC token names ('Yes'|'No'|'Off').
   * @property {string}  NPCNames     - Player visibility of NPC token names ('Yes'|'No'|'Off').
   * @property {number}  AuraSize     - Page units (usually feet) the aura extends beyond the token edge.
   * @property {string}  Aura1Shape   - Shape applied to the Aura 1 health ring in aura mode: a Roll20 shape
   *                                      (Circle, Square, Hex, Circle Border, Square Border, Hex Border),
   *                                      Auto / Auto Border (hex on hex-grid pages, circle otherwise), or
   *                                      Keep (leave each token's own shape alone).
   * @property {number}  auraOpacity  - Aura 1 health-ring opacity in percent (100 = solid, as before).
   * @property {boolean} auraLockPlayers - When true (aura mode), controlling players cannot edit Aura 1.
   * @property {string}  Aura1Color   - Reference value only (aura mode colours Aura 1 by health).
   * @property {number}  Aura2Size    - Reference value only; Aura 2 is never changed by the script.
   * @property {string}  Aura2Shape   - Reference value only; Aura 2 is never changed by the script.
   * @property {string}  Aura2Color   - Reference value only; Aura 2 is never changed by the script.
   * @property {boolean} OneOff       - When true, tokens without a linked character also get auras.
   * @property {boolean} FX           - Whether to spawn particle FX on HP changes.
   * @property {string}  HealFX       - Healing effect: a hex color (no '#') that recolours the default particle
   *                                      burst, a Roll20 built-in effect name (`glow-holy`), or a custom FX name.
   * @property {string}  HurtFX       - Hurt/damage effect; same formats as HealFX (default a red particle burst).
   * @property {string}  auraDeadFX   - Jukebox track name to play on death, or 'None' to disable.
   * @property {string}  colorPalette - Health aura colour palette ('default'|'colorblind').
   * @property {boolean} deathSavesOn   - Master toggle for the optional Death Save Integration (off by default).
   * @property {string}  dsSuccessAttr  - Death-save success attribute name(s); single name or comma-separated list
   *                                      of boolean checkboxes (D&D sheets use three). Read via the `@{}` chat parser
   *                                      through the generated Death-Saves macro, since the API can't read Beacon sheets.
   * @property {string}  dsFailureAttr  - Death-save failure attribute name(s); same single-or-list format.
   * @property {string}  dsDyingMarker  - Roll20 status marker for a dying PC at 0 HP (default 'skull'; for the D&D
   *                                      "Unconscious" condition marker use its exact tag from `!aura deathsaves markers`).
   * @property {string}  dsStableMarker - Roll20 status marker for a stable PC (3 successes) (default 'green').
   * @property {string}  language       - Language for menus, messages and the Help handout (default 'en-US').
   * @property {boolean} showReadyMessage - Whisper the GM a short ready card at each sandbox start (default false).
   */
  const DEFAULTS = {
    auraColorOn: true,
    auraBar: 'bar1',
    auraTint: false,
    auraPercPC: 100,
    auraPerc: 100,
    PCAura: true,
    NPCAura: true,
    auraDeadPC: true,
    auraDead: true,
    GM_PCNames: 'Yes',
    PCNames: 'Yes',
    GM_NPCNames: 'Yes',
    NPCNames: 'Yes',
    AuraSize: 0.35,
    Aura1Shape: 'Auto',
    auraOpacity: 100,
    auraLockPlayers: true,
    Aura1Color: '00FF00',
    Aura2Size: 5,
    Aura2Shape: 'Square',
    Aura2Color: '806600',
    OneOff: false,
    FX: true,
    HealFX: 'FDDC5C',
    HurtFX: 'FF0000',
    auraDeadFX: 'None',
    colorPalette: 'default',
    deathSavesOn: false,
    dsSuccessAttr: 'deathsave_succ1,deathsave_succ2,deathsave_succ3',
    dsFailureAttr: 'deathsave_fail1,deathsave_fail2,deathsave_fail3',
    dsDyingMarker: 'skull',
    dsStableMarker: 'green',
    language: 'en-US',
    showReadyMessage: false,
  };
  const COLOR_PALETTES = {
    default: {
      high: [0, 255, 0], // green
      mid: [255, 255, 0], // yellow
      low: [255, 0, 0], // red
      dead: [0, 0, 0], // black
    },
    colorblind: {
      high: [51, 187, 238], // cyan
      mid: [238, 119, 51], // orange
      low: [204, 51, 17], // magenta
      dead: [0, 0, 0], // black
    },
  };
  /**
   * Roll20's built-in particle-effect vocabulary. A built-in effect name is `<type>-<colour>`
   * (e.g. `glow-holy`, `explode-blood`), exactly as shown in the in-game Effects menu.
   * Directional types (beam, breath, splatter) need a start and end point, so they are
   * spawned with `spawnFxBetweenPoints` from the token's own position.
   */
  const BUILTIN_FX_TYPES = [
    'beam',
    'bomb',
    'breath',
    'bubbling',
    'burn',
    'burst',
    'explode',
    'glow',
    'missile',
    'nova',
    'splatter',
  ];
  const BUILTIN_FX_COLORS = [
    'acid',
    'blood',
    'charm',
    'death',
    'fire',
    'frost',
    'holy',
    'magic',
    'slime',
    'smoke',
    'water',
  ];
  const DIRECTIONAL_FX_TYPES = new Set(['beam', 'breath', 'splatter']);
  const BUILTIN_FX_PATTERN = new RegExp(`^(${BUILTIN_FX_TYPES.join('|')})-(${BUILTIN_FX_COLORS.join('|')})$`);
  /**
   * Seed definition for the '-DefaultHurt' Roll20 custom FX object created at install.
   * Models a downward-falling burst (blood/debris) triggered when a token loses HP.
   * `startColour` and `endColour` are placeholder zeroes — they are overwritten at
   * runtime with the value of `state.HealthColors.HurtFX` (or a per-character override)
   * before the FX is spawned, so changing them here has no visible effect.
   *
   * @property {number}   maxParticles   - Maximum simultaneous particles in the burst.
   * @property {number}   duration       - How long (in frames) the emitter runs.
   * @property {number}   size           - Base particle diameter before scale is applied.
   * @property {number}   sizeRandom     - Random variance added to each particle's size.
   * @property {number}   lifeSpan       - Frames each particle lives before fading.
   * @property {number}   lifeSpanRandom - Random variance added to each particle's lifespan.
   * @property {number}   speed          - Base particle speed before scale is applied.
   * @property {number}   speedRandom    - Random variance added to each particle's speed.
   * @property {{x:number,y:number}} gravity - Per-frame acceleration applied to all particles.
   * @property {number}   angle          - Emission direction in degrees (270 = straight down).
   * @property {number}   angleRandom    - Cone spread around the emission angle.
   * @property {number}   emissionRate   - Particles emitted per frame while the emitter is active.
   * @property {number[]} startColour    - RGBA start colour placeholder; overwritten at runtime.
   * @property {number[]} endColour      - RGBA end colour placeholder; overwritten at runtime.
   */
  const DEFAULT_HURT_FX = {
    maxParticles: 150,
    duration: 50,
    size: 10,
    sizeRandom: 3,
    lifeSpan: 25,
    lifeSpanRandom: 5,
    speed: 8,
    speedRandom: 3,
    gravity: { x: 0.01, y: 0.65 },
    angle: 270,
    angleRandom: 25,
    emissionRate: 100,
    startColour: [0, 0, 0, 0],
    endColour: [0, 0, 0, 0],
  };
  /**
   * Seed definition for the '-DefaultHeal' Roll20 custom FX object created at install.
   * Models a soft omnidirectional sparkle/glow triggered when a token regains HP.
   * Like DEFAULT_HURT_FX, `startColour` and `endColour` are placeholders overwritten
   * at runtime with `state.HealthColors.HealFX` before the FX is spawned.
   *
   * @property {number}   maxParticles   - Maximum simultaneous particles in the burst.
   * @property {number}   duration       - How long (in frames) the emitter runs.
   * @property {number}   size           - Base particle diameter before scale is applied.
   * @property {number}   sizeRandom     - Random variance added to each particle's size (larger
   *                                       than hurt to produce a softer, more diffuse bloom).
   * @property {number}   lifeSpan       - Frames each particle lives before fading.
   * @property {number}   lifeSpanRandom - Random variance added to each particle's lifespan.
   * @property {number}   speed          - Base particle speed (slow drift upward).
   * @property {number}   speedRandom    - Random variance added to each particle's speed.
   * @property {number}   angle          - Emission direction in degrees (0 = straight up).
   * @property {number}   angleRandom    - 180° spread produces full omnidirectional emission.
   * @property {number}   emissionRate   - Very high rate creates a dense initial burst.
   * @property {number[]} startColour    - RGBA start colour placeholder; overwritten at runtime.
   * @property {number[]} endColour      - RGBA end colour placeholder; overwritten at runtime.
   */
  const DEFAULT_HEAL_FX = {
    maxParticles: 150,
    duration: 50,
    size: 10,
    sizeRandom: 15,
    lifeSpan: 50,
    lifeSpanRandom: 30,
    speed: 0.5,
    speedRandom: 2,
    angle: 0,
    angleRandom: 180,
    emissionRate: 1000,
    startColour: [0, 0, 0, 0],
    endColour: [0, 0, 0, 0],
  };
  /**
   * Fallback baseline merged into every FX definition by `spawnFX` before spawning.
   * This is NOT a Roll20 custfx object — it is a local safety net that ensures
   * `spawnFX` never passes `undefined` for a required Roll20 FX field when a custom
   * or per-character definition omits optional properties.
   * Merge order: `{ ...FX_PARAM_DEFAULTS, ...userDefinition }`, so any property
   * present in the real definition takes precedence over these fallbacks.
   *
   * @property {number}   maxParticles   - Fallback particle count.
   * @property {number}   duration       - Fallback emitter duration (frames).
   * @property {number}   size           - Fallback particle size.
   * @property {number}   sizeRandom     - Fallback size variance.
   * @property {number}   lifeSpan       - Fallback particle lifespan (frames).
   * @property {number}   lifeSpanRandom - Fallback lifespan variance.
   * @property {number}   speed          - Fallback particle speed (0 = stationary).
   * @property {number}   speedRandom    - Fallback speed variance.
   * @property {number}   angle          - Fallback emission angle in degrees.
   * @property {number}   angleRandom    - Fallback angular spread.
   * @property {number}   emissionRate   - Fallback particles emitted per frame.
   * @property {number[]} startColour        - Fallback RGBA start colour (British spelling; opaque grey).
   * @property {number[]} startColor         - Fallback RGBA start color (American spelling; same value).
   * @property {number[]} endColour          - Fallback RGBA end colour (British spelling; opaque black).
   * @property {number[]} endColor           - Fallback RGBA end color (American spelling; same value).
   * @property {number[]} startColourRandom  - Fallback start colour randomization (zeroed).
   * @property {number[]} startColorRandom   - Fallback start color randomization (zeroed).
   * @property {number[]} endColourRandom    - Fallback end colour randomization (zeroed).
   * @property {number[]} endColorRandom     - Fallback end color randomization (zeroed).
   * @property {{x:number,y:number}} gravity - Fallback gravity (none).
   */
  const FX_PARAM_DEFAULTS = {
    maxParticles: 100,
    duration: 100,
    size: 15,
    sizeRandom: 5,
    lifeSpan: 50,
    lifeSpanRandom: 20,
    speed: 1,
    speedRandom: 1,
    angle: 0,
    angleRandom: 0,
    emissionRate: 10,
    startColour: [128, 128, 128, 1],
    startColor: [128, 128, 128, 1],
    endColour: [0, 0, 0, 1],
    endColor: [0, 0, 0, 1],
    startColourRandom: [0, 0, 0, 0],
    startColorRandom: [0, 0, 0, 0],
    endColourRandom: [0, 0, 0, 0],
    endColorRandom: [0, 0, 0, 0],
    gravity: { x: 0, y: 0 },
  };

  /**
   * Converts a health percentage (0–100+) to a hex color using the active palette.
   * Values above 100% return blue; 0% uses dead; 1–100 interpolate low→mid→high.
   *
   * @param {number} pct - Health percentage.
   * @returns {string} A 6-digit hex color string, e.g. '#FF0000'.
   */
  function percentToHex(pct) {
    const normalizedPct = Math.max(0, Number(pct) || 0);
    if (normalizedPct > 100) return '#0000ff';
    const paletteName = state?.HealthColors?.colorPalette || 'default';
    const { high, mid, low, dead } =
      COLOR_PALETTES[Object.hasOwn(COLOR_PALETTES, paletteName) ? paletteName : 'default'];
    const rgbToHex = (rgb) =>
      // eslint-disable-next-line no-bitwise
      `#${((1 << 24) + (rgb[0] << 16) + (rgb[1] << 8) + rgb[2]).toString(16).slice(1)}`;

    if (normalizedPct === 0) {
      return rgbToHex(dead);
    }

    const t = normalizedPct >= 50 ? (normalizedPct - 50) / 50 : normalizedPct / 50;
    const from = normalizedPct >= 50 ? mid : low;
    const to = normalizedPct >= 50 ? high : mid;
    const r = Math.round(from[0] + (to[0] - from[0]) * t);
    const g = Math.round(from[1] + (to[1] - from[1]) * t);
    const b = Math.round(from[2] + (to[2] - from[2]) * t);
    return rgbToHex([r, g, b]);
  }
  /**
   * Parses a hex color string into an RGBA array suitable for Roll20 FX definitions.
   * Returns [0,0,0,0] when the input is invalid.
   *
   * @param {string} hex - Hex color string with or without leading '#'.
   * @returns {number[]} Array of [r, g, b, a] where a is always 1.0 on success.
   */
  function hexToRgb(hex) {
    const cleanHex = (hex || '').replace('#', '').trim();
    const parts = /^([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(cleanHex);
    if (parts) {
      const rgb = parts.slice(1).map((d) => Number.parseInt(d, 16));
      rgb.push(1);
      return rgb;
    }
    // Log invalid hex attempts if they appear non-empty
    if (cleanHex) log(`${SCRIPT_NAME}: hexToRgb received invalid hex: "${hex}"`);
    return [0, 0, 0, 0];
  }
  /**
   * Returns a random integer between min and max inclusive.
   *
   * @param {number} min - Lower bound (inclusive).
   * @param {number} max - Upper bound (inclusive).
   * @returns {number} Random integer in [min, max].
   */
  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min; // NOSONAR — cosmetic FX variance, not security-sensitive
  }
  /**
   * Creates a plain-object snapshot of a Roll20 API object or any serialisable value.
   * Uses JSON round-trip rather than structuredClone so that Roll20 proxy objects have
   * their toJSON() method called, producing a plain object whose properties are
   * accessible directly (e.g. prev.bar1_value) rather than through .get().
   *
   * @param {object} obj - Roll20 API object or plain object to snapshot.
   * @returns {object} Plain object deep copy.
   */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj)); // NOSONAR — intentional: triggers Roll20 proxy toJSON()
  }
  /**
   * Returns true when the value is a 6-digit hex colour, with or without a leading '#'.
   *
   * @param {string} value - Candidate value.
   * @returns {boolean} True for a 6-digit hex colour.
   */
  function isHex6(value) {
    return /^#?[0-9A-Fa-f]{6}$/.test(
      String(value ?? '')
        .trim()
        .replace('#', ''),
    );
  }
  /**
   * Escapes text for safe display in a chat whisper. Converts HTML-significant and
   * Roll20-parser-significant characters to HTML entities so arbitrary sheet content
   * (attribute names/values that contain `@{}`, `%{}`, `[[ ]]`, `?{}`, `#macro`, etc.)
   * is shown literally instead of being executed — which would emit "Unable to find
   * ability …" / roll SyntaxError noise. Use for any sheet/marker-derived debug output.
   *
   * @param {string|number|undefined} text - Raw text to display.
   * @returns {string} Entity-escaped, display-safe text.
   */
  function escapeForChat(text) {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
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
    // Single pass: each source char is replaced once, so the inserted entities (which
    // themselves contain '&' and '#') are not re-escaped.
    return String(text ?? '').replace(/[&<>[\]{}@%?#|`~]/g, (ch) => entities[ch]);
  }

  /**
   * Escapes text for HTML (handouts, attribute values and button labels).
   *
   * @param {*} text - Value to escape.
   * @returns {string} HTML-safe text.
   */
  function escapeHtml(text) {
    return String(text ?? '').replaceAll(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  }

  /**
   * Makes text safe inside a Roll20 query (?{…}): drops the characters that end or split it.
   *
   * @param {*} text - Text.
   * @returns {string} Query-safe text.
   */
  function queryText(text) {
    return String(text ?? '')
      .replaceAll(/[|,{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  // Translated text in the GM's chosen language.

  /**
   * Returns the language HealthColors speaks (the `language` setting).
   *
   * @returns {string} Locale code.
   */
  function currentLocale() {
    return state?.HealthColors?.language || 'en-US';
  }

  /**
   * Returns translated text in the Mod's language.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Values for {placeholders}.
   * @returns {string} Text.
   */
  function tr(key, vars = {}) {
    return t(key, currentLocale(), vars);
  }

  /**
   * Keeps a range, a pair or a value in its own order in a right-to-left language (see
   * markLtr).
   *
   * @param {*} text Text or HTML.
   * @returns {string} The same, marked when the Mod's language runs right to left.
   */
  function ltr(text) {
    return markLtr(text, currentLocale());
  }

  /**
   * Turns plain text into chat HTML: the text is escaped, the values are escaped for chat
   * (so a name with @{…} or [[…]] is shown, not run), then **bold** becomes <strong>.
   *
   * @param {string} text Text with {placeholders}.
   * @param {object} [vars] Values (plain text).
   * @returns {string} HTML.
   */
  function formatRich(text, vars = {}) {
    return escapeHtml(text)
      .replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? escapeForChat(vars[k]) : `{${k}}`));
  }

  /**
   * Returns translated text as HTML (see formatRich).
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Values (plain text).
   * @returns {string} HTML.
   */
  function rich(key, vars = {}) {
    return formatRich(tr(key), vars);
  }

  /**
   * Returns a translated list of lines as HTML, one string per line.
   *
   * @param {string} key Translation key of an array.
   * @param {object} [vars] Values (plain text).
   * @returns {string[]} HTML lines.
   */
  function richList(key, vars = {}) {
    const value = trRaw(key);
    const lines = Array.isArray(value) ? value : [String(value ?? key)];
    return lines.map((line) => formatRich(line, vars));
  }

  /**
   * Returns a raw translated value (string, array or object).
   *
   * @param {string} key Translation key.
   * @returns {*} Value.
   */
  function trRaw(key) {
    return tRaw(key, currentLocale());
  }

  // Chat cards, one-line messages and buttons in the house style shared by
  // MidNiteShadow7's Mods (see GMEyesOnly src/chat.js).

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

  // A one-line message: a small box with its own background and text colour, so it reads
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

  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  const BOX_STYLE = 'padding:4px 8px;border-radius:4px;font-size:0.95em';
  const WARNING_STYLE = `background:${COLOR_WARNING_BG};color:${COLOR_WARNING_TEXT};border:1px solid ${COLOR_WARNING_BORDER};${BOX_STYLE}`;
  const ERROR_STYLE = `background:${COLOR_ERROR_BG};color:${COLOR_ERROR_TEXT};border:1px solid ${COLOR_ERROR_BORDER};${BOX_STYLE}`;

  /**
   * Adds the text direction of the language in use to a box's style. It goes last, because
   * it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style) {
    const direction = getDirectionStyle(currentLocale());
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Builds a box in the direction of the language in use, with the commands in it kept left
   * to right.
   *
   * @param {string} style CSS declarations.
   * @param {string} html Trusted HTML.
   * @returns {string} HTML string.
   */
  function box(style, html) {
    return keepCodeLtr(`<div style="${directed(style)}">${html}</div>`, currentLocale());
  }

  /**
   * Sends HTML to every GM, without archiving it.
   *
   * @param {string} html Message HTML.
   */
  function toGm(html) {
    sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
  }

  /**
   * Builds a styled chat card: a header with the Mod's icon and a title, then the body.
   *
   * @param {string} title Header text (escaped here).
   * @param {string} body Body HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
    const header = `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`;
    return box(CHAT_CARD_STYLE, `${header}<div style="${CHAT_CONTENT_STYLE}">${body}</div>`);
  }

  /**
   * Sends the GM a card. Part of the public API (HealthColors.gmWhisper / GMW).
   *
   * @param {string|string[]} body Body HTML (trusted).
   * @param {string} [title] Header text; the Mod's name when omitted.
   */
  function gmWhisper(body, title = SCRIPT_NAME) {
    toGm(buildCard(title, Array.isArray(body) ? body.join('') : body));
  }

  /**
   * Builds a one-line message: a small box with its own colours, for a line that does not
   * need a whole card.
   *
   * @param {string} html Trusted HTML.
   * @param {string} [extraStyle=''] More CSS.
   * @returns {string} HTML string.
   */
  function buildLine(html, extraStyle = '') {
    const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
    return box(style, html);
  }

  /**
   * Sends the GM a one-line message.
   *
   * @param {string} html Trusted HTML.
   */
  function gmLine(html) {
    toGm(buildLine(html));
  }

  /**
   * Sends the GM a warning: a light amber box with dark text.
   *
   * @param {string} html Trusted HTML.
   */
  function gmWarning(html) {
    toGm(box(WARNING_STYLE, `⚠ ${html}`));
  }

  /**
   * Sends the GM an error: a light red box with dark text, and how to fix it.
   *
   * @param {string} html What went wrong (trusted HTML).
   * @param {string} [hintHtml] How to fix it (trusted HTML).
   */
  function gmError(html, hintHtml = '') {
    const hint = hintHtml ? `<div style="margin-top:3px;font-size:0.9em">${hintHtml}</div>` : '';
    toGm(box(ERROR_STYLE, `<strong>${html}</strong>${hint}`));
  }

  /**
   * Sends a player an error whispered to their quoted display name.
   *
   * @param {string} playerId Roll20 player id.
   * @param {string} fallbackName Name from the chat message, used when the player is not found.
   * @param {string} html What went wrong (trusted HTML).
   */
  function playerError(playerId, fallbackName, html) {
    const player = getObj('player', playerId);
    const name = String(player?.get('displayname') || fallbackName || '')
      .replace(/ \(GM\)$/, '')
      .replaceAll('"', '');
    sendChat(SCRIPT_NAME, `/w "${name}" ${box(ERROR_STYLE, html)}`, null, { noarchive: true });
  }

  // Aligned buttons (house rule, 2026-12-09, Blood and Honor's method): every button in a
  // grid or a column of rows has the same width and height and lines up with its
  // neighbours. Each button is a one-cell table with a set height, inside a cell of a
  // fixed width: a label wraps instead of widening its button (never cut short), the
  // height is set from the longest label, once per card, so a wrapped label does not
  // leave the other buttons shorter, and a row made taller by its label does not stretch
  // the button. Every table and cell sets border:none, because Roll20's handout styles
  // frame tables and cells. (Blood and Honor 0fb6754b, 48d4fe63 and 528f21ca.)

  // Usable width of a chat card's body; the usual character width at the buttons' font
  // size (lower-case letters and digits, measured in Roll20, rounded up); and the border
  // and padding around a button's text. Used to guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of the button column in rows of a label and buttons; two buttons share it.
  const VALUE_BUTTON_PX = 120;
  const BUTTON_SPACING_PX = 3;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  const BUTTON_TABLE_STYLE = `width:100%;border-collapse:separate;border-spacing:${BUTTON_SPACING_PX}px;table-layout:fixed;margin:0;border:none`;
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  // Cell colours by tone: the Mod's colour, the dark secondary colour, off (red) and not in
  // use (grey). A colour swatch uses the colour itself.
  const TONES = {
    primary: { bg: COLOR_BUTTON_BG, border: COLOR_BUTTON_BG, text: COLOR_BUTTON_TEXT },
    secondary: { bg: COLOR_BUTTON_ALT_BG, border: COLOR_BUTTON_ALT_BORDER, text: COLOR_TEXT },
    off: { bg: COLOR_OFF_BG, border: COLOR_OFF_BORDER, text: COLOR_BUTTON_TEXT },
    neutral: { bg: '#4a5562', border: '#6b7682', text: COLOR_TEXT },
  };

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} labelHtml Button label (trusted HTML, already escaped).
   * @param {string} [command] Chat command or link; empty for a read-only value.
   * @param {{tone?: string, swatch?: string, title?: string}} [options] Tone (primary, secondary,
   *   off or neutral; primary by default), a 6-digit hex colour to fill the button with, and hover text.
   * @returns {{labelHtml: string, command: string, tone: string, swatch: string, title: string}} Button.
   */
  function button(labelHtml, command = '', options = {}) {
    return {
      labelHtml: String(labelHtml),
      command: command || '',
      tone: TONES[options.tone] ? options.tone : 'primary',
      swatch: options.swatch || '',
      title: options.title || '',
    };
  }

  /**
   * The text a label shows: tags left out, an entity counted as one letter.
   *
   * @param {string} html Label HTML.
   * @returns {string} Visible text.
   */
  function visibleText(html) {
    let text = '';
    let inTag = false;
    let inEntity = false;
    for (const ch of String(html)) {
      if (inTag) {
        inTag = ch !== '>';
      } else if (inEntity) {
        inEntity = ch !== ';' && /[#\w]/.test(ch);
      } else if (ch === '<') {
        inTag = true;
      } else if (ch === '&') {
        inEntity = true;
        text += 'x';
      } else {
        text += ch;
      }
    }
    return text;
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima Nova at
   * 12.3 px, measured in the browser; rounded up a little). CJK, Hangul and full-width forms are wide.
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) return 12.5;
    if (/[ijlI.,:;'!|]/.test(c)) return 3;
    if (/[\sftr()[\]\-1/]/.test(c)) return 4.2;
    if (/[mwMWOQ%@]/.test(c)) return 10.5;
    if (/[A-Z]/.test(c)) return 8.8;
    return CHAR_PX;
  }

  /**
   * Guesses how many lines a label takes in a button whose text area is `room` pixels wide,
   * wrapping between words as the browser does (and inside a word longer than a line).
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
    const lines = buttons.filter(Boolean).map((b) => textLines(visibleText(b.labelHtml), room));
    return Math.max(1, ...lines);
  }

  /**
   * The widths of the button columns of a row with a given number of buttons: one column
   * of VALUE_BUTTON_PX, or that width shared out, so every row has the same right-hand part.
   *
   * @param {number} count Buttons in the row.
   * @returns {number[]} Widths in pixels.
   */
  function rowButtonWidths(count) {
    const n = Math.max(1, count);
    const each = (VALUE_BUTTON_PX - BUTTON_SPACING_PX * (n - 1)) / n;
    return new Array(n).fill(Number(each.toFixed(2)));
  }

  /**
   * Draws one button as a table cell.
   *
   * @param {object} b Button from button().
   * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, width = '', colspan = 1 }) {
    const tone = TONES[b.tone];
    const colours = b.swatch ? { bg: `#${b.swatch}`, border: '#555', text: '#111' } : tone;
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${colours.bg}`,
      `border:1px solid ${colours.border}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const inner = [
      `color:${colours.text}`,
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
    const tip = b.title ? ` title="${escapeHtml(b.title)}"` : '';
    const content = b.command
      ? `<a href="${escapeHtml(b.command)}" style="${inner}"${tip}>${b.labelHtml}</a>`
      : `<span style="${inner}"${tip}>${b.labelHtml}</span>`;
    const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a wrapped label
    // does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr><td style="${cell}">${content}</td></tr></table>`,
      '</td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single button left
   * over on the last row takes the whole row; other short rows keep the column widths.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {{widthPx?: number, lines?: number}} [layout] Width the grid has (to work out the
   *   height), or a height in lines shared with the rest of the card.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, layout = {}) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) return '';
    const lines = layout.lines || buttonLines(list, (layout.widthPx || CHAT_BODY_PX) / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, width }));
      while (cells.length < columns) cells.push(`<td style="width:${width};border:none"></td>`);
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Works out one height for every row of a card: the lines the longest label needs in
   * its column.
   *
   * @param {Array<{buttons: Array<object>}>} rows Rows for buildButtonRows.
   * @returns {number} Lines, at least 1.
   */
  function rowLines(rows) {
    const counts = rows.map((row) => {
      const widths = rowButtonWidths(row.buttons.length);
      return buttonLines(row.buttons, widths[0]);
    });
    return Math.max(1, ...counts);
  }

  /**
   * Builds rows of a label with buttons at the far edge, so the buttons of every row
   * form straight columns of one width and height. A row has one button in a column of
   * VALUE_BUTTON_PX, or two sharing it.
   *
   * @param {Array<{label?: string, labelHtml?: string, buttons: Array<object>}>} rows Rows: label
   *   text (escaped), or trusted labelHtml, and buttons from button().
   * @param {{lines?: number}} [layout] Height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const lines = layout.lines || rowLines(rows);
    const side = isRtl(currentLocale()) ? 'left' : 'right';
    const body = rows.map((row) => {
      const label = row.labelHtml ?? escapeHtml(row.label);
      const widths = rowButtonWidths(row.buttons.length);
      const cells = [
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;overflow-wrap:anywhere;padding-${side}:4px;border:none">${label}</td>`,
        ...row.buttons.map((b, i) => buttonCell(b, { lines, width: `${widths[i]}px` })),
      ];
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} html Text (trusted HTML).
   * @returns {string} HTML string.
   */
  function buildNote(html) {
    return `<div style="${NOTE_STYLE}">${html}</div>`;
  }

  /**
   * Builds a section label.
   *
   * @param {string} text Label text (escaped here).
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  const TABLE_STYLE = `width:100%;border-collapse:collapse;margin:3px 0;color:${COLOR_TEXT};background:${COLOR_CARD_BG_BOTTOM}`;
  const TH_STYLE = `padding:2px 4px;text-align:left;background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER}`;
  const TD_STYLE = `padding:2px 4px;vertical-align:middle;border-bottom:1px solid ${COLOR_BORDER}`;

  /**
   * Builds one table heading.
   *
   * @param {string} text Heading text (escaped here).
   * @param {string} [width] CSS width ('' for none).
   * @returns {string} HTML cell.
   */
  function tableHeading(text, width = '') {
    const size = width ? `;width:${width}` : '';
    return `<th style="${directed(TH_STYLE + size)}">${escapeHtml(text)}</th>`;
  }

  /**
   * Builds one table row.
   *
   * @param {string[]} cells Cell HTML (trusted).
   * @returns {string} HTML row.
   */
  function tableRow(cells) {
    const tds = cells.map((c) => '<td style="' + TD_STYLE + '">' + c + '</td>');
    return `<tr>${tds.join('')}</tr>`;
  }

  /**
   * Builds a small table for a chat card. Give a column of buttons a fixed width (and its
   * cells from buildButtonGrid with one height for the table) so the buttons line up.
   *
   * @param {string[]} headers Column headings (escaped here).
   * @param {string[][]} rows Cell HTML (trusted).
   * @param {string[]} [widths] CSS width per column ('' or missing for automatic).
   * @returns {string} HTML string.
   */
  function buildTable(headers, rows, widths = []) {
    const head = headers.map((h, i) => tableHeading(h, widths[i])).join('');
    const body = rows.map(tableRow).join('');
    return `<table style="${TABLE_STYLE};table-layout:fixed"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds likely alias field names for a watched death-save attribute.
   * This helps bridge naming differences across sheet versions (e.g. succ/success).
   *
   * @param {string} attrName - Raw configured attribute name.
   * @returns {string[]} Lowercase unique candidate names.
   */
  function getDeathSaveAttrAliases(attrName) {
    const base = String(attrName || '')
      .trim()
      .toLowerCase();
    if (!base) return [];

    const variants = new Set([base]);
    const swapPairs = [
      ['succ', 'success'],
      ['success', 'succ'],
      ['fail', 'failure'],
      ['failure', 'fail'],
    ];

    for (const [fromWord, toWord] of swapPairs) {
      if (base.includes(fromWord)) variants.add(base.replace(fromWord, toWord));
    }

    return [...variants].filter(Boolean);
  }
  /**
   * Returns the expanded unique probe field set for watched attributes.
   *
   * @param {string[]} watched - Configured watched attribute names.
   * @returns {string[]} Watched names plus alias candidates.
   */
  function getDeathSaveProbeFieldSet(watched) {
    return [
      ...new Set(
        watched
          .flatMap((name) => getDeathSaveAttrAliases(name))
          .map((name) =>
            String(name || '')
              .trim()
              .toLowerCase(),
          )
          .filter(Boolean),
      ),
    ];
  }
  /**
   * Returns the probe candidates for configured fields that did not resolve from
   * legacy attribute objects. When any alias of a configured field already resolved,
   * every alias of that field is skipped. The game-wide field-name status cache then
   * narrows the rest: names known 'bad' are never asked for (both getSheetItem and
   * chat probes make Roll20 log an uncatchable sandbox error per unknown name), and
   * once any alias of a field is known 'ok', only the known-good aliases are used.
   *
   * @param {string[]} watched - Configured watched attribute names.
   * @param {object} snapshot  - Snapshot map built from legacy attribute objects.
   * @param {object} status    - Game-wide field-name status map ('ok'|'bad').
   * @returns {string[]} Unique alias names still requiring fallback resolution.
   */
  function getDeathSaveMissingProbeFields(watched, snapshot, status) {
    const missing = [];
    for (const name of watched) {
      const aliases = getDeathSaveAttrAliases(name);
      if (aliases.some((alias) => snapshot?.[alias]?.exists)) continue;
      const usable = aliases.filter((alias) => status?.[alias] !== 'bad');
      const known = usable.filter((alias) => status?.[alias] === 'ok');
      missing.push(...(known.length ? known : usable));
    }
    return [...new Set(missing)];
  }
  /**
   * Resolves the best available snapshot entry for a configured watched field.
   * Prefers checked/truthy values when multiple alias candidates exist.
   *
   * @param {object} snapshot  - Snapshot map keyed by watched/probed names.
   * @param {string} attrName  - Configured watched field name.
   * @returns {{exists:boolean, value:string, source:string}} Resolved entry.
   */
  function resolveDeathSaveSnapshotEntry(snapshot, attrName) {
    const candidates = getDeathSaveAttrAliases(attrName);
    let first = null;

    for (const candidate of candidates) {
      const entry = snapshot?.[candidate];
      if (!entry?.exists) continue;
      const value = String(entry.value ?? '');
      if (!first) first = { exists: true, value, source: candidate };
      if (isTruthyAttr(value)) return { exists: true, value, source: candidate };
    }

    return (
      first || {
        exists: false,
        value: '',
        source: String(attrName || '')
          .trim()
          .toLowerCase(),
      }
    );
  }
  /**
   * Interprets a single resolved death-save value as a ticked checkbox. Strict on
   * purpose: only the known "checked" values count (the 2024 sheet returns 0/1, the
   * 2014 sheet returns 0/"on"), plus any positive number. Crucially, anything that
   * looks like an UNRESOLVED `@{}` reference (or other junk) counts as NOT ticked, so a
   * field that fails to resolve can't inflate the count and wrongly trigger "dead".
   *
   * @param {string|number|undefined} value - Resolved attribute value.
   * @returns {boolean} True only when the box is genuinely ticked.
   */
  function isTruthyAttr(value) {
    const v = String(value ?? '')
      .trim()
      .toLowerCase();
    if (v === '' || v.includes('@{') || v.includes('}')) return false;
    if (['1', 'on', 'true', 'yes', 'checked'].includes(v)) return true;
    const n = Number.parseFloat(v);
    return Number.isFinite(n) && n > 0;
  }
  /**
   * Counts death saves from a comma-separated, already-resolved value list. A single
   * numeric value is treated as a counter (e.g. "2" → 2); otherwise each entry is a
   * checkbox and the number of genuinely-ticked entries is returned. Unresolved `@{}`
   * references and junk never count.
   *
   * @param {string} csv - Comma-separated resolved values from the chat parser.
   * @returns {number} The death-save count.
   */
  function countDeathSaves(csv) {
    const values = String(csv || '')
      .split(',')
      .map((v) => v.trim());
    if (values.length === 1) {
      const n = Number.parseInt(values[0], 10);
      if (Number.isFinite(n)) return Math.max(0, n);
    }
    return values.reduce((acc, v) => acc + (isTruthyAttr(v) ? 1 : 0), 0);
  }

  /**
   * Normalizes a 6-digit hex color string (without '#').
   * Returns fallback when input is invalid.
   *
   * @param {string} value    - Candidate hex string.
   * @param {string} fallback - Fallback value when invalid.
   * @returns {string} Uppercase 6-digit hex.
   */
  function normalizeHex6(value, fallback) {
    const cleaned = (value || '').replace('#', '').trim().toUpperCase();
    return /^[0-9A-F]{6}$/.test(cleaned) ? cleaned : fallback;
  }
  /**
   * Normalizes a palette name to one of the supported keys.
   *
   * @param {string} value    - Candidate palette key.
   * @param {string} fallback - Fallback palette key when invalid.
   * @returns {string} A valid palette key from COLOR_PALETTES.
   */
  function normalizePalette(value, fallback) {
    const p = (value || '').trim().toLowerCase();
    return Object.hasOwn(COLOR_PALETTES, p) ? p : fallback;
  }
  /**
   * Normalizes a percentage setting to an integer between 0 and 100.
   *
   * @param {string|number} value    - Candidate percentage.
   * @param {number}        fallback - Fallback percentage when invalid.
   * @returns {number} A valid percentage value.
   */
  function normalizePercent(value, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) && parsed >= 0 && parsed <= 100 ? parsed : fallback;
  }
  /**
   * Normalizes a positive numeric setting. A decimal comma is read as a point.
   *
   * @param {string|number} value    - Candidate numeric value.
   * @param {number}        fallback - Fallback value when invalid.
   * @returns {number} A valid non-negative number.
   */
  function normalizePositiveNumber(value, fallback) {
    // Many languages write 0.35 as 0,35, and the Help handout does too
    const parsed = Number.parseFloat(String(value ?? '').replace(',', '.'));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  }
  /**
   * Normalizes a Yes/No/Off style setting.
   *
   * @param {string} value    - Candidate setting value.
   * @param {string} fallback - Fallback value when invalid.
   * @returns {string} One of Yes, No, or Off.
   */
  function normalizeYesNoOff(value, fallback) {
    const normalized = (value || '').trim().toUpperCase();
    if (normalized === 'YES') return 'Yes';
    if (normalized === 'NO') return 'No';
    if (normalized === 'OFF') return 'Off';
    return fallback;
  }
  /**
   * Normalizes a death sound track name.
   *
   * @param {string} value    - Candidate track name.
   * @param {string} fallback - Fallback track name when invalid.
   * @returns {string} A trimmed track name or None.
   */
  function normalizeTrackName(value, fallback) {
    const normalized = (value || '').trim();
    if (!normalized) return fallback;
    return normalized.toUpperCase() === 'NONE' ? 'None' : normalized;
  }
  /**
   * Normalizes a Roll20 status-marker tag. Trims and strips a leading 'status_' prefix
   * but PRESERVES case and any `::id` suffix — custom/library markers (e.g. the D&D
   * "Unconscious" condition) carry exact tags like `Unconscious::1234567` that must not
   * be lowercased, or the marker won't render. An empty value is allowed and means the
   * marker channel is disabled.
   *
   * @param {string} value    - Candidate marker tag (e.g. 'skull', 'status_green', 'Unconscious::123').
   * @param {string} fallback - Fallback marker tag when value is omitted.
   * @returns {string} A bare marker tag suitable for `status_<tag>`, or empty when disabled.
   */
  function normalizeMarkerName(value, fallback) {
    if (value === undefined || value === null) return fallback;
    return String(value)
      .trim()
      .replace(/^status_/i, '');
  }
  /**
   * Splits a comma-separated list into trimmed, non-empty names.
   *
   * @param {string} config - Single name or comma-separated list.
   * @returns {string[]} Names.
   */
  function splitNames(config) {
    return String(config || '')
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
  }
  /**
   * Returns true for a name every JavaScript object has (such as constructor). Field names
   * are looked up in plain objects, in lower case, so such a name would find the built-in.
   *
   * @param {string} name - Field name.
   * @returns {boolean} Whether the name is a built-in one.
   */
  function isBuiltInName(name) {
    return name.toLowerCase() in Object.prototype;
  }
  /**
   * Splits a death-save attribute setting into individual attribute names, leaving out
   * JavaScript's built-in names (an older version may have saved one).
   *
   * @param {string} config - Single name or comma-separated list.
   * @returns {string[]} Trimmed, non-empty attribute names.
   */
  function parseAttrList(config) {
    return splitNames(config).filter((name) => !isBuiltInName(name));
  }
  /**
   * Normalizes a death-save attribute setting (single name or comma-separated list),
   * trimming whitespace and dropping empty entries. Returns fallback when blank or when
   * any name is one of JavaScript's built-in names.
   *
   * @param {string} value    - Candidate attribute name or list.
   * @param {string} fallback - Fallback when invalid.
   * @returns {string} Cleaned, comma-joined setting or the fallback.
   */
  function normalizeAttrName(value, fallback) {
    const names = splitNames(value);
    return names.some(isBuiltInName) ? fallback : names.join(',') || fallback;
  }
  /**
   * Parses a One-Click checkbox/boolean option. Roll20 delivers a ticked checkbox as the
   * option's `value` string ('true' here) and an unticked one as false/'false'.
   *
   * @param {*}       value    - Raw option value.
   * @param {boolean} fallback - Current setting, kept when the value is unrecognised.
   * @returns {boolean} Parsed boolean.
   */
  function parseBooleanOption(value, fallback) {
    if (typeof value === 'boolean') return value;
    if (value === undefined || value === null) return fallback;
    const normalized = String(value).trim().toLowerCase();
    if (['true', '1', 'checked', 'on', 'yes'].includes(normalized)) return true;
    if (['false', '0', '', 'off', 'no'].includes(normalized)) return false;
    return fallback;
  }
  /**
   * Normalizes a One-Click health-bar option ('bar1' | 'bar2' | 'bar3' | 'bar4', any case).
   * bar4 needs the game's "Maximum Token Bubbles/Bars" setting raised to 4.
   *
   * @param {string} value    - Raw option value.
   * @param {string} fallback - Current setting.
   * @returns {string} A valid bar key.
   */
  function normalizeBarKey(value, fallback) {
    const bar = String(value ?? '')
      .trim()
      .toLowerCase();
    return /^bar[1-4]$/.test(bar) ? bar : fallback;
  }

  const beaconReadRiskChecked = new Set();
  let beaconReadRiskWarned = false;
  /**
   * Returns the Mod Script Sandbox version this game runs on, as Roll20 reports it.
   * Since the September 2026 rename the sandboxes are v1.0 (formerly "Default") and
   * v1.5 (formerly "Experimental"), and `Campaign().sandboxVersion` exposes the version
   * as a plain property (not via `get`) on both. Returns '' when the property is absent,
   * i.e. a sandbox build that predates it.
   *
   * @returns {string} '1.0', '1.5', or '' when unknown.
   */
  function getSandboxVersion() {
    try {
      const campaign = typeof Campaign === 'function' ? Campaign() : null;
      return String(campaign?.sandboxVersion ?? '').trim();
    } catch (err) {
      // An older sandbox without Campaign() or the property: the version is simply unknown.
      log(`${SCRIPT_NAME}: could not read the Mod Script Sandbox version: ${err?.message || err}`);
      return '';
    }
  }
  /**
   * Whether this sandbox reads Beacon sheet values live through the sheet-item API.
   * On v1.0 `getSheetItem` only wraps `getAttrByName`, so Beacon fields come back as
   * sheet defaults.
   *
   * @returns {boolean|null} True on v1.5 or later, false on v1.0, null when unknown.
   */
  function isBeaconCapableSandbox() {
    const version = Number.parseFloat(getSandboxVersion());
    if (Number.isNaN(version)) return null;
    return version >= BEACON_SANDBOX_MIN_VERSION;
  }
  /**
   * Sandbox label for logs, whispers, and the menu footer.
   *
   * @returns {string} e.g. 'v1.5', or 'unknown' when the sandbox does not report one.
   */
  function describeSandbox() {
    const version = getSandboxVersion();
    return version ? `v${version}` : 'unknown';
  }
  /**
   * Sandbox note shown under the Death Save Integration heading in the GM menu.
   * Empty on a sandbox that reads Beacon values live (v1.5 or later), since the
   * note would be redundant there; on v1.0, or when the version is not reported,
   * it states the requirement and what this game runs.
   *
   * @returns {string} HTML span, or '' when no note is needed.
   */
  function sandboxDeathSaveIntegrationNote() {
    if (isBeaconCapableSandbox() === true) return '';
    const version = getSandboxVersion();
    return rich('menu.notes.sandbox', {
      version: BEACON_SANDBOX_MIN_VERSION,
      sandbox: version ? `v${version}` : tr('sandbox.unknown'),
    });
  }
  /**
   * One-time GM heads-up when a watched PC stores death saves outside legacy
   * attribute objects (Beacon-model sheets like D&D 2024) and the sandbox cannot
   * read them live. The sheet-item API only returns current Beacon values on Mod
   * Script Sandbox v1.5 or later; on v1.0 it returns sheet defaults. The sandbox
   * version comes from `Campaign().sandboxVersion`, so the notice is skipped on a
   * capable sandbox and only tells the GM to check the startup banner when the
   * version is not reported. Whispered at most once per sandbox session.
   *
   * @param {object} character - Roll20 character object.
   * @param {object} snapshot  - Legacy-attribute snapshot for the watched fields.
   * @param {string[]} watched - Configured watched attribute names.
   */
  function maybeWarnBeaconSheetRead(character, snapshot, watched) {
    if (beaconReadRiskWarned || beaconReadRiskChecked.has(character.id)) return;
    beaconReadRiskChecked.add(character.id);

    const anyLegacyHit = watched.some((name) =>
      getDeathSaveAttrAliases(name).some((alias) => snapshot?.[alias]?.exists),
    );
    if (anyLegacyHit) return;

    const beaconCapable = isBeaconCapableSandbox();
    if (beaconCapable === true) return;

    beaconReadRiskWarned = true;
    const vars = {
      character: character.get('name'),
      version: BEACON_SANDBOX_MIN_VERSION,
      sandbox: getSandboxVersion() ? describeSandbox() : tr('sandbox.unknown'),
    };
    const lines = [
      ...richList('sandbox.beaconNotice', vars),
      ...richList(beaconCapable === false ? 'sandbox.beaconOld' : 'sandbox.beaconUnknown', vars),
    ];
    gmWarning(`${lines.join('<br>')}<br><em>${rich('sandbox.beaconOnce')}</em>`);
  }

  const deathSaveProbeBackoffUntil = {};
  const deathSaveProbeInFlight = {};
  const deathSaveProbeInFlightTimer = {};
  const deathSaveFieldSeedChecked = new Set();
  /**
   * Returns the normalized unique list of death-save attributes to watch, sourced
   * from the current success/failure comma-separated settings.
   *
   * @param {object} s - HealthColors state object.
   * @returns {string[]} Lowercase attribute names.
   */
  function getConfiguredDeathSaveWatchAttrs(s) {
    return [
      ...new Set(
        parseAttrList(s.dsSuccessAttr)
          .concat(parseAttrList(s.dsFailureAttr))
          .map((name) =>
            String(name || '')
              .trim()
              .toLowerCase(),
          )
          .filter(Boolean),
      ),
    ];
  }
  /**
   * Collects a snapshot of watched attribute values for a character.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {string[]} watched   - Lowercase attribute names to watch.
   * @returns {Object.<string, {exists: boolean, value: string}>} Snapshot by name.
   */
  function collectDeathSaveWatchValues(characterId, watched) {
    const attrs = findObjs({ type: 'attribute', characterid: characterId });
    const byName = attrs.reduce((acc, a) => {
      const n = String(a.get('name') || '').toLowerCase();
      if (n && !acc[n]) acc[n] = a;
      return acc;
    }, {});

    return watched.reduce((acc, name) => {
      const attr = byName[name];
      const exists = !!attr;
      const value = exists ? String(attr.get('current') ?? '') : '';
      acc[name] = { exists, value };
      return acc;
    }, {});
  }
  /**
   * Returns the persisted game-wide field-name status cache. A Roll20 game uses a
   * single character sheet, so whether a death-save field name resolves is a property
   * of the game, not of one character: 'ok' names resolved before; 'bad' names made
   * Roll20 log a sandbox error (`No attribute or sheet field found ...`) that no
   * try/catch can suppress, so they must never be asked for again. Persisted in state
   * so learned names survive sandbox restarts.
   *
   * @param {object} s - HealthColors state object.
   * @returns {object} Map of lowercase field name → 'ok' | 'bad'.
   */
  function getDeathSaveFieldStatusMap(s) {
    if (!s.dsFieldStatus || typeof s.dsFieldStatus !== 'object' || Array.isArray(s.dsFieldStatus)) {
      s.dsFieldStatus = {};
    }
    return s.dsFieldStatus;
  }
  /**
   * Clears the game-wide field-name status cache, forcing a fresh detection pass.
   * Used when the GM reconfigures the watched fields or forces a manual resync
   * (e.g. after switching the game's character sheet).
   */
  function resetDeathSaveFieldStatus() {
    const s = state?.HealthColors;
    if (s) delete s.dsFieldStatus;
    deathSaveFieldSeedChecked.clear();
  }
  /**
   * Marks candidate field names as known-good when ANY character in the game owns a
   * legacy attribute object with that name — proof the game's sheet uses that naming,
   * without risking an error-logging lookup. Runs at most one findObjs scan per name
   * per sandbox session.
   *
   * @param {object} status    - Game-wide field-name status map to seed.
   * @param {string[]} fields  - Candidate lowercase field names.
   */
  function seedDeathSaveFieldStatus(status, fields) {
    fields.forEach((name) => {
      if (status[name] || deathSaveFieldSeedChecked.has(name)) return;
      deathSaveFieldSeedChecked.add(name);
      const found = findObjs({ type: 'attribute', name }, { caseInsensitive: true });
      if (found.length) status[name] = 'ok';
    });
  }
  /**
   * Returns true when a value still looks like an unresolved `@{}` token.
   *
   * @param {string|undefined|null} value - Candidate resolved value.
   * @returns {boolean} True when unresolved.
   */
  function isUnresolvedAttrReference(value) {
    const v = String(value ?? '').trim();
    return v.includes('@{') || v.includes('}');
  }
  /**
   * Returns true when death-save probe attempts are temporarily suppressed for a character.
   *
   * @param {string} characterId - Roll20 character id.
   * @returns {boolean} True when probe send attempts should be skipped.
   */
  function isDeathSaveProbeBackedOff(characterId) {
    const id = String(characterId || '');
    if (!id) return false;

    const until = Number(deathSaveProbeBackoffUntil[id] || 0);
    if (!until) return false;
    if (Date.now() >= until) {
      delete deathSaveProbeBackoffUntil[id];
      return false;
    }
    return true;
  }
  /**
   * Applies a temporary cooldown after a probe send failure.
   *
   * @param {string} characterId - Roll20 character id.
   */
  function setDeathSaveProbeBackoff(characterId) {
    const id = String(characterId || '');
    if (!id) return;
    deathSaveProbeBackoffUntil[id] = Date.now() + DEATH_SAVE_PROBE_BACKOFF_MS;
  }
  /**
   * Clears any existing probe cooldown for a character.
   *
   * @param {string} characterId - Roll20 character id.
   */
  function clearDeathSaveProbeBackoff(characterId) {
    const id = String(characterId || '');
    if (!id) return;
    delete deathSaveProbeBackoffUntil[id];
  }
  /**
   * Attempts to reserve a single in-flight probe slot for a character.
   *
   * @param {string} characterId - Roll20 character id.
   * @returns {boolean} True when probe can proceed.
   */
  function beginDeathSaveProbe(characterId) {
    const id = String(characterId || '');
    if (!id) return false;
    if (deathSaveProbeInFlight[id]) return false;

    deathSaveProbeInFlight[id] = true;
    if (deathSaveProbeInFlightTimer[id]) clearTimeout(deathSaveProbeInFlightTimer[id]);
    deathSaveProbeInFlightTimer[id] = setTimeout(() => {
      deathSaveProbeInFlight[id] = false;
      delete deathSaveProbeInFlightTimer[id];
    }, DEATH_SAVE_PROBE_INFLIGHT_TIMEOUT_MS);
    return true;
  }
  /**
   * Releases a character's in-flight probe slot.
   *
   * @param {string} characterId - Roll20 character id.
   */
  function endDeathSaveProbe(characterId) {
    const id = String(characterId || '');
    if (!id) return;
    deathSaveProbeInFlight[id] = false;
    if (deathSaveProbeInFlightTimer[id]) {
      clearTimeout(deathSaveProbeInFlightTimer[id]);
      delete deathSaveProbeInFlightTimer[id];
    }
  }
  /**
   * Limits watched-field probe size and logs when truncation occurs.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {string[]} missing    - All missing watched fields.
   * @returns {string[]} Bounded list used for probe payload.
   */
  function getDeathSaveProbeFields(characterId, missing) {
    const missingForProbe = missing.slice(0, DEATH_SAVE_PROBE_MAX_ATTRS);
    if (missing.length > missingForProbe.length) {
      log(
        `${SCRIPT_NAME}: death-save probe field cap reached for ${characterId}; probing ${missingForProbe.length} of ${missing.length} fields.`,
      );
    }
    return missingForProbe;
  }
  /**
   * Merges resolved probe output into a watch snapshot.
   *
   * @param {object} snapshot         - Existing watch snapshot.
   * @param {string[]} missingForProbe - Field names included in probe payload.
   * @param {object[]} ops            - Roll20 sendChat callback payload.
   */
  function applyDeathSaveProbeResponse(snapshot, missingForProbe, ops) {
    const content = String(ops?.[0]?.content || '');
    const resolvedByIndex = {};
    const re = /HC(\d+)<<([\s\S]*?)>>/g;
    let match = re.exec(content);
    while (match) {
      resolvedByIndex[Number.parseInt(match[1], 10)] = match[2];
      match = re.exec(content);
    }

    missingForProbe.forEach((name, idx) => {
      if (!Object.hasOwn(resolvedByIndex, idx)) return;
      const resolved = String(resolvedByIndex[idx] ?? '').trim();
      if (isUnresolvedAttrReference(resolved)) return;
      snapshot[name] = { exists: true, value: resolved };
    });
  }
  /**
   * Logs probe-send failure context and applied retry suppression.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {string} charName    - Character name, if available.
   */
  function logDeathSaveProbeFailure(characterId, charName) {
    const hasName = String(charName || '').trim() !== '';
    if (hasName) {
      log(
        `${SCRIPT_NAME}: death-save probe failed for character ${characterId} (${charName}); suppressing retries for ${DEATH_SAVE_PROBE_BACKOFF_MS}ms.`,
      );
      return;
    }
    log(
      `${SCRIPT_NAME}: death-save probe failed for character ${characterId}; suppressing retries for ${DEATH_SAVE_PROBE_BACKOFF_MS}ms.`,
    );
  }
  /**
   * Tries to queue a death-save probe command using a safe character-name reference.
   *
   * Roll20's chat parser may emit repeated "Unable to find character <id>" errors for
   * `@{<characterId>|attr}` probes in some sandboxes, even when control returns normally.
   * To avoid log storms, this path uses character-name probes only.
   *
   * @param {string} characterId       - Roll20 character id.
   * @param {string} charName          - Character name.
   * @param {string[]} missingForProbe - Missing watched field names used in probe payload.
   * @param {Function} applyResponse   - Probe response handler.
   * @returns {boolean} True when probe was queued.
   */
  function queueDeathSaveProbe(characterId, charName, missingForProbe, applyResponse) {
    const canUseNameRef = charName && !/[|}]/.test(charName);
    if (canUseNameRef && trySendDeathSaveProbe(charName, missingForProbe, applyResponse)) return true;

    endDeathSaveProbe(characterId);
    setDeathSaveProbeBackoff(characterId);
    logDeathSaveProbeFailure(characterId, canUseNameRef ? charName : '');
    return false;
  }
  /**
   * Sends a death-save probe chat command for the supplied character reference.
   *
   * @param {string} characterRef   - Character id or name reference used by `@{...|attr}`.
   * @param {string[]} missing      - Lowercase missing attribute names.
   * @param {Function} onResponse   - Chat callback receiver.
   * @returns {boolean} True when the probe command was queued successfully.
   */
  function trySendDeathSaveProbe(characterRef, missing, onResponse) {
    try {
      const probeParts = missing.map((name, idx) => `HC${idx}<<@{${characterRef}|${name}}>>`);
      sendChat(SCRIPT_NAME, `!hcprobe ${probeParts.join('||')}`, onResponse, { noarchive: true });
      return true;
    } catch (error_) {
      log(`${SCRIPT_NAME}: death-save probe send failed for ref ${characterRef}: ${String(error_)}`);
      return false;
    }
  }
  /**
   * Resolves missing watched fields through the sheet-item API and records
   * each name's outcome in the game-wide field-name status cache. A rejection means
   * the game's sheet does not define that name (Roll20 logs the sandbox error itself,
   * uncatchably), so the name is marked 'bad' and never asked for again.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {string[]} fields    - Missing field names to resolve.
   * @param {object} snapshot    - Snapshot map to merge resolved values into.
   * @param {object} status      - Game-wide field-name status map ('ok'|'bad').
   * @param {Function} onDone    - Called once every field read has settled.
   */
  function collectDeathSaveSheetItemValues(characterId, fields, snapshot, status, onDone) {
    const reads = fields.map((name) => {
      let read;
      try {
        read = Promise.resolve(getSheetItem(characterId, name));
      } catch (error_) {
        read = Promise.reject(error_);
      }
      return read
        .then((value) => {
          if (value === undefined || value === null) return;
          status[name] = 'ok';
          snapshot[name] = { exists: true, value: String(value) };
        })
        .catch(() => {
          if (status[name] !== 'ok') status[name] = 'bad';
        });
    });
    Promise.all(reads).then(onDone, onDone);
  }
  /**
   * Collects watched death-save values from legacy attributes, then falls back to
   * sheet-item/chat-parser resolution for any missing fields (needed for Beacon/2024
   * sheet values that are not exposed as legacy attribute objects).
   *
   * Fallback resolution only runs for configured fields with no resolved alias, and
   * prefers `getSheetItem` (live on Mod Script Sandbox v1.5) over the chat-parser `@{}` probe: chat probes
   * log a hard sandbox error for every name the character's sheet does not know.
   *
   * @param {object} character  - Roll20 character object.
   * @param {string[]} watched  - Lowercase attribute names.
   * @param {Function} callback - Receives merged snapshot.
   */
  function collectDeathSaveWatchValuesWithFallback(character, watched, callback) {
    const done = typeof callback === 'function' ? callback : () => {};
    if (!character || !Array.isArray(watched) || !watched.length) {
      done({});
      return;
    }

    const characterId = character.id;
    const probeInputFields = getDeathSaveProbeFieldSet(watched);

    const snapshot = collectDeathSaveWatchValues(characterId, probeInputFields);

    maybeWarnBeaconSheetRead(character, snapshot, watched);

    const status = getDeathSaveFieldStatusMap(state.HealthColors);
    seedDeathSaveFieldStatus(status, probeInputFields);

    const missingFields = getDeathSaveMissingProbeFields(watched, snapshot, status);
    if (!missingFields.length) {
      done(snapshot);
      return;
    }

    if (isDeathSaveProbeBackedOff(characterId)) {
      done(snapshot);
      return;
    }

    if (!beginDeathSaveProbe(characterId)) {
      done(snapshot);
      return;
    }

    const probeFields = getDeathSaveProbeFields(characterId, missingFields);

    const finish = () => {
      endDeathSaveProbe(characterId);
      clearDeathSaveProbeBackoff(characterId);
      done(snapshot);
    };

    if (typeof getSheetItem === 'function') {
      collectDeathSaveSheetItemValues(characterId, probeFields, snapshot, status, finish);
      return;
    }

    const applyProbeResponse = (ops) => {
      applyDeathSaveProbeResponse(snapshot, probeFields, ops);
      finish();
    };

    const charName = String(character.get('name') || '').trim();
    if (queueDeathSaveProbe(characterId, charName, probeFields, applyProbeResponse)) return;

    done(snapshot);
  }
  /**
   * Auto-arms the live death-save watcher for a player character, using the
   * currently configured success/failure attribute lists.
   *
   * @param {object|undefined} character - Roll20 character object.
   * @param {object} s                   - HealthColors state object.
   */
  function ensureDeathSaveWatchForCharacter(character, s) {
    if (!character) return;

    const watched = getConfiguredDeathSaveWatchAttrs(s);
    if (!watched.length) return;

    if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) {
      s.dsAttrWatch = {};
    }
    if (!s.dsAttrWatchActive || typeof s.dsAttrWatchActive !== 'object' || Array.isArray(s.dsAttrWatchActive)) {
      s.dsAttrWatchActive = {};
    }

    // Respect explicit watch-off for this character.
    if (s.dsAttrWatchActive[character.id] === false) return;

    if (!s.dsAttrWatchActive[character.id]) {
      s.dsAttrWatch[character.id] = collectDeathSaveWatchValues(character.id, watched);
    }
    s.dsAttrWatchActive[character.id] = true;
  }

  /**
   * Processes death save debug output for a single selected token.
   *
   * @param {object} ctx - Debug context for one token.
   * @param {object} ctx.token - The token object.
   * @param {object} ctx.character - The character object.
   * @param {string[]} ctx.watched - Watched attribute names.
   * @param {string} ctx.barUsed - Bar identifier.
   * @param {string} ctx.barValue - Formatted bar value.
   * @param {string} ctx.barMax - Formatted bar max.
   * @param {string} ctx.dyingMarker - Dying marker identifier.
   * @param {string} ctx.stableMarker - Stable marker identifier.
   * @param {object} ctx.settings - State object.
   * @param {number} ctx.legacyHits - Count of legacy attributes found.
   * @param {number} ctx.legacyAttrCount - Total legacy attribute count.
   * @param {boolean} ctx.sheetItemAvailable - Whether sheet-item API is available.
   * @param {string} ctx.sandbox - Mod Script Sandbox label, e.g. 'v1.5' or 'unknown'.
   * @param {boolean|null} ctx.beaconCapable - Whether the sandbox reads Beacon values live
   *                                            (null when the version is unknown).
   */
  function processDeathSaveDebugToken(ctx) {
    const {
      token,
      character,
      watched,
      barUsed,
      barValue,
      barMax,
      dyingMarker,
      stableMarker,
      settings,
      legacyHits,
      legacyAttrCount,
      sheetItemAvailable,
      sandbox,
      beaconCapable,
    } = ctx;
    const row = (key, valueHtml) => `<strong>${rich('debug.' + key)}:</strong> ${valueHtml}`;
    const emitDebug = (attrValues) => {
      const controlledby = character ? character.get('controlledby') : '';
      const markers = [dyingMarker, stableMarker, 'status_dead']
        .map((marker) => `${escapeForChat(marker)}=${token.get(marker) === true}`)
        .join(' ');
      const lines = [
        row('token', escapeForChat(token.get('name') || tr('common.unnamedToken'))),
        row('character', escapeForChat(character ? character.get('name') : tr('common.notFound'))),
        row('isPlayer', rich(character && controlledby !== '' ? 'common.yes' : 'common.no')),
        row('bar', rich('debug.barValue', { bar: barUsed, value: barValue, max: barMax })),
        row('on', rich(settings.deathSavesOn ? 'common.yes' : 'common.no')),
        row('successFields', escapeForChat(settings.dsSuccessAttr)),
        row('failureFields', escapeForChat(settings.dsFailureAttr)),
        row('resolved', attrValues),
        row('sandbox', escapeForChat(sandbox)),
        row('sheetItem', rich(sheetItemAvailable ? 'debug.available' : 'debug.notAvailable')),
        row('legacy', rich('debug.legacyValue', { total: legacyAttrCount, hits: legacyHits, watched: watched.length })),
        row('markersNow', markers),
      ];
      if (character && watched.length && legacyHits === 0) {
        lines.push(beaconDebugLine(beaconCapable, sandbox));
      }
      gmWhisper(lines.join('<br>'), tr('debug.title'));
    };

    if (!character || !watched.length) {
      emitDebug(rich(watched.length ? 'common.characterNotFound' : 'common.noneConfigured'));
      return;
    }

    collectDeathSaveWatchValuesWithFallback(character, watched, (resolved) => {
      emitDebug(buildWatchSummary(watched, resolved));
    });
  }
  /**
   * The debug line about Beacon sheets, by what the sandbox can read.
   *
   * @param {boolean|null} beaconCapable - Whether the sandbox reads Beacon values live (null when unknown).
   * @param {string} sandbox - Mod Script Sandbox label.
   * @returns {string} HTML line.
   */
  function beaconDebugLine(beaconCapable, sandbox) {
    const vars = { sandbox, version: BEACON_SANDBOX_MIN_VERSION };
    if (beaconCapable === false) return `⚠ ${rich('debug.beaconOld', vars)}`;
    if (beaconCapable === null) return `⚠ ${rich('debug.beaconUnknown', vars)}`;
    return rich('debug.beaconOk', vars);
  }
  /**
   * Counts configured watched fields that currently resolve via legacy attributes.
   *
   * @param {string[]} watched - Configured watched field names.
   * @param {object} legacySnapshot - Legacy attribute snapshot map.
   * @returns {number} Number of watched fields with at least one resolved alias.
   */
  function countLegacyWatchedHits(watched, legacySnapshot) {
    let hits = 0;
    for (const name of watched) {
      const aliases = getDeathSaveAttrAliases(name);
      let found = false;
      for (const alias of aliases) {
        if (legacySnapshot[alias]?.exists) {
          found = true;
          break;
        }
      }
      if (found) hits += 1;
    }
    return hits;
  }
  /**
   * Whispers a diagnostic for the selected token(s): link/character, PC detection, HP,
   * the toggle, configured success/failure attributes, and current marker state.
   * Use `!aura deathsaves debug`.
   *
   * @param {object} msg - Roll20 chat message with a populated `selected` array.
   */
  function debugDeathSaves(msg) {
    const s = state.HealthColors;
    const selected = msg.selected || [];
    if (!selected.length) {
      gmLine(rich('debug.selectForDebug'));
      return;
    }
    const barUsed = s.auraBar;
    const dyingMarker = `status_${s.dsDyingMarker}`;
    const stableMarker = `status_${s.dsStableMarker}`;
    selected.forEach((sel) => {
      const token = getObj('graphic', sel._id);
      if (!token) return;
      const character = getObj('character', token.get('represents'));
      const watched = getConfiguredDeathSaveWatchAttrs(s);
      const barValue = token.get(`${barUsed}_value`);
      const barMax = token.get(`${barUsed}_max`);

      // Sandbox/source diagnostics: which fields live in legacy attribute objects,
      // whether the sheet-item API exists, and which Mod Script Sandbox the game runs
      // (Campaign().sandboxVersion), so the GM can see why Beacon reads may be stale.
      const legacySnapshot = character
        ? collectDeathSaveWatchValues(character.id, getDeathSaveProbeFieldSet(watched))
        : {};
      const legacyHits = countLegacyWatchedHits(watched, legacySnapshot);
      const legacyAttrCount = character ? findObjs({ type: 'attribute', characterid: character.id }).length : 0;
      const sheetItemAvailable = typeof getSheetItem === 'function';
      const sandbox = getSandboxVersion() ? describeSandbox() : tr('sandbox.unknown');
      const beaconCapable = isBeaconCapableSandbox();

      processDeathSaveDebugToken({
        token,
        character,
        watched,
        barUsed,
        barValue,
        barMax,
        dyingMarker,
        stableMarker,
        settings: s,
        legacyHits,
        legacyAttrCount,
        sheetItemAvailable,
        sandbox,
        beaconCapable,
      });
    });
  }
  /**
   * Debug: whispers all legacy character-sheet attributes for the selected token(s),
   * optionally filtered by a name substring (recommended — a full D&D sheet has 300+).
   * Each row is `name = current[ / max]`. NOTE: this only sees classic `attribute`
   * objects; Beacon-model fields (e.g. the D&D 2024 death-save checkboxes) live outside
   * that system and won't appear here — read those via `@{}` (the Death-Saves macro).
   * Long lists are split across several whispers (60 rows each).
   *
   * @param {object} msg    - Roll20 chat message with a populated `selected` array.
   * @param {string} needle - Optional case-insensitive name filter.
   */
  function whisperCharacterAttrs(msg, needle) {
    const selected = msg.selected || [];
    if (!selected.length) {
      gmLine(rich('debug.attrs.selectFirst'));
      return;
    }
    const filter = (needle || '').toLowerCase();
    selected.forEach((sel) => {
      const token = getObj('graphic', sel._id);
      if (!token) return;
      const character = getObj('character', token.get('represents'));
      if (!character) {
        gmLine(rich('debug.attrs.notLinked'));
        return;
      }
      const attrs = findObjs({ type: 'attribute', characterid: character.id })
        .filter(
          (a) =>
            !filter ||
            String(a.get('name') || '')
              .toLowerCase()
              .includes(filter),
        )
        .sort((a, b) => String(a.get('name') || '').localeCompare(String(b.get('name') || '')));
      if (!attrs.length) {
        gmLine(rich('debug.attrs.none', { character: character.get('name'), filter: needle || tr('common.any') }));
        return;
      }
      const rows = attrs.map((a) => {
        const max = a.get('max');
        const maxPart = max !== '' && max !== undefined ? ` / "${escapeForChat(max)}"` : '';
        return ltr(`${escapeForChat(a.get('name'))} = "${escapeForChat(a.get('current'))}"${maxPart}`);
      });
      const CHUNK = 60;
      for (let i = 0; i < rows.length; i += CHUNK) {
        const header =
          i === 0
            ? buildLine(
                rich('debug.attrs.header', {
                  character: character.get('name'),
                  count: attrs.length,
                  filter: needle || tr('common.any'),
                }),
              )
            : '';
        gmWhisper(header + rows.slice(i, i + CHUNK).join('<br>'), tr('debug.title'));
      }
    });
  }
  /**
   * Renders a single watched-attribute status segment.
   *
   * @param {string} name     - Watched attribute name.
   * @param {object} snapshot - Snapshot map keyed by watched name.
   * @param {boolean} [asHtml] - Escape for chat (default) or return plain text.
   * @returns {string} Formatted status segment.
   */
  function formatWatchEntry(name, snapshot, asHtml = true) {
    const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
    const shown = entry.exists ? '"' + entry.value + '"' : tr('common.missing');
    const text = ltr(`${name}=${shown}`);
    return asHtml ? escapeForChat(text) : text;
  }
  /**
   * Builds a CSV summary for watched attributes from a snapshot.
   *
   * @param {string[]} watched - Watched attribute names.
   * @param {object} snapshot  - Snapshot map keyed by watched name.
   * @param {boolean} [asHtml] - Escape for chat (default) or return plain text.
   * @returns {string} Comma-separated summary.
   */
  function buildWatchSummary(watched, snapshot, asHtml = true) {
    return watched.map((name) => formatWatchEntry(name, snapshot, asHtml)).join(', ');
  }
  /**
   * Describes a single watched-value delta, or returns null when unchanged.
   *
   * @param {string} name - Watched attribute name.
   * @param {object} prev - Previous watch entry.
   * @param {object} now  - Current watch entry.
   * @returns {string|null} Change description.
   */
  function describeWatchChange(name, prev, now) {
    const say = (key, vars = {}) => rich(`debug.watch.${key}`, { field: name, ...vars });
    if (!prev.exists && now.exists) return say('registered', { value: now.value });
    if (prev.exists && !now.exists) return say('gone');
    if (prev.value === now.value) return null;
    if (prev.value === '' && now.value !== '') return say('newValue', { value: now.value });
    if (prev.value !== '' && now.value === '') return say('cleared', { value: prev.value });
    return say('changed', { from: prev.value, to: now.value });
  }
  /**
   * Computes human-readable changes between two watch snapshots.
   *
   * @param {string[]} watched  - Watched attribute names.
   * @param {object} previous   - Previous snapshot.
   * @param {object} current    - Current snapshot.
   * @returns {string[]} Change lines.
   */
  function collectWatchChanges(watched, previous, current) {
    const changes = [];
    for (const name of watched) {
      const prev = previous[name] || { exists: false, value: '' };
      const now = current[name] || { exists: false, value: '' };
      const change = describeWatchChange(name, prev, now);
      if (change) changes.push(change);
    }
    return changes;
  }
  /**
   * Debug helper that snapshots (and then compares) the currently configured
   * death-save success/failure attributes for each selected character.
   *
   * - First run stores a baseline.
   * - Later runs whisper only meaningful deltas (registered/changed/cleared/missing).
   *
   * Use `!aura deathsaves watch` after selecting token(s).
   * Use `!aura deathsaves watch reset` to clear the saved baseline for selected token(s).
   *
   * @param {object} msg       - Roll20 chat message with a populated `selected` array.
   * @param {string} watchArg  - Optional mode flag (currently supports `reset`).
   */
  function watchDeathSaveAttrs(msg, watchArg) {
    const mode = String(watchArg || '').toLowerCase();
    if (mode === 'status') {
      whisperDeathSaveWatchStatus();
      return;
    }

    const selected = msg.selected || [];
    if (!selected.length) {
      gmLine(rich('debug.watch.selectFirst'));
      return;
    }

    const s = state.HealthColors;
    if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) {
      s.dsAttrWatch = {};
    }
    if (!s.dsAttrWatchActive || typeof s.dsAttrWatchActive !== 'object' || Array.isArray(s.dsAttrWatchActive)) {
      s.dsAttrWatchActive = {};
    }
    const shouldReset = mode === 'reset';
    const shouldDisable = mode === 'off';
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    if (!watched.length) {
      gmLine(rich('debug.watch.noFields'));
      return;
    }

    for (const sel of selected) {
      const token = getObj('graphic', sel._id);
      if (!token) continue;
      const character = getObj('character', token.get('represents'));
      if (!character) {
        gmLine(rich('debug.attrs.notLinked'));
        continue;
      }

      const key = character.id;
      if (shouldDisable) {
        // Persist explicit opt-out so auto-arm does not re-enable watch later.
        s.dsAttrWatchActive[key] = false;
        gmLine(rich('debug.watch.disabled', { character: character.get('name') }));
        continue;
      }

      if (shouldReset) {
        s.dsAttrWatchActive[key] = true;
      }

      collectDeathSaveWatchValuesWithFallback(character, watched, (current) => {
        const say = (key) =>
          gmLine(
            rich(`debug.watch.${key}`, {
              character: character.get('name'),
              summary: buildWatchSummary(watched, current, false),
            }),
          );

        const previous = s.dsAttrWatch[key];
        if (!previous) {
          s.dsAttrWatch[key] = current;
          s.dsAttrWatchActive[key] = true;
          say('enabled');
          syncDeathSaveMarkersForCharacter(key, s);
          return;
        }

        if (shouldReset) {
          s.dsAttrWatch[key] = current;
          s.dsAttrWatchActive[key] = true;
          say('reset');
          syncDeathSaveMarkersForCharacter(key, s);
          return;
        }

        const changes = collectWatchChanges(watched, previous, current);

        s.dsAttrWatch[key] = current;
        s.dsAttrWatchActive[key] = true;
        syncDeathSaveMarkersForCharacter(key, s);

        if (changes.length) {
          gmLine(`<strong>${escapeForChat(character.get('name'))}:</strong><br>${changes.join('<br>')}`);
        } else {
          say('noChange');
        }
      });
    }
  }
  /**
   * Reports configured death-save watch fields and currently active watched characters.
   *
   * @returns {void}
   */
  function whisperDeathSaveWatchStatus() {
    const s = state.HealthColors;
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    const active = s.dsAttrWatchActive && typeof s.dsAttrWatchActive === 'object' ? s.dsAttrWatchActive : {};
    const snapshots = s.dsAttrWatch && typeof s.dsAttrWatch === 'object' ? s.dsAttrWatch : {};
    const activeIds = Object.keys(active).filter((id) => active[id]);
    const send = (rowsHtml) =>
      gmWhisper(
        [
          `<strong>${rich('debug.watch.configured')}:</strong> ${watchedsummary(watched)}`,
          `<strong>${rich('debug.watch.active')}:</strong> ${activeIds.length}`,
          rowsHtml,
        ].join('<br>'),
        tr('debug.watch.statusTitle'),
      );

    if (!activeIds.length) {
      send(`<em>${rich('debug.watch.noneActive')}</em>`);
      return;
    }

    const rows = new Array(activeIds.length).fill('');
    let pending = activeIds.length;
    const finish = (idx, name, snapshot) => {
      rows[idx] = `<strong>${name}</strong>: ${buildWatchSummary(watched, snapshot)}`;
      pending -= 1;
      if (pending === 0) send(rows.join('<br>'));
    };

    activeIds.forEach((id, idx) => {
      const character = getObj('character', id);
      const name = escapeForChat(character ? character.get('name') : tr('common.unknownCharacter', { id }));
      if (!character) {
        finish(idx, name, snapshots[id] || {});
        return;
      }
      collectDeathSaveWatchValuesWithFallback(character, watched, (resolved) => {
        snapshots[id] = resolved;
        finish(idx, name, resolved);
      });
    });
  }
  /**
   * Formats watched attribute names for status output.
   *
   * @param {string[]} watched - Lowercase watched attribute names.
   * @returns {string} Human-readable watched field summary.
   */
  function watchedsummary(watched) {
    return watched.length
      ? watched.map((n) => escapeForChat(n)).join(', ')
      : escapeForChat(tr('common.noneConfigured'));
  }

  // The GM-only Help handout, in the house style and the GM's chosen language. It is
  // rebuilt when the script loads and after every setting change.

  /**
   * Command reference for the Help handout: section → key under handout.commands → command.
   * Keep this in step with the chat handler and the README.
   */
  const HANDOUT_COMMANDS = {
    general: {
      menu: '!aura',
      settings: '!aura settings',
      handout: '!aura handout',
      onOff: '!aura on / !aura off',
      forceall: '!aura forceall',
      update: '!aura update',
      set: '!aura set <setting> <value>',
      reset: '!aura reset',
      resetAll: '!aura reset-all',
    },
    owners: {
      ownerDeathSaves: '!aura owner deathsaves <HealthColors|DeathTracker|off>',
      ownerColours: '!aura owner colours <HealthColors|DeathTracker|off>',
      ownerEffects: '!aura owner effects <HealthColors|DeathTracker|off>',
    },
    health: {
      bar: '!aura bar <1-4>',
      tint: '!aura tint',
      palette: '!aura palette <default|colorblind>',
      perc: '!aura perc <PC> <NPC>',
      pcNpc: '!aura pc / !aura npc',
      dead: '!aura dead / !aura deadPC',
      oneoff: '!aura oneoff',
    },
    aura: {
      size: '!aura size <n>',
      a1shape: '!aura a1shape <shape>',
      opacity: '!aura opacity <1-100>',
      lock: '!aura lock',
    },
    reference: {
      a1tint: '!aura a1tint <hex>',
      a2size: '!aura a2size <n>',
      a2shape: '!aura a2shape <shape>',
      a2tint: '!aura a2tint <hex>',
    },
    names: {
      gmpc: '!aura gmpc <Yes|No|Off>',
      gmnpc: '!aura gmnpc <Yes|No|Off>',
      pcpc: '!aura pcpc <Yes|No|Off>',
      pcnpc: '!aura pcnpc <Yes|No|Off>',
    },
    fx: {
      fx: '!aura fx',
      heal: '!aura heal <effect>',
      hurt: '!aura hurt <effect>',
      listfx: '!aura listfx',
      resetFx: '!aura reset-fx',
      deadfx: '!aura deadfx <track>',
    },
    deathSaves: {
      dsOnOff: '!aura deathsaves on / off / toggle',
      dsSuccess: '!aura deathsaves success <field,…>',
      dsFailure: '!aura deathsaves failure <field,…>',
      dsDying: '!aura deathsaves dyingmarker <tag>',
      dsStable: '!aura deathsaves stablemarker <tag>',
      dsMarkers: '!aura deathsaves markers',
      dsSync: '!aura deathsaves sync',
      dsDebug: '!aura deathsaves debug',
      dsWatch: '!aura deathsaves watch [status|reset|off]',
      dsWatchStatus: '!aura deathsaves watchstatus',
      dsAttrs: '!aura deathsaves attrs [filter]',
    },
  };

  /** Per-character attributes for the Help handout: [name, key under handout.attributes]. */
  const HANDOUT_ATTRIBUTES = [
    ['USECOLOR', 'useColor'],
    ['USEBLOOD', 'useBlood'],
    ['USEHEAL', 'useHeal'],
  ];

  /** Inline styles for the Help handout: the house dark slate (Roll20 strips <style> blocks). */
  const STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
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
    code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  };

  /**
   * Builds the handout header: the title and a line of small print. The Mod's icon is the
   * handout's journal avatar, so the header does not repeat it.
   *
   * @param {string} title - Title text.
   * @param {string} subtitle - Small print.
   * @returns {string} HTML.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds one handout table heading.
   *
   * @param {string} text - Heading text (escaped here).
   * @param {string} [width] - CSS width ('' for none).
   * @returns {string} HTML cell.
   */
  function handoutHeading(text, width = '') {
    const size = width ? `width:${width};` : '';
    return `<th style="${STYLE.th}${size}${getDirectionStyle(currentLocale())}">${escapeHtml(text)}</th>`;
  }

  /**
   * Builds a handout table. Give a column of buttons a fixed width so they line up.
   *
   * @param {string[]} headings - Column headings (escaped here).
   * @param {string[][]} rows - Cell HTML per row (trusted).
   * @param {string[]} [widths] - CSS width per column ('' or missing for automatic).
   * @returns {string} Table HTML.
   */
  function handoutTable(headings, rows, widths = []) {
    const head = headings.map((h, i) => handoutHeading(h, widths[i])).join('');
    const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
    const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Wraps text as inline code in the handout.
   *
   * @param {string} text - Plain text.
   * @returns {string} HTML.
   */
  function handoutCode(text) {
    return `<span style="${STYLE.code}${getCodeDirectionStyle(currentLocale())}">${escapeHtml(text)}</span>`;
  }

  /**
   * A handout paragraph.
   *
   * @param {string} html - Paragraph HTML.
   * @returns {string} HTML.
   */
  function para(html) {
    return `<p style="${STYLE.p}">${html}</p>`;
  }

  /**
   * A handout section heading.
   *
   * @param {string} key - Translation key of the heading.
   * @returns {string} HTML.
   */
  function heading(key) {
    return `<h2 style="${STYLE.h2}">${rich(key)}</h2>`;
  }

  /**
   * Builds a flag picture for a locale (Roll20 on Windows shows emoji flags as letter pairs).
   *
   * @param {object} locale - Locale metadata.
   * @returns {string} HTML.
   */
  function localeFlag(locale) {
    const codepoints = Array.from(String(locale.flag || '').trim())
      .map((c) => c.codePointAt(0).toString(16))
      .join('-');
    if (!codepoints) return '';
    const label = escapeHtml(locale.flagLabel || locale.name);
    // The gap is between the flag and the code after it
    const side = isRtl(currentLocale()) ? 'left' : 'right';
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-${side}:4px;">`;
  }

  /** Width of the Languages table's Code column, which holds the language buttons. */
  const LOCALE_COLUMN_PX = 104;
  /** Left and right padding of a handout table cell (STYLE.td). */
  const LOCALE_CELL_PADDING_PX = 16;
  /** The flag picture before each code: 1.1em plus a 4px gap. */
  const LOCALE_FLAG_PX = 20;

  /**
   * The first cell of a Languages row: the flag and code as a button that switches the Mod
   * to that language (the language in use is a primary button, the others secondary).
   *
   * @param {object} locale - Locale metadata.
   * @param {number} [lines=1] Height in lines, shared by every language button.
   * @returns {string} HTML table drawing the button.
   */
  function localeButton(locale, lines = 1) {
    return buildButtonGrid([localeButtonSpec(locale)], 1, { lines });
  }

  /**
   * @param {object} locale - Locale metadata.
   * @returns {object} The button for a language, from button().
   */
  function localeButtonSpec(locale) {
    const tone = locale.code === currentLocale() ? 'primary' : 'secondary';
    const label = `${localeFlag(locale)}${escapeHtml(locale.code)}`;
    return button(label, `!aura set language ${locale.code}`, { tone });
  }

  /**
   * Lines the longest language code needs in the Code column: the column width less the
   * cell padding and the flag picture (which the label measure does not count).
   *
   * @returns {number} Lines, at least 1.
   */
  function localeButtonLines() {
    return buttonLines(
      LOCALE_DEFINITIONS.map(localeButtonSpec),
      LOCALE_COLUMN_PX - LOCALE_CELL_PADDING_PX - LOCALE_FLAG_PX,
    );
  }

  /**
   * A colour swatch with its hex code.
   *
   * @param {number[]} rgb - Red, green and blue (0-255).
   * @returns {string} HTML.
   */
  function swatch(rgb) {
    const hex = `#${rgb
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()}`;
    return `<span style="display:inline-block;width:14px;height:14px;border:1px solid #888;vertical-align:middle;background-color:${hex};"></span> ${ltr(hex)}`;
  }

  /** @returns {string} The Commands section. */
  function commandsSection() {
    const sections = Object.entries(HANDOUT_COMMANDS).map(([section, commands]) => {
      const body = Object.entries(commands).map(([key, cmd]) => [handoutCode(cmd), rich(`handout.commands.${key}`)]);
      const title = rich('handout.commands.sections.' + section);
      return `<h3 style="${STYLE.h3}">${title}</h3>${handoutTable(
        [tr('handout.commands.colCommand'), tr('handout.commands.colDesc')],
        body,
      )}`;
    });
    return heading('handout.commands.heading') + sections.join('');
  }

  /** @returns {string} The Aura shapes section. */
  function shapesSection() {
    const row = (key, cmd) => [rich(`handout.shapes.${key}`), handoutCode(cmd), rich(`handout.shapes.${key}Desc`)];
    return (
      heading('handout.shapes.heading') +
      para(rich('handout.shapes.intro')) +
      handoutTable(
        [tr('handout.shapes.colSetting'), tr('handout.shapes.colCommand'), tr('handout.shapes.colDesc')],
        [
          row('radius', '!aura size <n>'),
          row('shape', '!aura a1shape <shape>'),
          row('opacity', '!aura opacity <1-100>'),
          row('lock', '!aura lock'),
        ],
      ) +
      para(rich('handout.shapes.after'))
    );
  }

  /**
   * @param {object} s - HealthColors state.
   * @returns {string} The Colour palettes section.
   */
  function palettesSection(s) {
    const rows = Object.entries(COLOR_PALETTES).map(([name, c]) => {
      const inUse = name === s.colorPalette ? ` <strong>${rich('handout.palettes.inUse')}</strong>` : '';
      return [`${handoutCode(name)}${inUse}`, swatch(c.high), swatch(c.mid), swatch(c.low), swatch(c.dead)];
    });
    const headings = ['colPalette', 'colHigh', 'colMid', 'colLow', 'colDead'].map((k) => tr(`handout.palettes.${k}`));
    return (
      heading('handout.palettes.heading') +
      para(rich('handout.palettes.intro')) +
      handoutTable(headings, rows) +
      para(`${rich('handout.palettes.above')} ${swatch([0, 0, 255])}`)
    );
  }

  /** @returns {string} The Attribute reference section. */
  function attributesSection() {
    const rows = HANDOUT_ATTRIBUTES.map(([name, key]) => [
      handoutCode(name),
      rich(`handout.attributes.${key}`),
      rich(`handout.attributes.${key}Values`),
    ]);
    return (
      heading('handout.attributes.heading') +
      para(rich('handout.attributes.intro')) +
      handoutTable(
        [
          tr('handout.attributes.colAttribute'),
          tr('handout.attributes.colControls'),
          tr('handout.attributes.colValues'),
        ],
        rows,
      ) +
      para(rich('handout.attributes.after'))
    );
  }

  /**
   * Whether an optional Mod is installed, as a short note.
   *
   * @param {boolean} installed - Whether it is installed.
   * @returns {string} HTML.
   */
  function detectedNote(installed) {
    return rich(installed ? 'handout.integrations.detected' : 'handout.integrations.notInstalled');
  }

  /**
   * @param {object} s - HealthColors state.
   * @returns {string} The Optional integrations section.
   */
  function integrationsSection(s) {
    const h3 = (title, note = '') => `<h3 style="${STYLE.h3}">${title}${note ? ' ' + note : ''}</h3>`;
    const observerNote = (name) =>
      getTokenObserverScripts().some((e) => e.name === name) ? detectedNote(isObserverScriptAvailable(name)) : '';
    const version = getSandboxVersion();
    const parts = [
      heading('handout.integrations.heading'),
      h3(
        rich('handout.integrations.deathSaves'),
        rich(s.deathSavesOn ? 'handout.integrations.on' : 'handout.integrations.off'),
      ),
      para(rich('handout.integrations.deathSavesBody')),
      para(
        rich('handout.integrations.deathSavesFields', {
          success: s.dsSuccessAttr,
          failure: s.dsFailureAttr,
          version: BEACON_SANDBOX_MIN_VERSION,
          sandbox: version ? describeSandbox() : tr('sandbox.unknown'),
        }),
      ),
      h3('TokenMod', observerNote('TokenMod')),
      para(rich('handout.integrations.tokenMod')),
      h3('SmartAoE', observerNote('SmartAoE')),
      para(rich('handout.integrations.smartAoe')),
      h3('DeathTracker', detectedNote(deathTrackerInstalled())),
      para(rich('handout.integrations.deathTracker')),
      h3(rich('handout.integrations.attributeScripts')),
      para(rich('handout.integrations.attributeScriptsBody')),
      h3(rich('handout.integrations.oneClick')),
      para(rich('handout.integrations.oneClickBody')),
      h3(rich('handout.integrations.api')),
      para(rich('handout.integrations.apiBody')),
    ];
    return parts.join('');
  }

  /** @returns {string} The Tips and troubleshooting section. */
  function tipsSection() {
    const items = richList('handout.tips.items')
      .map((item) => `<li style="${STYLE.li}">${item}</li>`)
      .join('');
    return `${heading('handout.tips.heading')}<ul>${items}</ul>`;
  }

  /**
   * @param {object} s - HealthColors state.
   * @returns {string} The Current settings section.
   */
  function currentSection(s) {
    const yesNo = (v) => tr(v ? 'common.yes' : 'common.no');
    const locale = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
    const rows = [
      ['enabled', yesNo(s.auraColorOn)],
      ['healthBar', s.auraBar],
      ['mode', tr(s.auraTint ? 'common.tint' : 'common.aura1')],
      ['palette', s.colorPalette],
      ['perc', ltr(`${s.auraPercPC} / ${s.auraPerc}`)],
      ['track', `${yesNo(s.PCAura)} / ${yesNo(s.NPCAura)}`],
      ['dead', `${yesNo(s.auraDeadPC)} / ${yesNo(s.auraDead)}`],
      ['radius', s.AuraSize],
      ['shape', s.Aura1Shape],
      ['opacity', s.auraOpacity],
      ['lock', yesNo(s.auraLockPlayers)],
      ['oneOff', yesNo(s.OneOff)],
      ['fx', `${yesNo(s.FX)} (${ltr([s.HealFX, s.HurtFX].join(' / '))})`],
      ['deathSound', s.auraDeadFX],
      ['deathSaves', yesNo(s.deathSavesOn)],
      ['language', locale ? `${locale.name} (${locale.code})` : currentLocale()],
      ['showReady', yesNo(s.showReadyMessage)],
    ].map(([key, value]) => [rich(`handout.current.${key}`), escapeHtml(value)]);
    return (
      heading('handout.current.heading') +
      handoutTable([tr('handout.current.colSetting'), tr('handout.current.colValue')], rows)
    );
  }

  /** @returns {string} The Languages section, with a button per language. */
  function languagesSection() {
    const lines = localeButtonLines();
    const rows = LOCALE_DEFINITIONS.map((locale) => [
      localeButton(locale, lines),
      escapeHtml(locale.name),
      escapeHtml(locale.nativeName || locale.name),
    ]);
    return (
      heading('handout.languages.heading') +
      para(rich('handout.languages.body')) +
      para(rich('handout.languages.switch')) +
      handoutTable(
        [tr('handout.languages.colCode'), tr('handout.languages.colName'), tr('handout.languages.colNative')],
        rows,
        [`${LOCALE_COLUMN_PX}px`],
      )
    );
  }

  /** @returns {string} The Credits section and footer. */
  function creditsSection() {
    const { maintainer } = AUTHOR_LINKS;
    const link = `<a href="${escapeHtml(maintainer.profile)}" style="${STYLE.link}">${escapeHtml(maintainer.name)}</a>`;
    return (
      heading('handout.credits.heading') +
      para(rich('handout.credits.body')) +
      para(`${rich('handout.credits.maintainer')} ${link}`) +
      `<p style="${STYLE.footer}">${escapeHtml(SCRIPT_NAME)} ${escapeHtml(VERSION)}</p>`
    );
  }

  /**
   * Generates the Help handout HTML, including a snapshot of the current settings.
   *
   * @returns {string} Handout notes HTML.
   */
  function buildHandoutHtml() {
    const s = state.HealthColors || DEFAULTS;
    const html = [
      `<div style="${STYLE.outer}${getDirectionStyle(currentLocale())}">`,
      handoutHeader(SCRIPT_NAME, `${tr('handout.versionLabel')} ${VERSION} · ${tr('handout.subtitle')}`),
      heading('handout.overview.heading'),
      para(rich('handout.overview.body')),
      commandsSection(),
      shapesSection(),
      palettesSection(s),
      attributesSection(),
      integrationsSection(s),
      tipsSection(),
      currentSection(s),
      languagesSection(),
      creditsSection(),
      '</div>',
    ].join('');
    return keepCodeLtr(html, currentLocale());
  }

  /**
   * Gives every HealthColors Help handout that already exists the journal icon, so one made
   * by an older version gets it at start-up.
   *
   * @returns {number} How many handouts were changed.
   */
  function ensureHandoutIcons() {
    let changed = 0;
    for (const handout of findObjs({ _type: 'handout', name: HANDOUT_NAME })) {
      if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
        changed += 1;
      }
    }
    return changed;
  }

  /**
   * Creates the GM-only Help handout, or rewrites its notes when it already exists.
   * Extra handouts with the same name are left alone (only the first is updated).
   *
   * @returns {object|undefined} The handout object.
   */
  function installHandout() {
    try {
      const html = buildHandoutHtml();
      const handout =
        findObjs({ _type: 'handout', name: HANDOUT_NAME })[0] ||
        createObj('handout', {
          name: HANDOUT_NAME,
          inplayerjournals: '',
          controlledby: '',
          avatar: HANDOUT_ICON,
        });
      if (!handout) return undefined;
      handout.set({ inplayerjournals: '', controlledby: '' });
      if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
      }
      handout.set('notes', html);
      return handout;
    } catch (err) {
      log(`${SCRIPT_NAME}: could not update the Help handout: ${err?.message || err}`);
      return undefined;
    }
  }

  /**
   * Journal link to the Help handout for chat buttons.
   *
   * @returns {string} URL, or the rebuild command when the handout cannot be found.
   */
  function handoutLink() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_NAME })[0];
    return handout ? `http://journal.roll20.net/handout/${handout.id}` : '!aura handout';
  }

  // HealthColors and DeathTracker 1.0+ can both do three things: death saves with the dying,
  // stable and dead markers; colouring tokens by health; and hurt/heal effects. Each is done
  // by one of them or by neither. The choice lives in state.ModOwners, which DeathTracker
  // reads and writes too, so changing it in either Mod's settings changes it for both.

  /** Areas both Mods can handle, with the words accepted for them in `!aura owner`. */
  const OWNER_AREAS = {
    deathSaves: { words: ['deathsaves', 'saves', 'markers'] },
    colours: { words: ['colours', 'colors', 'colour', 'color', 'tint', 'aura'] },
    effects: { words: ['effects', 'fx'] },
  };
  /** Who can handle an area: one of the two Mods, or 'off' for neither. */
  const OWNERS = ['HealthColors', 'DeathTracker', 'off'];
  /**
   * Returns true when DeathTracker 1.0 or later is installed (0.1 has no isManagingDeathSaves
   * and knows nothing of the shared choice).
   *
   * @returns {boolean} Whether DeathTracker 1.0+ is installed.
   */
  function deathTrackerInstalled() {
    return (
      typeof DeathTracker !== 'undefined' && !!DeathTracker && typeof DeathTracker.isManagingDeathSaves === 'function'
    );
  }
  /**
   * Who handles an area until the GM chooses: with DeathTracker installed it does death saves
   * and HealthColors the colours and effects; otherwise HealthColors does them all.
   * DeathTracker works this out the same way.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {string} One of OWNERS.
   */
  function defaultOwner(area) {
    if (!deathTrackerInstalled()) return 'HealthColors';
    return area === 'deathSaves' ? 'DeathTracker' : 'HealthColors';
  }
  /**
   * Who handles an area now.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {string} One of OWNERS.
   */
  function getOwner(area) {
    const chosen = state.ModOwners && typeof state.ModOwners === 'object' ? state.ModOwners[area] : undefined;
    return OWNERS.includes(chosen) ? chosen : defaultOwner(area);
  }
  /**
   * Returns true when HealthColors handles an area.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {boolean} Whether HealthColors does it.
   */
  function ownsArea(area) {
    return getOwner(area) === 'HealthColors';
  }
  /**
   * Describes who handles an area for menus: the Mod's name, "Off", or the name marked
   * "(not installed)" when DeathTracker is chosen but missing.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {string} Label.
   */
  function describeOwner(area) {
    const owner = getOwner(area);
    if (owner === 'off') return tr('owners.off');
    if (owner === 'DeathTracker' && !deathTrackerInstalled())
      return tr('owners.notInstalled', { name: 'DeathTracker' });
    return owner;
  }
  /**
   * Brings every token up to date after the shared choice changed (no chat messages), and
   * the help handout with it. DeathTracker calls this through the public API.
   */
  function ownersChanged() {
    const workQueue = findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' });
    const drainQueue = () => {
      const token = workQueue.shift();
      if (!token) return;
      handleToken(token, deepClone(token), 'YES');
      setTimeout(drainQueue, 0);
    };
    drainQueue();
    installHandout();
  }
  /**
   * `!aura owner <area> <HealthColors|DeathTracker|off>`: chooses who handles an area, for
   * both Mods, then refreshes HealthColors' tokens and asks DeathTracker to refresh its own.
   *
   * @param {string[]} parts - Command parts.
   * @returns {boolean} True when the choice changed.
   */
  function setOwnerFromChat(parts) {
    const word = String(parts[2] || '').toLowerCase();
    const area = Object.keys(OWNER_AREAS).find((key) => OWNER_AREAS[key].words.includes(word));
    const value = String(parts[3] || '').toLowerCase();
    const owner = ['none', 'disabled', 'disable', 'no'].includes(value)
      ? 'off'
      : OWNERS.find((o) => o.toLowerCase() === value);
    if (!area || !owner) {
      gmLine(rich('owners.usage'));
      return false;
    }
    if (!state.ModOwners || typeof state.ModOwners !== 'object') state.ModOwners = {};
    state.ModOwners[area] = owner;
    ownersChanged();
    if (deathTrackerInstalled() && typeof DeathTracker.ownersChanged === 'function') {
      try {
        DeathTracker.ownersChanged();
      } catch (e) {
        log(`${SCRIPT_NAME}: DeathTracker could not refresh: ${e?.message || e}`);
      }
    }
    return true;
  }
  /**
   * Returns true when HealthColors' own Death Save Integration should run: it is switched on
   * and HealthColors is chosen to handle death saves.
   *
   * @param {object} [s] - HealthColors state.
   * @returns {boolean} Whether to track death saves here.
   */
  function deathSavesActive(s = state.HealthColors) {
    return !!s?.deathSavesOn && ownsArea('deathSaves');
  }

  // Tokens recently handled via change:attribute — suppresses duplicate FX in change:graphic and TokenMod observers.
  const recentAttrFires = new Set();

  /** How long after an attribute-driven HP change its token's change:graphic plays no FX. */
  const ATTR_FIRE_WINDOW_MS = 250;

  /**
   * Marks a token as just handled through change:attribute, so a change:graphic or
   * TokenMod/SmartAoE event for it in the next 250 ms is treated as a refresh (no FX).
   *
   * @param {string} tokenId - Roll20 token id.
   */
  function markAttrFire(tokenId) {
    recentAttrFires.add(tokenId);
    setTimeout(() => recentAttrFires.delete(tokenId), ATTR_FIRE_WINDOW_MS);
  }
  /**
   * Shared token-change wrapper used by both Roll20 change:graphic and TokenMod.
   * This keeps FX suppression consistent when a linked HP attribute update has
   * already been processed through the attribute listener.
   *
   * @param {object} obj - Roll20 token graphic object.
   * @param {object} prev - Previous token snapshot.
   */
  function handleTokenChange(obj, prev) {
    handleToken(obj, prev, recentAttrFires.has(obj.id) ? 'YES' : undefined);
  }
  /**
   * Mod scripts whose token changes HealthColors observes. Roll20 does not fire
   * change:graphic for changes made by another script, so without these hooks HP set by
   * `!token-mod` or SmartAoE damage would not re-colour the token. Both expose
   * `ObserveTokenChange(handler)` and call handler(token, prev) after changing a token.
   *
   * @returns {{name: string, api: object|undefined}[]} Integration name and its API object, if installed.
   */
  function getTokenObserverScripts() {
    return [
      { name: 'TokenMod', api: typeof TokenMod === 'undefined' ? undefined : TokenMod },
      { name: 'SmartAoE', api: typeof SmartAoE === 'undefined' ? undefined : SmartAoE },
    ];
  }
  /**
   * Returns true when the named observer script is installed and offers ObserveTokenChange.
   *
   * @param {string} name - 'TokenMod' or 'SmartAoE'.
   * @returns {boolean} Whether HealthColors can observe it.
   */
  function isObserverScriptAvailable(name) {
    const entry = getTokenObserverScripts().find((e) => e.name === name);
    return typeof entry?.api?.ObserveTokenChange === 'function';
  }
  let tokenObserversRegistered = false;
  /**
   * Registers handleTokenChange with every installed observer script. Runs once per
   * sandbox start: checkInstall also runs after `!aura reset`, and registering again would
   * process (and play FX for) every change twice.
   */
  function registerTokenObservers() {
    if (tokenObserversRegistered) return;
    tokenObserversRegistered = true;
    const hooked = getTokenObserverScripts()
      .filter(({ name }) => isObserverScriptAvailable(name))
      .map(({ name, api }) => {
        api.ObserveTokenChange(handleTokenChange);
        return name;
      });
    if (hooked.length) log(`${SCRIPT_NAME}: observing token changes from ${hooked.join(', ')}`);
    if (deathTrackerInstalled())
      log(
        `${SCRIPT_NAME}: DeathTracker is installed. Death saves: ${getOwner('deathSaves')}, colours: ${getOwner('colours')}, effects: ${getOwner('effects')}`,
      );
    getSmartAoeZeroHpMarkers();
  }
  // SmartAoE 0 HP marker tags seen this session. Remembered after an AoE is deleted, so a
  // later "apply damage" click from that AoE's chat card is still recognised.
  const knownSmartAoeZeroHpMarkers = new Set();
  /**
   * Collects the 0 HP marker tags configured on SmartAoE AoEs (`zeroHPmarker`, stored per
   * AoE in `state.SmartAoE.links`), adding them to the session-wide set.
   *
   * @returns {Set<string>} Every SmartAoE 0 HP marker tag known this session.
   */
  function getSmartAoeZeroHpMarkers() {
    const addTags = (markerString) =>
      String(markerString || '')
        .split(',')
        .map((tag) => tag.trim().replace(/@\d+$/, ''))
        .filter(Boolean)
        .forEach((tag) => knownSmartAoeZeroHpMarkers.add(tag));
    // SmartAoE 1.0.0+ reports every 0 HP marker it has used this session, including --instant AoEs,
    // which are deleted before their damage is applied.
    if (typeof SmartAoE !== 'undefined' && typeof SmartAoE.ZeroHPMarkers === 'function') {
      try {
        SmartAoE.ZeroHPMarkers().forEach(addTags);
      } catch (err) {
        log(`${SCRIPT_NAME}: SmartAoE.ZeroHPMarkers() failed: ${err?.message || err}`);
      }
    }
    // Older SmartAoE versions: read the AoEs saved in SmartAoE's state.
    const links = state?.SmartAoE?.links;
    if (Array.isArray(links)) links.forEach((link) => addTags(link?.zeroHPmarker));
    return knownSmartAoeZeroHpMarkers;
  }
  /**
   * Returns the SmartAoE 0 HP marker on a token, if any. SmartAoE adds that marker just
   * before it lowers the HP bar, so it is already present when HealthColors sees 0 HP.
   * When it is there, HealthColors leaves the 0 HP marker to SmartAoE and adds none itself.
   *
   * @param {object} obj - Roll20 token graphic object.
   * @returns {string|null} The matching marker tag, or null.
   */
  function getSmartAoeZeroHpMarkerOn(obj) {
    if (!isObserverScriptAvailable('SmartAoE')) return null;
    const known = getSmartAoeZeroHpMarkers();
    if (!known.size) return null;
    const tags = String(obj.get('statusmarkers') || '')
      .split(',')
      .map((tag) => tag.trim().replace(/@\d+$/, ''))
      .filter(Boolean);
    return tags.find((tag) => known.has(tag)) || null;
  }

  /**
   * Roll20 aura shapes (Token Settings → Aura → Shape), keyed by display label, mapped to the
   * `aura1_options` / `aura2_options` API value. Roll20 keeps `aura1_square` in sync itself.
   */
  const AURA_SHAPES = Object.freeze({
    Circle: 'circle',
    Square: 'square',
    Hex: 'hex',
    'Circle Border': 'circleborder',
    'Square Border': 'squareborder',
    'Hex Border': 'hexborder',
  });
  /**
   * HealthColors-only Aura 1 choices: Auto picks hex on hex-grid pages and circle otherwise
   * (Auto Border uses the outline versions); Keep never touches the token's shape.
   */
  const AURA1_SPECIAL_SHAPES = Object.freeze(['Auto', 'Auto Border', 'Keep']);
  /** Roll-query option list for the Aura 1 shape prompt. */
  const AURA1_SHAPE_CHOICES = [...AURA1_SPECIAL_SHAPES, ...Object.keys(AURA_SHAPES)].join('|');
  /** Roll-query option list for the Aura 2 (reference-only) shape prompt. */
  const AURA2_SHAPE_CHOICES = Object.keys(AURA_SHAPES).join('|');
  /**
   * Normalizes an aura shape to its display label. Accepts the label, the API value or any
   * spacing/punctuation variant ("Circle Border", "circleborder", "circle-border", "circle_border").
   *
   * @param {string}  value            - Candidate shape value.
   * @param {string}  fallback         - Fallback shape.
   * @param {boolean} [allowSpecial]   - Also accept Auto, Auto Border and Keep (Aura 1 only).
   * @returns {string} A display label from AURA_SHAPES (or AURA1_SPECIAL_SHAPES).
   */
  function normalizeShape(value, fallback, allowSpecial = true) {
    const squash = (v) =>
      String(v ?? '')
        .toLowerCase()
        .replace(/[^a-z]/g, '');
    const wanted = squash(value);
    if (!wanted) return fallback;
    const labels = allowSpecial ? [...AURA1_SPECIAL_SHAPES, ...Object.keys(AURA_SHAPES)] : Object.keys(AURA_SHAPES);
    return labels.find((label) => squash(label) === wanted) || fallback;
  }
  /**
   * Resolves the configured Aura 1 shape for a token into a Roll20 `aura1_options` value.
   * Auto / Auto Border look at the token's page grid (`hex` or `hexr` → hex shapes). Roll20 draws
   * hex auras in whole grid cells, so a radius under one cell (e.g. the default 0.35) would show
   * almost nothing; Auto then uses the circle shapes instead.
   *
   * @param {object} obj - Roll20 token graphic object.
   * @returns {string|null} API shape value, or null when the shape should be left alone (Keep).
   */
  function resolveAura1Shape(obj) {
    const label = normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape);
    if (label === 'Keep') return null;
    if (label === 'Auto' || label === 'Auto Border') {
      const page = getObj('page', obj.get('_pageid'));
      const gridType = String(page?.get('grid_type') || '').toLowerCase();
      const cellUnits = (Number(page?.get('scale_number')) || 5) * (Number(page?.get('snapping_increment')) || 1);
      const fillsACell = Number(state.HealthColors.AuraSize) >= cellUnits;
      const base = gridType.startsWith('hex') && fillsACell ? 'hex' : 'circle';
      return label === 'Auto Border' ? `${base}border` : base;
    }
    return AURA_SHAPES[label] || 'circle';
  }
  /**
   * Applies the configured Aura 1 opacity to a `#rrggbb` colour by appending a two-digit
   * alpha channel (Roll20 accepts `#rrggbbaa` for auras). 100% returns the colour unchanged.
   *
   * @param {string} hex - Colour in `#rrggbb` form.
   * @returns {string} `#rrggbb` or `#rrggbbaa`.
   */
  function withAuraOpacity(hex) {
    const pct = normalizePercent(state.HealthColors.auraOpacity, 100);
    if (pct >= 100 || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const alpha = Math.round((pct / 100) * 255)
      .toString(16)
      .padStart(2, '0');
    return `${hex}${alpha}`;
  }

  /**
   * Clears the health indicator HealthColors draws: the tint in tint mode, Aura 1 in aura mode.
   * Used for dead tokens or when the script/aura is disabled for a type. The other one is left
   * alone, so a tint set by the GM or another Mod (such as a TokenMod trigger from Condition
   * Tracker) survives in aura mode.
   *
   * @param {object} obj - Roll20 token graphic object.
   */
  function clearAuras(obj) {
    if (state.HealthColors.auraTint) obj.set({ tint_color: 'transparent' });
    else obj.set({ aura1_color: 'transparent', aura1_radius: 0 });
  }
  /**
   * Applies a health color to a token via aura or tint depending on configuration.
   * When in tint mode, sets tint_color. When in aura mode, sets the Aura 1 radius, colour
   * (with the configured opacity), shape (unless Keep) and player-edit lock.
   * Roll20 measures aura1_radius from the token edge, so sizeSet maps directly.
   *
   * @param {object} obj         - Roll20 token object.
   * @param {number} sizeSet     - Page units the ring extends beyond the token edge (e.g. 0.35).
   * @param {string} markerColor - Hex color string derived from health percentage.
   */
  function tokenSet(obj, sizeSet, markerColor) {
    const s = state.HealthColors;
    if (s.auraTint) {
      obj.set({ tint_color: markerColor });
      return;
    }
    const changes = {
      aura1_radius: sizeSet,
      aura1_color: withAuraOpacity(markerColor),
      showplayers_aura1: true,
      playersedit_aura1: s.auraLockPlayers !== true,
    };
    const shape = resolveAura1Shape(obj);
    if (shape) changes.aura1_options = shape;
    obj.set(changes);
  }
  /**
   * Hands the tint back to the GM when the script stops managing it (switching to aura mode).
   *
   * @param {object} obj - Roll20 token graphic object.
   */
  function releaseTint(obj) {
    obj.set({ tint_color: 'transparent' });
  }
  /**
   * Takes HealthColors' colour off a token: the tint in tint mode, Aura 1 in aura mode.
   *
   * @param {object} obj - Roll20 token graphic object.
   */
  function releaseColours(obj) {
    if (state.HealthColors.auraTint) releaseTint(obj);
    else releaseAura1(obj);
  }
  /**
   * Hands Aura 1 back to the GM when the script stops managing it (switching to tint mode):
   * clears the ring, restores Roll20's default circle shape (unless Shape is Keep) and lets
   * controlling players edit it again.
   *
   * @param {object} obj - Roll20 token graphic object.
   */
  function releaseAura1(obj) {
    const changes = { aura1_color: 'transparent', aura1_radius: 0, playersedit_aura1: true };
    if (normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape) !== 'Keep') {
      changes.aura1_options = 'circle';
    }
    obj.set(changes);
  }
  /**
   * Sets token name-visibility flags for the GM and players.
   * 'Yes' → true, 'No' → false, 'Off' → leave unchanged.
   *
   * @param {string} gm  - GM name-display setting: 'Yes', 'No', or 'Off'.
   * @param {string} pc  - Player name-display setting: 'Yes', 'No', or 'Off'.
   * @param {object} obj - Roll20 token object.
   */
  function setShowNames(gm, pc, obj) {
    if (gm !== 'Off' && gm !== '') obj.set({ showname: gm === 'Yes' });
    if (pc !== 'Off' && pc !== '') obj.set({ showplayers_name: pc === 'Yes' });
  }

  /**
   * Handles the visual transition when switching between aura and tint modes.
   * Processes every token in a single drain queue pass: when switching to tint mode
   * it releases aura1 on each token (see releaseAura1) before re-evaluating health, ensuring no stale
   * HC-set aura rings remain. When switching to aura mode it clears the tint HealthColors
   * set, then re-evaluates health so tokenSet applies the aura ring.
   *
   * @param {boolean} toTint - True when switching into tint mode, false when switching out.
   */
  function modeSwitch(toTint) {
    const workQueue = findObjs({
      type: 'graphic',
      subtype: 'token',
      layer: 'objects',
    });
    const drainQueue = () => {
      const token = workQueue.shift();
      if (!token) return;
      if (toTint) releaseAura1(token);
      else releaseTint(token);
      const prev = deepClone(token);
      handleToken(token, prev, 'YES');
      setTimeout(drainQueue, 0);
    };
    drainQueue();
  }
  /**
   * Forces a re-evaluation of every token on the objects layer,
   * processing them one at a time via a setTimeout drain queue to avoid
   * blocking the Roll20 sandbox event loop. While HealthColors is off it takes its colours
   * off every token instead, so turning it off and refreshing leaves the tokens plain.
   */
  function menuForceUpdate() {
    const workQueue = findObjs({
      type: 'graphic',
      subtype: 'token',
      layer: 'objects',
    });
    gmLine(rich('refresh.start', { count: workQueue.length }));
    const enabled = state.HealthColors.auraColorOn === true;
    const drainQueue = () => {
      const token = workQueue.shift();
      if (token) {
        if (enabled) handleToken(token, deepClone(token), 'YES');
        else releaseColours(token);
        setTimeout(drainQueue, 0);
      } else {
        gmLine(rich('refresh.done'));
      }
    };
    drainQueue();
  }
  /**
   * Forces a health-color update on all currently selected tokens.
   * Whispers the list of updated token names to the GM.
   *
   * @param {object} msg - Roll20 chat message object with a populated `selected` array.
   */
  function manUpdate(msg) {
    const tokens = (msg.selected || [])
      .filter((sel) => sel._type === 'graphic')
      .map((sel) => getObj('graphic', sel._id))
      .filter(Boolean);
    if (tokens.length === 0) {
      gmLine(rich('refresh.selectFirst'));
      return;
    }
    const names = tokens.map((token) => {
      handleToken(token, deepClone(token), 'YES');
      return escapeForChat(token.get('name') || tr('common.unnamedToken'));
    });
    gmWhisper(`${rich('refresh.updated', { count: names.length })}<br>${names.join('<br>')}`);
  }

  /**
   * One-Click `useroptions` → state normalizers, keyed by DEFAULTS key (the option `name`
   * in script.json is the same key). Each takes (rawValue, currentSetting) and returns
   * the value to store, so invalid input keeps the current setting.
   */
  const ONE_CLICK_NORMALIZERS = {
    auraColorOn: parseBooleanOption,
    auraBar: normalizeBarKey,
    auraTint: parseBooleanOption,
    auraPercPC: normalizePercent,
    auraPerc: normalizePercent,
    PCAura: parseBooleanOption,
    NPCAura: parseBooleanOption,
    auraDeadPC: parseBooleanOption,
    auraDead: parseBooleanOption,
    GM_PCNames: normalizeYesNoOff,
    PCNames: normalizeYesNoOff,
    GM_NPCNames: normalizeYesNoOff,
    NPCNames: normalizeYesNoOff,
    AuraSize: normalizePositiveNumber,
    Aura1Shape: normalizeShape,
    auraOpacity: (value, current) => {
      const pct = normalizePercent(value, current);
      return pct >= 1 ? pct : current;
    },
    auraLockPlayers: parseBooleanOption,
    Aura1Color: normalizeHex6,
    Aura2Size: normalizePositiveNumber,
    Aura2Shape: (value, current) => normalizeShape(value, current, false),
    Aura2Color: normalizeHex6,
    OneOff: parseBooleanOption,
    FX: parseBooleanOption,
    HealFX: (value, current) => normalizeFxSetting(value, current, 'heal', DEFAULTS.HealFX),
    HurtFX: (value, current) => normalizeFxSetting(value, current, 'hurt', DEFAULTS.HurtFX),
    auraDeadFX: normalizeTrackName,
    colorPalette: normalizePalette,
    deathSavesOn: parseBooleanOption,
    dsSuccessAttr: normalizeAttrName,
    dsFailureAttr: normalizeAttrName,
    dsDyingMarker: normalizeMarkerName,
    dsStableMarker: normalizeMarkerName,
    language: (value, current) => normalizeLocale(value) || current,
    showReadyMessage: parseBooleanOption,
  };
  /**
   * Returns this script's One-Click options branch from Roll20's `globalconfig`, or null.
   * Roll20 keys the branch by the script.json name (lower-cased, punctuation varies), so the
   * lookup accepts any key that normalizes to a name ending in "healthcolors".
   *
   * @returns {object|null} The options object (includes `lastsaved`), or null when absent.
   */
  function getOneClickOptions() {
    if (typeof globalconfig !== 'object' || globalconfig === null) return null;
    const normalizeKey = (key) =>
      String(key)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
    const key = Object.keys(globalconfig).find((k) => normalizeKey(k).endsWith('healthcolors'));
    const branch = key ? globalconfig[key] : null;
    return branch && typeof branch === 'object' ? branch : null;
  }
  /**
   * Applies One-Click install options to state when they are newer than the last applied
   * set (`globalconfig.<script>.lastsaved` vs `state.HealthColors.globalconfigCache.lastsaved`),
   * so in-game `!aura` changes survive restarts until the GM saves the One-Click dialog again.
   * Blank option values are ignored. Whispers the GM a summary of what changed and refreshes
   * tokens so the new settings take effect immediately.
   *
   * @returns {boolean} True when options were applied.
   */
  function applyOneClickOptions() {
    const s = state.HealthColors;
    if (!s.globalconfigCache || typeof s.globalconfigCache !== 'object') s.globalconfigCache = { lastsaved: 0 };
    const options = getOneClickOptions();
    if (!options) return false;
    const lastsaved = Number(options.lastsaved) || 0;
    if (lastsaved <= (Number(s.globalconfigCache.lastsaved) || 0)) return false;

    log(`${SCRIPT_NAME}: applying One-Click options saved ${new Date(lastsaved * 1000).toISOString()}`);
    const changed = [];
    Object.keys(ONE_CLICK_NORMALIZERS).forEach((key) => {
      const raw = options[key];
      if (raw === undefined || raw === null) return;
      // Roll20 sends an unticked checkbox as an empty string, so a blank boolean option means off;
      // other blank options are left alone.
      const isBoolean = ONE_CLICK_NORMALIZERS[key] === parseBooleanOption;
      if (typeof raw === 'string' && raw.trim() === '' && !isBoolean) return;
      const next = ONE_CLICK_NORMALIZERS[key](typeof raw === 'boolean' ? raw : String(raw), s[key]);
      if (next !== s[key]) {
        changed.push({ key, from: s[key], to: next });
        s[key] = next;
      }
    });
    s.globalconfigCache = { lastsaved };

    if (changed.length === 0) {
      gmLine(rich('oneClick.none'));
      return true;
    }
    const lines = changed.map(({ key, from, to }) =>
      ltr(`${key}: ${escapeForChat(String(from))} → <strong>${escapeForChat(String(to))}</strong>`),
    );
    gmWhisper(`${buildLine(rich('oneClick.applied'))}${lines.join('<br>')}`, tr('oneClick.title'));
    if (changed.some(({ key, to }) => key === 'deathSavesOn' && to === false)) clearAllDeathSaveMarkers();
    if (changed.some(({ key }) => key === 'auraTint')) {
      modeSwitch(s.auraTint);
    } else {
      menuForceUpdate();
    }
    return true;
  }

  /**
   * Migrates state from the interim HP-only "PC dying marker" build to Death Save
   * Integration: carries the prior enable flag / dying marker into the new keys and
   * removes the defunct `pcDying*` keys. Idempotent. (Missing `ds*` keys are filled
   * from DEFAULTS by the caller afterwards.)
   */
  function migrateDeathSaveState() {
    const s = state.HealthColors;
    if (!s) return;
    if (s.deathSavesOn === undefined && s.pcDyingOn !== undefined) s.deathSavesOn = !!s.pcDyingOn;
    if (s.dsDyingMarker === undefined && s.pcDyingMarker) s.dsDyingMarker = s.pcDyingMarker;
    delete s.pcDyingOn;
    delete s.pcDyingMarker;
  }
  /**
   * Before v2.4.0 the Aura 1 shape setting was display-only, so every existing game reports
   * the old default "Circle" without that ever having changed a token. On first load of
   * v2.4.0 an untouched "Circle" becomes "Keep" so upgrading does not reshape auras GMs set
   * by hand; any other stored shape (a deliberate choice) is kept and now applied.
   */
  function migrateAuraShapeState() {
    const s = state.HealthColors;
    if (!s || s.auraShapeApplied) return;
    if (s.Aura1Shape === 'Circle') s.Aura1Shape = 'Keep';
    if (s.Aura1Shape !== undefined) s.Aura1Shape = normalizeShape(s.Aura1Shape, DEFAULTS.Aura1Shape);
    if (s.Aura2Shape !== undefined) s.Aura2Shape = normalizeShape(s.Aura2Shape, DEFAULTS.Aura2Shape, false);
    s.auraShapeApplied = true;
  }
  /**
   * Initializes or migrates persisted state, applies all default values, applies any
   * newer One-Click install options, registers the TokenMod/SmartAoE observers if available, and
   * creates the default Hurt/Heal FX objects if they do not already exist in the campaign.
   * Safe to call multiple times (e.g. after a state reset).
   */
  function checkInstall() {
    log(`-=> ${SCRIPT_NAME} v${VERSION} [Updated: ${UPDATED}] <=- Mod Script Sandbox ${describeSandbox()}`);
    if (state?.HealthColors?.schemaVersion !== SCHEMA_VERSION) {
      log(`<${SCRIPT_NAME} Updating Schema to v${SCHEMA_VERSION}>`);
      state.HealthColors = { schemaVersion: SCHEMA_VERSION, version: VERSION };
    }
    migrateDeathSaveState();
    migrateAuraShapeState();
    Object.keys(DEFAULTS).forEach((key) => {
      if (state.HealthColors[key] === undefined) state.HealthColors[key] = DEFAULTS[key];
    });
    state.HealthColors.colorPalette = normalizePalette(state.HealthColors.colorPalette, DEFAULTS.colorPalette);
    applyOneClickOptions();
    registerTokenObservers();
    const fxHurt = findObjs({ _type: 'custfx', name: '-DefaultHurt' }, { caseInsensitive: true })[0];
    const fxHeal = findObjs({ _type: 'custfx', name: '-DefaultHeal' }, { caseInsensitive: true })[0];
    if (!fxHurt) {
      gmLine(rich('install.creatingHurt'));
      createObj('custfx', {
        name: '-DefaultHurt',
        definition: DEFAULT_HURT_FX,
      });
    }
    if (!fxHeal) {
      gmLine(rich('install.creatingHeal'));
      createObj('custfx', {
        name: '-DefaultHeal',
        definition: DEFAULT_HEAL_FX,
      });
    }
    syncDefaultFxObjects();
  }
  /**
   * Resets all persisted HealthColors settings back to DEFAULTS.
   * Keeps schema/version metadata aligned to current script constants. Also drops the
   * One-Click cache, so the following checkInstall re-applies the install-time options.
   */
  function resetAllSettingsToDefaults() {
    const notices = state.HealthColors?.notices;
    state.HealthColors = {
      schemaVersion: SCHEMA_VERSION,
      version: VERSION,
      ...DEFAULTS,
      ...(notices ? { notices } : {}),
    };
  }
  /**
   * Restores all state defaults, rebuilds default FX objects, and force-syncs tokens.
   */
  function runResetAllFlow() {
    resetAllSettingsToDefaults();
    gmLine(rich('install.resetAll'));
    resetDefaultFxObjects();
    menuForceUpdate();
  }

  /**
   * Reads a prior token value from either a plain snapshot object or a Roll20 object.
   * Supports external scripts that pass JSON-cloned snapshots (no .get method).
   *
   * @param {object} prev - Previous token snapshot.
   * @param {string} key  - Property key to read (e.g. 'bar1_value').
   * @returns {string|number|undefined} Raw previous value when available.
   */
  function getPrevBarValue(prev, key) {
    if (!prev) return undefined;
    if (Object.hasOwn(prev, key)) return prev[key];
    if (typeof prev.get === 'function') return prev.get(key);
    return undefined;
  }
  /**
   * Reports whether the health bar's max, its attribute link, or the token's character
   * changed in this event. Any of these can turn a token that was previously skipped
   * (empty max, no character) into one that should be coloured, without the bar's
   * current value moving at all — e.g. the 5e Shaped sheet computes HP max from the
   * sheet after the token is placed, or the GM links the bar in token settings.
   *
   * @param {object} obj     - Roll20 token graphic object.
   * @param {object} prev    - Previous token snapshot.
   * @param {string} barUsed - Configured health bar property name (e.g. 'bar1').
   * @returns {boolean} True when max, link, or represents differs from the snapshot.
   */
  function barLinkageChanged(obj, prev, barUsed) {
    return [`${barUsed}_max`, `${barUsed}_link`, 'represents'].some(
      (key) => String(getPrevBarValue(prev, key) ?? '') !== String(obj.get(key) ?? ''),
    );
  }
  /**
   * Reads the configured health bar from a token and its previous snapshot,
   * validates all three values are numeric, and returns a health data object.
   * Returns null if any value is missing or non-numeric.
   *
   * @param {object} obj  - Roll20 token graphic object.
   * @param {object} prev - Snapshot of the token's previous attribute values.
   * @returns {{ maxValue: number, curValue: number, prevValue: number,
   *             hasPrevValue: boolean, percReal: number, markerColor: string }|null}
   */
  function getBarHealth(obj, prev) {
    const barUsed = state.HealthColors.auraBar;
    if (obj.get(`${barUsed}_max`) === '' && obj.get(`${barUsed}_value`) === '') return null;
    const maxValue = Number.parseInt(obj.get(`${barUsed}_max`), 10);
    const curValue = Number.parseInt(obj.get(`${barUsed}_value`), 10);
    const prevRawValue = getPrevBarValue(prev, `${barUsed}_value`);
    const prevValue = Number.parseInt(prevRawValue, 10);
    const hasPrevValue = !Number.isNaN(prevValue);
    if (Number.isNaN(maxValue) || Number.isNaN(curValue)) return null;
    // The colour uses the real percentage, so above max HP (temporary HP) it is blue; the
    // show-at-or-below threshold compares the percentage capped at 100, as 1.7.1 did.
    const percent = Math.max(0, Math.round((curValue / maxValue) * 100));
    const percReal = Math.min(percent, 100);
    const markerColor = percentToHex(percent);
    return { maxValue, curValue, prevValue, hasPrevValue, percReal, markerColor };
  }
  /**
   * Determines Player vs Monster and returns all type-specific config in one object.
   *
   * @param {object|undefined} oCharacter - Roll20 character object (may be undefined).
   * @returns {{ gm: string, pc: string, isTypeOn: boolean, percentOn: number,
   *             showDead: boolean, isPlayer: boolean }}
   */
  function resolveTypeConfig(oCharacter) {
    const isPlayer = !!(oCharacter && oCharacter.get('controlledby') !== '');
    if (isPlayer) {
      return {
        gm: state.HealthColors.GM_PCNames,
        pc: state.HealthColors.PCNames,
        isTypeOn: state.HealthColors.PCAura,
        percentOn: state.HealthColors.auraPercPC,
        showDead: state.HealthColors.auraDeadPC,
        isPlayer: true,
      };
    }
    return {
      gm: state.HealthColors.GM_NPCNames,
      pc: state.HealthColors.NPCNames,
      isTypeOn: state.HealthColors.NPCAura,
      percentOn: state.HealthColors.auraPerc,
      showDead: state.HealthColors.auraDead,
      isPlayer: false,
    };
  }
  /**
   * Manages the dead-status marker and plays a death sound when a token reaches 0 HP.
   * Extracted from applyAuraAndDead to reduce nesting depth.
   *
   * @param {object}        obj       - Roll20 token graphic object.
   * @param {number}        curValue  - Current bar value.
   * @param {number}        prevValue - Previous bar value.
   * @param {boolean}       hasPrevValue - Whether a valid previous bar value was provided.
   * @param {boolean}       [soundOnly]  - Play the death sound but add no marker (SmartAoE already marked it).
   */
  function applyDeadStatus(obj, curValue, prevValue, hasPrevValue, soundOnly = false) {
    if (curValue > 0) {
      obj.set('status_dead', false);
      return;
    }
    const deadSfx = state.HealthColors.auraDeadFX;
    if (deadSfx !== 'None' && hasPrevValue && curValue !== prevValue) playDeath(deadSfx);
    if (!soundOnly) obj.set('status_dead', true);
  }
  /**
   * Death Save Integration marker handling driven by HP (PC-only).
   * This HP-path manages the baseline:
   *
   *  - HP > 0                       → clear dying/stable/dead (alive again).
   *  - HP <= 0 and no marker yet    → fresh down: set the dying marker and prompt to sync.
   *  - HP <= 0 and a marker present → leave it (so a token move / forced refresh, or an
   *                                   already-synced stable/dead PC, isn't reset to dying).
   *
   * This deliberately does NOT depend on the previous HP value: on the D&D 2024 (linked-
   * attribute) sheet, `change:graphic`'s `prev` is unreliable when a PC drops to 0, so a
   * "prev > 0" check would miss the transition. Checking for an existing marker instead
   * makes adding the dying marker as robust as clearing it.
   *
   * @param {object}  obj      - Roll20 token graphic object.
   * @param {number}  curValue - Current bar value.
   * @param {boolean} isPlayer - Whether the token represents a player character.
   * @returns {boolean} True when this handling owned the marker state.
   */
  function applyDeathSaveStatus(obj, curValue, isPlayer) {
    const s = state.HealthColors;
    if (!deathSavesActive(s) || !isPlayer) return false;

    if (curValue > 0) {
      obj.set(buildDeathSaveMarkerPatch(false, false, false));
      return true;
    }
    if (!s.dsDyingMarker && !s.dsStableMarker) return true;
    const hasDying = s.dsDyingMarker ? obj.get(`status_${s.dsDyingMarker}`) : false;
    const hasStable = s.dsStableMarker ? obj.get(`status_${s.dsStableMarker}`) : false;
    const hasMarker = hasDying || hasStable || obj.get('status_dead');
    if (!hasMarker) {
      obj.set(buildDeathSaveMarkerPatch(true, false, false));
    }
    return true;
  }
  /**
   * Sets the 0 HP markers this event calls for: none when DeathTracker (or nobody) handles
   * them (the death sound still plays), only the sound when a SmartAoE 0 HP marker is on the
   * token, and otherwise the Death Save Integration markers for PCs or the dead marker.
   *
   * @param {object} obj        - Roll20 token graphic object.
   * @param {object} typeConfig - Config returned by resolveTypeConfig.
   * @param {object} health     - Health data returned by getBarHealth.
   */
  function applyZeroHpMarkers(obj, typeConfig, health) {
    const { curValue, prevValue, hasPrevValue } = health;
    const { showDead, isPlayer } = typeConfig;
    if (!ownsArea('deathSaves')) {
      // DeathTracker (or nobody) sets the 0 HP markers: HealthColors only plays its death sound.
      if (showDead && curValue <= 0) applyDeadStatus(obj, curValue, prevValue, hasPrevValue, true);
      return;
    }
    // SmartAoE added its own 0 HP marker: let that stand and add no HealthColors marker.
    const smartAoeMarker = curValue <= 0 ? getSmartAoeZeroHpMarkerOn(obj) : null;
    if (smartAoeMarker) {
      const deathSaveActive = deathSavesActive() && isPlayer;
      if (!deathSaveActive && showDead) applyDeadStatus(obj, curValue, prevValue, hasPrevValue, true);
      return;
    }
    // Death Save Integration (PC-only) owns the dying/stable/dead markers when enabled.
    const deathSaveHandled = applyDeathSaveStatus(obj, curValue, isPlayer);
    if (!deathSaveHandled && showDead) applyDeadStatus(obj, curValue, prevValue, hasPrevValue);
  }

  /**
   * Returns true when the health colour should show at this percentage: always at 0 HP or
   * below, never when the threshold is 0, otherwise at or below the threshold.
   *
   * @param {number} curValue  - Current bar value.
   * @param {number} percReal  - Health percentage, capped at 100.
   * @param {number} percentOn - Show-at-or-below threshold for this token type.
   * @returns {boolean} Whether to colour the token.
   */
  function shouldShowColour(curValue, percReal, percentOn) {
    if (curValue <= 0) return true;
    return percentOn > 0 && percReal <= percentOn;
  }

  /**
   * Applies or removes the health aura/tint and manages the dead-status marker.
   *
   * @param {object}           obj        - Roll20 token graphic object.
   * @param {object|undefined} oCharacter - Roll20 character object.
   * @param {object}           typeConfig - Config returned by resolveTypeConfig.
   * @param {object}           health     - Health data returned by getBarHealth.
   */
  function applyAuraAndDead(obj, oCharacter, typeConfig, health) {
    const { curValue, percReal, markerColor } = health;
    applyZeroHpMarkers(obj, typeConfig, health);

    const useAura = oCharacter ? lookupUseColor(oCharacter) : undefined;
    if (typeConfig.isTypeOn && useAura !== 'NO' && ownsArea('colours')) {
      if (shouldShowColour(curValue, percReal, typeConfig.percentOn)) {
        tokenSet(obj, state.HealthColors.AuraSize, markerColor);
      } else {
        clearAuras(obj);
      }
      return;
    }
    // Not ours to colour: take off a colour HealthColors put on earlier, and nothing else.
    const useTint = state.HealthColors.auraTint;
    const colorType = useTint ? 'tint' : 'aura1';
    const appliedColor = useTint ? markerColor : withAuraOpacity(markerColor);
    if (String(obj.get(`${colorType}_color`) || '').toLowerCase() === appliedColor.toLowerCase()) {
      clearAuras(obj);
    }
  }
  /**
   * Core token handler — called on token change, token add, and forced updates.
   * Delegates to specialized helpers for health reading, type resolution,
   * aura management, and FX spawning.
   * Clears aura/tint when the selected health bar has no max value.
   *
   * @param {object} obj      - The Roll20 token graphic object.
   * @param {object} prev     - Snapshot of the token's previous attribute values.
   * @param {string} [update] - Pass 'YES' to indicate a forced refresh (suppresses FX).
   */
  function handleToken(obj, prev = {}, update = undefined) {
    prev = prev || {};
    if (state.HealthColors === undefined) {
      log(`${SCRIPT_NAME} ${VERSION}: state missing, reverting to defaults`);
      checkInstall();
    }
    if (state.HealthColors.auraColorOn !== true || obj.get('layer') !== 'objects') return;
    if (obj.get('represents') === '' && state.HealthColors.OneOff !== true) return;
    const barUsed = state.HealthColors.auraBar;
    if (obj.get(`${barUsed}_max`) === '') {
      clearAuras(obj);
      return;
    }

    const health = getBarHealth(obj, prev);
    if (!health) return;

    const { maxValue, curValue, prevValue, hasPrevValue } = health;
    const sizeChanged = prev.width !== obj.get('width') || prev.height !== obj.get('height');
    const linkageChanged = barLinkageChanged(obj, prev, barUsed);
    // Saving token settings can overwrite an aura applied while the dialog was open.
    // Reconcile visual changes even when HP, size and bar linkage stayed the same.
    const indicatorKeys = state.HealthColors.auraTint
      ? ['tint_color']
      : ['aura1_radius', 'aura1_color', 'aura1_options', 'aura1_square', 'showplayers_aura1'];
    const indicatorChanged = indicatorKeys.some(
      (key) => String(getPrevBarValue(prev, key) ?? '') !== String(obj.get(key) ?? ''),
    );

    // Only skip when nothing relevant changed. The `curValue > 0` clause means we never
    // skip while a token is at/below 0 HP: on linked-attribute sheets (D&D 2024) a drop
    // can arrive with prev === cur (unreliable prev), and we still need the death-save /
    // dead marker logic to run. Re-processing at 0 HP is idempotent and cheap.
    if (
      hasPrevValue &&
      curValue === prevValue &&
      curValue > 0 &&
      update !== 'YES' &&
      !sizeChanged &&
      !linkageChanged &&
      !indicatorChanged
    ) {
      return;
    }

    const oCharacter = getObj('character', obj.get('represents'));
    const typeConfig = resolveTypeConfig(oCharacter);

    if (deathSavesActive() && typeConfig.isPlayer && oCharacter) {
      ensureDeathSaveWatchForCharacter(oCharacter, state.HealthColors);
    }

    applyAuraAndDead(obj, oCharacter, typeConfig, health);
    setShowNames(typeConfig.gm, typeConfig.pc, obj);
    maybeSpawnFX(obj, oCharacter, curValue, prevValue, maxValue, update);
  }

  /**
   * Creates a cached attribute lookup function that auto-refreshes on attribute
   * change or destruction and re-triggers handleToken for affected tokens.
   * Creates the attribute with the default value if it does not exist yet.
   *
   * @param {string}   attribute          - The Roll20 attribute name to track (e.g. 'USECOLOR').
   * @param {object}   [options={}]        - Configuration options.
   * @param {string}   [options.default]   - Value to use when the attribute is missing or invalid.
   * @param {Function} [options.validation]- Predicate that returns true for valid values.
   * @returns {Function} Lookup function accepting a character object and returning the current value.
   */
  function makeSmartAttrCache(attribute, options = {}) {
    const cache = {};
    const defaultValue = options.default || 'YES';
    const validator = options.validation || (() => true);

    on('change:attribute', (attr) => {
      if (attr.get('name') !== attribute) return;
      if (!validator(attr.get('current'))) attr.set('current', defaultValue);
      cache[attr.get('characterid')] = attr.get('current');
      findObjs({ type: 'graphic' })
        .filter((o) => o.get('represents') === attr.get('characterid'))
        .forEach((obj) => {
          const prev = deepClone(obj);
          handleToken(obj, prev, 'YES');
        });
    });

    on('destroy:attribute', (attr) => {
      if (attr.get('name') === attribute) delete cache[attr.get('characterid')];
    });

    return function (character) {
      let attr =
        findObjs({ type: 'attribute', name: attribute, characterid: character.id }, { caseInsensitive: true })[0] ||
        createObj('attribute', {
          name: attribute,
          characterid: character.id,
          current: defaultValue,
        });

      if (!cache[character.id] || cache[character.id] !== attr.get('current')) {
        if (!validator(attr.get('current'))) attr.set('current', defaultValue);
        cache[character.id] = attr.get('current');
      }
      return cache[character.id];
    };
  }
  const lookupUseBlood = makeSmartAttrCache('USEBLOOD', {
    default: 'DEFAULT',
    validation: (o) => String(o || '').trim() !== '',
  });
  const lookupUseHeal = makeSmartAttrCache('USEHEAL', {
    default: 'DEFAULT',
    validation: (o) => String(o || '').trim() !== '',
  });
  const lookupUseColor = makeSmartAttrCache('USECOLOR', {
    default: 'YES',
    validation: (o) => /^(YES|NO)$/i.test(String(o || '').trim()),
  });

  /**
   * Returns true when the value is a Roll20 built-in effect name (`<type>-<colour>`).
   *
   * @param {string} value - Candidate value (case-insensitive).
   * @returns {boolean} True for a known built-in effect name.
   */
  function isBuiltinFxName(value) {
    return BUILTIN_FX_PATTERN.test(
      String(value ?? '')
        .trim()
        .toLowerCase(),
    );
  }
  /**
   * Returns true when a per-character FX override disables FX (`OFF` or `NO`, any case).
   *
   * @param {string|undefined} value - Attribute value.
   * @returns {boolean} True when FX are switched off for the character.
   */
  function isFxOff(value) {
    return /^(OFF|NO)$/i.test(String(value ?? '').trim());
  }
  /**
   * Finds a campaign custom FX object by name (case-insensitive) or by object id.
   *
   * @param {string} nameOrId - Custom FX name or Roll20 object id.
   * @returns {object|undefined} The custfx object, or undefined when none matches.
   */
  function findCustomFx(nameOrId) {
    const key = String(nameOrId ?? '').trim();
    if (!key) return undefined;
    const byName = findObjs({ _type: 'custfx', name: key }, { caseInsensitive: true })[0];
    if (byName) return byName;
    return getObj('custfx', key) || undefined;
  }
  /**
   * Classifies a heal/hurt FX value (global setting or per-character override entry).
   *
   * @param {string} value - Hex colour, built-in effect name, or custom FX name/id.
   * @returns {{kind:'colour',hex:string}|{kind:'builtin',name:string}|{kind:'custom',name:string,fxObj:object}|null}
   *          The classified choice, or null when the value is blank or names nothing known.
   */
  function classifyFxValue(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return null;
    if (isHex6(raw)) return { kind: 'colour', hex: raw.replace('#', '').toUpperCase() };
    if (isBuiltinFxName(raw)) return { kind: 'builtin', name: raw.toLowerCase() };
    const fxObj = findCustomFx(raw);
    if (fxObj) return { kind: 'custom', name: String(fxObj.get('name') || raw).trim(), fxObj };
    return null;
  }
  /**
   * Reads a heal/hurt effect setting: a hex colour, a Roll20 built-in effect name, a custom
   * FX name/id (its canonical name is returned), or `default` for the shipped colour.
   *
   * @param {string} value        - Raw value.
   * @param {string} defaultValue - Shipped default for this setting.
   * @returns {string|undefined} The setting value, or undefined when it names nothing known.
   */
  function parseFxSetting(value, defaultValue) {
    const raw = String(value ?? '').trim();
    if (raw.toUpperCase() === 'DEFAULT') return defaultValue;
    const choice = classifyFxValue(raw);
    return choice?.kind === 'colour' ? choice.hex : choice?.name;
  }
  /**
   * Whispers the GM that a heal/hurt effect is not known, and which one is kept.
   *
   * @param {string} name    - The effect asked for.
   * @param {string} label   - 'heal' or 'hurt'.
   * @param {string} current - Current setting.
   */
  function warnUnknownFx(name, label, current) {
    gmWarning(rich(label === 'heal' ? 'fx.unknownHeal' : 'fx.unknownHurt', { name, current }));
  }
  /**
   * Normalizes a `!aura heal` / `!aura hurt` argument. Accepts a hex colour, a Roll20
   * built-in effect name, or a custom FX name/id (stored by its canonical name).
   * `default` restores the shipped colour. Anything else keeps the fallback and warns the GM.
   *
   * @param {string} value        - Raw command argument.
   * @param {string} fallback     - Current setting, kept when the input is invalid.
   * @param {string} label        - 'heal' or 'hurt' (for messages).
   * @param {string} defaultValue - Shipped default for this setting.
   * @returns {string} The normalized setting value.
   */
  function normalizeFxSetting(value, fallback, label, defaultValue) {
    const raw = String(value ?? '').trim();
    if (!raw) return fallback;
    const setting = parseFxSetting(raw, defaultValue);
    if (setting !== undefined) return setting;
    warnUnknownFx(raw, label, fallback);
    return fallback;
  }
  /**
   * Plays a jukebox track when a token dies.
   * Accepts a comma-separated list of track names; picks one at random.
   *
   * @param {string} trackname - Track name or comma-separated list of track names.
   */
  function playDeath(trackname) {
    const list = String(trackname)
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
    if (!list.length) return;
    const resolvedName = list[Math.floor(Math.random() * list.length)]; // NOSONAR — random track selection, not security-sensitive
    const track = findObjs({ type: 'jukeboxtrack', title: resolvedName })[0];
    if (track) {
      track.set({ playing: false, softstop: false, volume: 50 });
      track.set({ playing: true });
    } else {
      log(`${SCRIPT_NAME}: No track found named ${resolvedName}`);
    }
  }
  /**
   * Spawns a scaled particle FX at a token's position using a custom FX definition.
   * Merges the provided definition against FX_PARAM_DEFAULTS so partial definitions work.
   *
   * @param {number} scale   - Scaling factor derived from token height (height / 70).
   * @param {number} hitSize - Hit-size factor based on damage proportion (0.2–1.0).
   * @param {number} left    - Horizontal pixel position of the token on the page.
   * @param {number} top     - Vertical pixel position of the token on the page.
   * @param {object} fx      - Partial or complete Roll20 custom FX definition object.
   * @param {string} pageId  - ID of the Roll20 page on which to spawn the FX.
   */
  function spawnFX(scale, hitSize, left, top, fx, pageId) {
    const m = { ...FX_PARAM_DEFAULTS, ...fx };

    // Prefer colours from the incoming partial `fx` first (nullish), then merged `m`.
    // Order matters: after merge, `m.startColour` can still be FX_PARAM_DEFAULTS grey
    // while the real colour only exists on `fx.startColor` (Roll20 / heal seed used
    // American keys only). Using `||` on `m` alone would always pick the grey default.
    const pick = (obj, keys) => {
      if (!obj) return undefined;
      for (const key of keys) {
        const v = obj[key];
        if (v !== undefined && v !== null) return v;
      }
      return undefined;
    };
    const startKeys = ['startColour', 'startColor', 'startcolour', 'startcolor'];
    const endKeys = ['endColour', 'endColor', 'endcolour', 'endcolor'];
    const startRndKeys = ['startColourRandom', 'startColorRandom', 'startcolourrandom', 'startcolorrandom'];
    const endRndKeys = ['endColourRandom', 'endColorRandom', 'endcolourrandom', 'endcolorrandom'];
    const startClr = pick(fx, startKeys) ?? pick(m, startKeys);
    const endClr = pick(fx, endKeys) ?? pick(m, endKeys);
    const startClrRnd = pick(fx, startRndKeys) ?? pick(m, startRndKeys);
    const endClrRnd = pick(fx, endRndKeys) ?? pick(m, endRndKeys);

    spawnFxWithDefinition(
      left,
      top,
      {
        maxParticles: m.maxParticles * hitSize,
        duration: m.duration * hitSize,
        size: (m.size * scale) / 2,
        sizeRandom: (m.sizeRandom * scale) / 2,
        lifeSpan: m.lifeSpan,
        lifeSpanRandom: m.lifeSpanRandom,
        speed: m.speed * scale,
        speedRandom: m.speedRandom * scale,
        angle: m.angle,
        angleRandom: m.angleRandom,
        emissionRate: m.emissionRate * hitSize * 2,
        startColour: startClr,
        startColor: startClr,
        endColour: endClr,
        endColor: endClr,
        startColourRandom: startClrRnd,
        startColorRandom: startClrRnd,
        endColourRandom: endClrRnd,
        endColorRandom: endClrRnd,
        gravity: { x: m.gravity.x * scale, y: m.gravity.y * scale },
      },
      pageId,
    );
  }
  /**
   * Safely reads a Roll20 custfx definition and returns a plain mutable object.
   * Roll20 may return the definition as either an object or a JSON string.
   *
   * @param {object} fxObj - Roll20 custfx object.
   * @returns {object|null} Parsed FX definition object, or null if unavailable/invalid.
   */
  function getFxDefinition(fxObj) {
    if (!fxObj) return null;

    const raw = fxObj.get('definition');
    if (!raw) return null;

    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw);
      } catch (err) {
        log(`${SCRIPT_NAME}: Failed to parse FX definition: ${err.message}`);
        return null;
      }
    }

    if (typeof raw === 'object') {
      return deepClone(raw);
    }

    return null;
  }
  /**
   * Returns the hex colour the default heal/hurt particle burst should use: the global
   * HealFX/HurtFX setting when it is a colour, otherwise the shipped default colour
   * (the setting then names an effect, and the default burst only plays as a fallback).
   *
   * @param {boolean} isHeal - True for the heal burst, false for hurt.
   * @returns {string} 6-digit hex colour.
   */
  function getDefaultFxColour(isHeal) {
    const key = isHeal ? 'HealFX' : 'HurtFX';
    const setting = state.HealthColors[key];
    return isHex6(setting) ? setting : DEFAULTS[key];
  }
  /**
   * Writes a solid RGBA colour into every start/end colour key of an FX definition
   * (both British and American spellings) and neutralizes the random colour channels.
   *
   * @param {object}   def - FX definition to mutate.
   * @param {number[]} rgb - RGBA array from hexToRgb.
   * @returns {object} The same definition, for chaining.
   */
  function applyFxColour(def, rgb) {
    def.startColour = rgb;
    def.startColor = rgb;
    def.endColour = rgb;
    def.endColor = rgb;
    def.startColourRandom = [0, 0, 0, 0];
    def.startColorRandom = [0, 0, 0, 0];
    def.endColourRandom = [0, 0, 0, 0];
    def.endColorRandom = [0, 0, 0, 0];
    return def;
  }
  /**
   * Builds the normalized default Hurt/Heal definition payload used for
   * campaign custom FX objects.
   *
   * @param {boolean} isHeal - True for Heal profile, false for Hurt profile.
   * @param {object} baseDef - Existing definition to merge into.
   * @returns {object} Updated definition with normalized color/profile fields.
   */
  function buildDefaultFxDefinition(isHeal, baseDef) {
    const def = { ...baseDef };
    applyFxColour(def, hexToRgb(getDefaultFxColour(isHeal)));

    // Keep the vivid profile that reads clearly in live play.
    if (isHeal) {
      def.maxParticles = 220;
      def.emissionRate = 260;
      def.size = 12;
      def.sizeRandom = 4;
      def.lifeSpan = 40;
      def.lifeSpanRandom = 6;
      def.speed = 0.8;
      def.speedRandom = 1;
    } else {
      def.maxParticles = 200;
      def.emissionRate = 180;
      def.size = 10;
      def.sizeRandom = 2;
      def.lifeSpan = 22;
      def.lifeSpanRandom = 3;
      def.speed = 8;
      def.speedRandom = 2;
    }
    return def;
  }
  /**
   * Applies current Heal/Hurt colors and profile tuning to campaign default
   * custom FX objects. This is called on install/reset and when color settings
   * change so runtime spawns can use stable pre-synced definitions.
   */
  function syncDefaultFxObjects() {
    const fxHurt = findObjs({ _type: 'custfx', name: '-DefaultHurt' }, { caseInsensitive: true })[0];
    const fxHeal = findObjs({ _type: 'custfx', name: '-DefaultHeal' }, { caseInsensitive: true })[0];
    if (fxHeal) {
      const base = getFxDefinition(fxHeal) || DEFAULT_HEAL_FX;
      fxHeal.set({ definition: buildDefaultFxDefinition(true, base) });
    }
    if (fxHurt) {
      const base = getFxDefinition(fxHurt) || DEFAULT_HURT_FX;
      fxHurt.set({ definition: buildDefaultFxDefinition(false, base) });
    }
  }
  /**
   * Recreates HealthColors default custom FX objects in the campaign.
   * Useful when legacy/stale custfx definitions exist from older script versions.
   */
  function resetDefaultFxObjects() {
    const existing = findObjs({ _type: 'custfx' }, { caseInsensitive: true }).filter((fx) =>
      /-Default(Hurt|Heal)/i.test(fx.get('name') || ''),
    );
    existing.forEach((fx) => fx.remove());
    gmLine(rich('fx.recreating'));
    checkInstall();
  }
  // Missing-FX warnings already whispered (keyed by source, character and name) so a bad
  // name is reported once per setting change rather than on every HP tick.
  const warnedMissingFx = new Set();
  /**
   * Logs, and whispers once, that a configured FX name could not be found, naming the
   * setting or character attribute to fix. The caller falls back to the default burst.
   *
   * @param {string}  fxName - The unresolved effect name.
   * @param {string}  source - 'heal' | 'hurt' (global setting) or 'USEHEAL' | 'USEBLOOD' (attribute).
   * @param {string}  label  - Character/token name for context ('' for the global setting).
   * @param {boolean} isHeal - True for a heal event.
   */
  function warnMissingFx(fxName, source, label, isHeal) {
    const key = `${source}|${label}|${fxName}`;
    const isAttr = source === 'USEHEAL' || source === 'USEBLOOD';
    const where = isAttr ? `the ${source} attribute on "${label}"` : `!aura ${source}`;
    log(
      `${SCRIPT_NAME}: effect "${fxName}" not found; check ${where}. Using the default ${isHeal ? 'heal' : 'hurt'} effect.`,
    );
    if (warnedMissingFx.has(key)) return;
    warnedMissingFx.add(key);
    const messageKeys = {
      heal: 'fx.missingHeal',
      hurt: 'fx.missingHurt',
      USEHEAL: 'fx.missingUseHeal',
      USEBLOOD: 'fx.missingUseBlood',
    };
    gmWarning(rich(messageKeys[source], { name: fxName, character: label }));
  }
  /**
   * Builds the colour-burst choice for the shipped default heal/hurt particle FX.
   * Without `hex` the burst uses the global colour (the pre-synced `-DefaultHeal`/`-DefaultHurt`
   * object is spawned by id); with `hex` a per-character colour is injected into a copy of
   * the definition and spawned scaled.
   *
   * @param {boolean} isHeal - True for a heal event.
   * @param {string}  [hex]  - Per-character override colour.
   * @returns {{kind:'colour',hex:string,global:boolean}} The colour choice.
   */
  function defaultColourChoice(isHeal, hex) {
    if (hex) return { kind: 'colour', hex, global: false };
    return { kind: 'colour', hex: getDefaultFxColour(isHeal), global: true };
  }
  /**
   * Resolves which FX to spawn for a heal or hurt event.
   * Precedence: per-character override (`USEHEAL` / `USEBLOOD`) → global `HealFX` / `HurtFX`.
   * An override may be `DEFAULT` (use the global setting), a hex colour, or a comma-separated
   * list of built-in effect names and/or custom FX names. Unknown names warn and fall back.
   *
   * @param {boolean}          isHeal   - True when HP went up.
   * @param {string|undefined} override - Per-character attribute value.
   * @param {string}           [label]  - Character/token name for error context.
   * @returns {object[]} FX choices for spawnFxChoice.
   */
  function resolveFxChoices(isHeal, override, label) {
    const raw = String(override ?? '').trim();

    if (!raw || raw.toUpperCase() === 'DEFAULT') {
      const setting = state.HealthColors[isHeal ? 'HealFX' : 'HurtFX'];
      const choice = classifyFxValue(setting);
      if (!choice) {
        warnMissingFx(setting, isHeal ? 'heal' : 'hurt', '', isHeal);
        return [defaultColourChoice(isHeal)];
      }
      return [choice.kind === 'colour' ? defaultColourChoice(isHeal) : choice];
    }

    if (isHex6(raw)) return [defaultColourChoice(isHeal, raw.replace('#', '').toUpperCase())];

    const choices = raw
      .split(',')
      .map((fxName) => fxName.trim())
      .filter((fxName) => fxName !== '')
      .map((fxName) => {
        const choice = classifyFxValue(fxName);
        if (choice) return choice.kind === 'colour' ? defaultColourChoice(isHeal, choice.hex) : choice;
        warnMissingFx(fxName, isHeal ? 'USEHEAL' : 'USEBLOOD', label, isHeal);
        return defaultColourChoice(isHeal);
      });

    return choices.length ? choices : [defaultColourChoice(isHeal)];
  }
  /**
   * Spawns one resolved FX choice at a token.
   *  - builtin: Roll20 effect by name (`spawnFx`, or `spawnFxBetweenPoints` for directional
   *    types). Built-in effects are fixed-size and are not scaled by token size or damage.
   *  - custom:  the campaign custom FX definition, scaled by token size and hit size.
   *  - colour:  the default heal/hurt burst — spawned by id when it uses the global colour
   *    (avoids client colour drift), otherwise recoloured and spawned by definition.
   *
   * @param {object}  choice  - Entry from resolveFxChoices.
   * @param {object}  obj     - Roll20 token graphic object.
   * @param {boolean} isHeal  - True for a heal event.
   * @param {number}  scale   - Token-size scale factor (height / 70).
   * @param {number}  hitSize - Damage-proportion factor (0.2–1.0).
   */
  function spawnFxChoice(choice, obj, isHeal, scale, hitSize) {
    const left = obj.get('left');
    const top = obj.get('top');
    const pageId = obj.get('pageid');

    if (choice.kind === 'builtin') {
      const type = choice.name.split('-')[0];
      if (DIRECTIONAL_FX_TYPES.has(type)) {
        spawnFxBetweenPoints({ x: left, y: top }, { x: left, y: top }, choice.name, pageId);
      } else {
        spawnFx(left, top, choice.name, pageId);
      }
      return;
    }

    if (choice.kind === 'custom') {
      const def = getFxDefinition(choice.fxObj);
      if (def) spawnFX(scale, hitSize, left, top, def, pageId);
      return;
    }

    const defaultName = isHeal ? '-DefaultHeal' : '-DefaultHurt';
    const defaultFx = findObjs({ _type: 'custfx', name: defaultName }, { caseInsensitive: true })[0];
    if (choice.global && defaultFx) {
      spawnFx(left, top, defaultFx.id, pageId);
      return;
    }
    const def = getFxDefinition(defaultFx) || { ...(isHeal ? DEFAULT_HEAL_FX : DEFAULT_HURT_FX) };
    applyFxColour(def, hexToRgb(choice.hex));
    spawnFX(scale, hitSize, left, top, def, pageId);
  }
  /**
   * Gates and triggers particle FX when HP changes on a non-forced update.
   * `USEBLOOD` set to OFF/NO keeps its long-standing meaning of no HealthColors FX at all
   * for that character; `USEHEAL` OFF/NO suppresses only the heal FX.
   *
   * @param {object}           obj        - Roll20 token graphic object.
   * @param {object|undefined} oCharacter - Roll20 character object.
   * @param {number}           curValue   - Current bar value.
   * @param {number|string}    prevValue  - Previous bar value.
   * @param {number}           maxValue   - Maximum bar value.
   * @param {string}           [update]   - Pass 'YES' to suppress FX on forced refreshes.
   */
  function maybeSpawnFX(obj, oCharacter, curValue, prevValue, maxValue, update) {
    if (update === 'YES' || Number.isNaN(prevValue) || curValue === prevValue) return;
    if (!state.HealthColors.FX || !ownsArea('effects')) return;
    const useBlood = oCharacter ? lookupUseBlood(oCharacter) : undefined;
    if (isFxOff(useBlood)) return;
    const isHeal = curValue > prevValue;
    const useHeal = isHeal && oCharacter ? lookupUseHeal(oCharacter) : undefined;
    if (isHeal && isFxOff(useHeal)) return;
    const amount = Math.abs(curValue - prevValue);
    const scale = obj.get('height') / 70;
    const hitSize = Math.max(Math.min((amount / maxValue) * 4, 1), 0.2) * (randomInt(60, 100) / 100);
    const fxLabel = (oCharacter && oCharacter.get('name')) || obj.get('name') || '';
    resolveFxChoices(isHeal, isHeal ? useHeal : useBlood, fxLabel).forEach((choice) =>
      spawnFxChoice(choice, obj, isHeal, scale, hitSize),
    );
  }
  /**
   * Whispers the GM a list of the campaign's custom FX (name + id, with one-click Heal/Hurt
   * set buttons) and a reference of Roll20's built-in `<type>-<colour>` effect names.
   * Triggered by `!aura listfx` and the "List FX" menu button.
   */
  function whisperFxList() {
    const custom = (findObjs({ _type: 'custfx' }) || [])
      .slice()
      .sort((a, b) => String(a.get('name') || '').localeCompare(String(b.get('name') || '')));
    const heal = button(rich('buttons.heal'), '!aura heal');
    const hurt = button(rich('buttons.hurt'), '!aura hurt');
    // One height for every row: the longer of the two labels in half the button column.
    const lines = buttonLines([heal, hurt], rowButtonWidths(2)[0]);
    const rows = custom.map((fx) => {
      const name = escapeForChat(String(fx.get('name') || '').trim() || tr('common.unnamed'));
      const buttons = buildButtonGrid(
        [button(heal.labelHtml, `!aura heal ${fx.id}`), button(hurt.labelHtml, `!aura hurt ${fx.id}`)],
        2,
        { lines },
      );
      return [buttons, `<strong>${name}</strong>`, `<span style="font-size:0.8em">${fx.id}</span>`];
    });
    const table = rows.length
      ? buildTable([tr('fx.list.colSet'), tr('fx.list.colName'), tr('fx.list.colId')], rows, [
          `${VALUE_BUTTON_PX + 14}px`,
        ])
      : buildNote(rich('fx.list.empty'));
    const builtin = [
      rich('fx.list.builtin'),
      rich('fx.list.types', { list: BUILTIN_FX_TYPES.join(', ') }),
      rich('fx.list.colours', { list: BUILTIN_FX_COLORS.join(', ') }),
      rich('fx.list.howTo'),
    ]
      .map(buildNote)
      .join('');
    const current = rich('fx.list.current', { heal: state.HealthColors.HealFX, hurt: state.HealthColors.HurtFX });
    gmWhisper(`${buildLine(current)}${table}${builtin}`, tr('fx.list.title'));
  }

  /**
   * Returns true when a marker tag is present in this campaign's marker list. Used to
   * warn the GM when they configure a marker (like a bare `unconscious`) that won't show.
   *
   * @param {string} tag - Bare marker tag (no `status_` prefix).
   * @returns {boolean} True when the marker exists in this game.
   */
  function markerTagExists(tag) {
    if (!tag) return false;
    const lower = tag.toLowerCase();
    let custom = [];
    try {
      custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
    } catch (err) {
      log(`${SCRIPT_NAME}: failed to parse token markers in markerTagExists: ${String(err)}`);
      custom = [];
    }
    // Match the TAG only (not the display name): a marker renders via `status_<tag>`,
    // so a bare name like `unconscious` whose real tag is `Unconscious::9912` is invalid.
    return custom.some((m) => String(m.tag) === tag || String(m.tag).toLowerCase() === lower);
  }
  /**
   * Builds the confirmation (or warning) for a marker setting: confirms the value, or warns
   * that it will not show and points to `!aura deathsaves markers` for the real tag.
   *
   * @param {'dying'|'stable'} kind - Which marker.
   * @param {string} tag - The configured marker tag ('' when turned off).
   * @returns {{html: string, ok: boolean}} Message HTML and whether it is fine.
   */
  function describeMarkerSetting(kind, tag) {
    if (!tag) return { html: rich(`deathSaves.${kind}Disabled`), ok: true };
    if (markerTagExists(tag)) return { html: rich(`deathSaves.${kind}Set`, { tag }), ok: true };
    return { html: rich(`deathSaves.${kind}SetMissing`, { tag }), ok: false };
  }
  /**
   * Whispers the GM the campaign's status-marker tags so they can pick the exact value for
   * `!aura deathsaves dyingmarker/stablemarker`. Custom and library markers (such as the D&D
   * condition markers, including "Unconscious") have tags like `name::id`, which is what
   * must be used; this lists each marker's picture, Set buttons and tag.
   */
  function whisperMarkerList() {
    let custom = [];
    try {
      custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
    } catch (err) {
      log(`${SCRIPT_NAME}: failed to parse token markers in whisperMarkerList: ${String(err)}`);
      custom = [];
    }
    // One height for every row: the longer of the two labels in half the button column.
    const lines = buttonLines([button(rich('buttons.dying')), button(rich('buttons.stable'))], rowButtonWidths(2)[0]);
    const rows = custom
      .slice()
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
      .map((m) => {
        const name = escapeForChat(m.name || tr('common.unnamed'));
        const tag = String(m.tag || m.name || '');
        const safeUrl = escapeForChat(m.url || '');
        const picture = safeUrl
          ? `<img src="${safeUrl}" alt="${name}" title="${name}" style="width:18px;height:18px;vertical-align:middle;border-radius:2px;background:#fff">`
          : rich('deathSaves.markers.noImage');
        const buttons = buildButtonGrid(
          [
            button(rich('buttons.dying'), `!aura deathsaves dyingmarker ${tag}`),
            button(rich('buttons.stable'), `!aura deathsaves stablemarker ${tag}`),
          ],
          2,
          { lines },
        );
        return [picture, buttons, `<strong>${escapeForChat(tag || '-')}</strong>`];
      });
    const body = rows.length
      ? buildTable(
          [tr('deathSaves.markers.colMarker'), tr('deathSaves.markers.colButtons'), tr('deathSaves.markers.colTag')],
          rows,
          ['15%', `${VALUE_BUTTON_PX + 14}px`],
        )
      : buildNote(rich('deathSaves.markers.empty'));
    gmWhisper(`${buildLine(rich('deathSaves.markers.intro'))}${body}`, tr('deathSaves.markers.title'));
  }

  // Telling the GM that a setting was not changed, and why.

  /**
   * Whispers the GM that a value is no good for a setting, the values there are, and what
   * the setting still is.
   *
   * @param {string} setting - State key (the One-Click option name).
   * @param {string} value   - The value that was refused.
   * @param {string} allowed - The values there are.
   */
  function refuseSetting(setting, value, allowed) {
    const current = String(state.HealthColors[setting]);
    gmWarning(
      rich('commands.setInvalid', { setting, value: ltr(value), allowed: ltr(allowed), current: ltr(current) }),
    );
  }

  /**
   * Clears the configured dying/stable markers from all objects-layer tokens.
   * Called when the feature is disabled or a marker is reconfigured.
   */
  function clearAllDeathSaveMarkers() {
    findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' }).forEach((t) =>
      t.set(buildDeathSaveMarkerPatch(false, false, false)),
    );
  }
  /**
   * Builds a token patch for death-save marker channels, skipping channels whose
   * marker tag is intentionally blank (disabled).
   *
   * @param {boolean} dyingOn  - Whether dying marker should be on.
   * @param {boolean} stableOn - Whether stable marker should be on.
   * @param {boolean} deadOn   - Whether status_dead should be on.
   * @returns {object} token.set-compatible patch.
   */
  function buildDeathSaveMarkerPatch(dyingOn, stableOn, deadOn) {
    const s = state.HealthColors;
    const patch = { status_dead: !!deadOn };
    if (s.dsDyingMarker) patch[`status_${s.dsDyingMarker}`] = !!dyingOn;
    if (s.dsStableMarker) patch[`status_${s.dsStableMarker}`] = !!stableOn;
    return patch;
  }
  /**
   * Enables/disables Death Save Integration and refreshes tokens. On disable, lingering
   * dying/stable markers are cleared.
   *
   * @param {boolean} enable - Desired state.
   */
  function setDeathSaves(enable) {
    const s = state.HealthColors;
    s.deathSavesOn = enable;
    if (enable) {
      gmLine(rich('deathSaves.enabled'));
      // Flag a dying or stable marker that will not show (such as a bare 'unconscious').
      [
        ['markerMissingDying', s.dsDyingMarker],
        ['markerMissingStable', s.dsStableMarker],
      ].forEach(([key, tag]) => {
        if (tag && !markerTagExists(tag)) gmWarning(rich(`deathSaves.${key}`, { tag }));
      });
    } else {
      clearAllDeathSaveMarkers();
      gmLine(rich('deathSaves.disabled'));
    }
    menuForceUpdate();
  }
  /**
   * Tells the GM a marker setting changed, with a warning when the marker is not in this game.
   *
   * @param {'dying'|'stable'} kind - Which marker.
   * @param {string} tag - The new tag ('' when turned off).
   */
  function reportMarkerSetting(kind, tag) {
    const { html, ok } = describeMarkerSetting(kind, tag);
    if (ok) gmLine(html);
    else gmWarning(html);
  }
  /**
   * Applies the dying/stable/dead marker to a token from synced save counts.
   * Above 0 HP all death markers are cleared. Otherwise: 3+ failures → dead (Red X,
   * plays the death sound once on entering dead); 3+ successes → stable; else dying.
   * When the token carries a SmartAoE 0 HP marker, that marker stands in for dying (no dying
   * marker is added) and is left in place.
   *
   * @param {object} token - Roll20 token graphic object.
   * @param {number} succ  - Number of recorded successes.
   * @param {number} fail  - Number of recorded failures.
   * @returns {string} The resulting state label ('alive' | 'dead' | 'stable' | 'dying').
   */
  function applyDeathSaveMarker(token, succ, fail) {
    const s = state.HealthColors;
    const cur = Number.parseInt(token.get(`${s.auraBar}_value`), 10);
    if (Number.isFinite(cur) && cur > 0) {
      token.set(buildDeathSaveMarkerPatch(false, false, false));
      return 'alive';
    }
    // A SmartAoE 0 HP marker stands in for "dying", and is never removed by HealthColors.
    const smartAoeMarker = getSmartAoeZeroHpMarkerOn(token);
    const patch = (dyingOn, stableOn, deadOn) => {
      const changes = buildDeathSaveMarkerPatch(dyingOn && !smartAoeMarker, stableOn, deadOn);
      if (smartAoeMarker) delete changes[`status_${smartAoeMarker}`];
      return changes;
    };
    if (fail >= 3) {
      if (s.auraDeadFX !== 'None' && !token.get('status_dead')) playDeath(s.auraDeadFX);
      token.set(patch(false, false, true));
      return 'dead';
    }
    if (succ >= 3) {
      token.set(patch(false, true, false));
      return 'stable';
    }
    token.set(patch(true, false, false));
    return 'dying';
  }
  /**
   * Forces an immediate death-save marker resync for selected tokens.
   * Useful after imports, sheet migrations, or when external updates did not
   * emit a legacy `change:attribute` event.
   *
   * @param {object} msg - Roll20 chat message with a populated `selected` array.
   */
  function syncDeathSavesNow(msg) {
    const s = state.HealthColors;
    if (!s.deathSavesOn) {
      gmLine(rich('deathSaves.isOff'));
      return;
    }
    if (!ownsArea('deathSaves')) {
      gmLine(rich('deathSaves.handledBy', { owner: describeOwner('deathSaves') }));
      return;
    }

    const selected = msg.selected || [];
    if (!selected.length) {
      gmLine(rich('deathSaves.selectForSync'));
      return;
    }

    const seen = {};
    let synced = 0;
    let skippedNpc = 0;
    let skippedNoCharacter = 0;

    for (const sel of selected) {
      const token = getObj('graphic', sel._id);
      if (!token) continue;

      const characterId = token.get('represents');
      if (!characterId) {
        skippedNoCharacter += 1;
        continue;
      }
      if (seen[characterId]) continue;
      seen[characterId] = true;

      const character = getObj('character', characterId);
      if (!character) {
        skippedNoCharacter += 1;
        continue;
      }

      const isPlayer = String(character.get('controlledby') || '') !== '';
      if (!isPlayer) {
        skippedNpc += 1;
        continue;
      }

      ensureDeathSaveWatchForCharacter(character, s);
      syncDeathSaveMarkersForCharacter(characterId, s);
      synced += 1;
    }

    gmLine(rich('deathSaves.syncQueued', { synced, npcs: skippedNpc, unlinked: skippedNoCharacter }));
  }
  /**
   * Builds resolved success/failure counts from a character's watch snapshot.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {object} s           - HealthColors state object.
   * @param {object} [snapshotOverride] - Optional pre-resolved watch snapshot map.
   * @returns {{succ:number, fail:number}} Parsed death-save counters.
   */
  function getDeathSaveCountsFromSnapshot(characterId, s, snapshotOverride) {
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    const snapshot =
      snapshotOverride || s.dsAttrWatch?.[characterId] || collectDeathSaveWatchValues(characterId, watched);

    const valueFor = (name) => {
      const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
      return entry.exists ? String(entry.value ?? '') : '';
    };

    const succRaw = parseAttrList(s.dsSuccessAttr)
      .map((name) => valueFor(name))
      .join(',');
    const failRaw = parseAttrList(s.dsFailureAttr)
      .map((name) => valueFor(name))
      .join(',');

    return {
      succ: countDeathSaves(succRaw),
      fail: countDeathSaves(failRaw),
    };
  }
  /**
   * Resolves whether a watched attribute belongs to success/failure tracking.
   *
   * @param {string} attrName - Lowercase attribute name.
   * @param {object} s        - HealthColors state object.
   * @returns {('success'|'failure'|null)} Attribute bucket kind.
   */
  function getDeathSaveAttrKind(attrName, s) {
    const lowered = String(attrName || '')
      .trim()
      .toLowerCase();
    if (!lowered) return null;
    if (
      parseAttrList(s.dsSuccessAttr)
        .map((n) => n.toLowerCase())
        .includes(lowered)
    ) {
      return 'success';
    }
    if (
      parseAttrList(s.dsFailureAttr)
        .map((n) => n.toLowerCase())
        .includes(lowered)
    ) {
      return 'failure';
    }
    return null;
  }
  /**
   * Applies current watched death-save counts to all objects-layer tokens for a character.
   *
   * @param {string} characterId                         - Roll20 character id.
   * @param {object} s                                   - HealthColors state object.
   * @param {{kind:('success'|'failure'|null),becameChecked:boolean}} [changeHint]
   *        Hint from the current watched-attribute event. When a new check is registered,
   *        this helps decide whether to show stable (new success) or dying (new failure)
   *        without relying solely on aggregate counts.
   */
  function syncDeathSaveMarkersForCharacter(characterId, s, changeHint) {
    if (!deathSavesActive(s)) return;

    const character = getObj('character', characterId);
    if (!character) return;

    const isPlayer = String(character.get('controlledby') || '') !== '';
    if (!isPlayer) return;

    const watched = getConfiguredDeathSaveWatchAttrs(s);
    collectDeathSaveWatchValuesWithFallback(character, watched, (resolvedSnapshot) => {
      if (!deathSavesActive()) return;
      if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) s.dsAttrWatch = {};
      s.dsAttrWatch[characterId] = resolvedSnapshot;

      const { succ, fail } = getDeathSaveCountsFromSnapshot(characterId, s, resolvedSnapshot);
      let desired = '';
      if (fail >= 3) desired = 'dead';
      else if (changeHint?.becameChecked && changeHint.kind === 'failure') desired = 'dying';
      else if (succ >= 3) desired = 'stable';
      else if (succ === 0 && fail === 0) desired = 'keep';
      else desired = 'dying';

      findObjs({ type: 'graphic', represents: characterId, layer: 'objects' }).forEach((token) => {
        const hp = Number.parseInt(token.get(`${s.auraBar}_value`), 10);

        if (desired === 'keep') {
          // A mass clear at 0 HP (e.g., sheet reset) should not force a state transition.
          // Keep whichever state marker is currently present for downed tokens.
          if (Number.isFinite(hp) && hp > 0) {
            applyDeathSaveMarker(token, 0, 0);
            return;
          }
          const hasDying = s.dsDyingMarker ? token.get(`status_${s.dsDyingMarker}`) : false;
          const hasStable = s.dsStableMarker ? token.get(`status_${s.dsStableMarker}`) : false;
          const hasDead = token.get('status_dead');
          if (!(hasDying || hasStable || hasDead)) applyDeathSaveMarker(token, 0, 1);
          return;
        }

        if (desired === 'dead') {
          applyDeathSaveMarker(token, 0, 3);
          return;
        }
        if (desired === 'stable') {
          applyDeathSaveMarker(token, 3, 0);
          return;
        }
        applyDeathSaveMarker(token, 0, 1);
      });
    });
  }
  /**
   * Sets the death-save success or failure fields; a blank value keeps them, and one that
   * cannot be used is refused.
   *
   * @param {string} key - 'dsSuccessAttr' or 'dsFailureAttr'.
   * @param {string} arg - Field name or comma-separated list.
   * @returns {boolean} False when the value was refused.
   */
  function setDeathSaveFields(key, arg) {
    const s = state.HealthColors;
    const fields = arg ? normalizeAttrName(arg, undefined) : s[key];
    if (fields === undefined) {
      refuseSetting(key, arg, DEFAULTS[key]);
      return false;
    }
    s[key] = fields;
    return true;
  }
  /**
   * Routes the `!aura deathsaves ...` configuration subcommands (all GM-only):
   *   on | off | toggle      - enable/disable Death Save Integration
   *   success | failure <a>  - set the attribute name(s) (single or comma-separated list)
   *   dyingmarker | stablemarker - set the dying / stable status markers
   *   markers                - list the campaign's available status-marker tags
   *   attrs [filter]         - list the selected character's legacy attributes (debug)
   *   watch [status|reset|off] - status/arm/refresh/disable live watcher for ds attrs
   *   watchstatus            - alias for `watch status`
   *   sync                   - immediately resync selected PCs from configured ds fields
   *   debug                  - per-token diagnostic for the current selection
   *
   * @param {object}   msg   - Roll20 chat message object.
   * @param {string[]} parts - Whitespace-split message content.
   * @returns {boolean} True when the GM configuration menu should be re-shown afterwards.
   */
  function handleDeathSaves(msg, parts) {
    const s = state.HealthColors;
    const sub = (parts[2] || '').toLowerCase();
    const arg = parts.slice(3).join(' ').trim();

    switch (sub) {
      case 'on':
        setDeathSaves(true);
        break;
      case 'off':
        setDeathSaves(false);
        break;
      case 'toggle':
        setDeathSaves(!s.deathSavesOn);
        break;
      case 'success':
        if (!setDeathSaveFields('dsSuccessAttr', arg)) return false;
        resetDeathSaveFieldStatus();
        gmLine(rich('deathSaves.successSet', { fields: s.dsSuccessAttr }));
        break;
      case 'failure':
        if (!setDeathSaveFields('dsFailureAttr', arg)) return false;
        resetDeathSaveFieldStatus();
        gmLine(rich('deathSaves.failureSet', { fields: s.dsFailureAttr }));
        break;
      case 'dyingmarker':
        clearAllDeathSaveMarkers();
        s.dsDyingMarker = normalizeMarkerName(arg, s.dsDyingMarker);
        reportMarkerSetting('dying', s.dsDyingMarker);
        menuForceUpdate();
        break;
      case 'stablemarker':
        clearAllDeathSaveMarkers();
        s.dsStableMarker = normalizeMarkerName(arg, s.dsStableMarker);
        reportMarkerSetting('stable', s.dsStableMarker);
        menuForceUpdate();
        break;
      case 'markers':
        whisperMarkerList();
        return false;
      case 'attrs':
        whisperCharacterAttrs(msg, arg);
        return false;
      case 'watch':
        watchDeathSaveAttrs(msg, arg);
        return false;
      case 'watchstatus':
        whisperDeathSaveWatchStatus();
        return false;
      case 'sync':
        // Manual resync is the escape hatch after a sheet change: drop learned
        // field-name knowledge so detection runs fresh.
        resetDeathSaveFieldStatus();
        syncDeathSavesNow(msg);
        return false;
      case 'debug':
        debugDeathSaves(msg);
        return false;
      default:
        gmLine(rich('deathSaves.usage'));
    }
    return true;
  }

  // The GM settings menu (`!aura`) and the read-only settings snapshot (`!aura settings`),
  // built from one panel so the two always show the same settings in the same layout.

  /**
   * A row of the panel: a label with one or two buttons at the right-hand edge.
   *
   * @param {string} label - Label text.
   * @param {...object} buttons - Buttons from button().
   * @returns {{label: string, buttons: object[]}} Row.
   */
  function row(label, ...buttons) {
    return { label, buttons };
  }

  /**
   * A grid of buttons in the panel.
   *
   * @param {object[]} buttons - Buttons from button().
   * @param {number} [columns=2] - Buttons per row.
   * @returns {{grid: object[], columns: number}} Grid.
   */
  function grid(buttons, columns = 2) {
    return { grid: buttons, columns };
  }

  /**
   * Builds a Roll20 query for a button: `?{Prompt|default}` or `?{Prompt|a|b|…}`.
   *
   * @param {string} promptKey - Key under prompts.*.
   * @param {string} options - What follows the prompt (a default or a list of choices).
   * @returns {string} Query text.
   */
  function query(promptKey, options) {
    const prompt = queryText(tr('prompts.' + promptKey));
    return `?{${prompt}|${options}}`;
  }

  /**
   * Makes the controls for one panel: buttons for the menu, read-only values of the same
   * shape for the public snapshot.
   *
   * @param {boolean} interactive - True for buttons.
   * @returns {object} Control builders.
   */
  function controlsFor(interactive) {
    const control = (labelHtml, command, options = {}) => button(labelHtml, interactive ? command : '', options);
    const yesNo = (value) => rich(value ? 'common.yes' : 'common.no');
    const nameplateQuery = [
      queryText(tr('prompts.setting')),
      `${queryText(tr('common.yes'))},Yes`,
      `${queryText(tr('common.no'))},No`,
      `${queryText(tr('common.off'))},Off`,
    ].join('|');
    return {
      control,
      toggle: (value, command) => control(yesNo(value), command, { tone: value ? 'primary' : 'off' }),
      nameplate: (value, command) => {
        const tones = { No: 'off', Off: 'neutral' };
        const labels = { Yes: 'common.yes', No: 'common.no', Off: 'common.off' };
        return control(rich(labels[value] || 'common.off'), `${command} ?{${nameplateQuery}}`, {
          tone: tones[value] || 'primary',
          title: tr('tips.names'),
        });
      },
      colour: (labelHtml, command, hex) => control(labelHtml, command, { swatch: isHex6(hex) ? hex : '' }),
    };
  }

  /**
   * Short label for a comma-separated list setting, e.g. "3 fields"; the full value goes in the tooltip.
   *
   * @param {string} list - Comma-separated names.
   * @returns {string} Summary label (HTML).
   */
  function listSummary(list) {
    const items = String(list || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    if (items.length === 0) return rich('common.none');
    return items.length === 1 ? escapeForChat(items[0]) : rich('common.fields', { count: items.length });
  }

  /**
   * The "Who handles what" section.
   *
   * @param {object} ui - Control builders.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function ownersSection(ui) {
    const choices = `HealthColors|DeathTracker|${queryText(tr('common.off'))},off`;
    const ownerRow = (area, word, promptKey) =>
      row(
        tr(`owners.areas.${area}`),
        ui.control(escapeForChat(describeOwner(area)), `!aura owner ${word} ${query(promptKey, choices)}`, {
          tone: ownsArea(area) ? 'primary' : 'neutral',
        }),
      );
    return [
      buildSectionLabel(tr('menu.sections.owners')),
      ownerRow('deathSaves', 'deathsaves', 'ownerDeathSaves'),
      ownerRow('colours', 'colours', 'ownerColours'),
      ownerRow('effects', 'effects', 'ownerEffects'),
      buildNote(rich(deathTrackerInstalled() ? 'menu.notes.ownersShared' : 'menu.notes.ownersAlone')),
    ];
  }

  /**
   * The "General" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function generalSection(s, ui) {
    const languages = LOCALE_DEFINITIONS.map((def) => `${queryText(def.nativeName || def.name)},${def.code}`).join('|');
    const language = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
    return [
      buildSectionLabel(tr('menu.sections.general')),
      row(tr('menu.rows.enabled'), ui.toggle(s.auraColorOn, s.auraColorOn ? '!aura off' : '!aura on')),
      row(
        tr('menu.rows.healthBar'),
        ui.control(escapeForChat(s.auraBar), `!aura bar ${query('healthBar', '1|2|3|4')}`),
      ),
      row(
        tr('menu.rows.colourWith'),
        ui.control(rich(s.auraTint ? 'common.tint' : 'common.aura1'), '!aura tint', { title: tr('tips.tint') }),
      ),
      row(
        tr('menu.rows.palette'),
        ui.control(escapeForChat(s.colorPalette), `!aura palette ${query('palette', 'default|colorblind')}`),
      ),
      row(
        tr('menu.rows.showAtOrBelow'),
        ui.control(
          rich('menu.rows.percValue', { pc: s.auraPercPC, npc: s.auraPerc }),
          `!aura perc ${query('pcPercent', s.auraPercPC)} ${query('npcPercent', s.auraPerc)}`,
          { title: tr('tips.perc') },
        ),
      ),
      row(tr('menu.rows.oneOff'), ui.toggle(s.OneOff, '!aura oneoff')),
      row(
        tr('menu.rows.language'),
        ui.control(
          escapeForChat(language?.nativeName || language?.name || currentLocale()),
          `!aura set language ${query('language', languages)}`,
        ),
      ),
      row(
        tr('menu.rows.showReady'),
        ui.toggle(s.showReadyMessage, `!aura set showReadyMessage ${s.showReadyMessage ? 'off' : 'on'}`),
      ),
    ];
  }

  /**
   * The "Tracking and markers" and "Nameplates" sections.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function trackingSections(s, ui) {
    // The buttons run right to left in Hebrew, so their column names do too
    const slash = isRtl(currentLocale()) ? ' \u200f/\u200f ' : ' / ';
    return [
      buildSectionLabel(tr('menu.sections.tracking')),
      row(tr('menu.rows.trackPcNpc'), ui.toggle(s.PCAura, '!aura pc'), ui.toggle(s.NPCAura, '!aura npc')),
      row(tr('menu.rows.deadPcNpc'), ui.toggle(s.auraDeadPC, '!aura deadPC'), ui.toggle(s.auraDead, '!aura dead')),
      buildSectionLabel(tr('menu.sections.names')),
      buildNote(rich('menu.rows.pcs') + slash + rich('menu.rows.npcs')),
      row(tr('menu.rows.gmSees'), ui.nameplate(s.GM_PCNames, '!aura gmpc'), ui.nameplate(s.GM_NPCNames, '!aura gmnpc')),
      row(tr('menu.rows.playersSee'), ui.nameplate(s.PCNames, '!aura pcpc'), ui.nameplate(s.NPCNames, '!aura pcnpc')),
    ];
  }

  /**
   * The "Aura 1 ring" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function auraSection(s, ui) {
    return [
      buildSectionLabel(tr('menu.sections.aura')),
      row(tr('menu.rows.radius'), ui.control(escapeForChat(s.AuraSize), `!aura size ${query('radius', s.AuraSize)}`)),
      row(
        tr('menu.rows.shape'),
        ui.control(escapeForChat(s.Aura1Shape), `!aura a1shape ${query('shape', AURA1_SHAPE_CHOICES)}`),
      ),
      row(
        tr('menu.rows.opacity'),
        ui.control(escapeForChat(s.auraOpacity), `!aura opacity ${query('opacity', s.auraOpacity)}`),
      ),
      row(tr('menu.rows.lock'), ui.toggle(s.auraLockPlayers, '!aura lock')),
      s.auraTint ? buildNote(rich('menu.notes.tintOn')) : '',
    ];
  }

  /**
   * The "Effects and sound" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @param {boolean} interactive - Whether to add the List FX button.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function fxSection(s, ui, interactive) {
    const fxControl = (value, word, promptKey) =>
      ui.colour(escapeForChat(value), `!aura ${word} ${query(promptKey, value)}`, value);
    return [
      buildSectionLabel(tr('menu.sections.fx')),
      row(tr('menu.rows.fx'), ui.toggle(s.FX, '!aura fx')),
      row(tr('menu.rows.healFx'), fxControl(s.HealFX, 'heal', 'healFx')),
      row(tr('menu.rows.hurtFx'), fxControl(s.HurtFX, 'hurt', 'hurtFx')),
      row(
        tr('menu.rows.deathSound'),
        ui.control(escapeForChat(s.auraDeadFX), `!aura deadfx ${query('deathSound', s.auraDeadFX)}`),
      ),
      interactive ? row(tr('menu.rows.fxList'), ui.control(rich('buttons.listFx'), '!aura listfx')) : '',
    ];
  }

  /**
   * The "Death Save Integration" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @param {boolean} interactive - Whether to add the tools and the sandbox note.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function deathSavesSection(s, ui, interactive) {
    const sandboxNote = interactive ? sandboxDeathSaveIntegrationNote() : '';
    const marker = (tag, word, promptKey) =>
      ui.control(escapeForChat(tag || tr('common.none')), `!aura deathsaves ${word} ${query(promptKey, tag)}`);
    return [
      buildSectionLabel(tr('menu.sections.deathSaves')),
      sandboxNote ? buildNote(`⚠ ${sandboxNote}`) : '',
      ownsArea('deathSaves')
        ? ''
        : buildNote(`⚠ ${rich('menu.notes.deathSavesElsewhere', { owner: describeOwner('deathSaves') })}`),
      row(tr('menu.rows.enabled'), ui.toggle(s.deathSavesOn, '!aura deathsaves toggle')),
      row(
        tr('menu.rows.successFields'),
        ui.control(
          listSummary(s.dsSuccessAttr),
          `!aura deathsaves success ${query('successFields', s.dsSuccessAttr)}`,
          {
            title: s.dsSuccessAttr,
          },
        ),
      ),
      row(
        tr('menu.rows.failureFields'),
        ui.control(
          listSummary(s.dsFailureAttr),
          `!aura deathsaves failure ${query('failureFields', s.dsFailureAttr)}`,
          {
            title: s.dsFailureAttr,
          },
        ),
      ),
      row(
        tr('menu.rows.dyingStable'),
        marker(s.dsDyingMarker, 'dyingmarker', 'dyingMarker'),
        marker(s.dsStableMarker, 'stablemarker', 'stableMarker'),
      ),
      row(tr('menu.rows.deadMarker'), button(rich('common.redX'), '', { tone: 'neutral' })),
      interactive ? buildNote(rich('menu.rows.tools')) : '',
      interactive
        ? grid([
            ui.control(rich('buttons.syncSelected'), '!aura deathsaves sync'),
            ui.control(rich('buttons.markers'), '!aura deathsaves markers'),
          ])
        : '',
    ];
  }

  /**
   * The "Reference values" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {Array<string|object>} Panel items: HTML, rows and grids.
   */
  function referenceSection(s, ui) {
    const colour = (hex, word) => ui.colour(escapeForChat(hex), `!aura ${word} ${query('colour', hex)}`, hex);
    return [
      buildSectionLabel(tr('menu.sections.reference')),
      row(tr('menu.rows.aura1Colour'), colour(s.Aura1Color, 'a1tint')),
      row(
        tr('menu.rows.aura2RadiusShape'),
        ui.control(escapeForChat(s.Aura2Size), `!aura a2size ${query('radius', s.Aura2Size)}`),
        ui.control(escapeForChat(s.Aura2Shape), `!aura a2shape ${query('shape', AURA2_SHAPE_CHOICES)}`),
      ),
      row(tr('menu.rows.aura2Colour'), colour(s.Aura2Color, 'a2tint')),
    ];
  }

  /**
   * Builds the settings panel shared by the GM menu (interactive) and the `!aura settings`
   * snapshot (read-only).
   *
   * @param {boolean} interactive - True for the whispered GM menu, false for the public snapshot.
   * @returns {string} Panel body HTML.
   */
  function buildSettingsPanel(interactive) {
    const s = state.HealthColors;
    const ui = controlsFor(interactive);
    const actions = interactive
      ? grid([
          button(rich('buttons.updateSelected'), '!aura update', { title: tr('tips.updateSelected') }),
          button(rich('buttons.refreshAll'), '!aura forceall', { title: tr('tips.refreshAll') }),
          button(rich('buttons.postSettings'), '!aura settings', { tone: 'secondary', title: tr('tips.postSettings') }),
          button(rich('buttons.openHelp'), handoutLink(), { tone: 'secondary' }),
        ])
      : '';
    const footer = interactive
      ? grid([button(rich('buttons.rebuildHelp'), '!aura handout', { tone: 'secondary' })], 1)
      : '';
    return renderPanel([
      actions,
      ...ownersSection(ui),
      ...generalSection(s, ui),
      ...trackingSections(s, ui),
      ...auraSection(s, ui),
      ...fxSection(s, ui, interactive),
      ...deathSavesSection(s, ui, interactive),
      ...referenceSection(s, ui),
      footer,
    ]);
  }

  /**
   * Draws the panel's items with one button height for the whole card: the lines the
   * longest label needs in its row or grid column.
   *
   * @param {Array<string|object>} items - HTML, rows from row() and grids from grid().
   * @returns {string} Panel body HTML.
   */
  function renderPanel(items) {
    const rows = items.filter((item) => item?.buttons);
    const grids = items.filter((item) => item?.grid);
    const lines = Math.max(rowLines(rows), ...grids.map((g) => buttonLines(g.grid, CHAT_BODY_PX / g.columns)));
    return items
      .map((item) => {
        if (item?.grid) return buildButtonGrid(item.grid, item.columns, { lines });
        if (item?.buttons) return buildButtonRows([item], { lines });
        return typeof item === 'string' ? item : '';
      })
      .join('');
  }

  /**
   * Whispers the interactive settings menu to the GM.
   */
  function showMenu() {
    gmWhisper(buildSettingsPanel(true), `${tr('menu.title')} ${VERSION}`);
  }

  /**
   * Posts a read-only settings snapshot to game chat (everyone). Run with `!aura settings`.
   */
  function showSettingsInGameChat() {
    sendChat(SCRIPT_NAME, buildCard(`${tr('menu.snapshotTitle')} ${VERSION}`, buildSettingsPanel(false)));
  }

  // `!aura <option>` words that map straight onto a state key, by kind of value.
  const TOGGLES = {
    PC: 'PCAura',
    NPC: 'NPCAura',
    DEAD: 'auraDead',
    DEADPC: 'auraDeadPC',
    ONEOFF: 'OneOff',
    FX: 'FX',
    LOCK: 'auraLockPlayers',
  };
  const STRINGS = {
    GMNPC: 'GM_NPCNames',
    GMPC: 'GM_PCNames',
    PCNPC: 'NPCNames',
    PCPC: 'PCNames',
    DEADFX: 'auraDeadFX',
  };
  const FLOATS = { SIZE: 'AuraSize', A2SIZE: 'Aura2Size' };
  const SHAPES = { A1SHAPE: 'Aura1Shape', A2SHAPE: 'Aura2Shape' };
  const HEXES = { A1TINT: 'Aura1Color', A2TINT: 'Aura2Color' };
  /** `!aura <option>` words handled by runAuraSpecialOption. */
  const SPECIAL_OPTIONS = [
    'MENU',
    'OWNER',
    'SETTINGS',
    'TINT',
    'ON',
    'OFF',
    'BAR',
    'PERC',
    'PALETTE',
    'HEAL',
    'HURT',
    'LISTFX',
    'HANDOUT',
    'RESET',
    'RESET-FX',
    'RESET-ALL',
    'FORCEALL',
    'UPDATE',
    'SET',
  ];
  /**
   * Returns true when an uppercase `!aura` option word is one HealthColors knows.
   *
   * @param {string} option - Uppercase option token.
   * @returns {boolean} Whether the option is known.
   */
  function isKnownAuraOption(option) {
    return (
      option === 'OPACITY' ||
      SPECIAL_OPTIONS.includes(option) ||
      [TOGGLES, STRINGS, FLOATS, SHAPES, HEXES].some((map) => Object.hasOwn(map, option))
    );
  }
  /**
   * Applies normalized option updates that share a common key-mapping pattern.
   *
   * @param {string} option - Uppercase option token.
   * @param {string[]} parts - Command parts.
   * @param {object} s - HealthColors state object.
   * @returns {boolean} True when the option was handled.
   */
  function applyMappedAuraOption(option, parts, s) {
    if (TOGGLES[option]) {
      s[TOGGLES[option]] = !s[TOGGLES[option]];
      return true;
    }
    if (STRINGS[option]) {
      if (option === 'DEADFX') {
        s[STRINGS[option]] = normalizeTrackName(parts.slice(2).join(' '), s[STRINGS[option]]);
      } else {
        s[STRINGS[option]] = normalizeYesNoOff(parts[2], s[STRINGS[option]]);
      }
      return true;
    }
    if (FLOATS[option]) {
      s[FLOATS[option]] = normalizePositiveNumber(parts[2], s[FLOATS[option]]);
      return true;
    }
    if (SHAPES[option]) {
      // Join the remaining words so two-word shapes ("Circle Border") work from chat.
      s[SHAPES[option]] = normalizeShape(parts.slice(2).join(' '), s[SHAPES[option]], option === 'A1SHAPE');
      return true;
    }
    if (option === 'OPACITY') {
      const pct = normalizePercent(parts[2], s.auraOpacity);
      s.auraOpacity = pct >= 1 ? pct : s.auraOpacity;
      return true;
    }
    if (HEXES[option]) {
      s[HEXES[option]] = normalizeHex6(parts[2], s[HEXES[option]]);
      return true;
    }
    return false;
  }
  /**
   * Executes non-mapped aura commands and indicates whether the caller should
   * return early (no menu refresh here) or continue to showMenu.
   *
   * @param {string} option - Uppercase option token.
   * @param {string[]} parts - Command parts.
   * @param {object} msg - Roll20 message object.
   * @param {object} s - HealthColors state object.
   * @returns {{handled:boolean, earlyReturn:boolean}} Command execution result.
   */
  function runAuraSpecialOption(option, parts, msg, s) {
    const handlers = {
      MENU: () => ({ handled: true, earlyReturn: false }),
      OWNER: () => ({ handled: true, earlyReturn: !setOwnerFromChat(parts) }),
      SETTINGS: () => {
        showSettingsInGameChat();
        return { handled: true, earlyReturn: true };
      },
      TINT: () => {
        s.auraTint = !s.auraTint;
        modeSwitch(s.auraTint);
        return { handled: true, earlyReturn: false };
      },
      // Turning it on or off repaints every token, so none keeps a colour from before
      ON: () => {
        s.auraColorOn = true;
        menuForceUpdate();
        return { handled: true, earlyReturn: false };
      },
      OFF: () => {
        s.auraColorOn = false;
        menuForceUpdate();
        return { handled: true, earlyReturn: false };
      },
      BAR: () => {
        if (/^[1-4]$/.test(parts[2] || '')) {
          s.auraBar = `bar${parts[2]}`;
          gmLine(rich('commands.barSet', { bar: s.auraBar }));
          menuForceUpdate();
        } else {
          gmWarning(rich('commands.barInvalid', { bar: parts[2] || '' }));
        }
        return { handled: true, earlyReturn: false };
      },
      PERC: () => {
        s.auraPercPC = normalizePercent(parts[2], s.auraPercPC);
        s.auraPerc = normalizePercent(parts[3], s.auraPerc);
        menuForceUpdate();
        return { handled: true, earlyReturn: false };
      },
      PALETTE: () => {
        const palette = normalizePalette(parts[2], undefined);
        if (palette) {
          s.colorPalette = palette;
          menuForceUpdate();
        } else {
          refuseValue('colorPalette', parts[2] || '');
        }
        return { handled: true, earlyReturn: false };
      },
      HEAL: () => {
        s.HealFX = normalizeFxSetting(parts.slice(2).join(' '), s.HealFX, 'heal', DEFAULTS.HealFX);
        warnedMissingFx.clear();
        syncDefaultFxObjects();
        return { handled: true, earlyReturn: false };
      },
      HURT: () => {
        s.HurtFX = normalizeFxSetting(parts.slice(2).join(' '), s.HurtFX, 'hurt', DEFAULTS.HurtFX);
        warnedMissingFx.clear();
        syncDefaultFxObjects();
        return { handled: true, earlyReturn: false };
      },
      LISTFX: () => {
        whisperFxList();
        return { handled: true, earlyReturn: true };
      },
      HANDOUT: () => {
        if (installHandout()) {
          const open = buildButtonGrid([button(rich('buttons.open'), handoutLink(), { tone: 'secondary' })], 1);
          gmLine(rich('commands.handoutRebuilt') + open);
        } else {
          gmWarning(rich('commands.handoutFailed'));
        }
        return { handled: true, earlyReturn: true };
      },
      RESET: () => {
        delete state.HealthColors;
        gmLine(rich('commands.stateReset'));
        checkInstall();
        return { handled: true, earlyReturn: false };
      },
      'RESET-FX': () => {
        warnedMissingFx.clear();
        resetDefaultFxObjects();
        return { handled: true, earlyReturn: false };
      },
      'RESET-ALL': () => {
        runResetAllFlow();
        return { handled: true, earlyReturn: false };
      },
      FORCEALL: () => {
        menuForceUpdate();
        return { handled: true, earlyReturn: true };
      },
      UPDATE: () => {
        manUpdate(msg);
        return { handled: true, earlyReturn: true };
      },
      SET: () => ({ handled: true, earlyReturn: !setFromChat(parts, s) }),
    };

    const handler = handlers[option];
    return handler ? handler() : { handled: false, earlyReturn: false };
  }
  /** Mapped options that change how the Aura 1 health ring looks, so tokens need repainting. */
  const AURA_APPEARANCE_OPTIONS = new Set(['SIZE', 'A1SHAPE', 'OPACITY', 'LOCK']);
  /** Settings `!aura set` accepts, by lower-case name, from the One-Click option names. */
  function findSettingKey(word) {
    const lower = String(word || '').toLowerCase();
    return Object.keys(ONE_CLICK_NORMALIZERS).find((key) => key.toLowerCase() === lower);
  }
  const ON_OFF = 'on, off';
  const YES_NO_OFF = 'Yes, No, Off';
  /** The values a refusal offers for settings that are not plain on/off switches. */
  const SETTING_VALUES = {
    auraBar: 'bar1, bar2, bar3, bar4',
    auraPercPC: '0–100',
    auraPerc: '0–100',
    GM_PCNames: YES_NO_OFF,
    PCNames: YES_NO_OFF,
    GM_NPCNames: YES_NO_OFF,
    NPCNames: YES_NO_OFF,
    AuraSize: '0, 0.35, 5…',
    Aura1Shape: AURA1_SHAPE_CHOICES.replaceAll('|', ', '),
    auraOpacity: '1–100',
    Aura1Color: '00FF00, 806600…',
    Aura2Size: '0, 0.35, 5…',
    Aura2Shape: AURA2_SHAPE_CHOICES.replaceAll('|', ', '),
    Aura2Color: '00FF00, 806600…',
    auraDeadFX: 'None, …',
    colorPalette: Object.keys(COLOR_PALETTES).join(', '),
    dsSuccessAttr: DEFAULTS.dsSuccessAttr,
    dsFailureAttr: DEFAULTS.dsFailureAttr,
  };
  /** Effect settings: which effect each one is. */
  const FX_SETTINGS = { HealFX: 'heal', HurtFX: 'hurt' };
  /**
   * Reads a value for a setting, through the same checks as the One-Click dialog.
   *
   * @param {string} key Setting.
   * @param {string} raw Value typed.
   * @returns {*} The value to store, or undefined when it is no good.
   */
  function parseSetting(key, raw) {
    if (FX_SETTINGS[key]) return parseFxSetting(raw, DEFAULTS[key]);
    return ONE_CLICK_NORMALIZERS[key](raw, undefined);
  }
  /**
   * Tells the GM a value is no good for a setting, which is left as it was.
   *
   * @param {string} key Setting.
   * @param {string} raw Value typed.
   */
  function refuseValue(key, raw) {
    if (key === 'language') {
      gmWarning(rich('commands.languageUnknown', { language: raw, codes: SUPPORTED_LOCALES.join(', ') }));
    } else if (FX_SETTINGS[key]) {
      warnUnknownFx(raw, FX_SETTINGS[key], state.HealthColors[key]);
    } else {
      refuseSetting(key, raw, SETTING_VALUES[key] || ON_OFF);
    }
  }
  /**
   * `!aura set <setting> <value>`: changes one setting by its One-Click option name, through
   * the same checks as the One-Click dialog. A bad value is refused and the setting kept.
   *
   * @param {string[]} parts - Command parts.
   * @param {object} s - HealthColors state object.
   * @returns {boolean} True when a setting changed and the menu should be shown.
   */
  function setFromChat(parts, s) {
    const key = findSettingKey(parts[2]);
    const raw = parts.slice(3).join(' ').trim();
    if (!parts[2] || !raw) {
      gmLine(rich('commands.setUsage', { settings: 'language, showReadyMessage' }));
      return false;
    }
    if (!key) {
      gmWarning(rich('commands.setUnknown', { setting: parts[2] }));
      return false;
    }
    const value = parseSetting(key, raw);
    if (value === undefined) {
      refuseValue(key, raw);
      return false;
    }
    s[key] = value;
    if (key === 'language') {
      gmLine(rich('commands.languageSet', { language: LOCALE_LABELS[currentLocale()] || currentLocale() }));
    } else {
      gmLine(rich('commands.setDone', { setting: key, value: String(s[key]) }));
    }
    if (key === 'auraTint') modeSwitch(s.auraTint);
    else if (key !== 'language' && key !== 'showReadyMessage') menuForceUpdate();
    return true;
  }
  /**
   * Finds the setting a short command such as `!aura size 3` would change, and the value
   * typed, when that value is no good. The setting is then left as it was.
   *
   * @param {string} option - Uppercase option word.
   * @param {string[]} parts - Command parts.
   * @returns {{key: string, raw: string}|null} The refused setting and value, or null.
   */
  function findBadShortValue(option, parts) {
    const word = parts[2] || '';
    const rest = parts.slice(2).join(' ').trim();
    let checks = [];
    if (option === 'DEADFX') checks = [['auraDeadFX', rest, normalizeTrackName(rest, undefined)]];
    else if (STRINGS[option]) checks = [[STRINGS[option], word, normalizeYesNoOff(word, undefined)]];
    else if (FLOATS[option]) checks = [[FLOATS[option], word, normalizePositiveNumber(word, undefined)]];
    else if (HEXES[option]) checks = [[HEXES[option], word, normalizeHex6(word, undefined)]];
    else if (SHAPES[option]) checks = [[SHAPES[option], rest, normalizeShape(rest, undefined, option === 'A1SHAPE')]];
    else if (option === 'OPACITY') {
      const pct = normalizePercent(word, undefined);
      checks = [['auraOpacity', word, pct >= 1 ? pct : undefined]];
    } else if (option === 'PERC') {
      checks = [
        ['auraPercPC', word, normalizePercent(word, undefined)],
        ['auraPerc', parts[3] || '', normalizePercent(parts[3], undefined)],
      ];
    }
    const bad = checks.find(([, , value]) => value === undefined);
    return bad ? { key: bad[0], raw: bad[1] } : null;
  }
  /**
   * Splits a chat message into `!aura` command parts, or returns null when it is not one.
   *
   * @param {object} msg - Roll20 chat message object.
   * @returns {string[]|null} Parts, or null.
   */
  function parseCommand(msg) {
    if (msg.type !== 'api') return null;
    const parts = String(msg.content || '')
      .trim()
      .split(/\s+/);
    return parts[0].toLowerCase() === COMMAND ? parts : null;
  }
  /** Options that only show something, so they do not announce a token update. */
  const QUIET_OPTIONS = new Set(['MENU', 'LISTFX', 'HANDOUT', 'UPDATE', 'SETTINGS', 'SET', 'OWNER']);
  /**
   * Runs one GM `!aura` option and re-shows the menu when a setting changed. A bad value
   * is refused, as `!aura set` does, and nothing changes.
   *
   * @param {string} option - Uppercase option word.
   * @param {string[]} parts - Command parts.
   * @param {object} msg - Roll20 chat message object.
   */
  function runOption(option, parts, msg) {
    const bad = findBadShortValue(option, parts);
    if (bad) {
      refuseValue(bad.key, bad.raw);
      return;
    }
    if (!QUIET_OPTIONS.has(option)) gmLine(rich('commands.updating'));
    const s = state.HealthColors;
    if (applyMappedAuraOption(option, parts, s)) {
      // Aura 1 appearance settings are applied to tokens, so repaint them straight away.
      if (AURA_APPEARANCE_OPTIONS.has(option) && !s.auraTint) menuForceUpdate();
    } else if (runAuraSpecialOption(option, parts, msg, s).earlyReturn) {
      return;
    }
    // Keep the handout's "Current settings" table in step with the change just made.
    if (option !== 'MENU') installHandout();
    showMenu();
  }
  /**
   * Handles `!aura` chat commands. GM only: other players are told so. Each option changes
   * a setting (then the menu is shown again), shows something, or runs a tool. Use
   * `!aura settings` to post a read-only copy of the settings to game chat.
   *
   * @param {object} msg - Roll20 chat message object.
   */
  function handleInput(msg) {
    const parts = parseCommand(msg);
    if (!parts) return;
    if (!playerIsGM(msg.playerid)) {
      playerError(msg.playerid, msg.who, rich('commands.notGm'));
      return;
    }
    const option = (parts[1] || 'MENU').toUpperCase();
    if (option === 'DEATHSAVES') {
      if (handleDeathSaves(msg, parts)) {
        installHandout();
        showMenu();
      }
      return;
    }
    if (!isKnownAuraOption(option)) {
      gmWarning(rich('commands.unknown', { option: parts[1] }));
      return;
    }
    runOption(option, parts, msg);
  }

  let deathSavePollTimer = null;
  /**
   * Public entry point for external scripts to request a token color update.
   * Validates that the object is a graphic before delegating to handleToken.
   *
   * @param {object} obj  - Roll20 object to update.
   * @param {object} prev - Previous attribute snapshot (passed through to handleToken).
   */
  function updateToken(obj, prev = {}) {
    if (obj?.get('type') === 'graphic') {
      handleToken(obj, prev || {});
    } else {
      gmError(rich('commands.notToken'));
    }
  }
  /**
   * Processes one token when its linked HP attribute changes via an external script.
   * Constructs a fakePrev with the old HP value so handleToken sees a real delta
   * (enabling FX), then marks the token with markAttrFire so any subsequent
   * change:graphic for the same token skips redundant particle spawning.
   *
   * Waits 50 ms before acting so Roll20 has time to propagate the attribute change
   * to the token bar. At fire time the live bar value is compared against the expected
   * old and new values: if Roll20 already propagated it (liveVal === newVal) we skip
   * the redundant set; if a concurrent change moved it to a third value we bail
   * entirely to avoid overwriting that later change.
   *
   * @param {string}        barUsed - Configured health bar property name (e.g. 'bar1').
   * @param {string|number} oldVal  - Previous attribute current value.
   * @param {string|number} newVal  - New attribute current value; written to the token bar
   *                                  only when Roll20 has not yet propagated it.
   * @param {object}        token   - Roll20 token graphic object (snapshot at event time).
   */
  function applyAttrHpChange(barUsed, oldVal, newVal, token) {
    const fakePrev = deepClone(token);
    fakePrev[`${barUsed}_value`] = oldVal;

    markAttrFire(token.id);

    setTimeout(() => {
      const liveToken = getObj('graphic', token.id);
      if (!liveToken) return;
      const liveVal = Number(liveToken.get(`${barUsed}_value`));
      const expectedOld = Number(oldVal);
      const expectedNew = Number(newVal);
      // A concurrent change resolved to a third value — bail to avoid overwriting it.
      if (liveVal !== expectedNew && liveVal !== expectedOld) return;
      if (liveVal === expectedOld) liveToken.set(`${barUsed}_value`, expectedNew);
      handleToken(liveToken, fakePrev);
    }, 50);
  }
  /**
   * Forces a silent (no FX) re-evaluation of a token once Roll20 has propagated a
   * linked attribute's new max to the token bar. Used when only the max changed, which
   * is how sheets that calculate HP max (e.g. 5e Shaped) first make a new token
   * colourable; change:graphic's prev is not reliable for attribute-driven updates, so
   * the attribute event is the trustworthy trigger.
   *
   * @param {object} token - Roll20 token graphic object (snapshot at event time).
   */
  function refreshAfterAttrMaxChange(token) {
    markAttrFire(token.id);
    setTimeout(() => {
      const liveToken = getObj('graphic', token.id);
      if (!liveToken) return;
      handleToken(liveToken, deepClone(liveToken), 'YES');
    }, 50);
  }
  /**
   * Registers a change:attribute listener that catches HP changes made by scripts
   * such as AlterBars that modify character attributes directly rather than the
   * token bar. Those scripts fire change:attribute but may not fire change:graphic
   * with a correct prev value, so we construct a fakePrev from attr's own prev.current
   * and call handleToken ourselves with a real HP delta (enabling FX).
   * The token is marked with markAttrFire so that if change:graphic fires
   * afterwards it receives update='YES', skipping duplicate particle spawning.
   * A change to the attribute's max alone (sheet workers computing HP max) triggers a
   * silent refresh so newly placed tokens are coloured without a value change.
   */
  function registerAttributeListener() {
    on('change:attribute', (attr, prev) => {
      const s = state.HealthColors;
      if (!s?.auraColorOn) return;

      handleWatchedDeathsaveAttrChange(attr, prev, s);

      const barUsed = s.auraBar;
      const charId = attr.get('characterid');
      if (!charId) return;
      const oldVal = prev.current;
      const newVal = attr.get('current');
      const valueChanged = oldVal !== newVal;
      const maxChanged = String(prev.max ?? '') !== String(attr.get('max') ?? '');
      if (!valueChanged && !maxChanged) return;
      findObjs({ type: 'graphic', represents: charId })
        .filter((t) => t.get('layer') === 'objects' && t.get(`${barUsed}_link`) === attr.id)
        .forEach((token) => {
          if (valueChanged) applyAttrHpChange(barUsed, oldVal, newVal, token);
          else refreshAfterAttrMaxChange(token);
        });
    });
  }
  /**
   * Watches configured death-save attributes for active characters and keeps
   * marker sync snapshots up to date.
   *
   * @param {object} attr - Roll20 attribute object.
   * @param {object} prev - Previous attribute snapshot.
   * @param {object} s    - HealthColors state object.
   */
  function handleWatchedDeathsaveAttrChange(attr, prev, s) {
    const attrName = String(attr.get('name') || '').toLowerCase();
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    if (!watched.includes(attrName)) return;

    const charId = attr.get('characterid');
    if (!charId) return;

    // Watch toggle controls debug chat output only; marker sync should continue.
    const watchEnabled = s.dsAttrWatchActive?.[charId] === true;

    if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) s.dsAttrWatch = {};
    if (!s.dsAttrWatch[charId] || typeof s.dsAttrWatch[charId] !== 'object') s.dsAttrWatch[charId] = {};

    const prevValue = String(prev.current ?? '');
    const nowValue = String(attr.get('current') ?? '');
    const prior = s.dsAttrWatch[charId][attrName];
    const priorValue = prior ? String(prior.value ?? '') : prevValue;
    const priorExists = prior ? !!prior.exists : Object.hasOwn(prev || {}, 'current');
    const priorChecked = isTruthyAttr(priorValue);
    const nowChecked = isTruthyAttr(nowValue);
    const character = getObj('character', charId);
    const charName = character ? character.get('name') : tr('common.unknownCharacter', { id: charId });

    whisperWatchedAttrDelta(watchEnabled, charName, attrName, priorExists, priorValue, nowValue);

    s.dsAttrWatch[charId][attrName] = { exists: true, value: nowValue };
    syncDeathSaveMarkersForCharacter(charId, s, {
      kind: getDeathSaveAttrKind(attrName, s),
      becameChecked: !priorChecked && nowChecked,
    });
  }
  /**
   * Emits live watch chatter for a single watched death-save attribute delta.
   *
   * @param {boolean} watchEnabled - Whether live watch chat output is enabled.
   * @param {string} charName      - Character name (plain text).
   * @param {string} attrName      - Raw attribute name.
   * @param {boolean} priorExists  - Whether the attribute previously existed.
   * @param {string} priorValue    - Previous attribute value.
   * @param {string} nowValue      - Current attribute value.
   */
  function whisperWatchedAttrDelta(watchEnabled, charName, attrName, priorExists, priorValue, nowValue) {
    if (!watchEnabled) return;
    const say = (key, vars) => {
      const message = rich('debug.watch.' + key, { field: attrName, ...vars });
      gmLine(`<strong>${escapeForChat(charName)}:</strong> ${message}`);
    };
    if (!priorExists || priorValue === '') {
      if (nowValue !== '') say('newValue', { value: nowValue });
      return;
    }
    if (priorValue === nowValue) return;
    if (nowValue === '') {
      say('cleared', { value: priorValue });
      return;
    }
    say('changed', { from: priorValue, to: nowValue });
  }
  /**
   * Returns true when the character has at least one objects-layer token at 0 HP or lower.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {object} s           - HealthColors state object.
   * @returns {boolean} True when a downed objects-layer token exists.
   */
  function hasDownedObjectToken(characterId, s) {
    return findObjs({ type: 'graphic', represents: characterId, layer: 'objects' }).some((token) => {
      const hp = Number.parseInt(token.get(`${s.auraBar}_value`), 10);
      return Number.isFinite(hp) && hp <= 0;
    });
  }
  /**
   * Starts a lightweight periodic sync loop so Beacon/2024 death-save fields (which do
   * not fire change:attribute) still update markers while characters are downed.
   */
  function startDeathSavePoller() {
    if (deathSavePollTimer) return;
    deathSavePollTimer = setInterval(() => {
      const s = state.HealthColors;
      if (!deathSavesActive(s)) return;
      const active = s.dsAttrWatchActive && typeof s.dsAttrWatchActive === 'object' ? s.dsAttrWatchActive : {};
      const activeIds = Object.keys(active).filter((id) => active[id]);
      if (!activeIds.length) return;

      activeIds.forEach((charId) => {
        const character = getObj('character', charId);
        if (!character) return;
        if (String(character.get('controlledby') || '') === '') return;
        if (!hasDownedObjectToken(charId, s)) return;
        syncDeathSaveMarkersForCharacter(charId, s);
      });
    }, DEATH_SAVE_POLL_INTERVAL_MS);
  }
  /**
   * Registers all Roll20 event listeners for the script.
   * - chat:message     → handleInput       (command processing)
   * - change:graphic   → handleTokenChange (live HP changes, token resizes, and bar max /
   *                                         link / represents changes; suppresses FX when
   *                                         the attribute listener already fired)
   * - change:attribute → registerAttributeListener (AlterBars / indirect HP changes and
   *                                                 max-only changes from sheet workers)
   * - add:graphic      → handleToken       (with 400ms delay to allow token data to settle)
   */
  function registerEventHandlers() {
    on('chat:message', handleInput);
    on('change:graphic', handleTokenChange);
    on('add:graphic', (t) => {
      setTimeout(() => {
        const token = getObj('graphic', t.id);
        if (!token) return;
        const prev = deepClone(token);
        handleToken(token, prev, 'YES');
      }, 400);
    });
    registerAttributeListener();
    startDeathSavePoller();
  }

  // What the GM sees when the API sandbox starts: a welcome card the first time HealthColors
  // runs in a game, then a short ready card only when "showReadyMessage" is on.

  /**
   * Whispers the welcome card (first start in this game) or the ready card (when turned on).
   */
  function announceReady() {
    const s = state.HealthColors;
    if (!s.notices || typeof s.notices !== 'object') s.notices = {};
    const help = button(rich('buttons.help'), handoutLink(), { tone: 'secondary' });
    if (!s.notices.installed) {
      s.notices.installed = true;
      gmWhisper(
        [
          rich('welcome.body', { version: VERSION }),
          buildButtonGrid(
            [
              button(rich('buttons.menu'), '!aura'),
              button(rich('buttons.refreshAll'), '!aura forceall'),
              help,
              button(rich('buttons.updateSelected'), '!aura update', { tone: 'secondary' }),
            ],
            2,
          ),
          buildNote(rich('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
        ].join(''),
      );
      return;
    }
    if (!s.showReadyMessage) return;
    gmWhisper(
      [
        rich('ready.body', { version: VERSION }),
        buildButtonGrid(
          [
            button(rich('buttons.menu'), '!aura'),
            help,
            button(rich('buttons.refreshAll'), '!aura forceall', { tone: 'secondary' }),
            button(rich('buttons.hideReady'), '!aura set showReadyMessage off', { tone: 'secondary' }),
          ],
          2,
        ),
      ].join(''),
    );
  }

  // HealthColors: colours tokens by health with an aura or tint, plays hurt and
  // heal effects and marks the dead and dying.
  //
  // Authors: DXWarlock (https://app.roll20.net/users/262130/dxwarlock),
  // Surok (https://app.roll20.net/users/335573/surok) and
  // MidNiteShadow7 (https://app.roll20.net/users/16506286/midniteshadow7).

  /** The public API, as globalThis.HealthColors (camelCase and the legacy PascalCase names). */
  const publicApi = {
    gmWhisper,
    GMW: gmWhisper,
    update: updateToken,
    Update: updateToken,
    checkInstall,
    CheckInstall: checkInstall,
    registerEventHandlers,
    RegisterEventHandlers: registerEventHandlers,
    ownersChanged,
  };

  globalThis.HealthColors = publicApi;

  on('ready', () => {
    checkInstall();
    ensureHandoutIcons();
    installHandout();
    registerEventHandlers();
    announceReady();
  });
})();
