const TRANSLATION = {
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
    someFailed: 'Hexen die niet getekend konden worden: {count}. Details staan in de API-console.',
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

export default TRANSLATION;
