// Afrikaans text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-instellings',
    spells: 'Spreuksjablone',
    spell: '{name}',
    macro: 'Makro vir spreuksjablone',
    evasion: 'Evasion',
    removed: 'Tokens op 0 HP',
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
    applyAll: 'Dien alles toe',
    apply: 'Dien toe',
    undo: 'Ontdoen',
    undoAll: 'Ontdoen alles',
    delete: 'Vee uit',
    deleteAll: 'Vee almal uit',
    bringBack: 'Bring terug',
    bringAllBack: 'Bring almal terug',
    evasion: 'Evasion',
    giveBackSlot: 'Gee gleuf terug',
    giveBack: 'Gee terug',
  },
  values: {
    on: 'Aan',
    off: 'Af',
    none: 'Geen',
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
    spellSlots: {
      label: 'Towerspreukgleuwe',
      desc: 'Vra watter towerspreukgleuf om te bestee wanneer ’n towerspreuk uit die sjabloonkieslys gekies word, en merk dit op die towenaar se blad af (D&D 5e-blaaie). “Geen gleuf” bestee niks. ’n Getikte opdrag bestee net ’n gleuf met --slot.',
    },
    showReadyMessage: {
      label: 'Wys die gereed-boodskap by laai',
      desc: "Fluister die GM elke keer as die API-sandput begin 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies.",
    },
    controlTokColor: {
      label: 'Kleur van beheertoken',
      desc: 'Kleur van SmartAoE se eie beheertoken (die visier), sodat dit teen jou kaarte en areas uitstaan. Verstek behou die AoEControlToken-karakter se eie beeld.',
      options: {
        default: 'Verstek',
        red: 'Rooi',
        blue: 'Blou',
        cyan: 'Siaan',
        green: 'Groen',
        yellow: 'Geel',
        orange: 'Oranje',
        purple: 'Pers',
        pink: 'Pienk',
        white: 'Wit',
        black: 'Swart',
      },
    },
    aoeLayer: {
      label: 'AoE-laag',
      desc: 'Laag waarop die areas geteken word. Outomaties is die kaartlaag in Jumpgate-speletjies, sodat die blokkies nie tokens bedek nie, en die tokenlaag in Legacy-speletjies. Voorgrond (net Jumpgate) is bo die tokens. Roll20 verdof dit vir enigeen met hul eie token daaronder.',
      options: {
        auto: 'Outomaties',
        map: 'Kaart',
        tokens: 'Tokens',
        foreground: 'Voorgrond',
      },
    },
    resultsTo: {
      label: 'Resultate gaan na',
      desc: 'Wie die resultatekaart sien, met sy reddingsgooie, skade en Dien toe-knoppies. Kies “Net die GM” om alles daarvan vir die spelers weg te steek; hulle kan ook nie die knoppies gebruik nie. --whisperAll kies vir een AoE.',
      options: {
        everyone: 'Almal',
        caster: 'Die towenaar se speler',
        gm: 'Net die GM',
      },
    },
    damageTo: {
      label: 'Dien skade toe aan',
      desc: 'Wie se trefpunte Dien alles toe en --autoApply verander, vir skade en genesing. Met “Net NPC’s” gooi spelerkarakters steeds hul reddingsgooie en kry hul merkers, maar hul skade wag vir sy eie Dien toe-knoppie, sodat spelers dit self kan aftrek. --damageTo kies vir een AoE.',
      options: {
        everyone: 'Almal',
        npcs: 'Net NPC’s',
      },
    },
    useTokenMod: {
      label: 'Skade deur TokenMod',
      desc: 'Pas skade, genesing en merkers met ’n !token-mod-opdrag toe, sodat Mods wat net na TokenMod luister dit sien, soos ’n ScriptCards change:graphic-sneller. Benodig die TokenMod-Mod. Laat dit af as jy dit nie nodig het nie.',
    },
    defaultParameters: {
      label: 'Verstekparameters',
      hint: 'tik none om dit skoon te maak',
      desc: "Parameters wat by elke spreuksjabloon en elke knoppie van die vormkieslys gevoeg word, soos --aoeLayer|map. Hulle vervang die sjabloon se eie; parameters wat jy in 'n opdrag tik, vervang weer hulle.",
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
  slots: {
    question: 'Towerspreukgleuf vir {name}',
    level: 'Vlak {level}',
    slots: 'Vlak {level}-gleuwe',
    none: 'Geen gleuf',
  },
  evasion: {
    evasion: 'Evasion',
    improved: 'Improved Evasion',
    none: 'Geen',
    follow: 'Dieselfde as die karakter',
    blocked: '{name} nie beskikbaar nie: {condition}',
    select: 'Kies een of meer tokens en voer dit weer uit om hulle Evasion te stel.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (hierdie token)',
    fromCharacter: '{name}: {value} (sy karakter)',
    fromMarker: '{name}: {value} (sy merker)',
    character: 'Elke token van die karakter',
    token: 'Net die gekose tokens',
    marker: 'Tokenmerkers',
    markerNote: "'n Token met een van hierdie merkers het Evasion solank die merker daarop is.",
    markerQuery: 'Naam van die tokenmerker',
    markerClear: 'Vergeet {marker}',
    rules:
      "Dit tel vir DEX-reddingsgooie (D&D 5e) en Reflex-reddingsgooie (Pathfinder 1e) teen 'n AoE wat by sukses halwe skade doen.",
    noMarker: 'Daar is geen tokenmerker met die naam "{marker}" in hierdie speletjie nie.',
    badCommand: 'Gebruik die knoppies op die Evasion-kaart om te stel wie Evasion het.',
  },
  removed: {
    body: 'Hierdie tokens het 0 HP bereik. Hulle is nou heel agter op die kaartlaag, en niks word uitgevee voordat jy kies nie.',
    all: 'Almal',
    unnamed: 'Naamlose token',
    none: 'Geen tokens wag om uitgevee te word nie.',
    notWaiting: 'Daardie tokens wag nie meer nie: hulle is reeds uitgevee of teruggebring.',
    deleted: 'Uitgevee: {names}',
    restored: 'Teruggebring: {names}',
  },
  messages: {
    noForeground: 'Net Jumpgate-speletjies het ’n voorgrondlaag, so AoE’s word eerder op die kaartlaag geteken.',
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
    undone: 'Ontdoen vir {name}',
    tokenGone: '{name} is nie meer op die kaart nie',
    alreadyApplied: 'Dit is reeds toegedien. Gebruik eers Ontdoen om dit weer toe te dien.',
    nothingToUndo: 'Daar is niks meer om daar te ontdoen nie.',
    damageSet: '{name}: {amount} skade, gereed om toe te dien',
    heldDamage: '{name}: {amount} skade, nie toegedien nie (spelerkarakter)',
    heldHealing: '{name}: {amount} genesing, nie toegedien nie (spelerkarakter)',
    leftOut: '{name} word by Dien alles toe uitgelaat',
    resourceSpentUp: '{alias}: {cost} gebruik. Nou {value} van {limit} gebruik.',
    resourceSpentDown: '{alias} met {cost} verminder. Huidige waarde = {value}',
    notTriggered: '{alias}: {cost} gebruik vir ’n area wat verwyder is voordat dit geaktiveer is.',
    gaveBack: '{alias}: {cost} teruggegee.',
    nothingToGiveBack: '{alias}: niks om terug te gee nie, want niks is meer gebruik nie.',
    coneWidth: "Kon nie die keël se breedte uitwerk nie, dus word 'n 90°-keël gebruik.",
    coneFloat:
      "'n Keël begin by die towenaar en kan nie sweef nie, dus word 'n 90°-keël gebruik. Vir 'n D&D 5e-keël, gebruik --aoeType|5econe.",
    playerColour: 'Kon nie die speler se kleur vir {key} gebruik nie, dus word die verstekkleur gebruik.',
    gridlessUnits:
      'Eenhede "u" op \'n kaart sonder rooster: die radius word in pieksels uitgewerk en sal waarskynlik baie kleiner as verwag wees.',
    moveFirst: 'Skuif die AoE se beheertoken om die area te teken voordat jy dit aktiveer.',
  },
  errors: {
    gmOnly: 'Net die GM kan dit doen.',
    badSetting: '"{value}" is nie \'n waarde vir die instelling {key} nie.',
    badSettingHint: "Maak Instellings oop en kies 'n waarde uit die lys.",
    casterOnly: 'Net die GM en die speler wat hierdie AoE gemaak het, kan dit doen.',
    cardGone: 'Daardie kaart is te oud om te gebruik. SmartAoE hou die resultate van die laaste {count} kaarte.',
    undoFirst: 'Die skade vir {name} is reeds toegedien. Ontdoen dit voordat jy dit verander.',
    damageNumber:
      '"{value}" is nie \'n heelgetal nie. Tik die skade, \'n negatiewe getal om te genees, of x om die teiken uit te laat.',
    defaultRolls:
      'Verstekparameters kan nie inlyn-gooie bevat nie, want hulle sou net een keer gegooi word. Skryf die gooi as <<8d6>> in plaas van [[8d6]].',
    noShape: "Dit is nie 'n vorm nie. Kies een uit die vormkieslys.",
    imageShape: "Net sirkels en vierkante kan 'n prent wys. Laat --aoeImage uit by ander vorms.",
    imageSource:
      "Roll20 kan nie daardie prent gebruik nie. --aoeImage het die adres van 'n prent in jou Roll20-biblioteek nodig, wat met https://files.d20.io/images/ begin.",
    saveType: 'Onbekende --saveType-waarde. Gebruik dex, ref of other.',
    selectToken: "Kies 'n token of gee 'n token-id om voort te gaan.",
    selectCaster: 'Kies die towenaar se token, of gee sy id met --selectedID.',
    selectTokenToPing: "Kies 'n token, of gee sy token-id, om dit te ping.",
    selectTokenToRotate: "Kies 'n token om voort te gaan.",
    selectControlToken: "Kies 'n AoE-beheertoken (of sy towenaar) om te aktiveer, of gee sy token-id.",
    notAnAoE: "Daardie token is nie deel van 'n SmartAoE nie. Kies 'n AoE-beheertoken (of sy towenaar).",
    noToken: 'Daar is geen token met die id {id} nie.',
    noTokenMaybeDeleted: 'Daar is geen token met die id {id} nie. Dit is dalk uitgevee, of die id is verkeerd.',
    apiNeedsIds: "Wanneer SmartAoE deur 'n ander Mod geroep word, moet dit beide --selectedID en --playerID deurgee.",
    apiNoPlayer:
      "Die AoE is nie gemaak nie: geen speler het die id \"{id}\" wat 'n ander Mod as --playerID gegee het nie. CRL se {sample} is leeg wanneer die gooi deur 'n Mod gemaak is en nie deur 'n speler nie.",
    alreadyPlaced: 'Hierdie knoppie is nie meer beskikbaar nie: die AoE van hierdie gooi is reeds geplaas.',
    once: "--once het 'n id nodig wat vir elke gooi nuut is, soos {sample} van CRL 2.4.0 of later.",
    noOrigin:
      "Kon nie die towenaar vanaf --selectedID vind nie. As 'n karakter-id deurgegee is, kyk op watter bladsy die spelerlint is.",
    manyTokens:
      '{name}: daar is {count} tokens op die bladsy. Kies die een wat die towerspreuk uitvoer en probeer dan weer.',
    saveDC:
      "--dc is leeg, 0 of nie 'n getal nie, dus kan die reddingsgooi nie gegooi word nie. Skryf 'n getal, 'n som soos 13+4, of die naam van 'n waarde op die towenaar se blad, soos --dc|spell_save_dc.",
    saveDCSheet:
      "Kon nie 'n reddingsgooi-DC vir {caster} lees nie: \"{name}\" ontbreek, is leeg of is 0 op sy karakterblad. Kies 'n towenaar met daardie waarde, of skryf die DC as 'n getal.",
    resourceMissing: 'Hulpbron "{name}" is nie gevind nie.',
    resourceNotNumber: "Die huidige waarde van {name} is nie 'n getal nie ({value}).",
    resourceLimit: 'Die limiet vir {alias} ("{limit}") is nie gevind nie of is nie \'n getal nie{shown}.',
    resourceWrite:
      'Kon nie {alias} ("{name}") op die blad bywerk nie, dus is die AoE nie gemaak nie. Die blad laat Mods dalk nie toe om dit te verander nie.',
    giveBackWrite: 'Kon nie {alias} ("{name}") teruggee nie. Die blad laat dalk nie toe dat Mods dit verander nie.',
    giveBackGone: 'Daar is niks om terug te gee nie: dit is reeds teruggegee, of die boodskap is te oud.',
    slotLevel: 'Skryf --slot|{level} tot --slot|9 vir {name}, --slot|ask om gevra te word, of --slot|none.',
    slotNotUsed: '{name} gebruik nie hier ’n towerspreukgleuf nie. Gebruik --resource vir enigiets anders wat dit kos.',
    slotGone: 'Daardie vraag is te oud, of die area is reeds geplaas. Kies die towerspreuk weer.',
    noTokenMod:
      '“Skade deur TokenMod” is aan, maar TokenMod is nie geïnstalleer nie, dus pas SmartAoE self die skade toe. Installeer TokenMod, of skakel die instelling af.',
    tokenModSilent:
      'TokenMod het nie geantwoord nie, dus het SmartAoE self die skade toegepas. Kyk of TokenMod loop, of skakel “Skade deur TokenMod” af.',
    tokenModLoop:
      '{name} het meer as 10 keer in ’n minuut verander, so ’n sneller aktiveer homself dalk. SmartAoE het die laaste verandering sonder TokenMod toegepas om dit te stop.',
    notEnoughUp: 'Nie genoeg {alias} nie! {alias} gebruik = {current} van {limit}, koste = {cost}',
    notEnoughDown: 'Nie genoeg {alias} nie! Huidige {alias} = {current}, koste = {cost}',
    createFailed: 'Roll20 kon nie die AoE-tekening maak nie, dus is die AoE nie gemaak nie.',
    offMap: 'Die gegewe --offset sou die beheertoken van die kaart af sit.',
    size: 'Skryf --size as die volle breedte van ’n sirkel of vierkant, byvoorbeeld --size|5ft. Gebruik --radius vir ander vorms.',
    selfShape:
      "Net 'n swewende sirkel of vierkant met 'n vaste radius kan --controlTokName|self gebruik (byvoorbeeld --aoeType|circle, float met --radius|15ft).",
    controlTokColor: '--controlTokColor benodig een van hierdie kleure: {colours}.',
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
    whisperAll: 'Onbekende --whisperAll-waarde. Gebruik gm, caster of everyone.',
    damageTo: 'Onbekende --damageTo-waarde. Gebruik npcs of everyone.',
    layer: 'Onbekende --aoeLayer-waarde. Gebruik objects, token, gm, map of foreground.',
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
    editQuery: 'Skade vir {name} (x laat die teiken uit)',
    held: 'Nie outomaties toegedien nie',
    editTitle: 'Verander die skade of laat hierdie teiken uit',
    resistance: 'weerstand',
    vulnerability: 'kwesbaarheid',
    immunity: 'immuniteit',
    savePassed: 'reddingsgooi geslaag',
    nothingSet:
      'Hierdie AoE het geen reddingsgooi of skade nie, so niks is gegooi nie. Voeg dit by met --dc, --saveFormula, --damageFormula1.',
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
        "Met `--autoApply|true` word skade en merkers dadelik toegedien; gebruik andersins Dien alles toe of die knoppies op die kaart. Klik op 'n teiken se skade om dit te verander of die teiken uit te laat, en gebruik Ontdoen om 'n resultaat terug te trek.",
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
        'Towerspreukgleuwe: voeg `--slot|3` by om ’n gleuf van daardie vlak van die towenaar se blad te bestee, of `--slot|ask` om gevra te word. Skakel die instelling Towerspreukgleuwe aan sodat elke towerspreuk in die kieslys vra. Cantrips, klaskenmerke en Dragon’s Breath vra nooit. Pact Magic-gleuwe op die 2024-blad kan nie met `--slot` of `--resource` bestee word nie: die blad gee Mods geen naam daarvoor nie.',
        'As niks bygevoeg is nie, wys die uitslagkaart net wie binne die gebied is, met strepies in plaas van gooie.',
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
      evasion: 'Stel watter karakters, tokens of tokenmerkers Evasion of Improved Evasion het (net die GM).',
      removed: 'Lys die tokens wat by 0 HP verwyder is, om hulle uit te vee of terug te bring (net die GM).',
      help: "Herbou hierdie hulp-uitdeelstuk en fluister 'n skakel daarna.",
      trigger:
        'Aktiveer die gekose beheertoken se AoE (of die een waarvan die id gegee is) op alles daarbinne. Om een van die AoE-blokkies te kies, werk ook.',
      query:
        "Aktiveer net die AoE's wat 'n token se blokkie oorvleuel, bv. `!smartquery @{target|Choose a Target|token_id}` vir effekte aan die begin of einde van 'n beurt.",
      rotate: "Skuif 'n keël se oorsprong na die volgende hoek of kant van die towenaar.",
      remove: "Verwyder alle AoE's en beheertokens wat aan die gekose token gekoppel is.",
      clearCache:
        'Vergeet elke gestoorde AoE-skakel in die speletjie (tokens en tekeninge bly). Gebruik net as skakels korrup is.',
      apply: 'Word deur die resultatekaart se knoppies gebruik. Word gewoonlik nie met die hand getik nie.',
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
        size: {
          values:
            'volle breedte van ’n sirkel of vierkant (5ft is een blokkie van 5 ft); --radius is die helfte van die breedte',
          def: 'geen',
        },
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
        aoeLayer: {
          values: 'objects/token, gm, map of foreground (map vermy die Jumpgate-laagprobleem)',
          def: 'volgens die instelling',
        },
        ids: { values: 'towenaar se token-id / beherende speler se id (vir roepe vanaf ander Mods)', def: 'keuse' },
        once: {
          values:
            '’n id waarmee net een AoE gemaak kan word, sodat net die eerste klik die effek plaas wanneer verskeie knoppies dieselfde effek aanbied; CRL gee een vir elke gooi',
          def: 'geen',
        },
        controlTokName: { values: 'karakter wie se verstek-token gebruik word, of self', def: 'AoEControlToken' },
        controlTokSize: { values: "grootte in blokkies / kant van 'n veelkantige token", def: '1 / verstek' },
        controlTokColor: {
          values:
            'kleur van die AoEControlToken-visier: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'volgens die instelling',
        },
        isDrawing: { values: 'tekenvlag van die beheertoken / wenkteks', def: 'false / geen' },
        aoeColor: { values: '#RRGGBBAA vulling / #RRGGBB buitelyn, of player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'roosterlynkleur (alfa 00 versteek) / buitelyn sonder vulling', def: '#000000 / false' },
        aoeImage: {
          values:
            "adres van 'n prent in jou Roll20-biblioteek, wat onder die wesens gewys word in plaas van die blokkies (net sirkels en vierkante)",
          def: 'geen',
        },
        fx: { values: 'Roll20-effek <tipe>-<kleur> op elke geraakte blokkie', def: 'geen' },
        sounds: { values: 'jukeboks-snitname', def: 'geen' },
        turnorder: { values: 'naam, waarde, formule, linked', def: 'linked' },
        dc: {
          values:
            "reddingsgooi-DC: 'n getal, 'n som soos 13+4, of 'n waarde op die towenaar se blad soos spell_save_dc",
          def: '0',
        },
        saveFormula: {
          values:
            "'n reddingsgooi op naam: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (Pathfinder by Roll20-blad); pfcFORT, pfcREF, pfcWILL (Pathfinder Community-blad); pf2FORT, pf2REF, pf2WILL (Pathfinder Second Edition by Roll20-blad). Of 'n formule van jou eie: <<…>> en a{…} gooi per teiken, maar [[…]] word net een keer gegooi, so elke teiken kry dieselfde uitslag",
          def: 'geen',
        },
        noSave: {
          values:
            'geen reddingsgooi nie (aanvaar as daar geen --saveFormula is nie) / attrName, value om karakters uit te laat',
          def: 'false / geen',
        },
        evasion: {
          values:
            'dex, ref of other: wat jou eie --saveFormula gooi / true of false: of Evasion tel, ongeag die reddingsgooi',
          def: 'volgens die reddingsgooi / auto',
        },
        damageFormula: {
          values: 'getal of gooi elk, tot 10 formules; negatief genees; enige een kan alleen gebruik word',
          def: 'geen',
        },
        damageType: { values: 'skadetipe van elke formule', def: 'geen' },
        damageSaveRule: { values: "bewerking by 'n geslaagde reddingsgooi", def: '*0.5' },
        bar: { values: 'balk(e) om te verander, bv. 3,1 / dien toe sonder die kletsknoppies', def: '1 / false' },
        damageTo: {
          values:
            'npcs of everyone: wie se trefpunte Dien alles toe en --autoApply verander. Met npcs wag ’n spelerkarakter se skade vir sy eie Dien toe-knoppie',
          def: 'volgens die instelling',
        },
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
        slot: {
          values:
            'net met !smartaoe spell: die vlak van die towerspreukgleuf om te bestee (3), ask om gevra te word, of none. As die area verwyder word voordat dit geaktiveer is, word die gleuf vir jou terug aangebied',
          def: 'geen',
        },
        globalDamage: {
          values:
            'true: tel die Global Damage Modifiers by wat op die towenaar se D&D 5e (2014)-blad gemerk is, soos Rage, elk met sy eie skadetipe. Genesing bly soos dit is. Die 2024-blad het dit nie',
          def: 'false',
        },
        conditions: { values: "merker(s) by 'n gedruipte / geslaagde reddingsgooi (@# voeg 'n getal by)", def: 'geen' },
        zeroHP: {
          values:
            'merker wanneer die laaste balk 0 bereik / haal die token by 0 van die bord af en vra die GM om dit uit te vee of terug te bring',
          def: 'geen / false',
        },
        casterCondition: { values: 'merker op die towenaar, of "merker, onFail"', def: 'geen' },
        cardText: { values: 'kaarttitel, subtitels en beskrywing (%br% = reëlbreuk)', def: 'SmartAoE' },
        hideNames: { values: 'wys teikens as Teiken_1, Teiken_2…', def: 'false' },
        whisper: {
          values:
            'wie die hele kaart kry: gm (net die GM), true of caster (die towenaar se speler), false of everyone / true fluister net die resultate vir die GM',
          def: 'volgens die instelling / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'sien README',
        },
      },
    },
    examples: {
      heading: 'Voorbeelde',
      oneTarget: 'Een teiken, soos Inflict Wounds: ’n area van een blokkie',
      cube: '20 ft kubus wat vrylik sweef',
      cone: '5e-keël wat om die towenaar draai',
      fireball: 'Fireball: DEX-reddingsgooi, halwe skade, 0 HP-merker',
      extraDamage:
        "Ekstra skade van vermoëns, alles in een gooi: 'n asemwapen van 1d10 met Brutal Strike, Frenzy en Rage",
      healing: 'Genesing sonder reddingsgooi',
      sheetRoll:
        "Gebruik 'n skadegooi wat op die karakterblad gemaak is (benodig die Customizable Roll Listener-Mod): gooi op die blad en klik dan die knoppie in die klets. As verskeie tokens dieselfde karakter deel, kies eers die towenaar",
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
      body: 'Mods kan op SmartAoE se tokenveranderinge reageer met `SmartAoE.ObserveTokenChange(fn)`, en die 0 HP-merkers wat dit gebruik het, lees met `SmartAoE.ZeroHPMarkers()`. HealthColors gebruik albei. Vir Mods wat net na TokenMod luister, skakel die instelling Skade deur TokenMod aan. ScriptCards-snellers benodig ook die eienskap `listen_to_tokenmod` met waarde `1` op die karakter `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Wenke en bekende beperkings',
      rows: [
        [
          'Verminderde skade',
          'Beweeg die muis oor ’n teiken se skade op die resultaatkaart om te sien wat dit verander het, bv. “32 vuur → 16 (weerstand) → 8 (reddingsgooi geslaag)”.',
        ],
        [
          'Lae in Jumpgate',
          "In Jumpgate kan die AoE-blokkies tokens bedek ('n Roll20-probleem). Voer `!smartaoe set aoeLayer auto` uit, of voeg `--aoeLayer|map` by. Die beheertoken bly bo-op, sodat jy dit altyd kan skuif. As ’n area op “Voorgrond” nie wys nie, is die speletjie in Legacy oop, wat nie daardie laag kan teken nie: kies “Kaart”.",
        ],
        [
          'Stadige hertekening',
          'Elke blokkie word oorgeteken elke keer as die beheertoken skuif. As dit op jou rekenaar stadig is, teken minder met `--outlineOnly|true` of `--aoeImage`. Om dit oral te gebruik, sit dit in die Verstekparameters-instelling.',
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
          "Gebruik die Mod Script Sandbox v1.5. Reddingsgooie, skadetipe-eienskappe, `--ignore` en `--resource` lees die 2024-blad; towerspreukgleuwe (`lvlN_slots_expended`) tel op tot `lvlN_slots_total`. Magic Resistance kom van 'n vermoë met daardie naam. Skade aan ’n balk wat aan die karakterblad se trefpunte (`hp`) gekoppel is, verander ook die blad. As die trefpunte nog nooit op die blad verander is nie, verander Roll20 net die balk: verander hulle een keer daar.",
        ],
        [
          'Spelerkarakter of NPC?',
          'Met “Net NPC’s” volg SmartAoE die karakterblad. ’n D&D- of Pathfinder-karakter is ’n NPC wanneer sy blad op NPC gestel is, en op die 2024-blad ook wanneer dit ’n uitdagingsgradering het. As die blad dit nie sê nie, is ’n karakter wat geen speler beheer nie ’n NPC.',
        ],
        [
          'Geen verstek-token nie',
          "Die karakter `AoEControlToken` het 'n verstek-token nodig. As 'n boodskap sê dat dit nie een het nie, vee die karakter uit of hernoem dit en herbegin die API-sandput: SmartAoE maak 'n nuwe een.",
        ],
        [
          'Verouderde skakels',
          "As AoE's nie meer by die kaart pas nie (bv. ná die kopieer van bladsye), voer `!smartclearcache` uit.",
        ],
        [
          'Prente in kletsknoppies',
          "Roll20 verwyder die skakel van 'n kletsknoppie wanneer daar 'n dubbelpunt voor enige `/`, `?` of `#` in sy opdrag staan, sodat niks gebeur as jy daarop klik nie. As 'n knoppie met 'n prent niks doen nie, laat die `https://` weg: `--aoeImage|files.d20.io/images/…`.",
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

export default TRANSLATION;
