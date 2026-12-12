const TRANSLATION = {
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

export default TRANSLATION;
