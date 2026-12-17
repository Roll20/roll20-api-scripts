const TRANSLATION = {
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
    placed: 'Llocs secrets anomenats «{name}»: {count}. Les seves retícules són a la capa del DJ.',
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
    notHex: 'Poseu la quadrícula de la pàgina a Hex (V) o Hex (H) a la configuració de la pàgina.',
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
    conceal: "Torna a cobrir d'hexàgons la zona que hi ha sota les formes i fitxes seleccionades.",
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

export default TRANSLATION;
