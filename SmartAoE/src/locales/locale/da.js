// Danish text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-indstillinger',
    spells: 'Besværgelsesskabeloner',
    spell: '{name}',
    macro: 'Makro til besværgelsesskabeloner',
    evasion: 'Evasion',
    removed: 'Tokens på 0 HP',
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
    applyAll: 'Anvend alle',
    apply: 'Anvend',
    undo: 'Fortryd',
    undoAll: 'Fortryd alle',
    delete: 'Slet',
    deleteAll: 'Slet alle',
    bringBack: 'Hent tilbage',
    bringAllBack: 'Hent alle tilbage',
    evasion: 'Evasion',
    giveBackSlot: 'Giv pladsen tilbage',
    giveBack: 'Giv tilbage',
  },
  values: {
    on: 'Til',
    off: 'Fra',
    none: 'Ingen',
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
    spellSlots: {
      label: 'Besværgelsespladser',
      desc: 'Spørg, hvilken besværgelsesplads der skal bruges, når en besværgelse vælges i skabelonmenuen, og streg den af på besværgerens ark (D&D 5e-ark). “Ingen plads” bruger intet. En skrevet kommando bruger kun en plads med --slot.',
    },
    showReadyMessage: {
      label: 'Vis klar-beskeden ved start',
      desc: 'Hvisk et lille kort med knapperne Menu, Hjælp og Indstillinger til GM, hver gang API-sandkassen starter.',
    },
    controlTokColor: {
      label: 'Kontroltokenens farve',
      desc: 'Farven på SmartAoE’s egen kontroltoken (sigtekornet), så den kan ses på dine kort og områder. Standard beholder figuren AoEControlTokens eget billede.',
      options: {
        default: 'Standard',
        red: 'Rød',
        blue: 'Blå',
        cyan: 'Cyan',
        green: 'Grøn',
        yellow: 'Gul',
        orange: 'Orange',
        purple: 'Lilla',
        pink: 'Lyserød',
        white: 'Hvid',
        black: 'Sort',
      },
    },
    aoeLayer: {
      label: 'AoE-lag',
      desc: 'Laget, områderne tegnes på. Automatisk er kortlaget i Jumpgate-spil, så felterne ikke dækker tokens, og tokenlaget i Legacy-spil. Forgrund (kun Jumpgate) ligger over tokens. Roll20 gør det svagere for alle, der har deres eget token under det.',
      options: {
        auto: 'Automatisk',
        map: 'Kort',
        tokens: 'Tokens',
        foreground: 'Forgrund',
      },
    },
    resultsTo: {
      label: 'Resultater sendes til',
      desc: 'Hvem der ser resultatkortet med redningskast, skade og Anvend-knapper. Vælg »Kun GM« for at holde det hele skjult for spillerne; de kan heller ikke bruge knapperne. --whisperAll vælger for en enkelt AoE.',
      options: {
        everyone: 'Alle',
        caster: 'Besværgerens spiller',
        gm: 'Kun GM',
      },
    },
    damageTo: {
      label: 'Anvend skade på',
      desc: 'Hvis hit points Anvend alle og --autoApply ændrer, ved både skade og helbredelse. Med “Kun NPC’er” slår spillerkarakterer stadig deres redningsslag og får deres markører, men deres skade venter på sin egen Anvend-knap, så spillerne selv kan trække den fra. --damageTo vælger for en enkelt AoE.',
      options: {
        everyone: 'Alle',
        npcs: 'Kun NPC’er',
      },
    },
    useTokenMod: {
      label: 'Skade gennem TokenMod',
      desc: 'Giv skade, helbredelse og markører med en !token-mod-kommando, så Mods, der kun lytter til TokenMod, ser dem, f.eks. en change:graphic-udløser i ScriptCards. Kræver Mod’en TokenMod. Lad den være slået fra, hvis du ikke har brug for den.',
    },
    defaultParameters: {
      label: 'Standardparametre',
      hint: 'skriv none for at rydde',
      desc: 'Parametre, der føjes til alle besværgelsesskabeloner og alle knapper i formmenuen, for eksempel --aoeLayer|map. De erstatter skabelonens egne; parametre, du skriver i en kommando, erstatter dem.',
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
  slots: {
    question: 'Besværgelsesplads til {name}',
    level: 'Niveau {level}',
    slots: 'Niveau {level}-pladser',
    none: 'Ingen plads',
  },
  evasion: {
    evasion: 'Evasion',
    improved: 'Improved Evasion',
    none: 'Ingen',
    follow: 'Samme som figuren',
    blocked: '{name} ikke tilgængelig: {condition}',
    select: 'Markér en eller flere tokens, og kør dette igen for at angive deres Evasion.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (denne token)',
    fromCharacter: '{name}: {value} (dens figur)',
    fromMarker: '{name}: {value} (dens markør)',
    character: 'Alle figurens tokens',
    token: 'Kun de markerede tokens',
    marker: 'Tokenmarkører',
    markerNote: 'En token med en af disse markører har Evasion, så længe markøren sidder på den.',
    markerQuery: 'Navn på tokenmarkøren',
    markerClear: 'Glem {marker}',
    rules:
      'Det gælder for DEX-redningskast (D&D 5e) og Reflex-redningskast (Pathfinder 1e) mod en AoE, der giver halv skade ved succes.',
    noMarker: 'Der findes ingen tokenmarkør, der hedder "{marker}", i dette spil.',
    badCommand: 'Brug knapperne på Evasion-kortet til at angive, hvem der har Evasion.',
  },
  removed: {
    body: 'Disse tokens er nået ned på 0 HP. De ligger nu bagest på kortlaget, og intet slettes, før du vælger.',
    all: 'Alle sammen',
    unnamed: 'Token uden navn',
    none: 'Ingen tokens venter på at blive slettet.',
    notWaiting: 'De tokens venter ikke længere: de er allerede slettet eller hentet tilbage.',
    deleted: 'Slettet: {names}',
    restored: 'Hentet tilbage: {names}',
  },
  messages: {
    noForeground: 'Kun Jumpgate-spil har et forgrundslag, så AoE’er tegnes på kortlaget i stedet.',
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
    undone: 'Fortrudt for {name}',
    tokenGone: '{name} er ikke længere på kortet',
    alreadyApplied: 'Det er allerede anvendt. Brug først Fortryd for at anvende det igen.',
    nothingToUndo: 'Der er ikke mere at fortryde der.',
    damageSet: '{name}: {amount} skade, klar til at blive anvendt',
    heldDamage: '{name}: {amount} skade, ikke anvendt (spillerkarakter)',
    heldHealing: '{name}: {amount} helbredelse, ikke anvendt (spillerkarakter)',
    leftOut: '{name} springes over ved Anvend alle',
    resourceSpentUp: '{alias}: {cost} brugt. Nu {value} af {limit} brugt.',
    resourceSpentDown: '{alias} reduceret med {cost}. Nuværende værdi = {value}',
    notTriggered: '{alias}: {cost} brugt på et område, der blev fjernet, før det blev udløst.',
    gaveBack: '{alias}: {cost} givet tilbage.',
    nothingToGiveBack: '{alias}: intet at give tilbage, for der er ikke længere brugt nogen.',
    coneWidth: 'Kunne ikke regne keglens bredde ud, så der bruges en kegle på 90°.',
    coneFloat:
      'En kegle starter ved besværgeren og kan ikke svæve, så der bruges en kegle på 90°. Brug --aoeType|5econe til en D&D 5e-kegle.',
    playerColour: 'Kunne ikke bruge spillerens farve til {key}, så standardfarven bruges.',
    gridlessUnits:
      'Enheden "u" på et kort uden gitter: radius regnes ud i pixels og bliver sandsynligvis meget mindre end ventet.',
    moveFirst: 'Flyt AoE’ens kontroltoken for at tegne området, før du udløser det.',
  },
  errors: {
    gmOnly: 'Kun GM kan gøre det.',
    badSetting: '"{value}" er ikke en værdi for indstillingen {key}.',
    badSettingHint: 'Åbn Indstillinger og vælg en værdi fra listen.',
    casterOnly: 'Kun GM og den spiller, der kastede denne AoE, kan gøre det.',
    cardGone: 'Det kort er for gammelt til at bruge. SmartAoE gemmer resultaterne af de seneste {count} kort.',
    undoFirst: 'Skaden for {name} er allerede anvendt. Fortryd den, før du ændrer den.',
    damageNumber:
      '"{value}" er ikke et helt tal. Skriv skaden, et negativt tal for at hele, eller x for at springe målet over.',
    defaultRolls:
      'Standardparametre kan ikke indeholde inline-slag, fordi de kun ville blive slået én gang. Skriv slaget som <<8d6>> i stedet for [[8d6]].',
    noShape: 'Det er ikke en form. Vælg en fra formmenuen.',
    imageShape: 'Kun cirkler og firkanter kan vise et billede. Udelad --aoeImage for andre former.',
    imageSource:
      'Roll20 kan ikke bruge det billede. --aoeImage skal have adressen på et billede i dit Roll20-bibliotek, som starter med https://files.d20.io/images/.',
    saveType: 'Ukendt værdi for --saveType. Brug dex, ref eller other.',
    selectToken: 'Markér en token, eller angiv et token-id for at fortsætte.',
    selectCaster: 'Markér besværgerens token, eller angiv dens id med --selectedID.',
    selectTokenToPing: 'Markér en token, eller angiv dens token-id, for at pinge den.',
    selectTokenToRotate: 'Markér en token for at fortsætte.',
    selectControlToken: 'Markér en AoE-kontroltoken (eller dens besværger) at udløse, eller angiv dens token-id.',
    notAnAoE: 'Den token er ikke en del af en SmartAoE. Markér en AoE-kontroltoken (eller dens besværger).',
    noToken: 'Der findes ingen token med id {id}.',
    noTokenMaybeDeleted: 'Der findes ingen token med id {id}. Den kan være slettet, eller id’et er forkert.',
    apiNeedsIds: 'Når SmartAoE kaldes af en anden Mod, skal den sende både --selectedID og --playerID.',
    apiNoPlayer:
      'AoE’en blev ikke lavet: Ingen spiller har det id "{id}", som en anden Mod angav som --playerID. CRL’s {sample} er tom, når slaget blev lavet af en Mod og ikke af en spiller.',
    alreadyPlaced: 'Denne knap er ikke længere tilgængelig: AoE’en fra dette slag er allerede placeret.',
    once: '--once kræver et id, der er nyt for hvert slag, f.eks. {sample} fra CRL 2.4.0 eller nyere.',
    noOrigin:
      'Kunne ikke finde besværgeren ud fra --selectedID. Hvis der blev sendt et figur-id, så tjek, hvilken side spillerbåndet er på.',
    manyTokens: '{name}: der er {count} tokens på siden. Markér den, der kaster besværgelsen, og prøv igen.',
    saveDC:
      '--dc er tom, 0 eller ikke et tal, så redningskastet kan ikke slås. Skriv et tal, et regnestykke som 13+4 eller navnet på en værdi på besværgerens ark, f.eks. --dc|spell_save_dc.',
    saveDCSheet:
      'Kunne ikke læse redningskastets DC for {caster}: "{name}" mangler, er tom eller er 0 på dens karakterark. Vælg en besværger med den værdi, eller skriv DC som et tal.',
    resourceMissing: 'Ressourcen "{name}" blev ikke fundet.',
    resourceNotNumber: 'Den nuværende værdi af {name} er ikke et tal ({value}).',
    resourceLimit: 'Grænsen for {alias} ("{limit}") blev ikke fundet eller er ikke et tal{shown}.',
    resourceWrite:
      'Kunne ikke opdatere {alias} ("{name}") på arket, så AoE’en blev ikke lavet. Arket tillader måske ikke, at Mods ændrer det.',
    giveBackWrite: 'Kunne ikke give {alias} ("{name}") tilbage. Arket lader måske ikke Mods ændre det.',
    giveBackGone: 'Der er intet at give tilbage: det er allerede givet tilbage, eller beskeden er for gammel.',
    slotLevel: 'Skriv --slot|{level} til --slot|9 for {name}, --slot|ask for at blive spurgt, eller --slot|none.',
    slotNotUsed: '{name} bruger ikke en besværgelsesplads her. Brug --resource til alt andet, den koster.',
    slotGone: 'Det spørgsmål er for gammelt, eller området er allerede placeret. Vælg besværgelsen igen.',
    noTokenMod:
      '“Skade gennem TokenMod” er slået til, men TokenMod er ikke installeret, så SmartAoE giver selv skaden. Installer TokenMod, eller slå indstillingen fra.',
    tokenModSilent:
      'TokenMod svarede ikke, så SmartAoE gav selv skaden. Tjek, at TokenMod kører, eller slå “Skade gennem TokenMod” fra.',
    tokenModLoop:
      '{name} ændrede sig mere end 10 gange på et minut, så en udløser udløser måske sig selv. SmartAoE lavede den sidste ændring uden TokenMod for at stoppe det.',
    notEnoughUp: 'Ikke nok {alias}! {alias} brugt = {current} af {limit}, pris = {cost}',
    notEnoughDown: 'Ikke nok {alias}! Nuværende {alias} = {current}, pris = {cost}',
    createFailed: 'Roll20 kunne ikke lave AoE-tegningen, så AoE’en blev ikke lavet.',
    offMap: 'Den angivne --offset ville placere kontroltokenen uden for kortet.',
    size: 'Skriv --size som hele bredden af en cirkel eller firkant, for eksempel --size|5ft. Brug --radius til andre former.',
    selfShape:
      'Kun en svævende cirkel eller firkant med fast radius kan bruge --controlTokName|self (for eksempel --aoeType|circle, float med --radius|15ft).',
    controlTokColor: '--controlTokColor skal have en af disse farver: {colours}.',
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
    whisperAll: 'Ukendt værdi for --whisperAll. Brug gm, caster eller everyone.',
    damageTo: 'Ukendt værdi for --damageTo. Brug npcs eller everyone.',
    layer: 'Ukendt værdi for --aoeLayer. Brug objects, token, gm, map eller foreground.',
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
    editQuery: 'Skade for {name} (x springer målet over)',
    held: 'Anvendes ikke automatisk',
    editTitle: 'Ændr skaden, eller spring dette mål over',
    resistance: 'modstand',
    vulnerability: 'sårbarhed',
    immunity: 'immunitet',
    savePassed: 'redningskast klaret',
    nothingSet:
      'Denne AoE har hverken redningskast eller skade, så der blev ikke slået noget. Tilføj dem med --dc, --saveFormula, --damageFormula1.',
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
        'Med `--autoApply|true` gives skade og markører med det samme; ellers bruges Anvend alle eller knapperne på kortet. Klik på et måls skade for at ændre den eller springe målet over, og brug Fortryd for at tage et resultat tilbage.',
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
        'Besværgelsespladser: tilføj `--slot|3` for at bruge en plads af det niveau fra besværgerens ark, eller `--slot|ask` for at blive spurgt. Slå indstillingen Besværgelsespladser til, så hver besværgelse i menuen spørger. Cantrips, klasseevner og Dragon’s Breath spørger aldrig. Pact Magic-pladser på 2024-arket kan ikke bruges med `--slot` eller `--resource`: arket giver ikke Mods noget navn for dem.',
        'Hvis intet er tilføjet, viser resultatkortet kun, hvem der er inden for området, med streger i stedet for kast.',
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
      evasion: 'Angiv, hvilke figurer, tokens eller tokenmarkører der har Evasion eller Improved Evasion (kun GM).',
      removed: 'Vis de tokens, der er fjernet ved 0 HP, for at slette dem eller hente dem tilbage (kun GM).',
      help: 'Byg dette hjælpe-handout igen, og hvisk et link til det.',
      trigger:
        'Udløs den markerede kontroltokens AoE (eller den, hvis id er angivet) på alt inden for den. Det virker også at markere et af AoE’ens felter.',
      query:
        'Udløs kun de AoE, der overlapper en tokens felt, f.eks. `!smartquery @{target|Choose a Target|token_id}` til effekter i starten eller slutningen af en tur.',
      rotate: 'Flyt en kegles udgangspunkt til næste hjørne eller side af besværgeren.',
      remove: 'Fjern alle AoE og kontroltokens, der er knyttet til den markerede token.',
      clearCache: 'Glem alle gemte AoE-links i spillet (tokens og tegninger bliver). Brug kun, hvis links er ødelagte.',
      apply: 'Bruges af resultatkortets knapper. Skrives normalt ikke i hånden.',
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
        size: {
          values: 'hele bredden af en cirkel eller firkant (5ft er ét felt på 5 ft); --radius er halvdelen af bredden',
          def: 'intet',
        },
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
        aoeLayer: {
          values: 'objects/token, gm, map eller foreground (map undgår lagproblemet i Jumpgate)',
          def: 'fra indstillingen',
        },
        ids: {
          values: 'besværgerens token-id / den styrende spillers id (til kald fra andre Mods)',
          def: 'markeringen',
        },
        once: {
          values:
            'et id, som kun én AoE kan laves med, så kun det første klik placerer effekten, når flere knapper tilbyder den samme; CRL giver ét for hvert slag',
          def: 'intet',
        },
        controlTokName: { values: 'figur, hvis standardtoken bruges, eller self', def: 'AoEControlToken' },
        controlTokSize: { values: 'størrelse i felter / side af en token med flere sider', def: '1 / standard' },
        controlTokColor: {
          values:
            'farve på sigtekornet AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'fra indstillingen',
        },
        isDrawing: { values: 'tegneflag for kontroltokenen / værktøjstip-tekst', def: 'false / ingen' },
        aoeColor: { values: '#RRGGBBAA udfyldning / #RRGGBB omrids, eller player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'farve på gitterlinjer (alfa 00 skjuler) / omrids uden udfyldning',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'adressen på et billede i dit Roll20-bibliotek, der vises under væsnerne i stedet for felterne (kun cirkler og firkanter)',
          def: 'intet',
        },
        fx: { values: 'Roll20-effekt <type>-<farve> på hvert påvirket felt', def: 'ingen' },
        sounds: { values: 'navne på jukeboks-numre', def: 'ingen' },
        turnorder: { values: 'navn, værdi, formel, linked', def: 'linked' },
        dc: {
          values:
            'redningskastets DC: et tal, et regnestykke som 13+4 eller en værdi på besværgerens ark, f.eks. spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'et navngivet redningskast: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (arket Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (arket Pathfinder Community); pf2FORT, pf2REF, pf2WILL (arket Pathfinder Second Edition by Roll20). Eller din egen formel: <<…>> og a{…} slås pr. mål, men [[…]] slås kun én gang, så alle mål får samme resultat',
          def: 'ingen',
        },
        noSave: {
          values:
            'intet redningskast (antages, når der ikke er nogen --saveFormula) / attributnavn, værdi for at udelade figurer',
          def: 'false / ingen',
        },
        evasion: {
          values:
            'dex, ref eller other: hvad din egen --saveFormula slår / true eller false: om Evasion tæller, uanset redningskastet',
          def: 'efter redningskastet / auto',
        },
        damageFormula: {
          values: 'tal eller slag for hver, op til 10 formler; negativ heler; hver af dem kan bruges alene',
          def: 'ingen',
        },
        damageType: { values: 'skadetype for hver formel', def: 'ingen' },
        damageSaveRule: { values: 'operation ved et vellykket redningskast', def: '*0.5' },
        bar: { values: 'bjælke(r) der skal ændres, f.eks. 3,1 / anvend uden chatknapperne', def: '1 / false' },
        damageTo: {
          values:
            'npcs eller everyone: hvis hit points Anvend alle og --autoApply ændrer. Med npcs venter en spillerkarakters skade på sin egen Anvend-knap',
          def: 'fra indstillingen',
        },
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
        slot: {
          values:
            'kun med !smartaoe spell: niveauet på den besværgelsesplads, der bruges (3), ask for at blive spurgt, eller none. Fjernes området, før det udløses, får du tilbudt pladsen tilbage',
          def: 'intet',
        },
        globalDamage: {
          values:
            'true: læg de Global Damage Modifiers til, der er krydset af på besværgerens D&D 5e-ark (2014), f.eks. Rage, hver med sin egen skadetype. Helbredelse ændres ikke. 2024-arket har dem ikke',
          def: 'false',
        },
        conditions: { values: 'markør(er) ved mislykket / vellykket redningskast (@# tilføjer et tal)', def: 'ingen' },
        zeroHP: {
          values:
            'markør, når den sidste bjælke når 0 / flyt tokenen væk fra brættet ved 0, og bed GM slette den eller hente den tilbage',
          def: 'ingen / false',
        },
        casterCondition: { values: 'markør på besværgeren, eller "markør, onFail"', def: 'ingen' },
        cardText: { values: 'kortets titel, undertitler og beskrivelse (%br% = linjeskift)', def: 'SmartAoE' },
        hideNames: { values: 'vis mål som Mål_1, Mål_2…', def: 'false' },
        whisper: {
          values:
            'hvem der får hele kortet: gm (kun GM), true eller caster (besværgerens spiller), false eller everyone / true hvisker kun resultaterne til GM',
          def: 'fra indstillingen / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'se README',
        },
      },
    },
    examples: {
      heading: 'Eksempler',
      oneTarget: 'Ét mål, for eksempel Inflict Wounds: et område på ét felt',
      cube: 'Terning på 20 ft, der svæver frit',
      cone: '5e-kegle, der drejer rundt om besværgeren',
      fireball: 'Fireball: DEX-redningskast, halv skade, markør ved 0 HP',
      extraDamage: 'Ekstra skade fra egenskaber, alt i ét slag: et åndevåben på 1d10 med Brutal Strike, Frenzy og Rage',
      healing: 'Heling uden redningskast',
      sheetRoll:
        'Brug et skadeslag fra karakterarket (kræver Mod’en Customizable Roll Listener): slå på arket, og klik så på knappen i chatten. Hvis flere tokens deler figuren, så markér besværgeren først',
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
      body: 'Mods kan reagere på SmartAoEs tokenændringer med `SmartAoE.ObserveTokenChange(fn)`, og læse de 0 HP-markører, den har brugt, med `SmartAoE.ZeroHPMarkers()`. HealthColors bruger begge. Til Mods, der kun lytter til TokenMod: slå indstillingen Skade gennem TokenMod til. Udløsere i ScriptCards kræver også attributten `listen_to_tokenmod` med værdien `1` på karakteren `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Tips og kendte begrænsninger',
      rows: [
        [
          'Nedsat skade',
          'Hold musen over et måls skade på resultatkortet for at se, hvad der ændrede den, f.eks. »32 ild → 16 (modstand) → 8 (redningskast klaret)«.',
        ],
        [
          'Lag i Jumpgate',
          'I Jumpgate kan AoE-felterne dække tokens (et problem i Roll20). Kør `!smartaoe set aoeLayer auto`, eller tilføj `--aoeLayer|map`. Kontroltokenen bliver øverst, så du altid kan flytte den. Hvis et område på “Forgrund” ikke vises, er spillet åbnet i Legacy, som ikke kan tegne det lag: vælg “Kort”.',
        ],
        [
          'Langsom gentegning',
          'Alle felter tegnes igen, hver gang kontroltokenen flyttes. Hvis det er langsomt på din computer, så tegn mindre med `--outlineOnly|true` eller `--aoeImage`. Skriv det i indstillingen Standardparametre for at bruge det overalt.',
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
          'Brug Mod Script Sandbox v1.5. Redningskast, skadetype-attributter, `--ignore` og `--resource` læser 2024-arket; besværgelsespladser (`lvlN_slots_expended`) tæller op til `lvlN_slots_total`. Magic Resistance kommer fra en egenskab med det navn. Skade på en bjælke, der er knyttet til arkets hit points (`hp`), ændrer også arket. Hvis de aldrig er blevet ændret på arket, ændrer Roll20 kun bjælken: ret dem dér én gang.',
        ],
        [
          'Spillerkarakter eller NPC?',
          'Med “Kun NPC’er” går SmartAoE ud fra arket. En karakter fra D&D eller Pathfinder er en NPC, når arket er sat til NPC, og på 2024-arket også når den har en udfordringsgrad. Siger arket det ikke, er en karakter, som ingen spiller styrer, en NPC.',
        ],
        [
          'Ingen standardtoken',
          'Figuren `AoEControlToken` skal have en standardtoken. Hvis en besked siger, at den ikke har nogen, så slet eller omdøb figuren og genstart API-sandkassen: SmartAoE laver en ny.',
        ],
        [
          'Forældede links',
          'Hvis AoE holder op med at passe til kortet (f.eks. efter kopiering af sider), så kør `!smartclearcache`.',
        ],
        [
          'Billeder i chatknapper',
          'Roll20 fjerner linket fra en chatknap, når der står et kolon før det første `/`, `?` eller `#` i dens kommando, så der sker intet, når man klikker. Hvis en knap med et billede ikke gør noget, så udelad `https://`: `--aoeImage|files.d20.io/images/…`.',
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

export default TRANSLATION;
