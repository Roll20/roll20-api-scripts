// Dutch text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-instellingen',
    spells: 'Spreuksjablonen',
    spell: '{name}',
    macro: 'Macro voor spreuksjablonen',
    evasion: 'Evasion',
    removed: 'Tokens op 0 HP',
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
    applyAll: 'Alles toepassen',
    apply: 'Toepassen',
    undo: 'Terugdraaien',
    undoAll: 'Alles terugdraaien',
    delete: 'Verwijderen',
    deleteAll: 'Alle verwijderen',
    bringBack: 'Terughalen',
    bringAllBack: 'Alle terughalen',
    evasion: 'Evasion',
    giveBackSlot: 'Geef slot terug',
    giveBack: 'Geef terug',
  },
  values: {
    on: 'Aan',
    off: 'Uit',
    none: 'Geen',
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
    spellSlots: {
      label: 'Spellslots',
      desc: 'Vraag welke spellslot wordt gebruikt als een spreuk uit het sjablonenmenu wordt gekozen, en streep die af op het blad van de spreukwerper (D&D 5e-bladen). “Geen slot” gebruikt niets. Een getypte opdracht gebruikt alleen een slot met --slot.',
    },
    showReadyMessage: {
      label: 'Klaar-kaart tonen bij laden',
      desc: 'Fluister de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
    },
    controlTokColor: {
      label: 'Kleur van besturingstoken',
      desc: 'Kleur van het eigen besturingstoken van SmartAoE (het richtkruis), zodat het opvalt op je kaarten en gebieden. Standaard houdt de afbeelding van het personage AoEControlToken.',
      options: {
        default: 'Standaard',
        red: 'Rood',
        blue: 'Blauw',
        cyan: 'Cyaan',
        green: 'Groen',
        yellow: 'Geel',
        orange: 'Oranje',
        purple: 'Paars',
        pink: 'Roze',
        white: 'Wit',
        black: 'Zwart',
      },
    },
    aoeLayer: {
      label: 'AoE-laag',
      desc: 'Laag waarop de gebieden worden getekend. Automatisch is de kaartlaag in Jumpgate-spellen, zodat de vakken geen tokens bedekken, en de tokenlaag in Legacy-spellen. Voorgrond (alleen Jumpgate) ligt boven de tokens. Roll20 vervaagt hem voor iedereen met een eigen token eronder.',
      options: {
        auto: 'Automatisch',
        map: 'Kaart',
        tokens: 'Tokens',
        foreground: 'Voorgrond',
      },
    },
    resultsTo: {
      label: 'Resultaten gaan naar',
      desc: 'Wie de resultatenkaart ziet, met de reddingsworpen, de schade en de knoppen Toepassen. Kies ‘Alleen de GM’ om alles voor de spelers verborgen te houden; zij kunnen de knoppen dan ook niet gebruiken. --whisperAll kiest voor één AoE.',
      options: {
        everyone: 'Iedereen',
        caster: 'De speler van de spreukwerper',
        gm: 'Alleen de GM',
      },
    },
    damageTo: {
      label: 'Schade toepassen op',
      desc: 'Van wie Alles toepassen en --autoApply de hitpoints aanpassen, bij schade en genezing. Met “Alleen NPC’s” gooien spelerpersonages nog steeds hun saves en krijgen ze hun markeringen, maar hun schade wacht op de eigen knop Toepassen, zodat spelers die zelf kunnen aftrekken. --damageTo kiest voor één AoE.',
      options: {
        everyone: 'Iedereen',
        npcs: 'Alleen NPC’s',
      },
    },
    useTokenMod: {
      label: 'Schade via TokenMod',
      desc: 'Pas schade, genezing en markeringen toe met een !token-mod-opdracht, zodat Mods die alleen naar TokenMod luisteren ze zien, zoals een change:graphic-trigger van ScriptCards. Vereist de Mod TokenMod. Laat het uit als je het niet nodig hebt.',
    },
    defaultParameters: {
      label: 'Standaardparameters',
      hint: 'typ none om te wissen',
      desc: 'Parameters die aan elk spreuksjabloon en elke knop van het vormenmenu worden toegevoegd, zoals --aoeLayer|map. Ze vervangen die van het sjabloon zelf; parameters die je in een opdracht typt, vervangen deze weer.',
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
  slots: {
    question: 'Spellslot voor {name}',
    level: 'Niveau {level}',
    slots: 'Slots van niveau {level}',
    none: 'Geen slot',
  },
  evasion: {
    evasion: 'Evasion',
    improved: 'Improved Evasion',
    none: 'Geen',
    follow: 'Zelfde als personage',
    blocked: '{name} niet beschikbaar: {condition}',
    select: 'Selecteer een of meer tokens en voer dit opnieuw uit om hun Evasion in te stellen.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (dit token)',
    fromCharacter: '{name}: {value} (via het personage)',
    fromMarker: '{name}: {value} (via de markering)',
    character: 'Alle tokens van het personage',
    token: 'Alleen de geselecteerde tokens',
    marker: 'Tokenmarkeringen',
    markerNote: 'Een token met een van deze markeringen heeft Evasion zolang de markering erop staat.',
    markerQuery: 'Naam van de tokenmarkering',
    markerClear: '{marker} vergeten',
    rules:
      'Het telt voor DEX-reddingsworpen (D&D 5e) en Reflex-reddingsworpen (Pathfinder 1e) tegen een AoE die bij succes halve schade doet.',
    noMarker: 'Er is geen tokenmarkering met de naam "{marker}" in dit spel.',
    badCommand: 'Gebruik de knoppen op de Evasion-kaart om in te stellen wie Evasion heeft.',
  },
  removed: {
    body: 'Deze tokens zijn op 0 HP gekomen. Ze liggen nu achteraan op de kaartlaag en er wordt niets verwijderd totdat jij kiest.',
    all: 'Allemaal',
    unnamed: 'Naamloos token',
    none: 'Er wachten geen tokens op verwijdering.',
    notWaiting: 'Die tokens wachten niet meer: ze zijn al verwijderd of teruggehaald.',
    deleted: 'Verwijderd: {names}',
    restored: 'Teruggehaald: {names}',
  },
  messages: {
    noForeground: 'Alleen Jumpgate-spellen hebben een voorgrondlaag, dus AoE’s worden op de kaartlaag getekend.',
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
    undone: 'Teruggedraaid voor {name}',
    tokenGone: '{name} staat niet meer op de kaart',
    alreadyApplied: 'Dat is al toegepast. Gebruik eerst Terugdraaien om het opnieuw toe te passen.',
    nothingToUndo: 'Daar valt niets meer terug te draaien.',
    damageSet: '{name}: {amount} schade, klaar om toe te passen',
    heldDamage: '{name}: {amount} schade, niet toegepast (spelerpersonage)',
    heldHealing: '{name}: {amount} genezing, niet toegepast (spelerpersonage)',
    leftOut: '{name} wordt overgeslagen bij Alles toepassen',
    resourceSpentUp: '{alias}: {cost} gebruikt. Nu {value} van {limit} gebruikt.',
    resourceSpentDown: '{alias} verlaagd met {cost}. Huidige waarde = {value}',
    notTriggered: '{alias}: {cost} gebruikt voor een gebied dat is verwijderd voordat het werd geactiveerd.',
    gaveBack: '{alias}: {cost} teruggegeven.',
    nothingToGiveBack: '{alias}: niets om terug te geven, want er is er geen meer gebruikt.',
    coneWidth: 'Kon de breedte van de kegel niet bepalen, dus wordt een kegel van 90° gebruikt.',
    coneFloat:
      'Een kegel begint bij de spreukwerper en kan niet zweven, dus wordt een kegel van 90° gebruikt. Gebruik --aoeType|5econe voor een D&D 5e-kegel.',
    playerColour: 'Kon de spelerskleur niet gebruiken voor {key}, dus wordt de standaardkleur gebruikt.',
    gridlessUnits:
      'Eenheden "u" op een kaart zonder raster: de straal wordt in pixels berekend en is waarschijnlijk veel kleiner dan verwacht.',
    moveFirst: 'Verplaats het besturingstoken van de AoE om het gebied te tekenen voordat je het activeert.',
  },
  errors: {
    gmOnly: 'Alleen de GM kan dat doen.',
    badSetting: '"{value}" is geen geldige waarde voor de instelling {key}.',
    badSettingHint: 'Open Instellingen en kies een waarde uit de lijst.',
    casterOnly: 'Alleen de GM en de speler die deze AoE heeft gemaakt, kunnen dat doen.',
    cardGone: 'Die kaart is te oud om te gebruiken. SmartAoE bewaart de resultaten van de laatste {count} kaarten.',
    undoFirst: 'De schade voor {name} is al toegepast. Draai die terug voordat je hem wijzigt.',
    damageNumber:
      '"{value}" is geen geheel getal. Typ de schade, een negatief getal om te genezen, of x om het doelwit over te slaan.',
    defaultRolls:
      'Standaardparameters kunnen geen inline worpen bevatten, omdat die maar één keer gegooid zouden worden. Schrijf de worp als <<8d6>> in plaats van [[8d6]].',
    noShape: 'Dat is geen vorm. Kies er een uit het vormenmenu.',
    imageShape: 'Alleen cirkels en vierkanten kunnen een afbeelding tonen. Laat --aoeImage weg bij andere vormen.',
    imageSource:
      'Roll20 kan die afbeelding niet gebruiken. --aoeImage heeft het adres nodig van een afbeelding in je Roll20-bibliotheek, dat begint met https://files.d20.io/images/.',
    saveType: 'Onbekende waarde voor --saveType. Gebruik dex, ref of other.',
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
    apiNoPlayer:
      'De AoE is niet gemaakt: geen enkele speler heeft het id "{id}" dat een andere Mod als --playerID meegaf. {sample} van CRL is leeg als de worp door een Mod is gedaan en niet door een speler.',
    alreadyPlaced: 'Deze knop is niet meer beschikbaar: de AoE van deze worp is al geplaatst.',
    once: '--once heeft een id nodig dat voor elke worp nieuw is, zoals {sample} van CRL 2.4.0 of nieuwer.',
    noOrigin:
      'Kon de spreukwerper niet vinden via --selectedID. Als er een personage-id is meegegeven, controleer dan op welke pagina het spelerslint staat.',
    manyTokens:
      '{name}: er staan {count} tokens op de pagina. Selecteer het token dat de spreuk werpt en probeer het opnieuw.',
    saveDC:
      '--dc is leeg, 0 of geen getal, dus de reddingsworp kan niet worden gegooid. Schrijf een getal, een som zoals 13+4, of de naam van een waarde op het blad van de spreukwerper, zoals --dc|spell_save_dc.',
    saveDCSheet:
      'Kon geen DC voor de reddingsworp lezen voor {caster}: "{name}" ontbreekt, is leeg of is 0 op het personageblad. Kies een spreukwerper met die waarde, of schrijf de DC als getal.',
    resourceMissing: 'Hulpbron "{name}" is niet gevonden.',
    resourceNotNumber: 'De huidige waarde van {name} is geen getal ({value}).',
    resourceLimit: 'De limiet voor {alias} ("{limit}") is niet gevonden of is geen getal{shown}.',
    resourceWrite:
      'Kon {alias} ("{name}") op het blad niet bijwerken, dus is de AoE niet gemaakt. Misschien laat het blad Mods dit niet wijzigen.',
    giveBackWrite: 'Kon {alias} ("{name}") niet teruggeven. Misschien laat het blad Mods dit niet wijzigen.',
    giveBackGone: 'Er is niets om terug te geven: het is al teruggegeven, of het bericht is te oud.',
    slotLevel: 'Schrijf --slot|{level} tot --slot|9 voor {name}, --slot|ask om gevraagd te worden, of --slot|none.',
    slotNotUsed: '{name} gebruikt hier geen spellslot. Gebruik --resource voor iets anders dat het kost.',
    slotGone: 'Die vraag is te oud, of het gebied is al geplaatst. Kies de spreuk opnieuw.',
    noTokenMod:
      '“Schade via TokenMod” staat aan, maar TokenMod is niet geïnstalleerd, dus SmartAoE past de schade zelf toe. Installeer TokenMod of zet de instelling uit.',
    tokenModSilent:
      'TokenMod antwoordde niet, dus SmartAoE heeft de schade zelf toegepast. Controleer of TokenMod draait, of zet “Schade via TokenMod” uit.',
    tokenModLoop:
      '{name} veranderde meer dan 10 keer in een minuut, dus misschien activeert een trigger zichzelf. SmartAoE heeft de laatste wijziging zonder TokenMod toegepast om dat te stoppen.',
    notEnoughUp: 'Niet genoeg {alias}! {alias} gebruikt = {current} van {limit}, kosten = {cost}',
    notEnoughDown: 'Niet genoeg {alias}! Huidige {alias} = {current}, kosten = {cost}',
    createFailed: 'Roll20 kon de AoE-tekening niet maken, dus is de AoE niet gemaakt.',
    offMap: 'Met de opgegeven --offset zou het besturingstoken buiten de kaart komen.',
    size: 'Schrijf --size als de volledige breedte van een cirkel of vierkant, bijvoorbeeld --size|5ft. Gebruik --radius voor andere vormen.',
    selfShape:
      'Alleen een zwevende cirkel of vierkant met een vaste straal kan --controlTokName|self gebruiken (bijvoorbeeld --aoeType|circle, float met --radius|15ft).',
    controlTokColor: '--controlTokColor heeft een van deze kleuren nodig: {colours}.',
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
    whisperAll: 'Onbekende waarde voor --whisperAll. Gebruik gm, caster of everyone.',
    damageTo: 'Onbekende waarde voor --damageTo. Gebruik npcs of everyone.',
    layer: 'Onbekende waarde voor --aoeLayer. Gebruik objects, token, gm, map of foreground.',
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
    editQuery: 'Schade voor {name} (x slaat het doelwit over)',
    held: 'Niet automatisch toegepast',
    editTitle: 'Wijzig de schade of sla dit doelwit over',
    resistance: 'weerstand',
    vulnerability: 'kwetsbaarheid',
    immunity: 'immuniteit',
    savePassed: 'reddingsworp gelukt',
    nothingSet:
      'Deze AoE heeft geen reddingsworp of schade, dus er is niets gegooid. Voeg ze toe met --dc, --saveFormula, --damageFormula1.',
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
        'Met `--autoApply|true` worden schade en markeringen meteen toegepast; gebruik anders Alles toepassen of de knoppen op de kaart. Klik op de schade van een doelwit om die te wijzigen of het doelwit over te slaan, en gebruik Terugdraaien om een resultaat ongedaan te maken.',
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
        'Spellslots: voeg `--slot|3` toe om een slot van dat niveau van het blad van de spreukwerper te gebruiken, of `--slot|ask` om gevraagd te worden. Zet de instelling Spellslots aan om elke spreuk in het menu te laten vragen. Cantrips, klasse-eigenschappen en Dragon’s Breath vragen nooit. Pact Magic-slots op het 2024-blad kunnen niet met `--slot` of `--resource` worden gebruikt: het blad geeft Mods er geen naam voor.',
        'Als je niets toevoegt, toont de resultatenkaart alleen wie zich in het gebied bevindt, met streepjes in plaats van worpen.',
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
      evasion: 'Stel in welke personages, tokens of tokenmarkeringen Evasion of Improved Evasion hebben (alleen GM).',
      removed: 'Toon de tokens die bij 0 HP zijn weggehaald, om ze te verwijderen of terug te halen (alleen GM).',
      help: 'Bouw deze Help-handout opnieuw op en fluister een link ernaar.',
      trigger:
        'Activeer de AoE van het geselecteerde besturingstoken (of van het token waarvan het id is opgegeven) op alles wat erbinnen valt. Een van de AoE-vakken selecteren werkt ook.',
      query:
        'Activeer alleen de AoE’s die het vak van een token overlappen, bijv. `!smartquery @{target|Choose a Target|token_id}` voor effecten aan het begin/einde van een beurt.',
      rotate: 'Verplaats de oorsprong van een kegel naar de volgende hoek of zijde van de spreukwerper.',
      remove: 'Verwijder alle AoE’s en besturingstokens die aan het geselecteerde token gekoppeld zijn.',
      clearCache:
        'Vergeet alle opgeslagen AoE-koppelingen in het spel (tokens en tekeningen blijven staan). Gebruik dit alleen als koppelingen beschadigd zijn.',
      apply: 'Wordt gebruikt door de knoppen op de resultatenkaart. Normaal typ je dit niet zelf.',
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
        size: {
          values:
            'volledige breedte van een cirkel of vierkant (5ft is één vak van 5 ft); --radius is de helft van de breedte',
          def: 'geen',
        },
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
        aoeLayer: {
          values: 'objects/token, gm, map of foreground (map omzeilt het laagprobleem van Jumpgate)',
          def: 'volgens de instelling',
        },
        ids: {
          values: 'token-id van de spreukwerper / id van de bedienende speler (voor aanroepen vanuit andere Mods)',
          def: 'selectie',
        },
        once: {
          values:
            'een id waarmee maar één AoE kan worden gemaakt, zodat alleen de eerste klik het effect plaatst als meerdere knoppen hetzelfde effect aanbieden; CRL geeft er een voor elke worp',
          def: 'geen',
        },
        controlTokName: {
          values: 'personage van wie het standaardtoken wordt gebruikt, of self',
          def: 'AoEControlToken',
        },
        controlTokSize: { values: 'grootte in vakken / kant van een token met meerdere kanten', def: '1 / standaard' },
        controlTokColor: {
          values:
            'kleur van het richtkruis van AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'volgens de instelling',
        },
        isDrawing: { values: 'tekeningvlag van het besturingstoken / tooltiptekst', def: 'false / geen' },
        aoeColor: { values: '#RRGGBBAA vulling / #RRGGBB omtrek, of player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'kleur van de rasterlijnen (alfa 00 verbergt) / omtrek zonder vulling',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'adres van een afbeelding in je Roll20-bibliotheek, die onder de wezens wordt getoond in plaats van de vakken (alleen cirkels en vierkanten)',
          def: 'geen',
        },
        fx: { values: 'Roll20-effect <type>-<kleur> op elk getroffen vak', def: 'geen' },
        sounds: { values: 'namen van jukeboxnummers', def: 'geen' },
        turnorder: { values: 'naam, waarde, formule, linked', def: 'linked' },
        dc: {
          values:
            'DC van de reddingsworp: een getal, een som zoals 13+4, of een waarde op het blad van de spreukwerper zoals spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'een reddingsworp op naam: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (blad Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (blad Pathfinder Community); pf2FORT, pf2REF, pf2WILL (blad Pathfinder Second Edition by Roll20). Of een eigen formule: <<…>> en a{…} gooien per doelwit, maar [[…]] wordt maar één keer gegooid, dus elk doelwit krijgt hetzelfde resultaat',
          def: 'geen',
        },
        noSave: {
          values:
            'geen reddingsworp (aangenomen als er geen --saveFormula is) / attribuutnaam, waarde om personages uit te sluiten',
          def: 'false / geen',
        },
        evasion: {
          values:
            'dex, ref of other: wat je eigen --saveFormula gooit / true of false: of Evasion telt, ongeacht de reddingsworp',
          def: 'volgens de reddingsworp / auto',
        },
        damageFormula: {
          values: 'getal of worp voor elk, tot 10 formules; negatief geneest; elke formule kan los gebruikt worden',
          def: 'geen',
        },
        damageType: { values: 'schadetype van elke formule', def: 'geen' },
        damageSaveRule: { values: 'bewerking bij een geslaagde reddingsworp', def: '*0.5' },
        bar: { values: 'balk(en) om te wijzigen, bijv. 3,1 / toepassen zonder de chatknoppen', def: '1 / false' },
        damageTo: {
          values:
            'npcs of everyone: van wie Alles toepassen en --autoApply de hitpoints aanpassen. Met npcs wacht de schade van een spelerpersonage op de eigen knop Toepassen',
          def: 'volgens de instelling',
        },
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
        slot: {
          values:
            'alleen met !smartaoe spell: het niveau van de spellslot die wordt gebruikt (3), ask om gevraagd te worden, of none. Wordt het gebied verwijderd voordat het is geactiveerd, dan krijg je de slot terug aangeboden',
          def: 'geen',
        },
        globalDamage: {
          values:
            'true: tel de Global Damage Modifiers op die zijn aangevinkt op het D&D 5e-blad (2014) van de spreukwerper, zoals Rage, elk met een eigen schadetype. Genezing blijft gelijk. Het 2024-blad heeft ze niet',
          def: 'false',
        },
        conditions: {
          values: 'markering(en) bij een mislukte / geslaagde reddingsworp (@# voegt een getal toe)',
          def: 'geen',
        },
        zeroHP: {
          values:
            'markering als de laatste balk 0 bereikt / het token bij 0 van het bord halen en de GM vragen het te verwijderen of terug te halen',
          def: 'geen / false',
        },
        casterCondition: { values: 'markering op de spreukwerper, of "markering, onFail"', def: 'geen' },
        cardText: { values: 'titel, ondertitels en beschrijving van de kaart (%br% = regeleinde)', def: 'SmartAoE' },
        hideNames: { values: 'doelwitten tonen als Doelwit_1, Doelwit_2…', def: 'false' },
        whisper: {
          values:
            'wie de hele kaart krijgt: gm (alleen de GM), true of caster (de speler van de spreukwerper), false of everyone / true fluistert alleen de resultaten naar de GM',
          def: 'volgens de instelling / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'zie README',
        },
      },
    },
    examples: {
      heading: 'Voorbeelden',
      oneTarget: 'Eén doelwit, zoals Inflict Wounds: een gebied van één vak',
      cube: 'Kubus van 20 ft die vrij zweeft',
      cone: '5e-kegel die rond de spreukwerper draait',
      fireball: 'Fireball: DEX-reddingsworp, halve schade, markering bij 0 HP',
      extraDamage:
        'Extra schade door eigenschappen, alles in één worp: een ademwapen van 1d10 met Brutal Strike, Frenzy en Rage',
      healing: 'Genezing zonder reddingsworp',
      sheetRoll:
        'Een schadeworp van het personageblad gebruiken (vereist de Mod Customizable Roll Listener): gooi op het blad en klik dan op de knop in de chat. Als meerdere tokens bij hetzelfde personage horen, selecteer dan eerst de spreukwerper',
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
      body: 'Mods kunnen reageren op tokenwijzigingen van SmartAoE met `SmartAoE.ObserveTokenChange(fn)` en de tags van de 0 HP-markeringen die het heeft gebruikt lezen met `SmartAoE.ZeroHPMarkers()`. HealthColors gebruikt ze allebei. Zet voor Mods die alleen naar TokenMod luisteren de instelling Schade via TokenMod aan. Triggers van ScriptCards hebben ook het attribuut `listen_to_tokenmod` met waarde `1` nodig op het personage `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Tips en bekende beperkingen',
      rows: [
        [
          'Verminderde schade',
          'Houd de muis boven de schade van een doelwit op de resultatenkaart om te zien wat die heeft veranderd, bijv. ‘32 vuur → 16 (weerstand) → 8 (reddingsworp gelukt)’.',
        ],
        [
          'Lagen in Jumpgate',
          'In Jumpgate kunnen de AoE-vakken tokens bedekken (een Roll20-probleem). Voer `!smartaoe set aoeLayer auto` uit, of voeg `--aoeLayer|map` toe. Het besturingstoken blijft bovenop liggen, zodat je het altijd kunt verplaatsen. Als een gebied op “Voorgrond” niet zichtbaar is, is het spel geopend in Legacy, dat die laag niet kan tekenen: kies “Kaart”.',
        ],
        [
          'Traag hertekenen',
          'Elk vak wordt opnieuw getekend telkens als het besturingstoken beweegt. Gaat dat traag op je computer, teken dan minder met `--outlineOnly|true` of `--aoeImage`. Wil je dat overal gebruiken, zet het dan in de instelling Standaardparameters.',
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
          'Gebruik de Mod Script Sandbox v1.5. Reddingsworpen, schadetype-attributen, `--ignore` en `--resource` lezen het 2024-blad; spellslots (`lvlN_slots_expended`) tellen op tot `lvlN_slots_total`. Magic Resistance komt van een eigenschap met die naam. Schade aan een balk die aan de hitpoints van het blad (`hp`) is gekoppeld, past ook het blad aan. Zijn de hitpoints nog nooit op het blad gewijzigd, dan past Roll20 alleen de balk aan: wijzig ze daar één keer.',
        ],
        [
          'Spelerpersonage of NPC?',
          'Met “Alleen NPC’s” gaat SmartAoE af op het blad. Een personage uit D&D of Pathfinder is een NPC als het blad op NPC staat, en op het 2024-blad ook als het een uitdagingsgraad heeft. Zegt het blad het niet, dan is een personage dat geen speler bestuurt een NPC.',
        ],
        [
          'Geen standaardtoken',
          'Het personage `AoEControlToken` heeft een standaardtoken nodig. Meldt een bericht dat het er geen heeft, verwijder of hernoem het personage dan en start de API-sandbox opnieuw: SmartAoE maakt een nieuw personage.',
        ],
        [
          'Verouderde koppelingen',
          'Als AoE’s niet meer met de kaart overeenkomen (bijv. na het kopiëren van pagina’s), voer dan `!smartclearcache` uit.',
        ],
        [
          'Afbeeldingen in chatknoppen',
          'Roll20 verwijdert de link van een chatknop als er in de opdracht een dubbele punt vóór de eerste `/`, `?` of `#` staat, waardoor klikken niets doet. Doet een knop met een afbeelding niets, laat dan `https://` weg: `--aoeImage|files.d20.io/images/…`.',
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

export default TRANSLATION;
