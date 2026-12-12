const TRANSLATION = {
  titles: {
    error: 'Errore',
    noTokenSelected: 'Nessun token selezionato',
    tokenError: 'Errore del token',
    missingDirection: 'Direzione mancante',
    invalidDirection: 'Direzione non valida',
    missingState: 'Stato mancante',
    invalidState: 'Stato non valido',
    missingAction: 'Azione mancante',
    invalidAction: 'Azione non valida',
    accessDenied: 'Accesso negato',
    invalidValue: 'Valore non valido',
    unknownCommand: 'Comando sconosciuto',
    moveError: 'Errore di movimento',
    macroExists: 'Macro già esistente',
    macroInstalled: 'Macro installata',
    invalidUsage: 'Sintassi errata',
    profileAssigned: 'Profilo assegnato',
    profileRemoved: 'Profilo rimosso',
    unknownProfile: 'Profilo sconosciuto',
    configuration: 'Impostazioni',
    settingsReset: 'Impostazioni ripristinate',
    scriptReady: 'Mod pronta',
    versionInfo: 'Informazioni sulla versione',
    creditsTitle: 'Riconoscimenti',
    adamsMenu: 'Pannello di controllo A.D.A.M.',
    adamsHelp: 'Guida di A.D.A.M.',
    adamsSettings: 'Impostazioni di A.D.A.M.',
    profiles: 'Profili configurati',
    tokenProfile: 'Profilo del token',
    success: 'Fatto',
    langSet: 'Lingua cambiata',
    langInvalid: 'Lingua non valida',
    profileCreated: 'Profilo creato',
    profileUpdated: 'Profilo aggiornato',
    profileDeleted: 'Profilo eliminato',
    profileRenamed: 'Profilo rinominato',
    draftSubmitted: 'Bozza inviata',
    draftApproved: 'Bozza approvata',
    draftRejected: 'Bozza rifiutata',
    pendingDrafts: 'Bozze di profilo in attesa',
    profileCreationMode: 'Creazione dei profili',
    draftNotification: 'Bozza di profilo in attesa',
    welcome: 'Benvenuti in A.D.A.M.',
  },
  errors: {
    noTokenSelected:
      'Nessun token selezionato. Seleziona prima un token, poi fai clic su una direzione.',
    noTokenSelectedStill: 'Ancora nessun token selezionato.',
    noTokenSelectedPersistent: 'Ammiro la tua tenacia. Seleziona prima un token.',
    tokenNotFound: 'Impossibile trovare il token selezionato.',
    missingDirection:
      'Indica una direzione. Esempio: <code>!adam --move n</code><br><em>Direzioni: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Direzione sconosciuta: <strong>{value}</strong><br><br>Valori ammessi: n, ne, e, se, s, sw, w, nw (o il nome per esteso, come north, northeast)',
    missingState: 'Indica uno stato.<br>Valori ammessi: {states}',
    invalidState: 'Stato sconosciuto: <strong>{value}</strong><br><br>Valori ammessi: {states}',
    missingAction: "Indica un'azione. Esempi: help, spellcast, rage, dash, sneak, idle, combat",
    invalidAction:
      'Azione sconosciuta: <strong>{value}</strong><br><br>Azioni conosciute: {actions}',
    accessDeniedConfig: 'Solo il GM può modificare le impostazioni.',
    accessDeniedProfileAssign: 'Solo il GM può assegnare i profili.',
    accessDeniedProfileRemove: 'Solo il GM può rimuovere i profili.',
    accessDeniedMacro: 'Solo il GM può installare la macro.',
    accessDeniedReset: 'Solo il GM può ripristinare le impostazioni.',
    unknownCommand:
      "Comando sconosciuto. Scrivi <code>!adam --help</code> per vedere l'elenco dei comandi.",
    moveFailed: 'Movimento non riuscito.',
    gridSizeInvalid:
      'La dimensione della griglia deve essere un numero intero tra 10 e 1000 (pixel).',
    moveDistanceInvalid:
      'La distanza di movimento deve essere un numero intero tra 1 e 20 (caselle).',
    autoFaceInvalid: "L'orientamento automatico accetta solo on oppure off.",
    humourInvalid: "L'umorismo accetta solo on oppure off.",
    langInvalid: 'Lingua non valida. Lingue disponibili: {locales}',
    profileUsage:
      'Sintassi: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Sintassi: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'Il profilo <strong>{id}</strong> non esiste. Scrivi <code>!adam --profile list</code> per vedere i profili disponibili.',
    profileUnknownSub:
      'Sottocomando di profilo sconosciuto: <strong>{sub}</strong><br><br>Valori ammessi: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'ID profilo non valido: <strong>{id}</strong>. Usa solo lettere, numeri, trattini e trattini bassi (massimo 50 caratteri).',
    profileAlreadyExists:
      'Il profilo <strong>{id}</strong> esiste già. Modificalo con <code>!adam --profile edit-side</code> oppure eliminalo prima.',
    profileNotFound: 'Profilo <strong>{id}</strong> non trovato.',
    profileCreateUsage:
      'Sintassi: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Sintassi: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Sintassi: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Sintassi: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Sintassi: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Sintassi: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'Nessuna bozza in attesa per <strong>{id}</strong>. Inviane una con <code>!adam --profile draft</code>.',
    profileGmOnly: 'Solo il GM può creare profili.',
    profileEditGmOnly: 'Solo il GM può modificare questo profilo.',
    profileDeleteGmOnly: 'Solo il GM può eliminare questo profilo.',
    profileGlobalReadOnly:
      'Il profilo <strong>{id}</strong> è un profilo globale e solo il GM può modificarlo.',
    profileNotOwned: 'Il profilo <strong>{id}</strong> non è tuo, quindi non puoi modificarlo.',
    profileModeRequiresDraft:
      'In questa partita i nuovi profili devono essere approvati dal GM. Invia una bozza con <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
    profileAssignNoControl: 'Puoi assegnare profili personali solo ai token che controlli.',
    profileAssignNotOwned:
      'Puoi assegnare solo i tuoi profili, e solo ai token che controlli. Il profilo <strong>{id}</strong> appartiene a un altro giocatore.',
    profileCreationModeInvalid:
      'Modalità di creazione dei profili non valida. Valori ammessi: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Solo il GM può esaminare le bozze in attesa.',
    profileApproveGmOnly: 'Solo il GM può approvare le bozze di profilo.',
    profileRejectGmOnly: 'Solo il GM può rifiutare le bozze di profilo.',
    invalidAnimSet: 'Il set di animazione deve essere north oppure south.',
    invalidSideNumber: 'Il numero della faccia deve essere un intero positivo (da 1 in su).',
    noDrafts: 'Nessuna bozza di profilo in attesa.',
    profileDraftConflict:
      'Esiste già una bozza in attesa per <strong>{id}</strong> e appartiene a un altro giocatore.',
    profileDraftNotGmApproved:
      'Si possono inviare bozze solo quando la modalità di creazione dei profili è <code>gm-approved</code>.',
    profileApproveConflict:
      'Esiste già un profilo attivo chiamato <strong>{id}</strong>. Eliminalo prima di approvare questa bozza.',
    macroExists: 'Esiste già una macro chiamata «<strong>{name}</strong>».',
    showReadyMessageInvalid: 'Il messaggio di avvio accetta solo on oppure off.',
    simonUnknown:
      'Simon non sa come fare: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> ora guarda verso <strong>{direction}</strong>.',
    stateSet: 'Stato di <strong>{token}</strong>: <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> – azione: <strong>{action}</strong> → stato: <strong>{state}</strong>.',
    profileAssigned: 'Profilo <strong>{id}</strong> assegnato a <strong>{token}</strong>.',
    profileRemoved: 'Profilo rimosso da <strong>{token}</strong>.',
    profileCreated: 'Profilo <strong>{id}</strong> creato.',
    profileSideSet: 'Profilo <strong>{id}</strong>: {state}/{animSet} → faccia {number}.',
    profileRenamed: 'Profilo <strong>{id}</strong> rinominato in <strong>{name}</strong>.',
    profileDeleted: 'Profilo <strong>{id}</strong> eliminato.',
    profileDraftSubmitted:
      'Bozza del profilo <strong>{id}</strong> inviata al GM per l’approvazione.',
    profileDraftApproved:
      'Bozza del profilo <strong>{id}</strong> approvata e aggiunta ai profili attivi.',
    profileDraftRejected: 'La bozza del profilo <strong>{id}</strong> è stata rifiutata.',
    macroInstalled:
      'La macro globale «<strong>{name}</strong>» è stata creata ed è visibile a tutti i giocatori.',
    configUpdated: 'Impostazioni salvate.',
    settingsReset: '<strong>Tutte le impostazioni sono tornate ai valori predefiniti.</strong>',
    langSet: 'Lingua impostata su {locale}.',
  },
  settings: {
    gridSize: 'Dimensione della griglia',
    gridSizeDesc: '{size} px per casella',
    moveDistance: 'Distanza di movimento',
    moveDistanceDesc: '{squares} casella/e — {pixels} px per movimento',
    autoFace: 'Orientamento automatico nel movimento',
    humour: 'Umorismo (easter egg)',
    language: 'Lingua',
    profileCreationMode: 'Creazione dei profili',
    on: 'Attivo',
    off: 'Disattivo',
    showReadyMessage: {
      label: 'Mostra il messaggio di avvio al caricamento',
      desc: "Sussurra al GM una breve scheda con i pulsanti Menu, Guida e Opzioni ogni volta che si avvia la sandbox dell'API.",
    },
    moreInHelp: 'La dispensa della guida elenca tutti i comandi e le impostazioni.',
  },
  profiles: {
    none: 'Nessun profilo di token animato configurato.',
    noProfile: 'Al token selezionato non è assegnato alcun profilo.',
    id: 'ID profilo',
    displayName: 'Nome visualizzato',
    mappedStates: 'Stati associati',
    noneValue: '(nessuno)',
    personal: 'personale',
    owner: 'Proprietario',
    submittedBy: 'inviato da',
    approveHint:
      'Scrivi !adam --profile approve &lt;id&gt; per approvare o reject &lt;id&gt; per rifiutare.',
  },
  menu: {
    title: 'Pannello di controllo A.D.A.M.',
    movement: 'Movimento',
    facing: 'Orientamento',
    state: 'Stato',
    stateLabel: 'Stato',
    facingLabel: 'Orientamento',
    profileLabel: 'Profilo',
    noProfile: 'Nessun profilo',
    help: 'Guida',
    config: 'Opzioni',
    states: {
      idle: 'Fermo',
      combat: 'Combattimento',
      walk: 'Camminare',
      dash: 'Scattare',
      sneak: 'Furtività',
      rage: 'Ira',
      spellcasting: 'Lanciare incantesimo',
      help: 'Aiutare',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Versione',
    updatedLabel: 'Aggiornato',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Alimentato da SIMON.<br>Che di sicuro non si chiama Simon.',
    ready: 'MOD PRONTA',
  },
  buttons: {
    menu: 'Menu',
    help: 'Guida',
    settings: 'Opzioni',
    hideReady: 'Nascondi al caricamento',
    installMacro: 'Installa la macro',
    helpHandout: 'Apri la dispensa della guida',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> è pronta.',
    hint: "Per vedere una breve scheda ogni volta che si avvia la sandbox dell'API, attiva «{setting}» nelle impostazioni.",
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> è pronta. Seleziona un token e apri il menu per muoverlo, orientarlo e animarlo, oppure installa la macro ADAM-Menu per i tuoi giocatori.',
  },
  handout: {
    intro:
      'A.D.A.M. muove, gira e anima i token con comandi in chat, con il pannello di controllo o con pulsanti nelle tue voci del diario.',
    commands: {
      heading: 'Comandi',
      note: 'Scrivi i comandi esattamente come sono indicati: le loro parole restano in inglese in tutte le lingue.',
      colCommand: 'Comando',
      colDescription: 'Cosa fa',
    },
    settings: {
      heading: 'Impostazioni',
      body: 'Solo il GM può modificare le impostazioni. La maggior parte si può impostare anche nelle opzioni One-Click della Mod.',
      colSetting: 'Impostazione',
      colCommand: 'Comando',
      colDefault: 'Predefinito',
    },
    languages: {
      heading: 'Lingue',
      body: 'Scegli la lingua con !adam --config language <code>.',
      switch: 'Fai clic su un codice per passare a quella lingua.',
      colCode: 'Codice',
      colName: 'Lingua',
      colNative: 'Nome originale',
    },
  },
  names: {
    token: 'Token',
    unknownToken: 'Token sconosciuto',
  },
  reference: {
    movement: {
      title: 'Movimento',
      note: 'Direzioni: {directions} (o il nome per esteso: north, northeast, ecc.)',
      move: 'Sposta il token selezionato di un passo.',
    },
    facing: {
      title: 'Orientamento',
      face: 'Gira il token senza spostarlo.',
    },
    state: {
      title: 'Stato',
      note: 'Stati: {states}',
      state: 'Imposta lo stato di movimento o di azione del token.',
      action: 'Altro nome di <code>--state</code>. Accetta anche spellcast e mage-hand.',
    },
    menu: {
      title: 'Menu',
      menu: 'Apre il pannello di controllo di A.D.A.M. per il token selezionato.',
    },
    config: {
      title: 'Impostazioni (GM)',
      show: 'Mostra le impostazioni attuali.',
      gridSize: 'Pixel per casella della griglia (predefinito: 70).',
      moveDistance: 'Caselle per movimento (predefinito: 1).',
      autoFace: 'Gira il token nella direzione in cui si muove (predefinito: on).',
      humour: 'Risposte easter egg (predefinito: on).',
      language: 'Lingua dei messaggi (per esempio fr, de, ja).',
      profileCreationMode:
        'Chi può creare profili: gm-only (predefinito), gm-approved o all-users.',
      reset: 'Riporta tutte le impostazioni ai valori predefiniti.',
    },
    profiles: {
      title: 'Profili dei token animati',
      note: 'Un profilo collega lo stato e l’orientamento di un token alle facce di un token da tabella casuale.',
      list: 'Elenca tutti i profili.',
      show: 'Mostra il profilo del token selezionato.',
      create: 'Crea un nuovo profilo vuoto.',
      editSide: 'Sceglie la faccia mostrata per uno stato e un orientamento.',
      rename: 'Rinomina un profilo.',
      delete: 'Elimina un profilo.',
      assign: 'Assegna un profilo al token selezionato.',
      remove: 'Toglie il profilo dal token selezionato.',
    },
    drafts: {
      title: 'Bozze da far approvare al GM',
      draft: 'Invia una bozza di profilo al GM perché la esamini.',
      draftSide: 'Sceglie, in una bozza, la faccia mostrata per uno stato e un orientamento.',
      review: 'Elenca le bozze in attesa di esame (solo GM).',
      approve: 'Approva una bozza (solo GM).',
      reject: 'Rifiuta una bozza (solo GM).',
    },
    info: {
      title: 'Informazioni',
      version: 'Mostra la versione.',
      credits: 'Mostra i riconoscimenti.',
      help: 'Mostra questa guida.',
      installMacro: 'Installa la macro ADAM-Menu (solo GM).',
    },
    simon: {
      title: 'Alias easter egg',
      move: 'Uguale a <code>{command} --move</code>.',
      state: 'Uguale a <code>{command} --state</code>.',
      face: 'Uguale a <code>{command} --face</code>.',
      action: 'Uguale a <code>{command} --action</code>.',
    },
    journal: {
      title: 'Pannelli di controllo nel diario',
      note: 'Metti dei pulsanti nelle tue voci del diario per crearti dei pannelli di controllo. Per esempio:',
      moveN: 'Muovi a nord.',
      moveNw: 'Muovi a nord-ovest.',
      menu: 'Apri il pannello di controllo.',
    },
  },
};

export default TRANSLATION;
