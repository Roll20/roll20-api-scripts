const TRANSLATION = {
  titles: {
    menu: 'Impostazioni di Concentration',
    help: 'Comandi di Concentration',
    status: 'Chi si sta concentrando',
    advantage: 'Vantaggio ai tiri salvezza di concentrazione',
    reset: 'Ripristina Concentration',
    concentration: 'Concentrazione',
    save: 'Tiro salvezza di concentrazione',
    check: 'Prova di concentrazione',
  },
  welcome: {
    body: 'Concentration {version} è pronto. Per iniziare, seleziona la pedina di un incantatore e digita {command} seguito dal nome di un incantesimo. Nel menu trovi le impostazioni.',
  },
  ready: {
    body: 'Concentration {version} è pronto.',
    hint: 'Per vedere un breve riquadro di avvio ogni volta che parte la sandbox dell’API, attiva «{setting}» nelle Impostazioni.',
  },
  messages: {
    migrated:
      'Aggiornato dalla versione 1.0. Le impostazioni e l’elenco dei vantaggi sono stati mantenuti, e le vecchie macro funzionano ancora.',
    reconciled:
      'Sincronizzato con la mappa: pedine in concentrazione trovate: {added}; voci vecchie rimosse: {dropped}.',
    settingChanged: '{setting} ora è {value}.',
    confirmReset:
      'Riportare tutte le impostazioni ai valori predefiniti e svuotare l’elenco dei vantaggi? Gli indicatori di concentrazione sulla mappa restano.',
    reset: 'Impostazioni riportate ai valori predefiniti.',
    journal: 'Dispense ricreate: {help} e {deck}.',
  },
  notices: {
    started: '{name} ora si concentra su {spell}.',
    startedNoSpell: '{name} ora si concentra.',
    switched: '{name} smette di concentrarsi su {old} e ora si concentra su {spell}.',
    switchedNoSpell: '{name} ora si concentra.',
    ended: '{name} non si concentra più su {spell}.',
    endedNoSpell: '{name} non si concentra più.',
    lost: '{name} perde la concentrazione su {spell}.',
    lostNoSpell: '{name} perde la concentrazione.',
    kept: '{name} mantiene la concentrazione su {spell}.',
    keptNoSpell: '{name} mantiene la concentrazione.',
    zeroHp: '{name} scende a 0 punti ferita e perde la concentrazione su {spell}.',
    zeroHpNoSpell: '{name} scende a 0 punti ferita e perde la concentrazione.',
    checkNeeded:
      '{name} deve effettuare un tiro salvezza su Costituzione per mantenere la concentrazione: {dc}.',
  },
  save: {
    dc: 'CD',
    dcValue: 'CD {dc}',
    modifier: 'Modificatore',
    roll: 'Tiro',
    advantageRoll: '{first} e {second} (vantaggio)',
    success: 'Successo',
    failure: 'Fallimento',
  },
  menu: {
    concentratingCount: 'In concentrazione: {count}',
    settings: 'Impostazioni',
    footer:
      'Digita {command} per tornare qui. Tutti i pulsanti sono anche nella dispensa «{deck}».',
  },
  status: {
    none: 'Nessuno si sta concentrando.',
  },
  advantage: {
    intro:
      'I personaggi impostati su Attivo effettuano i tiri salvezza di concentrazione con vantaggio, come con il talento Incantatore da Guerra. Vale per i tiri salvezza automatici.',
    none: 'Non ci sono personaggi in questa partita.',
  },
  buttons: {
    roll: 'Tira',
    advantage: 'Vantaggio',
    status: 'Stato',
    advantageMenu: 'Menu vantaggio',
    help: 'Aiuto',
    reset: 'Ripristina',
    confirmReset: 'Ripristina impostazioni',
    end: 'Termina',
    menu: 'Menu',
    concentrate: 'Concentrati su…',
    toggle: 'Attiva/disattiva',
    journal: 'Ricrea le dispense',
    deck: 'Plancia comandi',
    hideReady: 'Nascondi al caricamento',
  },
  prompts: {
    spell: 'Incantesimo',
  },
  values: {
    on: 'Attivo',
    off: 'Disattivo',
    bar: 'Barra {bar}',
    unnamed: 'Senza nome',
    sendTo: {
      everyone: 'Tutti',
      character: 'Personaggio',
      gm: 'Master',
    },
    supportMode: {
      basic: 'Base',
      detailed: 'Dettagliato',
    },
  },
  settings: {
    language: {
      label: 'Lingua',
      desc: 'La lingua dei messaggi in chat e delle dispense.',
    },
    command: {
      label: 'Comando',
      desc: 'Il comando di chat, senza il «!». Le macro della versione 1.0 usano concentration.',
    },
    statusmarker: {
      label: 'Indicatore di stato',
      desc: 'L’indicatore della pedina che mostra la concentrazione. Si possono usare indicatori personalizzati.',
    },
    bar: {
      label: 'Barra dei PF',
      desc: 'La barra della pedina che contiene i punti ferita. I danni su questa barra richiedono un tiro salvezza di concentrazione.',
    },
    send_reminder_to: {
      label: 'Invia promemoria a',
      desc: 'Chi vede i messaggi e i tiri salvezza di concentrazione: tutti, il Master o i giocatori del personaggio (il Master ne riceve una copia).',
    },
    auto_add_concentration_marker: {
      label: 'Indicatore auto. conc.',
      desc: 'Aggiunge l’indicatore quando un incantesimo a concentrazione viene lanciato da una scheda.',
      hint: 'Schede di D&D 5e 2014 (OGL) e 2024.',
    },
    auto_roll_save: {
      label: 'Tiro salvezza auto',
      desc: 'Effettua il tiro salvezza appena una pedina in concentrazione subisce danni. Se è disattivo, il promemoria ha i pulsanti Tira e Vantaggio.',
    },
    show_roll_button: {
      label: 'Pulsante di tiro',
      desc: 'Aggiunge i pulsanti Tira e Vantaggio al promemoria quando Tiro salvezza auto è disattivo.',
    },
    end_at_zero: {
      label: 'Termina a 0 PF',
      desc: 'Termina la concentrazione senza tiro salvezza quando una pedina scende a 0 punti ferita.',
    },
    bonus_attribute: {
      label: 'Attributo bonus',
      desc: 'L’attributo della scheda sommato ai tiri salvezza di concentrazione. constitution_save_mod funziona con le schede di D&D 5e 2014 e 2024.',
    },
    debug: {
      label: 'Modalità debug',
      desc: 'Scrive note sul rilevamento degli incantesimi e sui tiri salvezza nella console dell’API, per le richieste di supporto.',
    },
    support_mode: {
      label: 'Modalità supporto',
      desc: 'Quanto scrive Modalità debug: Base (breve) o Dettagliato.',
    },
    showReadyMessage: {
      label: 'Mostra il messaggio di pronto al caricamento',
      desc: 'Sussurra al Master un breve riquadro con i pulsanti Menu, Aiuto e Stato ogni volta che parte la sandbox dell’API.',
    },
  },
  help: {
    menu: 'Senza nulla selezionato (Master): apre le impostazioni. Con pedine selezionate: avvia o termina la concentrazione.',
    toggle:
      'Le pedine selezionate si concentrano su un incantesimo. Indica un altro incantesimo per cambiare; ripeti il comando per terminare.',
    end: 'Termina la concentrazione delle pedine selezionate.',
    status: 'Elenca chi si sta concentrando, con i pulsanti Termina.',
    config: 'Cambia un’impostazione, per esempio config auto_roll_save|false.',
    advantageMenu:
      'Sceglie quali personaggi effettuano i tiri salvezza di concentrazione con vantaggio.',
    toggleAdvantage: 'Attiva o disattiva il vantaggio per un personaggio.',
    roll: 'Effettua un tiro salvezza dal pulsante Tira o Vantaggio di un promemoria.',
    journal: 'Ricrea le dispense di aiuto e della plancia comandi.',
    reset: 'Riporta tutte le impostazioni ai valori predefiniti.',
    help: 'Mostra questo elenco.',
    footer:
      'Le istruzioni complete sono nella dispensa «{help}»; i pulsanti sono nella dispensa «{deck}».',
    playerFooter: 'Seleziona prima la tua pedina.',
  },
  errors: {
    noSelection: 'Seleziona prima una pedina.',
    notYours: 'Puoi cambiare la concentrazione solo delle pedine che controlli.',
    gmOnly: 'Solo il Master può usare quel comando.',
    notConcentrating: 'Quella pedina non è in concentrazione.',
    unknownSetting: 'Non esiste un’impostazione chiamata «{key}».',
    badSettingValue: '«{value}» non è un valore valido per {key}.',
    rollExpired: 'Quel pulsante è scaduto.',
    unknownCharacter: 'Quel personaggio non esiste più.',
    internal: 'Qualcosa è andato storto. La console dell’API ha i dettagli.',
  },
  hints: {
    noSelection: 'Seleziona la pedina dell’incantatore, poi ripeti il comando.',
    rollExpired:
      'I pulsanti funzionano una sola volta e per 10 minuti. Infliggi di nuovo danni alla pedina per averne uno nuovo.',
    unknownSetting: 'Digita il comando senza nulla selezionato per vedere le impostazioni.',
  },
  warnings: {
    unknownMarker:
      'L’indicatore di stato «{marker}» non è tra gli indicatori di questa partita. Scegline un altro nelle impostazioni.',
  },
  deck: {
    subtitle: 'Plancia comandi',
    selected: 'Pedine selezionate',
    selectedDesc: 'Seleziona prima la pedina dell’incantatore.',
    table: 'Il tavolo',
    tableDesc: 'Guarda chi si sta concentrando e chi ha vantaggio ai tiri salvezza.',
    tools: 'Strumenti',
    toolsDesc: 'Le impostazioni, l’elenco dei comandi e le dispense.',
    footer: 'Le istruzioni complete sono nella dispensa «{help}».',
  },
  handout: {
    versionLabel: 'Versione',
    subtitle: 'Indicatori, promemoria e tiri salvezza di concentrazione per D&D 5e',
    overview: {
      heading: 'Panoramica',
      body: 'Concentration tiene traccia di chi si concentra su quale incantesimo. Mette un indicatore sulla pedina dell’incantatore, tira (o chiede) un tiro salvezza su Costituzione quando quella pedina subisce danni e avvisa il tavolo quando la concentrazione termina.',
    },
    quickStart: {
      heading: 'Guida rapida',
      steps: [
        'Seleziona la pedina dell’incantatore e digita !concentration seguito dall’incantesimo, per esempio !concentration Benedizione.',
        'Cambia i punti ferita della pedina nella bolla della sua barra. Viene effettuato un tiro salvezza con CD 10, o pari a metà dei danni se è più alta.',
        'Ripeti lo stesso comando, o togli l’indicatore, per terminare la concentrazione.',
        'Digita !concentration senza nulla selezionato per aprire le impostazioni.',
      ],
    },
    concentrating: {
      heading: 'Concentrarsi',
      points: [
        'Indicare un altro incantesimo sposta la concentrazione su di esso, come quando si lancia un nuovo incantesimo a concentrazione.',
        'Mettere a mano l’indicatore su una pedina avvia la concentrazione senza incantesimo; toglierlo, o eliminare la pedina, la termina.',
        'Una nuova pedina collegata di un personaggio in concentrazione riceve l’indicatore, e una pedina incollata che porta l’indicatore viene seguita.',
        'Le pedine di uno stesso personaggio con la barra dei punti ferita collegata condividono la concentrazione. Le pedine non collegate, come una banda di goblin da un’unica scheda, si concentrano ciascuna per conto proprio.',
        'Tutti vedono un messaggio quando la concentrazione inizia, cambia o termina, a meno che Invia promemoria a non dica diversamente.',
      ],
    },
    saves: {
      heading: 'Tiri salvezza di concentrazione',
      points: [
        'La CD è 10 o la metà dei danni subiti, il valore più alto tra i due, fino a un massimo di CD 30.',
        'Il modificatore viene dall’Attributo bonus sulla scheda del personaggio; un valore mancante conta come 0.',
        'Tiro salvezza auto tira subito. Se è disattivo, il promemoria ha i pulsanti Tira e Vantaggio per il giocatore o il Master.',
        'Un tiro salvezza fallito termina la concentrazione. Con Termina a 0 PF attivo, scendere a 0 punti ferita la termina senza tiro salvezza.',
        'Il Menu vantaggio dà a un personaggio vantaggio ai tiri salvezza automatici, come il talento Incantatore da Guerra (War Caster).',
      ],
    },
    automatic: {
      heading: 'Incantesimi lanciati da una scheda',
      points: [
        'Con Indicatore auto. conc. attivo, lanciare un incantesimo a concentrazione da una scheda di D&D 5e 2014 (OGL) o 2024 aggiunge l’indicatore.',
        'Vengono contrassegnate le pedine dell’incantatore nella pagina che sta guardando; se non ce ne sono, quelle in qualsiasi pagina.',
        'Contano solo i riquadri inviati dal Master, da un’altra Mod o da uno dei giocatori del personaggio. Lanciare di nuovo lo stesso incantesimo non cambia nulla.',
        'Un riquadro di D&D 2024 che cita la concentrazione solo nel testo, come il talento Incantatore da Guerra, può avviare la concentrazione ma non sostituisce mai un incantesimo.',
        'Le schede di D&D 2024 potrebbero richiedere il server API Experimental. Attiva Modalità debug per vedere perché un incantesimo è stato rilevato o no.',
      ],
    },
    players: {
      heading: 'Giocatori',
      points: [
        'I giocatori possono avviare e terminare la concentrazione delle pedine che controllano, e usare i pulsanti Tira e Vantaggio per i propri tiri salvezza.',
        'Con Invia promemoria a impostato su Personaggio, i messaggi vengono sussurrati ai giocatori del personaggio e al Master.',
      ],
    },
    commands: {
      heading: 'Comandi',
      intro: 'Anche altre Mod, come ScriptCards, possono inviare questi comandi.',
      colCommand: 'Comando',
      colDesc: 'Cosa fa',
    },
    settings: {
      heading: 'Impostazioni',
      intro:
        'Cambia le impostazioni con i pulsanti del riquadro delle impostazioni, o con config <key>|<value>. Alcune si possono impostare anche nella pagina della Mod.',
      colKey: 'Chiave',
      colName: 'Nome',
      colDesc: 'Cosa fa',
    },
    upgrading: {
      heading: 'Aggiornamento dalla versione 1.0',
      points: [
        'Le impostazioni, l’elenco dei vantaggi e tutti i comandi continuano a funzionare.',
        'Ora i messaggi dicono quando termina la concentrazione, e su quale incantesimo.',
        'Le pedine che hanno già l’indicatore vengono riconosciute all’avvio.',
      ],
    },
    troubleshooting: {
      heading: 'Risoluzione dei problemi',
      points: [
        'Nessun tiro salvezza quando i punti ferita scendono: controlla che la pedina abbia l’indicatore e che Barra dei PF sia la barra che hai cambiato. I danni inflitti da altre Mod, come AlterBars, vengono rilevati entro 2 secondi dal loro comando.',
        'Il modificatore è 0: confronta l’Attributo bonus con la scheda del personaggio.',
        'Gli incantesimi lanciati dalla scheda non vengono rilevati: attiva Modalità debug, lancia di nuovo l’incantesimo e leggi la console dell’API.',
        'Due personaggi hanno lo stesso nome: il rilevamento usa la prima corrispondenza. Dai ai personaggi nomi unici.',
      ],
    },
    languages: {
      heading: 'Lingue',
      body: 'Concentration è tradotto nelle lingue qui sotto. Scegline una con l’impostazione Lingua.',
      colCode: 'Codice',
      colName: 'Lingua',
      colNative: 'Nome originale',
      switch: 'Fai clic su un codice per passare a quella lingua.',
    },
    credits: {
      heading: 'Crediti',
      original: 'Mod originale di',
      maintainer: 'Mantenuto da',
      support: 'Segnala bug e idee sul forum delle Mod di Roll20 o su GitHub.',
    },
    footer: 'I pulsanti per ogni azione sono nella dispensa «{deck}».',
  },
};

export default TRANSLATION;
