// Italian text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Impostazioni di SmartAoE',
    spells: 'Modelli di incantesimi',
    spell: '{name}',
    macro: 'Macro dei modelli di incantesimi',
    evasion: 'Elusione',
    removed: 'Token a 0 PF',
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
    applyAll: 'Applica tutto',
    apply: 'Applica',
    undo: 'Annulla',
    undoAll: 'Annulla tutto',
    delete: 'Elimina',
    deleteAll: 'Elimina tutti',
    bringBack: 'Ripristina',
    bringAllBack: 'Ripristina tutti',
    evasion: 'Elusione',
    giveBackSlot: 'Restituisci lo slot',
    giveBack: 'Restituisci',
  },
  values: {
    on: 'Attivato',
    off: 'Disattivato',
    none: 'Nessuno',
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
    spellSlots: {
      label: 'Slot incantesimo',
      desc: 'Chiede quale slot incantesimo spendere quando si sceglie un incantesimo dal menu dei modelli, e lo segna sulla scheda dell’incantatore (schede D&D 5e). “Nessuno slot” non spende nulla. Un comando digitato spende uno slot solo con --slot.',
    },
    showReadyMessage: {
      label: 'Mostra il messaggio di avvio al caricamento',
      desc: 'Sussurra al GM un breve riquadro con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox API.',
    },
    controlTokColor: {
      label: 'Colore del token di controllo',
      desc: 'Colore del token di controllo di SmartAoE (il mirino), perché risalti su mappe e aree. «Predefinito» mantiene l’immagine del personaggio AoEControlToken.',
      options: {
        default: 'Predefinito',
        red: 'Rosso',
        blue: 'Blu',
        cyan: 'Ciano',
        green: 'Verde',
        yellow: 'Giallo',
        orange: 'Arancione',
        purple: 'Viola',
        pink: 'Rosa',
        white: 'Bianco',
        black: 'Nero',
      },
    },
    aoeLayer: {
      label: 'Livello dell’area',
      desc: 'Livello su cui vengono disegnate le aree. Automatico è il livello mappa nelle partite Jumpgate, così i quadretti non coprono i token, e il livello dei token nelle partite Legacy. Primo piano (solo Jumpgate) è sopra i token. Roll20 lo attenua per chi ha un proprio token sotto.',
      options: {
        auto: 'Automatico',
        map: 'Mappa',
        tokens: 'Token',
        foreground: 'Primo piano',
      },
    },
    resultsTo: {
      label: 'Destinatari dei risultati',
      desc: 'Chi vede il riquadro dei risultati, con i tiri salvezza, i danni e i pulsanti Applica. Scegli «Solo il GM» per nasconderlo del tutto ai giocatori; non potranno nemmeno usarne i pulsanti. --whisperAll lo sceglie per una singola area.',
      options: {
        everyone: 'Tutti',
        caster: 'Il giocatore dell’incantatore',
        gm: 'Solo il GM',
      },
    },
    damageTo: {
      label: 'Applica i danni a',
      desc: 'Di chi sono i punti ferita che cambiano con Applica tutto e --autoApply, sia per i danni sia per le cure. Con «Solo i PNG» i personaggi giocanti tirano comunque i tiri salvezza e ricevono i segnalini, ma i loro danni aspettano il proprio pulsante Applica, così i giocatori possono sottrarli da soli. --damageTo lo sceglie per una singola area.',
      options: {
        everyone: 'Tutti',
        npcs: 'Solo i PNG',
      },
    },
    useTokenMod: {
      label: 'Danni tramite TokenMod',
      desc: 'Applica danni, cure e segnalini con un comando !token-mod, così li vedono le Mod che ascoltano solo TokenMod, come un trigger change:graphic di ScriptCards. Richiede la Mod TokenMod. Lascialo disattivato se non ti serve.',
    },
    defaultParameters: {
      label: 'Parametri predefiniti',
      hint: 'scrivi none per svuotare',
      desc: 'Parametri aggiunti a ogni modello di incantesimo e a ogni pulsante del menu delle forme, come --aoeLayer|map. Sostituiscono quelli del modello; i parametri che scrivi in un comando sostituiscono questi.',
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
    extra: 'Aggiungi un tiro salvezza, danni e segnalini mettendo i --parameters dopo il nome, per esempio: {example}',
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
  slots: {
    question: 'Slot incantesimo per {name}',
    level: 'Livello {level}',
    slots: 'Slot di livello {level}',
    none: 'Nessuno slot',
  },
  evasion: {
    evasion: 'Elusione',
    improved: 'Elusione migliorata',
    none: 'Nessuna',
    follow: 'Come il personaggio',
    blocked: '{name} non disponibile: {condition}',
    select: 'Seleziona uno o più token ed esegui di nuovo questo comando per impostarne l’Elusione.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (questo token)',
    fromCharacter: '{name}: {value} (il suo personaggio)',
    fromMarker: '{name}: {value} (il suo segnalino)',
    character: 'Tutti i token del personaggio',
    token: 'Solo i token selezionati',
    marker: 'Segnalini dei token',
    markerNote: 'Un token con uno di questi segnalini ha Elusione finché il segnalino è presente.',
    markerQuery: 'Nome del segnalino del token',
    markerClear: 'Dimentica {marker}',
    rules:
      'Conta per i tiri salvezza su Destrezza (D&D 5e) e sui Riflessi (Pathfinder 1e) contro un’area di effetto che infligge metà danni se il tiro riesce.',
    noMarker: 'In questa partita non c’è nessun segnalino chiamato «{marker}».',
    badCommand: 'Usa i pulsanti del riquadro Elusione per impostare chi ha Elusione.',
  },
  removed: {
    body: 'Questi token sono arrivati a 0 PF. Ora sono in fondo al livello della mappa, e non viene eliminato nulla finché non scegli tu.',
    all: 'Tutti',
    unnamed: 'Token senza nome',
    none: 'Nessun token in attesa di essere eliminato.',
    notWaiting: 'Quei token non sono più in attesa: sono già stati eliminati o ripristinati.',
    deleted: 'Eliminati: {names}',
    restored: 'Ripristinati: {names}',
  },
  messages: {
    noForeground:
      'Solo le partite Jumpgate hanno un livello in primo piano, quindi le aree vengono disegnate sul livello mappa.',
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
    undone: 'Annullato per {name}',
    tokenGone: '{name} non è più sulla mappa',
    alreadyApplied: 'È già stato applicato. Usa prima Annulla per applicarlo di nuovo.',
    nothingToUndo: 'Lì non c’è più nulla da annullare.',
    damageSet: '{name}: {amount} danni, pronti da applicare',
    heldDamage: '{name}: {amount} danni, non applicati (personaggio giocante)',
    heldHealing: '{name}: {amount} punti di cura, non applicati (personaggio giocante)',
    leftOut: '{name} è escluso da Applica tutto',
    resourceSpentUp: '{alias}: usati {cost}. Ora ne sono usati {value} su {limit}.',
    resourceSpentDown: '{alias} ridotto di {cost}. Valore attuale = {value}',
    notTriggered: '{alias}: {cost} usato per un’area rimossa prima di essere attivata.',
    gaveBack: '{alias}: {cost} restituito.',
    nothingToGiveBack: '{alias}: niente da restituire, perché non ce n’è più nessuno usato.',
    coneWidth: 'Impossibile calcolare l’ampiezza del cono, quindi si usa un cono di 90°.',
    coneFloat:
      'Un cono parte dall’incantatore e non può essere fluttuante, quindi si usa un cono di 90°. Per un cono di D&D 5e, usa --aoeType|5econe.',
    playerColour: 'Impossibile usare il colore del giocatore per {key}, quindi si usa il colore predefinito.',
    gridlessUnits:
      'Unità «u» su una mappa senza griglia: il raggio viene calcolato in pixel e sarà probabilmente molto più piccolo del previsto.',
    moveFirst: 'Sposta il token di controllo dell’area per disegnarla prima di attivarla.',
  },
  errors: {
    gmOnly: 'Solo il GM può farlo.',
    badSetting: '«{value}» non è un valore per l’impostazione {key}.',
    badSettingHint: 'Apri le Impostazioni e scegli un valore dall’elenco.',
    casterOnly: 'Solo il GM e il giocatore che ha lanciato quest’area di effetto possono farlo.',
    cardGone:
      'Quel riquadro è troppo vecchio per essere usato. SmartAoE conserva i risultati degli ultimi {count} riquadri.',
    undoFirst: 'I danni di {name} sono già stati applicati. Annullali prima di modificarli.',
    damageNumber:
      '«{value}» non è un numero intero. Scrivi i danni, un numero negativo per curare, oppure x per escludere il bersaglio.',
    defaultRolls:
      'I parametri predefiniti non possono contenere tiri in linea, perché verrebbero tirati una volta sola. Scrivi il tiro come <<8d6>> invece di [[8d6]].',
    noShape: 'Quella non è una forma. Scegline una dal menu delle forme.',
    imageShape: 'Solo cerchi e quadrati possono mostrare un’immagine. Ometti --aoeImage per le altre forme.',
    imageSource:
      'Roll20 non può usare quell’immagine. --aoeImage richiede l’indirizzo di un’immagine della tua libreria di Roll20, che inizia con https://files.d20.io/images/.',
    saveType: 'Valore di --saveType sconosciuto. Usa dex, ref o other.',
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
    apiNeedsIds: 'Quando SmartAoE viene chiamato da un’altra Mod, questa deve passare sia --selectedID sia --playerID.',
    apiNoPlayer:
      'L’area non è stata creata: nessun giocatore ha l’id «{id}» che un’altra Mod ha indicato come --playerID. Il {sample} di CRL è vuoto quando il tiro è stato fatto da una Mod e non da un giocatore.',
    alreadyPlaced: 'Questo pulsante non è più disponibile: l’area di questo tiro è già stata piazzata.',
    once: '--once richiede un id che sia nuovo a ogni tiro, per esempio {sample} di CRL 2.4.0 o successivo.',
    noOrigin:
      'Impossibile trovare l’incantatore da --selectedID. Se è stato passato l’id di un personaggio, controlla su quale pagina si trova il nastro dei giocatori.',
    manyTokens:
      'Ci sono {count} token di {name} sulla pagina. Seleziona quello che sta lanciando l’incantesimo, poi riprova.',
    saveDC:
      '--dc è vuoto, 0 o non è un numero, quindi il tiro salvezza non può essere tirato. Scrivi un numero, una somma come 13+4, oppure il nome di un valore sulla scheda dell’incantatore, per esempio --dc|spell_save_dc.',
    saveDCSheet:
      'Impossibile leggere la CD del tiro salvezza per {caster}: «{name}» manca, è vuoto o è 0 sulla sua scheda del personaggio. Scegli un incantatore che abbia quel valore, oppure scrivi la CD come numero.',
    resourceMissing: 'Risorsa «{name}» non trovata.',
    resourceNotNumber: 'Il valore attuale di {name} non è un numero ({value}).',
    resourceLimit: 'Il limite per {alias} («{limit}») non è stato trovato o non è un numero{shown}.',
    resourceWrite:
      'Impossibile aggiornare {alias} («{name}») sulla scheda, quindi l’area non è stata creata. Forse la scheda non permette alle Mod di modificarlo.',
    giveBackWrite: 'Impossibile restituire {alias} ("{name}"). Forse la scheda non permette alle Mod di modificarlo.',
    giveBackGone: 'Non c’è niente da restituire: è già stato restituito, o il messaggio è troppo vecchio.',
    slotLevel: 'Scrivi da --slot|{level} a --slot|9 per {name}, --slot|ask per farti chiedere, o --slot|none.',
    slotNotUsed: '{name} non usa uno slot incantesimo qui. Per qualsiasi altro costo, usa --resource.',
    slotGone: 'Quella domanda è troppo vecchia, o la sua area è già stata piazzata. Scegli di nuovo l’incantesimo.',
    noTokenMod:
      '“Danni tramite TokenMod” è attivo, ma TokenMod non è installata, quindi SmartAoE applica i danni da sé. Installa TokenMod o disattiva l’impostazione.',
    tokenModSilent:
      'TokenMod non ha risposto, quindi SmartAoE ha applicato i danni da sé. Controlla che TokenMod sia in funzione, o disattiva “Danni tramite TokenMod”.',
    tokenModLoop:
      '{name} è cambiato più di 10 volte in un minuto, quindi forse un trigger attiva sé stesso. SmartAoE ha applicato l’ultima modifica senza TokenMod per fermarlo.',
    notEnoughUp: '{alias} insufficiente! {alias} usato = {current} di {limit}, costo = {cost}',
    notEnoughDown: '{alias} insufficiente! {alias} attuale = {current}, costo = {cost}',
    createFailed: 'Roll20 non è riuscito a creare il disegno dell’area, quindi l’area non è stata creata.',
    offMap: 'Il --offset indicato porterebbe il token di controllo fuori dalla mappa.',
    size: 'Scrivi --size come larghezza totale di un cerchio o di un quadrato, per esempio --size|5ft. Per le altre forme usa --radius.',
    selfShape:
      'Solo un cerchio o un quadrato fluttuante con un raggio fisso può usare --controlTokName|self (per esempio --aoeType|circle, float con --radius|15ft).',
    controlTokColor: '--controlTokColor richiede uno di questi colori: {colours}.',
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
    whisperAll: 'Valore di --whisperAll sconosciuto. Usa gm, caster o everyone.',
    damageTo: 'Valore di --damageTo sconosciuto. Usa npcs o everyone.',
    layer: 'Valore di --aoeLayer sconosciuto. Usa objects, token, gm, map o foreground.',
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
    editQuery: 'Danni per {name} (x per escludere il bersaglio)',
    held: 'Non applicato automaticamente',
    editTitle: 'Modifica i danni o escludi questo bersaglio',
    resistance: 'resistenza',
    vulnerability: 'vulnerabilità',
    immunity: 'immunità',
    savePassed: 'tiro salvezza riuscito',
    nothingSet:
      'Questa AoE non ha né tiro salvezza né danni impostati, quindi non è stato tirato nulla. Aggiungili con --dc, --saveFormula, --damageFormula1.',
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
        'Con `--autoApply|true` danni e segnalini vengono applicati subito; altrimenti usa Applica tutto o i pulsanti nel riquadro. Fai clic sui danni di un bersaglio per modificarli o per escludere il bersaglio, e usa Annulla per tornare indietro su un risultato.',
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
        'Slot incantesimo: aggiungi `--slot|3` per spendere uno slot di quel livello dalla scheda dell’incantatore, o `--slot|ask` per farti chiedere. Attiva l’impostazione Slot incantesimo perché lo chieda ogni incantesimo del menu. I trucchetti, i privilegi di classe e Dragon’s Breath non chiedono mai. Gli slot di Pact Magic della scheda 2024 non si possono spendere con `--slot` né con `--resource`: la scheda non dà ai Mod un nome per questi slot.',
        'Senza aggiungere nulla, la scheda dei risultati mostra solo chi si trova nell’area, con trattini al posto dei tiri.',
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
      evasion: 'Imposta quali personaggi, token o segnalini dei token hanno Elusione o Elusione migliorata (solo GM).',
      removed: 'Elenca i token rimossi a 0 PF, per eliminarli o ripristinarli (solo GM).',
      help: 'Ricrea questa dispensa di aiuto e sussurra un link a essa.',
      trigger:
        'Attiva l’area del token di controllo selezionato (o quello di cui è dato l’id) su tutto ciò che contiene. Funziona anche selezionare uno dei quadretti dell’area.',
      query:
        'Attiva solo le aree che si sovrappongono al quadretto di un token, ad es. `!smartquery @{target|Choose a Target|token_id}` per gli effetti a inizio o fine turno.',
      rotate: 'Sposta l’origine di un cono all’angolo o al lato successivo dell’incantatore.',
      remove: 'Rimuove tutte le aree e i token di controllo collegati al token selezionato.',
      clearCache:
        'Dimentica tutti i collegamenti delle aree salvati nella partita (token e disegni restano). Usalo solo se i collegamenti sono danneggiati.',
      apply: 'Usato dai pulsanti del riquadro dei risultati. Di norma non si scrive a mano.',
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
        size: {
          values:
            'larghezza totale di un cerchio o di un quadrato (5ft è un quadretto da 5 ft); --radius è metà della larghezza',
          def: 'nessuna',
        },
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
          values: 'objects/token, gm, map o foreground (map evita il problema dei livelli di Jumpgate)',
          def: 'dall’impostazione',
        },
        ids: {
          values: 'id del token dell’incantatore / id del giocatore che controlla (per chiamate da altre Mod)',
          def: 'selezione',
        },
        once: {
          values:
            'un id con cui si può creare una sola area, così quando più pulsanti offrono lo stesso effetto solo il primo clic lo piazza; CRL ne fornisce uno per ogni tiro',
          def: 'nessuno',
        },
        controlTokName: {
          values: 'personaggio di cui si usa il token predefinito, oppure self',
          def: 'AoEControlToken',
        },
        controlTokSize: { values: 'dimensione in quadretti / faccia di un token a più facce', def: '1 / predefinita' },
        controlTokColor: {
          values:
            'colore del mirino di AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'dall’impostazione',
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
        aoeImage: {
          values:
            'indirizzo di un’immagine della tua libreria di Roll20, mostrata sotto le creature al posto dei quadretti (solo cerchi e quadrati)',
          def: 'nessuna',
        },
        fx: { values: 'effetto Roll20 <tipo>-<colore> su ogni quadretto colpito', def: 'nessuno' },
        sounds: { values: 'nomi delle tracce del jukebox', def: 'nessuno' },
        turnorder: { values: 'nome, valore, formula, linked', def: 'linked' },
        dc: {
          values:
            'CD del tiro salvezza: un numero, una somma come 13+4, o un valore sulla scheda dell’incantatore come spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'un tiro salvezza predefinito: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (scheda Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (scheda Pathfinder Community); pf2FORT, pf2REF, pf2WILL (scheda Pathfinder Second Edition by Roll20). O una formula tua: <<…>> e a{…} si tirano per ogni bersaglio, ma [[…]] si tira una volta sola, quindi tutti i bersagli ottengono lo stesso risultato',
          def: 'nessuno',
        },
        noSave: {
          values:
            'nessun tiro salvezza (presunto se manca --saveFormula) / nomeAttributo, valore per escludere personaggi',
          def: 'false / nessuno',
        },
        evasion: {
          values:
            'dex, ref o other: che cosa tira una tua --saveFormula / true o false: se Elusione conta, qualunque sia il tiro salvezza',
          def: 'dal tiro salvezza / auto',
        },
        damageFormula: {
          values: 'numero o tiro per ciascuna, fino a 10 formule; negativo cura; ognuna si può usare da sola',
          def: 'nessuno',
        },
        damageType: { values: 'tipo di danno di ogni formula', def: 'nessuno' },
        damageSaveRule: { values: 'operazione in caso di tiro salvezza riuscito', def: '*0.5' },
        bar: { values: 'barra/e da modificare, ad es. 3,1 / applica senza i pulsanti della chat', def: '1 / false' },
        damageTo: {
          values:
            'npcs o everyone: di chi sono i punti ferita che cambiano con Applica tutto e --autoApply. Con npcs, i danni di un personaggio giocante aspettano il proprio pulsante Applica',
          def: 'dall’impostazione',
        },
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
        slot: {
          values:
            'solo con !smartaoe spell: il livello dello slot incantesimo da spendere (3), ask per farti chiedere, o none. Se l’area viene rimossa prima di essere attivata, ti viene proposto di riavere lo slot',
          def: 'nessuno',
        },
        globalDamage: {
          values:
            'true: aggiunge i Global Damage Modifiers spuntati sulla scheda D&D 5e (2014) dell’incantatore, come Rage, ognuno con il suo tipo di danno. Le cure non cambiano. La scheda 2024 non li ha',
          def: 'false',
        },
        conditions: {
          values: 'segnalino/i su tiro salvezza fallito / riuscito (@# aggiunge un numero)',
          def: 'nessuno',
        },
        zeroHP: {
          values:
            'segnalino quando l’ultima barra arriva a 0 / togli il token dal tabellone a 0 e chiedi al GM di eliminarlo o ripristinarlo',
          def: 'nessuno / false',
        },
        casterCondition: { values: 'segnalino sull’incantatore, oppure "segnalino, onFail"', def: 'nessuno' },
        cardText: { values: 'titolo, sottotitoli e descrizione del riquadro (%br% = a capo)', def: 'SmartAoE' },
        hideNames: { values: 'mostra i bersagli come Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'chi riceve l’intero riquadro: gm (solo il GM), true o caster (il giocatore dell’incantatore), false o everyone / true sussurra solo i risultati al GM',
          def: 'dall’impostazione / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'vedi il README',
        },
      },
    },
    examples: {
      heading: 'Esempi',
      oneTarget: 'Un solo bersaglio, come Inflict Wounds: un’area di un quadretto',
      cube: 'Cubo di 20 ft che fluttua liberamente',
      cone: 'Cono 5e che ruota attorno all’incantatore',
      fireball: 'Fireball: tiro salvezza su DES, metà danni, segnalino a 0 PF',
      extraDamage:
        'Danni extra dai privilegi, tutti in un solo tiro: un soffio da 1d10 con Colpo Brutale, Frenesia e Ira',
      healing: 'Cura senza tiro salvezza',
      sheetRoll:
        'Usa un tiro per i danni fatto sulla scheda del personaggio (richiede la Mod Customizable Roll Listener): tira dalla scheda, poi fai clic sul pulsante nella chat. Se più token condividono il personaggio, seleziona prima l’incantatore',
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
      body: 'Le Mod possono reagire alle modifiche ai token fatte da SmartAoE con `SmartAoE.ObserveTokenChange(fn)` e leggere i segnalini di 0 PF che ha usato con `SmartAoE.ZeroHPMarkers()`. HealthColors li usa entrambi. Per le Mod che ascoltano solo TokenMod, attiva l’impostazione Danni tramite TokenMod. I trigger di ScriptCards hanno bisogno anche dell’attributo `listen_to_tokenmod` a `1` sul personaggio `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Consigli e limiti noti',
      rows: [
        [
          'Danni ridotti',
          'Passa il mouse sui danni di un bersaglio nel riquadro dei risultati per vedere che cosa li ha cambiati, ad es. «32 fuoco → 16 (resistenza) → 8 (tiro salvezza riuscito)».',
        ],
        [
          'Livelli in Jumpgate',
          'In Jumpgate i quadretti dell’area possono coprire i token (un problema di Roll20). Esegui `!smartaoe set aoeLayer auto` o aggiungi `--aoeLayer|map`. Il token di controllo resta sempre in primo piano, così puoi sempre spostarlo. Se un’area su «Primo piano» non si vede, la partita è aperta in Legacy, che non può disegnare quel livello: scegli «Mappa».',
        ],
        [
          'Ridisegno lento',
          'Tutti i quadretti vengono ridisegnati ogni volta che il token di controllo si sposta. Se sul tuo computer è lento, disegna meno con `--outlineOnly|true` o `--aoeImage`. Per usarlo ovunque, inseriscilo nell’impostazione Parametri predefiniti.',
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
          'Usa la Mod Script Sandbox v1.5. Tiri salvezza, attributi dei tipi di danno, `--ignore` e `--resource` leggono la scheda 2024; gli slot incantesimo (`lvlN_slots_expended`) salgono fino a `lvlN_slots_total`. La Resistenza alla magia deriva da un privilegio con quel nome. I danni a una barra collegata ai punti ferita della scheda (`hp`) cambiano anche la scheda. Se i punti ferita non sono mai stati cambiati sulla scheda, Roll20 cambia solo la barra: modificali lì una volta.',
        ],
        [
          'Personaggio giocante o PNG?',
          'Con «Solo i PNG» SmartAoE si basa sulla scheda. Un personaggio di D&D o Pathfinder è un PNG quando la sua scheda è impostata su PNG e, sulla scheda 2024, anche quando ha un grado di sfida. Se la scheda non lo dice, è un PNG il personaggio che nessun giocatore controlla.',
        ],
        [
          'Nessun token predefinito',
          'Il personaggio `AoEControlToken` ha bisogno di un token predefinito. Se un messaggio dice che non ne ha uno, elimina o rinomina il personaggio e riavvia la sandbox API: SmartAoE ne crea uno nuovo.',
        ],
        [
          'Collegamenti obsoleti',
          'Se le aree non corrispondono più alla mappa (ad es. dopo aver copiato delle pagine), esegui `!smartclearcache`.',
        ],
        [
          'Immagini nei pulsanti della chat',
          'Roll20 elimina il link di un pulsante della chat quando nel comando compaiono i due punti prima di qualsiasi `/`, `?` o `#`, quindi un clic non fa nulla. Se un pulsante con un’immagine non fa nulla, ometti `https://`: `--aoeImage|files.d20.io/images/…`.',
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

export default TRANSLATION;
