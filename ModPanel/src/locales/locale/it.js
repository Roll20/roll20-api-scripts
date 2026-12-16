const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Impostazioni di ModPanel',
    help: 'Comandi di ModPanel',
    test: 'Schede di prova di Mod Panel for Roll20',
    wizard: 'Procedura guidata',
    status: 'Stato del gruppo',
    note: 'Nota',
    publicCard: 'Messaggio pubblico',
    journal: 'Handout',
  },
  welcome: {
    body: "**ModPanel {version}** è installato. È il compagno dell'estensione per browser Mod Panel for Roll20: invia le schede di prova per vedere l'estensione spostare le schede dei Mod dalla chat al suo pannello laterale.",
  },
  ready: {
    body: '**ModPanel {version}** è pronto.',
    hint: 'Per vedere una breve scheda di avvio a ogni avvio della sandbox API, attiva «{setting}» nelle Impostazioni.',
  },
  menu: {
    body: "Invia le schede di prova per provare l'estensione Mod Panel for Roll20, oppure apri l'handout di Aiuto per scoprire cosa fa e come gli altri Mod possono usarla.",
  },
  test: {
    intro:
      "Ogni pulsante invia un tipo di scheda. Con l'estensione, le schede marcate passano nel suo pannello; senza, restano in chat.",
    wizardStep: 'Passo {step} di {steps}: {text}',
    wizardSize: 'scegli una dimensione.',
    wizardColour: 'scegli un colore.',
    wizardConfirm: 'conferma.',
    wizardKeyNote: 'Ogni passo ha la stessa chiave, quindi ognuno sostituisce il precedente.',
    wizardDone: '**Fatto.** Tutti e tre i passi sono completati.',
    wizardCancelled: 'Annullato.',
    status: 'Punti ferita di esempio: **{value}** su {max} (aggiornato {count} volte).',
    statusNote: 'Questa scheda ha una chiave, quindi Aggiorna la sostituisce nel pannello.',
    note: 'Nota {count}: le note non hanno chiave, quindi si impilano.',
    plainFirst:
      "Sussurro semplice A, senza marcatore. L'estensione lo sposta come scheda di un Mod, a meno che «{sender}» non sia nel suo elenco dei mittenti da non spostare mai.",
    plainSecond: 'Sussurro semplice B, dallo stesso mittente, quindi Roll20 omette il nome.',
    publicBody:
      "Un messaggio pubblico, inviato a tutti senza marcatore. L'estensione non lo sposta mai.",
  },
  buttons: {
    menu: 'Menu',
    test: 'Schede di prova',
    help: 'Aiuto',
    settings: 'Impostazioni',
    hideReady: "Nascondi all'avvio",
    wizard: 'Procedura',
    status: 'Stato',
    note: 'Nota',
    plain: 'Sussurri semplici',
    public: 'Messaggio pubblico',
    small: 'Piccolo',
    large: 'Grande',
    red: 'Rosso',
    blue: 'Blu',
    confirm: 'Conferma',
    cancel: 'Annulla',
    startAgain: 'Ricomincia',
    refresh: 'Aggiorna',
  },
  values: {
    on: 'Attivo',
    off: 'Disattivo',
  },
  settings: {
    language: {
      label: 'Lingua',
      desc: "Lingua delle schede e dell'handout di Aiuto.",
    },
    allowPlayerTest: {
      label: 'I giocatori possono inviare le schede di prova',
      desc: 'Consente ai giocatori di inviarsi le schede di prova. Se disattivo, può farlo solo il GM.',
    },
    showReadyMessage: {
      label: 'Mostra il messaggio di avvio al caricamento',
      desc: 'Sussurra al GM una breve scheda con i pulsanti Menu, Aiuto e Impostazioni a ogni avvio della sandbox API.',
    },
  },
  help: {
    menu: 'Apri il menu.',
    test: 'Apri il menu delle schede di prova.',
    testParts:
      'Invia una scheda di prova: la procedura guidata, la scheda di stato, una nota, due sussurri semplici o un messaggio pubblico.',
    set: 'Apri le impostazioni, o modificane una.',
    journal: "Ricrea l'handout di Aiuto.",
    help: 'Mostra questo elenco di comandi.',
    handout: "La guida completa è nell'handout {handout}.",
  },
  journal: {
    rebuilt: "L'handout di Aiuto è stato ricreato.",
  },
  errors: {
    gmOnly: 'Solo il GM può usare quel comando di ModPanel.',
    playerTestOff: 'Il GM non ha consentito ai giocatori di inviare le schede di prova.',
    unknownCommand: 'Comando ModPanel sconosciuto: {command}',
    badSetting: 'Impossibile impostare {key} su «{value}».',
    badSettingHint: 'Apri le impostazioni con !modpanel set e usa i pulsanti.',
    internal: 'Qualcosa è andato storto in ModPanel. I dettagli sono nella console API.',
  },
  handout: {
    subtitle: "Compagno dell'estensione per browser Mod Panel for Roll20",
    versionLabel: 'Versione',
    overview: {
      heading: "Che cos'è",
      body: "Mod Panel for Roll20 è un'estensione per browser che sposta le schede dei Mod (menu, richieste, procedure guidate e schede di stato) fuori dalla chat in un pannello laterale, così la chat resta ai giocatori. Sposta le schede che un Mod marca per essa, le schede sussurrate da qualsiasi Mod e quelle dei mittenti che elenchi; i messaggi pubblici e tutto il resto restano in chat.",
      unchanged:
        "Cambia solo ciò che mostra il tuo browser. Nulla viene rimosso dalla partita o dall'archivio della sua chat. Senza l'estensione, o con l'estensione disattivata, la chat mostra ogni scheda esattamente come prima, quindi allo stesso tavolo possono esserci giocatori che la usano e giocatori che non la usano.",
    },
    install: {
      heading: "Installare l'estensione",
      stores:
        "I link al Chrome Web Store, a Microsoft Edge Add-ons e a Firefox Add-ons verranno aggiunti qui quando l'estensione sarà pubblicata. Fino ad allora, caricala non pacchettizzata:",
      steps: [
        'Apri la pagina delle estensioni del browser (chrome://extensions in Chrome, edge://extensions in Edge).',
        'Attiva la Modalità sviluppatore.',
        "Fai clic su Carica estensione non pacchettizzata e scegli la cartella dell'estensione.",
        'Apri o ricarica la tua partita Roll20. Il pannello compare accanto alla chat.',
      ],
      firefox:
        "In Firefox, apri about:debugging#/runtime/this-firefox, fai clic su Load Temporary Add-on (carica componente aggiuntivo temporaneo) e scegli il file manifest.json nella cartella dell'estensione. Resta attiva fino alla chiusura di Firefox.",
      mod: "Questo Mod è facoltativo: l'estensione funziona anche senza. Installalo per avere le schede di prova e questa guida, e perché gli altri Mod possano marcare le loro schede tramite la sua API.",
    },
    using: {
      heading: 'Usare il pannello',
      points: [
        "Ognuno installa l'estensione per sé: il GM e ogni giocatore vedono solo le schede sussurrate a loro.",
        'Il pannello segue il tema chiaro o scuro di Roll20, oppure puoi fissarne uno nelle impostazioni (⚙).',
        "Nelle impostazioni, scegli una finestra mobile o un pannello laterale sinistro. Trascina la finestra mobile dalla barra del titolo e ridimensionala dall'angolo. Il pannello laterale sinistro si trova sul bordo sinistro dello schermo e sposta verso destra la barra degli strumenti di Roll20.",
        '⧉ apre il pannello in una finestra propria, per esempio su un secondo monitor. Chiudi quella finestra, o fai di nuovo clic su ⧉, per riportare indietro il pannello.',
        'Il menu a discesa in alto mostra le schede di tutti i Mod, o solo quelle dei Mod che selezioni.',
        'I pulsanti nel pannello funzionano come in chat: un clic esegue il comando del Mod a tuo nome.',
        "× su una scheda la chiude; × sull'intestazione di un Mod svuota quel Mod. – comprime la finestra mobile alla barra del titolo; « comprime il pannello laterale sinistro in una striscia stretta. Le nuove schede vengono contate mentre è compresso.",
        "Move cards from any Mod, nelle impostazioni (⚙), è attivo all'inizio: ogni scheda sussurrata da un Mod passa nel pannello, anche dai Mod che non marcano le loro schede. Sotto, elenca i mittenti le cui schede vanno sempre spostate e quelli le cui schede non vanno mai spostate.",
        'Togli la spunta a Move Mod cards out of chat per riportare in un colpo tutte le schede in chat, per esempio se il supporto di Roll20 ti chiede di disattivare le estensioni.',
        'Dopo un ricaricamento, il pannello si ricostruisce dalla cronologia della chat. Le schede inviate con noarchive non sono in quella cronologia, quindi spariscono, come dalla chat.',
      ],
    },
    testing: {
      heading: 'Schede di prova',
      intro:
        'Digita !modpanel test, o fai clic su Schede di prova nel menu. Le schede vengono sussurrate a chi le chiede (anche ai giocatori, se il GM lo consente):',
      points: [
        'Procedura: tre passi che condividono una chiave, quindi il pannello mostra solo il passo attuale. Annulla la termina.',
        'Stato: una scheda con una chiave che Aggiorna sostituisce sul posto.',
        'Nota: le note non hanno chiave, quindi si impilano.',
        "Sussurri semplici: due sussurri non marcati da un secondo mittente, per provare l'impostazione per i sussurri di qualsiasi Mod e gli elenchi dei mittenti.",
        'Messaggio pubblico: inviato a tutti, quindi resta sempre in chat.',
      ],
    },
    authors: {
      heading: 'Per gli autori di Mod',
      intro:
        'Per inviare una scheda al pannello, inserisci uno span marcatore nascosto in un punto qualsiasi della scheda:',
      points: [
        'mod raggruppa le tue schede nel pannello. Usa solo lettere, cifre, - e _.',
        'key è facoltativo. Una nuova scheda con gli stessi mod e key sostituisce quella precedente, così una procedura guidata mostra solo il passo attuale. Le schede senza key si impilano.',
        "title è facoltativo e compare nell'intestazione della scheda. Non deve contenere |.",
        "Senza l'estensione lo span è invisibile, perché Roll20 mantiene gli span con display:none, quindi la chat mostra la scheda come al solito.",
        "Non mettere mai doppie parentesi quadre (un tiro in linea) nell'HTML di una scheda: Roll20 le tira, e un tiro errato può bloccare la sandbox API.",
        'Una coppia di asterischi rende il testo in corsivo nella chat. Invia &#42; per un asterisco letterale.',
      ],
      apiIntro:
        'Con ModPanel installato, usa ModPanel.tag(mod, key, title). Pulisce mod e key, toglie | dal titolo, lo codifica e restituisce lo span:',
      fallbackIntro:
        'Perché il tuo Mod funzioni anche senza ModPanel, copiaci questa funzione di supporto. Senza ModPanel scrive lei stessa lo span, quindi rispetta le regole qui sopra per i valori:',
    },
    privacy: {
      heading: 'Privacy',
      body: 'Non mettere segreti nelle schede. Una scheda nel pannello non è più privata di un sussurro in chat.',
    },
    commands: {
      heading: 'Comandi',
      intro:
        'I giocatori possono usare solo le schede di prova, e solo se il GM lo consente. Tutti gli altri comandi sono per il GM.',
      colCommand: 'Comando',
      colDesc: 'Cosa fa',
    },
    settings: {
      heading: 'Impostazioni',
      intro: 'Modificale con !modpanel set, o nella pagina del Mod nella schermata API Scripts.',
      colKey: 'Impostazione',
      colName: 'Nome',
      colDesc: 'Cosa fa',
    },
    languages: {
      heading: 'Lingue',
      body: 'Le schede e questo handout sono disponibili in 24 lingue.',
      switch: 'Fai clic su un codice per passare a quella lingua.',
      colCode: 'Codice',
      colName: 'Lingua',
      colNative: 'Nome originale',
    },
    credits: {
      heading: 'Riconoscimenti',
      maintainer: 'Scritto da',
    },
    footer: 'Digita !modpanel per il menu.',
  },
};

export default TRANSLATION;
