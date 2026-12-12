const TRANSLATION = {
  welcome: {
    body: "**Hexploration {version}** è pronto. Disegna delle forme sopra l'area da nascondere, selezionale e fai clic su Riempi. La dispensa «{deck}» ha un pulsante per ogni comando.",
  },
  ready: {
    body: '**Hexploration {version}** è pronto.',
    hint: "Per vedere una breve scheda di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
  },
  titles: {
    ready: 'Hexploration è pronto.',
    settings: 'Impostazioni di Hexploration',
    languages: 'Scegli una lingua',
    pageSettings: 'Impostazioni pagina: {page}',
    status: 'Stato di Hexploration: {page}',
    help: 'Comandi di Hexploration',
    confirm: 'Conferma',
  },
  discovery: {
    title: 'Località scoperta',
  },
  menu: {
    draw: 'Disegna',
    reveal: 'Rivela e nascondi',
    locations: 'Località',
    tools: 'Strumenti',
    layerInUse: 'I nuovi esagoni vengono disegnati sul {layer}.',
    pageSettingsHelp:
      'Queste impostazioni valgono solo per questa pagina. Le impostazioni contrassegnate con ★ hanno la precedenza su quelle globali.',
  },
  buttons: {
    fill: 'Riempi',
    fillInverse: 'Riempi al contrario',
    undo: 'Annulla riempimento',
    reveal: 'Rivela',
    conceal: 'Nascondi',
    explore: 'Esplora',
    revealPage: 'Rivela pagina',
    resetPage: 'Svuota pagina',
    mark: 'Segna località',
    unmark: 'Togli segno',
    name: 'Nomina esagono',
    place: 'Luogo nascosto',
    explorer: 'Esploratore',
    explorerOff: 'Non esploratore',
    settings: 'Impostazioni',
    pageSettings: 'Impostazioni pagina',
    status: 'Stato',
    rescan: 'Riscansiona',
    calibrate: 'Calibra',
    calibrateReset: 'Togli calibrazione',
    help: 'Aiuto',
    menu: 'Menu',
    clearOverrides: 'Cancella eccezioni',
    confirmReset: 'Sì, rimuovi tutti gli esagoni',
    hideReady: 'Nascondi al caricamento',
    deck: 'Plancia comandi',
  },
  prompts: {
    name: 'Nome della località (lascia vuoto per cancellarlo)',
    place: 'Nome del luogo (lascia vuoto per rimuovere il luogo)',
  },
  values: {
    on: 'Attivo',
    off: 'Disattivo',
    none: 'Nessuno',
    hexLayer: {
      auto: 'Automatico (primo piano se disponibile)',
      foreground: 'livello in primo piano',
      objects: 'livello dei segnalini',
    },
    revealBy: {
      players: 'Segnalini dei giocatori',
      characters: 'Segnalini dei personaggi',
      all: 'Tutti i segnalini',
    },
    revealMode: {
      clear: 'Elimina',
      glimpse: 'Intravedi',
    },
    announce: {
      all: 'Tutti',
      gm: 'Solo il Master',
      off: 'Disattivo',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Riempi',
      fillInverse: 'Riempi al contrario',
      conceal: 'Nascondi',
    },
  },
  settings: {
    language: {
      label: 'Lingua',
      desc: 'Lingua di menu, messaggi e dispense.',
    },
    hexLayer: {
      label: 'Livello degli esagoni',
      desc: 'Livello su cui vengono disegnati i nuovi esagoni. Automatico prova il livello in primo piano (sopra i segnalini) e ripiega sul livello dei segnalini se la partita non lo supporta.',
    },
    fillColor: {
      label: 'Colore di riempimento',
      desc: 'Colore dei nuovi esagoni. Usa rgba() per esagoni semitrasparenti, ad esempio rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Colore del bordo',
      desc: 'Colore del contorno dei nuovi esagoni.',
    },
    labelColor: {
      label: 'Colore delle etichette',
      desc: 'Colore delle etichette con i nomi, visibili solo al Master, sugli esagoni con nome.',
    },
    glimpseColor: {
      label: 'Colore intravisto',
      desc: 'Colore che assumono gli esagoni nella modalità di rivelazione Intravedi. Usa un colore rgba() semitrasparente.',
    },
    strokeWidth: {
      label: 'Spessore del bordo',
      desc: 'Spessore del contorno dei nuovi esagoni, in pixel (da 0 a 20).',
    },
    maxDistance: {
      label: 'Distanza di rivelazione',
      desc: 'Viene salvata negli esagoni al momento del riempimento, quindi impostala prima di riempire: cambiarla dopo non ha effetto sugli esagoni già sulla mappa. Un segnalino deve trovarsi entro questo numero di esagoni per rivelarli, per quanto lontano possa vedere; con 0 si rivelano solo entrandoci. Utile per montagne o foreste. Lascia vuoto per nessun limite.',
    },
    revealDistance: {
      label: 'Distanza di vista',
      desc: 'Quanti esagoni vengono rivelati attorno a un segnalino che si muove (da 0 a 20). Con 0 si rivelano solo gli esagoni attraversati dal segnalino.',
    },
    lineOfSight: {
      label: 'Linea di vista',
      desc: 'Se attiva, gli esagoni che restano coperti (per esempio montagne riempite con una Distanza di rivelazione) nascondono gli esagoni che stanno dietro. Conta solo con una Distanza di vista di 2 o più.',
    },
    revealPath: {
      label: 'Rivela lungo il percorso',
      desc: 'Se attiva, viene rivelato ogni esagono che un segnalino attraversa mentre viene trascinato (punti di passaggio compresi), non solo quello in cui si ferma.',
    },
    revealBy: {
      label: 'Segnalini che rivelano',
      desc: 'Quali segnalini del livello dei segnalini rivelano gli esagoni: quelli controllati da un giocatore, quelli che rappresentano un personaggio qualsiasi o tutti.',
    },
    revealMode: {
      label: 'Modalità di rivelazione',
      desc: 'Elimina rimuove gli esagoni in vista. Intravedi invece li rende semitrasparenti; vengono rimossi quando un segnalino ci entra.',
    },
    announce: {
      label: 'Annuncia le scoperte',
      desc: 'Chi vede il messaggio in chat quando viene scoperta una località con nome.',
    },
    pingDiscoveries: {
      label: 'Ping sulle scoperte',
      desc: 'Se attiva, la visuale dei giocatori viene portata con un ping sulla località con nome quando viene scoperta.',
    },
    showReadyMessage: {
      label: 'Mostra il messaggio di avvio al caricamento',
      desc: "Sussurra al Master una breve scheda con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
    },
    hideCoveredTokens: {
      label: 'Nascondi i segnalini coperti',
      desc: 'Roll20 disegna nomi, barre e aure sopra gli esagoni. Se attiva, ai segnalini sotto un esagono coperto vengono spenti il nome visibile ai giocatori, le barre e le aure, che si riaccendono quando vengono scoperti.',
    },
  },
  status: {
    engine: 'Motore di gioco',
    grid: 'Griglia',
    layer: 'Livello degli esagoni',
    hexes: 'Esagoni',
    named: 'Esagoni con nome',
    icons: 'Segnalini di località',
    areas: 'Località estese',
    places: 'Luoghi nascosti',
    foundPlaces: 'Luoghi trovati',
    explorers: 'Segnalini esploratori',
    glimpsed: 'Esagoni intravisti',
    pending: 'Località in attesa di un riempimento',
    calibrated: 'Calibrato',
    overrides: 'Eccezioni di pagina',
    undo: 'Annullamento disponibile',
  },
  messages: {
    filled:
      'Riempimento completato. Esagoni disegnati: {created}. Con stile aggiornato: {restyled}. Località nascoste: {icons}.',
    revealed: 'Esagoni rivelati: {count}.',
    revealedPage: 'Tutti gli esagoni della pagina sono stati rivelati ({count}).',
    confirmReset:
      'Rimuovere tutti gli esagoni da «{page}» ({count})? Le località nascoste tornano al loro livello. Annulla riempimento non può ripristinarli.',
    resetPage: 'Esagoni rimossi dalla pagina: {count}.',
    undone:
      'Ultimo riempimento annullato. Esagoni rimossi: {removed}. Esagoni riportati allo stile precedente: {restored}.',
    named: 'Esagoni chiamati «{name}»: {count}.',
    unnamed: 'Nomi cancellati: {count}.',
    marked:
      'Località nascoste in esagoni esistenti: {attached}. In attesa del prossimo riempimento che le copra: {pending}.',
    unmarked: 'Segnalini che non sono più località: {count}.',
    placed:
      'Luoghi nascosti chiamati «{name}»: {count}. I loro mirini sono sul livello del Master.',
    placesRemoved: 'Luoghi nascosti rimossi: {count}.',
    explorersSet: 'Segnalini esploratori: {count}. Esagoni rivelati: {revealed}.',
    explorersCleared: 'Segnalini che non sono più esploratori: {count}.',
    settingChanged: '{setting} impostato su {value}.',
    rescanned:
      'Riscansione completata. Conservati: {kept}. Adottati: {adopted}. Ricollocati: {moved}. Mancanti e dimenticati: {dropped}. Etichette ricollegate: {labels}. Segnalini di località ricollegati: {icons}.',
    calibrated:
      'Griglia calibrata (passo colonna {colStep}px, passo riga {rowStep}px). Riscansione: conservati {kept}, ricollocati {moved}, adottati {adopted}.',
    calibrationReset:
      'Calibrazione rimossa. Riscansione: conservati {kept}, ricollocati {moved}, adottati {adopted}.',
    journalRebuilt: 'Le dispense «{help}» e «{deck}» sono state ricreate.',
    migrated:
      'Le tue mappe a esagoni di Hexploration 1.x sono state aggiornate. Se questa partita è stata copiata da una partita Legacy, esegui Riscansiona su ogni pagina con una mappa a esagoni.',
    pruned:
      'Esagoni salvati che non esistono più e sono stati dimenticati: {dropped}. Se questa partita o questa pagina è stata copiata, esegui Riscansiona sulla pagina per recuperarne gli esagoni.',
  },
  warnings: {
    foregroundUnavailable:
      'Questa partita non permette di disegnare sul livello in primo piano, quindi gli esagoni sono stati disegnati sul livello dei segnalini.',
    someFailed:
      "Esagoni che non è stato possibile disegnare: {count}. I dettagli sono nella console dell'API.",
  },
  errors: {
    noPage: 'Impossibile trovare la pagina su cui lavorare.',
    notHex: 'Questa pagina non usa una griglia esagonale.',
    noPolygons: 'Seleziona una o più forme disegnate da riempire.',
    emptyArea: "L'area selezionata non contiene alcun centro di esagono.",
    tooMany: 'Così si creerebbero troppi esagoni in una volta sola ({count}).',
    nothingToConceal: 'Seleziona forme disegnate o segnalini da nascondere.',
    nothingToReveal: 'Seleziona esagoni, forme disegnate o segnalini da rivelare.',
    noTokens: 'Seleziona prima uno o più segnalini.',
    noLocations: 'Seleziona prima uno o più segnalini o puntine della mappa.',
    noHexes: 'Seleziona prima uno o più esagoni (o segnalini che si trovano sugli esagoni).',
    nothingToUndo: "Non c'è nessun riempimento da annullare.",
    unknownCommand: 'Comando sconosciuto: {command}',
    unknownSetting: 'Impostazione sconosciuta: {key}',
    unknownPageSetting: 'Impostazioni modificabili per pagina: {keys}',
    invalidValue: '«{value}» non è un valore valido per {key}.',
    calibrateNeedsTokens: 'Seleziona uno o due segnalini agganciati al centro degli esagoni.',
    calibrateFailed: 'Questi segnalini non si possono usare per calibrare.',
    unexpected: 'Qualcosa è andato storto: {message}',
  },
  hints: {
    noPage: 'Apri la pagina su cui vuoi lavorare o seleziona qualcosa al suo interno.',
    notHex: 'Imposta la griglia della pagina su Hex (V) o Hex (H) nelle impostazioni della pagina.',
    noPolygons:
      "Disegna un poligono, un rettangolo, un'ellisse o una forma a mano libera attorno all'area, selezionala e riprova.",
    emptyArea: 'Disegna una forma più grande o controlla la griglia della pagina.',
    tooMany: "Riempi un'area più piccola o dividi l'area in più forme.",
    noHexes:
      'Gli esagoni si trovano sul livello in primo piano o su quello dei segnalini; passa a quel livello per selezionarli.',
    unknownCommand: 'Scrivi !hexploration help per vedere i comandi.',
    unknownSetting: 'Scrivi !hexploration set per vedere tutte le impostazioni.',
    calibrateNeedsTokens:
      'Aggancia un segnalino al centro di un esagono e selezionalo. Per correggere anche la dimensione degli esagoni, seleziona un secondo segnalino agganciato a un esagono vicino nella stessa riga (Hex V) o colonna (Hex H).',
    calibrateFailed:
      'I due segnalini devono trovarsi nella stessa riga (Hex V) o nella stessa colonna (Hex H), ad almeno un esagono di distanza.',
    unexpected: "I dettagli sono nel registro della console dell'API.",
  },
  help: {
    menu: 'Mostra il menu.',
    fill: 'Copri di esagoni le forme disegnate selezionate.',
    fillInverse: "Copri l'intera pagina tranne l'interno delle forme selezionate.",
    undo: "Annulla l'ultimo riempimento, riempimento al contrario o occultamento, e ripristina le forme usate.",
    reveal: 'Rivela gli esagoni selezionati e quelli sotto le forme e i segnalini selezionati.',
    revealPage: 'Rivela tutti gli esagoni della pagina senza annunci.',
    conceal: "Copri di nuovo con esagoni l'area sotto le forme e i segnalini selezionati.",
    explore: 'Rivela attorno ai segnalini selezionati come se si fossero appena spostati lì.',
    resetPage: 'Rimuovi tutti gli esagoni della pagina (chiede conferma).',
    name: 'Dai un nome agli esagoni selezionati o a quelli sotto i segnalini selezionati. Lascia il nome vuoto per cancellarlo.',
    mark: 'Trasforma i segnalini selezionati in località nascoste.',
    unmark: 'Fai sì che i segnalini selezionati non siano più località nascoste.',
    place:
      'Rendi gli esagoni selezionati (o quelli sotto i segnalini o le puntine selezionati) luoghi nascosti, segnati da un mirino sul livello del Master. Lascia il nome vuoto per rimuoverli.',
    explorer:
      'Permetti ai segnalini selezionati di rivelare esagoni, qualunque cosa rappresentino: una casa, un carro, una nave o un segnalino del gruppo.',
    explorerOff: 'Fai sì che i segnalini selezionati non siano più esploratori.',
    set: "Modifica un'impostazione o mostra tutte le impostazioni.",
    pageSet: "Cambia un'impostazione di rivelazione solo nella pagina corrente.",
    pageClear: 'Rimuovi le eccezioni della pagina corrente.',
    rescan:
      "Ricostruisci l'elenco degli esagoni della pagina, ad esempio dopo aver copiato una pagina o una partita.",
    calibrate:
      'Allinea la griglia di esagoni a uno o due segnalini selezionati agganciati al centro degli esagoni.',
    calibrateReset: 'Rimuovi la calibrazione della pagina corrente.',
    status: 'Mostra cosa sa Hexploration della pagina corrente.',
    journal: 'Ricrea le dispense Aiuto e Plancia comandi.',
    help: 'Mostra questo elenco.',
    handout: 'Le istruzioni complete sono nella dispensa «{name}».',
  },
  deck: {
    drawDesc:
      "Disegna delle forme attorno a un'area, selezionale e riempi. Annulla riempimento annulla l'ultimo riempimento.",
    revealDesc:
      'Seleziona esagoni, forme o segnalini per rivelarli o coprirli di nuovo. Esplora rivela attorno ai segnalini selezionati come se si fossero spostati.',
    placesDesc:
      'Seleziona segnalini o puntine per nasconderli come località; esagoni per un luogo nascosto con un mirino del Master; un segnalino di casa o di nave per renderlo esploratore.',
    toolsDesc:
      'Impostazioni, eccezioni di pagina, stato, riscansione delle pagine copiate e calibrazione della griglia.',
    footer: 'Le istruzioni complete sono nella dispensa «{help}».',
  },
  handout: {
    versionLabel: 'Versione',
    subtitle: 'Esplorazione esagono per esagono per Roll20',
    footer: 'Usa la dispensa «{deck}» per avere tutto a portata di clic.',
    overview: {
      heading: 'Panoramica',
      body: 'Hexploration copre una mappa a esagoni con esagoni opachi. Man mano che il gruppo si sposta, gli esagoni che attraversa (e, se vuoi, quelli intorno) spariscono, e la mappa si scopre un esagono alla volta. Sotto gli esagoni puoi nascondere delle località, che vengono annunciate quando vengono trovate. Funziona nelle partite Jumpgate e Legacy, su griglie Hex (V) e Hex (H) di qualsiasi dimensione.',
      demo: 'Guarda una breve demo (della versione 1)',
    },
    quickStart: {
      heading: 'Guida rapida',
      steps: [
        'Apri una pagina con la griglia impostata su Hex (V) o Hex (H).',
        "Disegna una o più forme (poligono, rettangolo, ellisse o mano libera) attorno all'area da nascondere.",
        'Seleziona le forme e fai clic su Riempi nella Plancia comandi (oppure scrivi !hexploration fill). Le forme vengono sostituite da esagoni.',
        'Facoltativo: prima di riempire, seleziona i segnalini dei luoghi importanti e fai clic su Segna località. Vengono nascosti sotto gli esagoni e annunciati quando vengono scoperti.',
        'Muovi un segnalino di un giocatore. Ogni esagono che attraversa, e gli esagoni entro la sua Distanza di vista, vengono rivelati.',
      ],
    },
    commands: {
      heading: 'Comandi',
      intro:
        'Solo il Master può usare questi comandi. La maggior parte agisce sugli oggetti selezionati; gli altri sulla pagina che stai guardando.',
      mods: 'Anche altri mod, come ScriptCards, possono inviare questi comandi. Le risposte vengono sussurrate al Master.',
      colCommand: 'Comando',
      colDesc: 'Cosa fa',
    },
    revealing: {
      heading: 'Come funziona la rivelazione',
      points: [
        'Solo i segnalini sul livello dei segnalini rivelano gli esagoni. Quali contano lo decide Segnalini che rivelano: di base i segnalini dei giocatori, così il Master può muovere i mostri senza scoprire la mappa.',
        'Un segnalino rivela ogni esagono che occupa (i segnalini grandi ne occupano diversi) e, con Rivela lungo il percorso attivo, ogni esagono del tragitto lungo cui è stato trascinato, punti di passaggio compresi.',
        "La Distanza di vista rivela gli esagoni attorno a ciascuno di quegli esagoni, partendo dai più vicini. Con Linea di vista attiva, un esagono non viene rivelato finché tra lui e il segnalino c'è un esagono coperto. Dato che di solito gli esagoni più vicini si rivelano per primi, in campo aperto Linea di vista non cambia nulla: conta solo con una Distanza di vista di 2 o più e con esagoni che restano coperti, come un terreno riempito con una Distanza di rivelazione.",
        "La Distanza di rivelazione viene salvata in ogni esagono al momento del riempimento, quindi impostala prima di riempire; cambiarla dopo non ha effetto sugli esagoni già sulla mappa. Un segnalino deve trovarsi entro quel numero di esagoni per rivelarli, per quanto lontano possa vedere, e con 0 si rivelano solo entrandoci. Per una catena montuosa: imposta la Distanza di rivelazione a 0, riempi le montagne, riportala a vuoto e poi riempi le terre al di là. Con Distanza di vista 3 e Linea di vista attiva, il gruppo vede il terreno aperto intorno a sé, ma non le montagne né ciò che c'è dietro. Ogni esagono di montagna si rivela quando un segnalino ci entra.",
        'In modalità Intravedi, gli esagoni in vista diventano semitrasparenti invece di sparire, e vengono rimossi quando un segnalino ci entra. Gli esagoni intravisti non bloccano la Linea di vista.',
        'Roll20 disegna nomi, barre e aure dei segnalini sopra gli esagoni. Con Nascondi i segnalini coperti attivo, a un segnalino sotto un esagono coperto vengono spenti il nome visibile ai giocatori, le barre e le aure finché non viene scoperto, così i mostri nascosti non si tradiscono. Se ne riaccendi uno mentre il segnalino è coperto, resta nascosto e si accende quando il segnalino viene scoperto.',
        "L'API non segnala gli spostamenti fatti da altri mod. Quelli di TokenMod vengono rilevati automaticamente; per gli altri mod, seleziona i segnalini e fai clic su Esplora, oppure chiama Hexploration.revealAround(token) dal tuo mod.",
      ],
    },
    locations: {
      heading: 'Esagoni con nome e località',
      points: [
        'Segna località trasforma i segnalini selezionati in località nascoste. Un segnalino già sotto un esagono viene nascosto subito; altrimenti lo nasconde il prossimo riempimento che lo copre.',
        'Anche i segnalini con il marcatore di stato a torre bianca vengono trattati come località durante il riempimento, come nella versione 1.',
        'I segnalini di località nascosti vengono spostati sul livello del Master. Quando il loro esagono viene rivelato, tornano al loro livello (segnalini o mappa) con il nome visibile, e la scoperta viene annunciata.',
        "Nomina esagono dà un nome a un esagono senza bisogno di un segnalino. Il Master vede il nome come etichetta sul livello del Master, e viene annunciato quando l'esagono viene rivelato. Jumpgate disegna il livello del Master sotto il livello in primo piano, quindi in Jumpgate le etichette si vedono solo se Livello degli esagoni è impostato sul livello dei segnalini.",
        "Annuncia le scoperte stabilisce chi vede l'annuncio: tutti, solo il Master o nessuno. Ping sulle scoperte porta inoltre la visuale dei giocatori sulla località.",
      ],
    },
    places: {
      heading: 'Puntine, aree, luoghi nascosti ed esploratori',
      points: [
        "Segna località funziona anche con le puntine della mappa. Finché il suo esagono è coperto, la puntina è visibile solo al Master; quando l'esagono viene rivelato, la puntina ricompare e il suo titolo viene annunciato.",
        "Un segnalino di località che occupa più esagoni è una località estesa, come un villaggio o una foresta. Viene nascosto sotto tutti quegli esagoni, e rivelarne uno qualsiasi scopre l'intera area.",
        'Luogo nascosto dà un nome agli esagoni selezionati e disegna un mirino rosso su ciascuno, sul livello del Master, così vedi dove si trovano i luoghi nascosti. Quando un luogo viene trovato, viene annunciato, e il suo mirino diventa grigio e resta visibile al Master. Luogo nascosto con il nome vuoto rimuove i luoghi, trovati o no. Come le etichette dei nomi, in Jumpgate i mirini si vedono sopra gli esagoni coperti solo se Livello degli esagoni è impostato sul livello dei segnalini.',
        'Esploratore permette ai segnalini selezionati di rivelare esagoni qualunque cosa rappresentino e chiunque li controlli, così una casa, un carro, una nave o un segnalino del gruppo può esplorare al posto di un segnalino di personaggio. Gli esploratori possono stare sul livello dei segnalini o sul livello della mappa.',
      ],
    },
    settings: {
      heading: 'Impostazioni',
      intro:
        'Cambia le impostazioni con !hexploration set (o con il pulsante Impostazioni). Livello degli esagoni, Segnalini che rivelano e Lingua si possono impostare anche nella pagina delle impostazioni del mod.',
      colKey: 'Chiave',
      colName: 'Impostazione',
      colDesc: 'Descrizione',
      perPage: '(Impostabile per pagina.)',
    },
    jumpgate: {
      heading: 'Jumpgate e Legacy',
      points: [
        'Hexploration capisce quale motore usa la partita e disegna il tipo di forma adatto. Si possono riempire forme disegnate con entrambi gli editor.',
        "Con Livello degli esagoni su Automatico, gli esagoni vengono disegnati sul livello in primo piano, sopra i segnalini, così i giocatori non vedono cosa c'è sotto. Se il livello in primo piano non è disponibile, si usa il livello dei segnalini.",
        'Jumpgate disegna esagoni matematicamente regolari, di forma leggermente diversa da quelli di Legacy. Se gli esagoni non combaciano con la griglia di una pagina, aggancia un segnalino al centro di un esagono, selezionalo e fai clic su Calibra. Seleziona due segnalini in esagoni vicini della stessa riga (Hex V) o colonna (Hex H) per correggere anche la dimensione degli esagoni.',
        'Quando una pagina o una partita viene copiata, i suoi esagoni ricevono nuovi ID. Esegui Riscansiona sulla pagina per recuperarli, insieme alle etichette dei nomi e ai segnalini di località.',
      ],
    },
    upgrading: {
      heading: 'Aggiornare dalla versione 1',
      points: [
        'La versione 2 non ha più bisogno di PathMath, MatrixMath, Vector Math né HTML Builder. Puoi rimuoverli, a meno che un altro mod non li usi.',
        'Le mappe a esagoni, i nomi, i segnalini di località e le impostazioni esistenti vengono aggiornati automaticamente al primo avvio.',
        'I comandi della versione 1, compresa la macro Hexploration_menu, funzionano ancora.',
        'Nella versione 1 qualsiasi segnalino che rappresentasse un personaggio rivelava gli esagoni. Imposta Segnalini che rivelano su Segnalini dei personaggi per mantenere questo comportamento.',
      ],
      colV1: 'Comando della versione 1',
      colV2: 'Comando della versione 2',
    },
    troubleshooting: {
      heading: 'Risoluzione dei problemi',
      points: [
        'Non succede nulla quando un segnalino si muove: controlla che il segnalino sia sul livello dei segnalini e rientri in Segnalini che rivelano, e che la pagina abbia degli esagoni (!hexploration status).',
        'Gli esagoni sono sfalsati rispetto alla griglia: usa Calibra, poi controlla con un segnalino su qualche esagono sparso per la mappa.',
        'Gli esagoni non si rivelano più dopo aver copiato una pagina o una partita: esegui Riscansiona sulla pagina.',
        "Riempi dice che l'area non contiene centri di esagono: la forma deve contenere il centro di almeno un esagono.",
        "Per tutto il resto, controlla il registro della console dell'API e includi i suoi messaggi quando chiedi aiuto.",
      ],
    },
    languages: {
      heading: 'Lingue',
      body: 'Scegli una lingua con !hexploration set language. Lingue disponibili:',
      switch: 'Fai clic su un codice per passare a quella lingua.',
      colLanguage: 'Lingua',
      colNative: 'Nome originale',
      colCode: 'Codice',
    },
    credits: {
      heading: 'Crediti',
      original: 'Mod originale di',
      maintainer: 'Versione 2 curata da',
      marketplace: 'I pacchetti grafici di Ada sul Marketplace di Roll20',
      support:
        "Se trovi un bug o hai un'idea, scrivi nel forum dei mod di Roll20 o apri una segnalazione su GitHub, includendo i messaggi del registro della console dell'API.",
    },
  },
};

export default TRANSLATION;
