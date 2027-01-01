// Swedish text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-inställningar',
    spells: 'Besvärjelsemallar',
    spell: '{name}',
    macro: 'Makro för besvärjelsemallar',
    evasion: 'Evasion',
    removed: 'Tokens på 0 HP',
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
    applyAll: 'Tillämpa alla',
    apply: 'Tillämpa',
    undo: 'Ångra',
    undoAll: 'Ångra alla',
    delete: 'Ta bort',
    deleteAll: 'Ta bort alla',
    bringBack: 'Hämta tillbaka',
    bringAllBack: 'Hämta tillbaka alla',
    evasion: 'Evasion',
    giveBackSlot: 'Ge tillbaka platsen',
    giveBack: 'Ge tillbaka',
  },
  values: {
    on: 'På',
    off: 'Av',
    none: 'Inga',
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
    spellSlots: {
      label: 'Besvärjelseplatser',
      desc: 'Fråga vilken besvärjelseplats som ska förbrukas när en besvärjelse väljs i mallmenyn, och bocka av den på besvärjarens blad (D&D 5e-blad). ”Ingen plats” förbrukar inget. Ett skrivet kommando förbrukar bara en plats med --slot.',
    },
    showReadyMessage: {
      label: 'Visa startkortet vid laddning',
      desc: 'Viska ett litet kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
    },
    controlTokColor: {
      label: 'Kontrolltokens färg',
      desc: 'Färgen på SmartAoE:s egen kontrolltoken (hårkorset), så att den syns mot kartor och områden. Standard behåller bilden från rollpersonen AoEControlToken.',
      options: {
        default: 'Standard',
        red: 'Röd',
        blue: 'Blå',
        cyan: 'Cyan',
        green: 'Grön',
        yellow: 'Gul',
        orange: 'Orange',
        purple: 'Lila',
        pink: 'Rosa',
        white: 'Vit',
        black: 'Svart',
      },
    },
    aoeLayer: {
      label: 'AoE-lager',
      desc: 'Lagret som områdena ritas på. Automatiskt är kartlagret i Jumpgate-spel, så att rutorna inte täcker tokens, och tokenlagret i Legacy-spel. Förgrund (bara Jumpgate) ligger ovanför tokens. Roll20 tonar ner det för den som har en egen token under det.',
      options: {
        auto: 'Automatiskt',
        map: 'Karta',
        tokens: 'Tokens',
        foreground: 'Förgrund',
      },
    },
    resultsTo: {
      label: 'Resultat går till',
      desc: 'Vem som ser resultatkortet med räddningsslag, skada och Tillämpa-knappar. Välj ”Bara SL” för att hålla allt dolt för spelarna; de kan inte heller använda knapparna. --whisperAll väljer för en enskild AoE.',
      options: {
        everyone: 'Alla',
        caster: 'Besvärjarens spelare',
        gm: 'Bara SL',
      },
    },
    damageTo: {
      label: 'Tillämpa skada på',
      desc: 'Vems kroppspoäng Tillämpa alla och --autoApply ändrar, för både skada och läkning. Med ”Bara SLP” slår rollpersonerna fortfarande sina räddningsslag och får sina markörer, men deras skada väntar på sin egen Tillämpa-knapp, så att spelarna kan dra av den själva. --damageTo väljer för en enskild AoE.',
      options: {
        everyone: 'Alla',
        npcs: 'Bara SLP',
      },
    },
    useTokenMod: {
      label: 'Skada via TokenMod',
      desc: 'Ge skada, läkning och markörer med ett !token-mod-kommando, så att Mods som bara lyssnar på TokenMod ser dem, till exempel en change:graphic-utlösare i ScriptCards. Kräver Modden TokenMod. Låt det vara av om du inte behöver det.',
    },
    defaultParameters: {
      label: 'Standardparametrar',
      hint: 'skriv none för att rensa',
      desc: 'Parametrar som läggs till i alla besvärjelsemallar och alla knappar i formmenyn, till exempel --aoeLayer|map. De ersätter mallens egna; parametrar som du skriver i ett kommando ersätter dem.',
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
    unknown: 'Det finns ingen besvärjelsemall som heter "{name}". Öppna menyn med besvärjelsemallar för att se listan.',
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
  slots: {
    question: 'Besvärjelseplats för {name}',
    level: 'Nivå {level}',
    slots: 'Platser på nivå {level}',
    none: 'Ingen plats',
  },
  evasion: {
    evasion: 'Evasion',
    improved: 'Improved Evasion',
    none: 'Ingen',
    follow: 'Samma som rollpersonen',
    blocked: '{name} ej tillgänglig: {condition}',
    select: 'Markera en eller flera tokens och kör detta igen för att ange deras Evasion.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (denna token)',
    fromCharacter: '{name}: {value} (dess rollperson)',
    fromMarker: '{name}: {value} (dess markör)',
    character: 'Rollpersonens alla tokens',
    token: 'Bara de markerade tokens',
    marker: 'Tokenmarkörer',
    markerNote: 'En token med någon av dessa markörer har Evasion så länge markören sitter på den.',
    markerQuery: 'Tokenmarkörens namn',
    markerClear: 'Glöm {marker}',
    rules:
      'Det gäller för DEX-räddningsslag (D&D 5e) och Reflex-räddningsslag (Pathfinder 1e) mot en AoE som ger halv skada när slaget lyckas.',
    noMarker: 'Det finns ingen tokenmarkör som heter "{marker}" i det här spelet.',
    badCommand: 'Använd knapparna på Evasion-kortet för att ange vem som har Evasion.',
  },
  removed: {
    body: 'Dessa tokens har nått 0 HP. De ligger nu längst bak på kartlagret, och inget tas bort förrän du väljer.',
    all: 'Allihop',
    unnamed: 'Namnlös token',
    none: 'Inga tokens väntar på att tas bort.',
    notWaiting: 'De tokens väntar inte längre: de har redan tagits bort eller hämtats tillbaka.',
    deleted: 'Borttagna: {names}',
    restored: 'Hämtade tillbaka: {names}',
  },
  messages: {
    noForeground: 'Bara Jumpgate-spel har ett förgrundslager, så AoE ritas på kartlagret i stället.',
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
    undone: 'Ångrat för {name}',
    tokenGone: '{name} finns inte längre på kartan',
    alreadyApplied: 'Det har redan tillämpats. Använd Ångra först för att tillämpa det igen.',
    nothingToUndo: 'Det finns inget kvar att ångra där.',
    damageSet: '{name}: {amount} i skada, redo att tillämpas',
    heldDamage: '{name}: {amount} i skada, inte tillämpad (rollperson)',
    heldHealing: '{name}: {amount} i läkning, inte tillämpad (rollperson)',
    leftOut: '{name} hoppas över av Tillämpa alla',
    resourceSpentUp: '{alias}: {cost} använt. Nu {value} av {limit} använt.',
    resourceSpentDown: '{alias} minskat med {cost}. Nuvarande värde = {value}',
    notTriggered: '{alias}: {cost} använt för ett område som togs bort innan det utlöstes.',
    gaveBack: '{alias}: {cost} återlämnat.',
    nothingToGiveBack: '{alias}: inget att ge tillbaka, eftersom inget längre är använt.',
    coneWidth: 'Kunde inte räkna ut konens bredd, så en kon på 90° används.',
    coneFloat:
      'En kon börjar vid besvärjaren och kan inte vara flytande, så en kon på 90° används. Använd --aoeType|5econe för en D&D 5e-kon.',
    playerColour: 'Kunde inte använda spelarens färg för {key}, så standardfärgen används.',
    gridlessUnits:
      'Enheten "u" på en karta utan rutnät: radien räknas ut i pixlar och blir troligen mycket mindre än väntat.',
    moveFirst: 'Flytta AoE:ns kontrolltoken för att rita området innan du utlöser det.',
  },
  errors: {
    gmOnly: 'Bara SL kan göra det.',
    badSetting: '"{value}" är inte ett värde för inställningen {key}.',
    badSettingHint: 'Öppna Inställningar och välj ett värde i listan.',
    casterOnly: 'Bara SL och spelaren som skapade denna AoE kan göra det.',
    cardGone: 'Det kortet är för gammalt för att användas. SmartAoE sparar resultaten från de senaste {count} korten.',
    undoFirst: 'Skadan för {name} har redan tillämpats. Ångra den innan du ändrar den.',
    damageNumber:
      '"{value}" är inte ett heltal. Skriv skadan, ett negativt tal för att läka, eller x för att hoppa över målet.',
    defaultRolls:
      'Standardparametrar kan inte innehålla inline-slag, eftersom de bara skulle slås en gång. Skriv slaget som <<8d6>> i stället för [[8d6]].',
    noShape: 'Det är inte en form. Välj en i formmenyn.',
    imageShape: 'Bara cirklar och kvadrater kan visa en bild. Utelämna --aoeImage för andra former.',
    imageSource:
      'Roll20 kan inte använda den bilden. --aoeImage behöver adressen till en bild i ditt Roll20-bibliotek, som börjar med https://files.d20.io/images/.',
    saveType: 'Okänt värde för --saveType. Använd dex, ref eller other.',
    selectToken: 'Markera en token eller ange ett token-id för att fortsätta.',
    selectCaster: 'Markera besvärjarens token, eller ange dess id med --selectedID.',
    selectTokenToPing: 'Markera en token, eller ange dess token-id, för att pinga den.',
    selectTokenToRotate: 'Markera en token för att fortsätta.',
    selectControlToken: 'Markera en AoE-kontrolltoken (eller dess besvärjare) att utlösa, eller ange dess token-id.',
    notAnAoE: 'Den token är inte en del av en SmartAoE. Markera en AoE-kontrolltoken (eller dess besvärjare).',
    noToken: 'Det finns ingen token med id {id}.',
    noTokenMaybeDeleted: 'Det finns ingen token med id {id}. Den kan ha tagits bort, eller så är id:t fel.',
    apiNeedsIds: 'När SmartAoE anropas av en annan Mod måste den skicka både --selectedID och --playerID.',
    apiNoPlayer:
      'AoE:n skapades inte: ingen spelare har det id "{id}" som en annan Mod angav som --playerID. CRL:s {sample} är tom när slaget gjordes av en Mod och inte av en spelare.',
    alreadyPlaced: 'Den här knappen är inte längre tillgänglig: AoE:n från det här slaget har redan placerats.',
    once: '--once behöver ett id som är nytt för varje slag, till exempel {sample} från CRL 2.4.0 eller senare.',
    noOrigin:
      'Kunde inte hitta besvärjaren utifrån --selectedID. Om ett rollperson-id skickades, kontrollera vilken sida spelarbandet står på.',
    manyTokens: 'Det finns {count} tokens för {name} på sidan. Markera den som kastar besvärjelsen och försök igen.',
    saveDC:
      '--dc är tomt, 0 eller inte ett tal, så räddningsslaget kan inte slås. Skriv ett tal, en uträkning som 13+4, eller namnet på ett värde på besvärjarens blad, till exempel --dc|spell_save_dc.',
    saveDCSheet:
      'Kunde inte läsa räddningsslagets DC för {caster}: "{name}" saknas, är tomt eller 0 på karaktärsbladet. Välj en besvärjare som har värdet, eller skriv DC som ett tal.',
    resourceMissing: 'Resursen "{name}" hittades inte.',
    resourceNotNumber: 'Det nuvarande värdet för {name} är inte ett tal ({value}).',
    resourceLimit: 'Gränsen för {alias} ("{limit}") hittades inte eller är inte ett tal{shown}.',
    resourceWrite:
      'Kunde inte uppdatera {alias} ("{name}") på bladet, så AoE:n skapades inte. Bladet kanske inte låter Mods ändra det.',
    giveBackWrite: 'Kunde inte ge tillbaka {alias} ("{name}"). Bladet kanske inte låter Mods ändra det.',
    giveBackGone: 'Det finns inget att ge tillbaka: det är redan återlämnat, eller så är meddelandet för gammalt.',
    slotLevel: 'Skriv --slot|{level} till --slot|9 för {name}, --slot|ask för att bli tillfrågad, eller --slot|none.',
    slotNotUsed: '{name} använder ingen besvärjelseplats här. Använd --resource för annat som den kostar.',
    slotGone: 'Den frågan är för gammal, eller så har området redan placerats. Välj besvärjelsen igen.',
    noTokenMod:
      '”Skada via TokenMod” är på, men TokenMod är inte installerat, så SmartAoE ger skadan själv. Installera TokenMod eller stäng av inställningen.',
    tokenModSilent:
      'TokenMod svarade inte, så SmartAoE gav skadan själv. Kontrollera att TokenMod körs, eller stäng av ”Skada via TokenMod”.',
    tokenModLoop:
      '{name} ändrades mer än 10 gånger på en minut, så en utlösare kanske utlöser sig själv. SmartAoE gjorde den sista ändringen utan TokenMod för att stoppa det.',
    notEnoughUp: 'Inte tillräckligt med {alias}! {alias} använt = {current} av {limit}, kostnad = {cost}',
    notEnoughDown: 'Inte tillräckligt med {alias}! Nuvarande {alias} = {current}, kostnad = {cost}',
    createFailed: 'Roll20 kunde inte skapa AoE-ritningen, så AoE:n skapades inte.',
    offMap: 'Angiven --offset skulle placera kontrolltoken utanför kartan.',
    size: 'Skriv --size som hela bredden på en cirkel eller kvadrat, till exempel --size|5ft. Använd --radius för andra former.',
    selfShape:
      'Bara en flytande cirkel eller kvadrat med fast radie kan använda --controlTokName|self (till exempel --aoeType|circle, float med --radius|15ft).',
    controlTokColor: '--controlTokColor behöver en av de här färgerna: {colours}.',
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
    whisperAll: 'Okänt värde för --whisperAll. Använd gm, caster eller everyone.',
    damageTo: 'Okänt värde för --damageTo. Använd npcs eller everyone.',
    layer: 'Okänt värde för --aoeLayer. Använd objects, token, gm, map eller foreground.',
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
    editQuery: 'Skada för {name} (x hoppar över målet)',
    held: 'Tillämpas inte automatiskt',
    editTitle: 'Ändra skadan eller hoppa över målet',
    resistance: 'motstånd',
    vulnerability: 'sårbarhet',
    immunity: 'immunitet',
    savePassed: 'räddningsslag lyckades',
    nothingSet:
      'Denna AoE har varken räddningsslag eller skada, så inget slogs. Lägg till dem med --dc, --saveFormula, --damageFormula1.',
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
        'Med `--autoApply|true` ges skada och markörer direkt; annars används Tillämpa alla eller knapparna på kortet. Klicka på ett måls skada för att ändra den eller hoppa över målet, och använd Ångra för att ta tillbaka ett resultat.',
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
        'Besvärjelseplatser: lägg till `--slot|3` för att förbruka en plats på den nivån från besvärjarens blad, eller `--slot|ask` för att bli tillfrågad. Slå på inställningen Besvärjelseplatser så frågar varje besvärjelse i menyn. Cantrips, klassförmågor och Dragon’s Breath frågar aldrig. Pact Magic-platser på 2024-bladet kan inte förbrukas med `--slot` eller `--resource`: bladet ger inte Mods något namn för dem.',
        'Om inget läggs till visar resultatkortet bara vilka som är inom området, med streck i stället för slag.',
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
      evasion: 'Ange vilka rollpersoner, tokens eller tokenmarkörer som har Evasion eller Improved Evasion (bara SL).',
      removed:
        'Lista de tokens som plockats bort vid 0 HP, för att ta bort dem helt eller hämta tillbaka dem (bara SL).',
      help: 'Bygg om den här hjälp-handouten och viska en länk till den.',
      trigger:
        'Utlös AoE:n för den markerade kontrolltoken (eller den vars id anges) på allt som är innanför. Det går också att markera en av AoE:ns rutor.',
      query:
        'Utlös bara de AoE som överlappar en tokens ruta, t.ex. `!smartquery @{target|Choose a Target|token_id}` för effekter i början eller slutet av en tur.',
      rotate: 'Flytta en kons utgångspunkt till nästa hörn eller sida av besvärjaren.',
      remove: 'Ta bort alla AoE och kontrolltokens som är länkade till den markerade token.',
      clearCache:
        'Glöm alla sparade AoE-länkar i spelet (tokens och ritningar finns kvar). Använd bara om länkarna är trasiga.',
      apply: 'Används av resultatkortets knappar. Skrivs normalt inte för hand.',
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
        size: {
          values: 'hela bredden på en cirkel eller kvadrat (5ft är en ruta på 5 ft); --radius är halva bredden',
          def: 'ingen',
        },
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
        aoeLayer: {
          values: 'objects/token, gm, map eller foreground (map undviker lagerproblemet i Jumpgate)',
          def: 'från inställningen',
        },
        ids: {
          values: 'besvärjarens token-id / kontrollerande spelares id (för anrop från andra Mods)',
          def: 'markering',
        },
        once: {
          values:
            'ett id som bara en AoE kan skapas med, så att bara det första klicket placerar effekten när flera knappar erbjuder samma effekt; CRL ger ett för varje slag',
          def: 'ingen',
        },
        controlTokName: { values: 'rollperson vars standardtoken används, eller self', def: 'AoEControlToken' },
        controlTokSize: { values: 'storlek i rutor / sida av en token med flera sidor', def: '1 / standard' },
        controlTokColor: {
          values:
            'färg på hårkorset AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'från inställningen',
        },
        isDrawing: { values: 'ritningsflagga för kontrolltoken / verktygstipstext', def: 'false / ingen' },
        aoeColor: { values: '#RRGGBBAA fyllning / #RRGGBB kontur, eller player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'rutnätslinjens färg (alfa 00 döljer) / kontur utan fyllning', def: '#000000 / false' },
        aoeImage: {
          values:
            'adressen till en bild i ditt Roll20-bibliotek, som visas under varelserna i stället för rutorna (bara cirklar och kvadrater)',
          def: 'ingen',
        },
        fx: { values: 'Roll20-effekt <typ>-<färg> på varje påverkad ruta', def: 'ingen' },
        sounds: { values: 'namn på jukeboxspår', def: 'inga' },
        turnorder: { values: 'namn, värde, formel, linked', def: 'linked' },
        dc: {
          values:
            'räddningsslagets DC: ett tal, en uträkning som 13+4, eller ett värde på besvärjarens blad som spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'ett namngivet räddningsslag: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (bladet Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (bladet Pathfinder Community); pf2FORT, pf2REF, pf2WILL (bladet Pathfinder Second Edition by Roll20). Eller en egen formel: <<…>> och a{…} slås per mål, men [[…]] slås bara en gång, så alla mål får samma resultat',
          def: 'ingen',
        },
        noSave: {
          values:
            'inget räddningsslag (antas när --saveFormula saknas) / attributnamn, värde för att utesluta rollpersoner',
          def: 'false / ingen',
        },
        evasion: {
          values:
            'dex, ref eller other: vad en egen --saveFormula slår / true eller false: om Evasion räknas, oavsett räddningsslag',
          def: 'från räddningsslaget / auto',
        },
        damageFormula: {
          values: 'tal eller slag för varje, upp till 10 formler; negativt läker; var och en kan användas ensam',
          def: 'ingen',
        },
        damageType: { values: 'skadetyp för varje formel', def: 'ingen' },
        damageSaveRule: { values: 'operation vid lyckat räddningsslag', def: '*0.5' },
        bar: { values: 'mätare att ändra, t.ex. 3,1 / ge utan chattknapparna', def: '1 / false' },
        damageTo: {
          values:
            'npcs eller everyone: vems kroppspoäng Tillämpa alla och --autoApply ändrar. Med npcs väntar en rollpersons skada på sin egen Tillämpa-knapp',
          def: 'från inställningen',
        },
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
        slot: {
          values:
            'bara med !smartaoe spell: nivån på besvärjelseplatsen som förbrukas (3), ask för att bli tillfrågad, eller none. Om området tas bort innan det utlöses erbjuds du platsen tillbaka',
          def: 'ingen',
        },
        globalDamage: {
          values:
            'true: lägg till de Global Damage Modifiers som är ikryssade på besvärjarens D&D 5e-blad (2014), till exempel Rage, var och en med sin egen skadetyp. Läkning ändras inte. 2024-bladet har dem inte',
          def: 'false',
        },
        conditions: {
          values: 'markör(er) vid misslyckat / lyckat räddningsslag (@# lägger till ett tal)',
          def: 'ingen',
        },
        zeroHP: {
          values:
            'markör när sista mätaren når 0 / flytta token från brädet vid 0 och be SL ta bort den eller hämta tillbaka den',
          def: 'ingen / false',
        },
        casterCondition: { values: 'markör på besvärjaren, eller "markör, onFail"', def: 'ingen' },
        cardText: { values: 'kortets rubrik, underrubriker och beskrivning (%br% = radbrytning)', def: 'SmartAoE' },
        hideNames: { values: 'visa mål som Mål_1, Mål_2…', def: 'false' },
        whisper: {
          values:
            'vem som får hela kortet: gm (bara SL), true eller caster (besvärjarens spelare), false eller everyone / true viskar bara resultaten till SL',
          def: 'från inställningen / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'se README',
        },
      },
    },
    examples: {
      heading: 'Exempel',
      oneTarget: 'Ett enda mål, till exempel Inflict Wounds: ett område på en ruta',
      cube: 'Kub på 20 ft som flyter fritt',
      cone: '5e-kon som vrids runt besvärjaren',
      fireball: 'Fireball: DEX-räddningsslag, halv skada, markör vid 0 HP',
      extraDamage:
        'Extra skada från förmågor, allt i ett slag: ett andningsvapen på 1d10 med Brutal Strike, Frenzy och Rage',
      healing: 'Läkning utan räddningsslag',
      sheetRoll:
        'Använd ett skadeslag från karaktärsbladet (kräver Customizable Roll Listener-Moden): slå på bladet och klicka sedan på knappen i chatten. Om flera tokens delar rollpersonen, markera besvärjaren först',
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
      body: 'Mods kan reagera på SmartAoEs tokenändringar med `SmartAoE.ObserveTokenChange(fn)`, och läsa de 0 HP-markörer den har använt med `SmartAoE.ZeroHPMarkers()`. HealthColors använder båda. För Mods som bara lyssnar på TokenMod, slå på inställningen Skada via TokenMod. Utlösare i ScriptCards behöver också attributet `listen_to_tokenmod` med värdet `1` på karaktären `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Tips och kända begränsningar',
      rows: [
        [
          'Minskad skada',
          'Håll muspekaren över ett måls skada på resultatkortet för att se vad som ändrade den, t.ex. ”32 eld → 16 (motstånd) → 8 (räddningsslag lyckades)”.',
        ],
        [
          'Lager i Jumpgate',
          'I Jumpgate kan AoE-rutorna täcka tokens (ett problem i Roll20). Kör `!smartaoe set aoeLayer auto`, eller lägg till `--aoeLayer|map`. Kontrolltoken ligger alltid överst, så du kan alltid flytta den. Om ett område på ”Förgrund” inte syns är spelet öppet i Legacy, som inte kan rita det lagret: välj ”Karta”.',
        ],
        [
          'Långsam omritning',
          'Varje ruta ritas om varje gång kontrolltoken flyttas. Om det går långsamt på din dator kan du rita mindre med `--outlineOnly|true` eller `--aoeImage`. Lägg det i inställningen Standardparametrar för att använda det överallt.',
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
          'Använd Mod Script Sandbox v1.5. Räddningsslag, skadetypsattribut, `--ignore` och `--resource` läser 2024-bladet; besvärjelseplatser (`lvlN_slots_expended`) räknar upp till `lvlN_slots_total`. Magic Resistance kommer från en förmåga med det namnet. Skada på en mätare som är länkad till bladets kroppspoäng (`hp`) ändrar även bladet. Om kroppspoängen aldrig har ändrats på bladet ändrar Roll20 bara mätaren: ändra dem där en gång.',
        ],
        [
          'Rollperson eller SLP?',
          'Med ”Bara SLP” går SmartAoE efter bladet. En figur från D&D eller Pathfinder är en SLP när bladet är inställt på SLP, och på 2024-bladet även när den har en utmaningsgrad. Om bladet inte säger något är en figur som ingen spelare styr en SLP.',
        ],
        [
          'Ingen standardtoken',
          'Rollpersonen `AoEControlToken` behöver en standardtoken. Om ett meddelande säger att den saknas, ta bort rollpersonen eller byt namn på den och starta om API-sandlådan: SmartAoE skapar en ny.',
        ],
        [
          'Inaktuella länkar',
          'Om AoE slutar stämma med kartan (t.ex. efter att sidor har kopierats), kör `!smartclearcache`.',
        ],
        [
          'Bilder i chattknappar',
          'Roll20 tar bort länken från en chattknapp när ett kolon står före det första `/`, `?` eller `#` i dess kommando, så ett klick gör ingenting. Om en knapp med en bild inte gör något, utelämna `https://`: `--aoeImage|files.d20.io/images/…`.',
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

export default TRANSLATION;
