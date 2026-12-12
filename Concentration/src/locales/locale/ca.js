const TRANSLATION = {
  titles: {
    menu: 'Configuració de Concentration',
    help: 'Ordres de Concentration',
    status: 'Qui s’està concentrant',
    advantage: 'Avantatge a les salvacions de concentració',
    reset: 'Reinicia Concentration',
    concentration: 'Concentració',
    save: 'Salvació de concentració',
    check: 'Prova de concentració',
  },
  welcome: {
    body: 'Concentration {version} està a punt. Per començar, selecciona el testimoni d’un llançador d’encanteris i escriu {command} seguit del nom d’un encanteri. Al menú hi ha la configuració.',
  },
  ready: {
    body: 'Concentration {version} està a punt.',
    hint: 'Per veure una targeta breu cada vegada que s’inicia el sandbox de l’API, activa «{setting}» a Configuració.',
  },
  messages: {
    migrated:
      'Actualitzat des de la versió 1.0. S’han conservat la configuració i la llista d’avantatge, i les macros antigues continuen funcionant.',
    reconciled:
      'Sincronitzat amb el mapa: testimonis en concentració trobats: {added}; entrades antigues eliminades: {dropped}.',
    settingChanged: '{setting} ara és {value}.',
    confirmReset:
      'Vols tornar tota la configuració als valors per defecte i buidar la llista d’avantatge? Els marcadors de concentració del mapa es mantenen.',
    reset: 'Configuració tornada als valors per defecte.',
    journal: 'Documents refets: {help} i {deck}.',
  },
  notices: {
    started: '{name} ara es concentra en {spell}.',
    startedNoSpell: '{name} ara es concentra.',
    switched: '{name} deixa de concentrar-se en {old} i ara es concentra en {spell}.',
    switchedNoSpell: '{name} ara es concentra.',
    ended: '{name} ja no es concentra en {spell}.',
    endedNoSpell: '{name} ja no es concentra.',
    lost: '{name} perd la concentració en {spell}.',
    lostNoSpell: '{name} perd la concentració.',
    kept: '{name} manté la concentració en {spell}.',
    keptNoSpell: '{name} manté la concentració.',
    zeroHp: '{name} cau a 0 punts de vida i perd la concentració en {spell}.',
    zeroHpNoSpell: '{name} cau a 0 punts de vida i perd la concentració.',
    checkNeeded:
      '{name} ha de fer una tirada de salvació de Constitució per mantenir la concentració: {dc}.',
  },
  save: {
    dc: 'CD',
    dcValue: 'CD {dc}',
    modifier: 'Modificador',
    roll: 'Tirada',
    advantageRoll: '{first} i {second} (avantatge)',
    success: 'Èxit',
    failure: 'Fracàs',
  },
  menu: {
    concentratingCount: 'Concentrats ara: {count}',
    settings: 'Configuració',
    footer: 'Escriu {command} per tornar aquí. Tots els botons també són al document «{deck}».',
  },
  status: {
    none: 'Ningú no s’està concentrant.',
  },
  advantage: {
    intro:
      'Els personatges marcats com a Activat fan les salvacions de concentració amb avantatge, com amb la dot Llançador de guerra. Això s’aplica a les salvacions automàtiques.',
    none: 'No hi ha cap personatge en aquesta partida.',
  },
  buttons: {
    roll: 'Tira',
    advantage: 'Avantatge',
    status: 'Estat',
    advantageMenu: 'Menú d’avantatge',
    help: 'Ajuda',
    reset: 'Reinicia',
    confirmReset: 'Reinicia la configuració',
    end: 'Acaba',
    menu: 'Menú',
    concentrate: 'Concentra’t en…',
    toggle: 'Commuta',
    journal: 'Refés els documents',
    deck: 'Tauler d’ordres',
    hideReady: 'Amaga en carregar',
  },
  prompts: {
    spell: 'Encanteri',
  },
  values: {
    on: 'Activat',
    off: 'Desactivat',
    bar: 'Barra {bar}',
    unnamed: 'Sense nom',
    sendTo: {
      everyone: 'Tothom',
      character: 'Personatge',
      gm: 'GM',
    },
    supportMode: {
      basic: 'Bàsic',
      detailed: 'Detallat',
    },
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'L’idioma dels missatges del xat i dels documents.',
    },
    command: {
      label: 'Ordre',
      desc: 'L’ordre del xat, sense el «!». Les macros de la versió 1.0 fan servir concentration.',
    },
    statusmarker: {
      label: 'Marcador d’estat',
      desc: 'El marcador de testimoni que indica la concentració. Es poden fer servir marcadors de testimoni personalitzats.',
    },
    bar: {
      label: 'Barra de PV',
      desc: 'La barra del testimoni que conté els punts de vida. El dany que rep provoca una salvació de concentració.',
    },
    send_reminder_to: {
      label: 'Envia l’avís a',
      desc: 'Qui veu els missatges i les salvacions de concentració: tothom, el GM o els jugadors del personatge (el GM en rep una còpia).',
    },
    auto_add_concentration_marker: {
      label: 'Marcador auto. de conc.',
      desc: 'Posa el marcador quan es llança un encanteri de concentració des d’una fitxa.',
      hint: 'Fitxes de D&D 5e 2014 (OGL) i 2024.',
    },
    auto_roll_save: {
      label: 'Salvació automàtica',
      desc: 'Tira la salvació tan bon punt un testimoni que es concentra rep dany. Si està desactivat, l’avís porta els botons Tira i Avantatge.',
    },
    show_roll_button: {
      label: 'Botó de tirada',
      desc: 'Afegeix els botons Tira i Avantatge a l’avís quan Salvació automàtica està desactivat.',
    },
    end_at_zero: {
      label: 'Acaba a 0 PV',
      desc: 'Acaba la concentració sense salvació quan un testimoni cau a 0 punts de vida.',
    },
    bonus_attribute: {
      label: 'Atribut de bonificació',
      desc: 'L’atribut de la fitxa que se suma a les salvacions de concentració. constitution_save_mod funciona a les fitxes de D&D 5e 2014 i 2024.',
    },
    debug: {
      label: 'Mode de depuració',
      desc: 'Escriu notes sobre la detecció d’encanteris i les salvacions a la consola de l’API, per a les peticions de suport.',
    },
    support_mode: {
      label: 'Mode de suport',
      desc: 'Quant escriu Mode de depuració: Bàsic (breu) o Detallat.',
    },
    showReadyMessage: {
      label: 'Mostra el missatge de preparat en carregar',
      desc: 'Xiuxiueja al GM una targeta breu amb els botons Menú, Ajuda i Estat cada vegada que s’inicia el sandbox de l’API.',
    },
  },
  help: {
    menu: 'Sense res seleccionat (GM): obre la configuració. Amb testimonis seleccionats: comença o acaba la concentració.',
    toggle:
      'Els testimonis seleccionats es concentren en un encanteri. Anomena un altre encanteri per canviar-hi; torna a executar l’ordre per acabar.',
    end: 'Acaba la concentració dels testimonis seleccionats.',
    status: 'Mostra qui s’està concentrant, amb botons Acaba.',
    config: 'Canvia un paràmetre, per exemple config auto_roll_save|false.',
    advantageMenu: 'Tria quins personatges fan les salvacions de concentració amb avantatge.',
    toggleAdvantage: 'Activa o desactiva l’avantatge d’un personatge.',
    roll: 'Tira una salvació des del botó Tira o Avantatge d’un avís.',
    journal: 'Refà els documents d’ajuda i del tauler d’ordres.',
    reset: 'Torna tota la configuració als valors per defecte.',
    help: 'Mostra aquesta llista.',
    footer:
      'Les instruccions completes són al document «{help}»; els botons, al document «{deck}».',
    playerFooter: 'Primer selecciona el teu testimoni.',
  },
  errors: {
    noSelection: 'Primer selecciona un testimoni.',
    notYours: 'Només pots canviar la concentració dels testimonis que controles.',
    gmOnly: 'Només el GM pot fer servir aquesta ordre.',
    notConcentrating: 'Aquest testimoni no s’està concentrant.',
    unknownSetting: 'No hi ha cap paràmetre anomenat «{key}».',
    badSettingValue: '«{value}» no és un valor vàlid per a {key}.',
    rollExpired: 'Aquest botó ha caducat.',
    unknownCharacter: 'Aquest personatge ja no existeix.',
    internal: 'Alguna cosa ha anat malament. La consola de l’API té els detalls.',
  },
  hints: {
    noSelection: 'Selecciona el testimoni del llançador d’encanteris i torna a executar l’ordre.',
    rollExpired:
      'Els botons funcionen un sol cop i durant 10 minuts. Torna a fer mal al testimoni per obtenir-ne un de nou.',
    unknownSetting: 'Escriu l’ordre sense res seleccionat per veure la configuració.',
  },
  warnings: {
    unknownMarker:
      'El marcador d’estat «{marker}» no és cap dels marcadors d’aquesta partida. Tria’n un altre a la configuració.',
  },
  deck: {
    subtitle: 'Tauler d’ordres',
    selected: 'Testimonis seleccionats',
    selectedDesc: 'Primer selecciona el testimoni del llançador d’encanteris.',
    table: 'La taula',
    tableDesc: 'Mira qui s’està concentrant i qui té avantatge a les salvacions.',
    tools: 'Eines',
    toolsDesc: 'La configuració, la llista d’ordres i els documents.',
    footer: 'Les instruccions completes són al document «{help}».',
  },
  handout: {
    versionLabel: 'Versió',
    subtitle: 'Marcadors, avisos i salvacions de concentració per a D&D 5e',
    overview: {
      heading: 'Visió general',
      body: 'Concentration porta el compte de qui es concentra en quin encanteri. Posa un marcador al testimoni del llançador d’encanteris, tira (o demana) una salvació de Constitució quan aquest testimoni rep dany i avisa la taula quan s’acaba la concentració.',
    },
    quickStart: {
      heading: 'Inici ràpid',
      steps: [
        'Selecciona el testimoni del llançador d’encanteris i escriu !concentration seguit de l’encanteri, per exemple !concentration Benedicció.',
        'Canvia els punts de vida del testimoni a la bombolla de la seva barra. Es tira una salvació amb CD 10, o igual a la meitat del dany si aquesta és més alta.',
        'Torna a executar la mateixa ordre, o treu el marcador, per acabar la concentració.',
        'Escriu !concentration sense res seleccionat per obrir la configuració.',
      ],
    },
    concentrating: {
      heading: 'Concentrar-se',
      points: [
        'Anomenar un altre encanteri hi passa la concentració, igual que llançar un nou encanteri de concentració.',
        'Posar el marcador a mà en un testimoni comença la concentració sense encanteri; treure’l, o esborrar el testimoni, l’acaba.',
        'Un nou testimoni vinculat d’un personatge que es concentra rep el marcador, i un testimoni enganxat que porta el marcador queda registrat.',
        'Els testimonis d’un mateix personatge amb la barra de punts de vida vinculada comparteixen la concentració. Els testimonis no vinculats, com una colla de goblins d’una sola fitxa, es concentren cadascun pel seu compte.',
        'Tothom veu un missatge quan la concentració comença, canvia o s’acaba, tret que Envia l’avís a indiqui una altra cosa.',
      ],
    },
    saves: {
      heading: 'Salvacions de concentració',
      points: [
        'La CD és 10 o la meitat del dany rebut, el que sigui més alt, fins a un màxim de CD 30.',
        'El modificador surt de l’Atribut de bonificació de la fitxa del personatge; si no hi ha valor, compta com a 0.',
        'Salvació automàtica tira de seguida. Si està desactivat, l’avís porta els botons Tira i Avantatge per al jugador o el GM.',
        'Una salvació fallada acaba la concentració. Amb Acaba a 0 PV activat, caure a 0 punts de vida l’acaba sense salvació.',
        'El Menú d’avantatge dona a un personatge avantatge a les salvacions automàtiques, com fa la dot Llançador de guerra (War Caster).',
      ],
    },
    automatic: {
      heading: 'Encanteris llançats des d’una fitxa',
      points: [
        'Amb Marcador auto. de conc. activat, llançar un encanteri de concentració des d’una fitxa de D&D 5e 2014 (OGL) o 2024 hi posa el marcador.',
        'Es marquen els testimonis del llançador d’encanteris a la pàgina que està mirant; si no n’hi ha cap, els de qualsevol pàgina.',
        'Només compten les targetes del GM, d’un altre Mod o d’un dels jugadors del personatge. Tornar a llançar el mateix encanteri no canvia res.',
        'Una targeta de D&D 2024 que només esmenta la concentració al text, com la dot Llançador de guerra, pot començar la concentració però mai no substitueix un encanteri.',
        'Les fitxes de D&D 2024 poden necessitar el servidor de l’API Experimental. Activa Mode de depuració per veure per què s’ha detectat o no un encanteri.',
      ],
    },
    players: {
      heading: 'Jugadors',
      points: [
        'Els jugadors poden començar i acabar la concentració dels testimonis que controlen, i fer servir els botons Tira i Avantatge a les seves salvacions.',
        'Amb Envia l’avís a en Personatge, els missatges es xiuxiuegen als jugadors del personatge i al GM.',
      ],
    },
    commands: {
      heading: 'Ordres',
      intro: 'Altres Mods, com ScriptCards, també poden enviar aquestes ordres.',
      colCommand: 'Ordre',
      colDesc: 'Què fa',
    },
    settings: {
      heading: 'Configuració',
      intro:
        'Canvia la configuració amb els botons de la targeta de configuració, o amb config <key>|<value>. Alguns paràmetres també es poden definir a la pàgina del Mod.',
      colKey: 'Clau',
      colName: 'Nom',
      colDesc: 'Què fa',
    },
    upgrading: {
      heading: 'Actualitzar des de la versió 1.0',
      points: [
        'La configuració, la llista d’avantatge i totes les ordres continuen funcionant.',
        'Ara els missatges diuen quan s’acaba la concentració, i en quin encanteri.',
        'Els testimonis que ja porten el marcador es detecten en arrencar.',
      ],
    },
    troubleshooting: {
      heading: 'Resolució de problemes',
      points: [
        'No hi ha salvació quan baixen els punts de vida: comprova que el testimoni porta el marcador i que Barra de PV és la barra que has canviat. El dany d’altres Mods, com AlterBars, es detecta en els 2 segons següents a la seva ordre.',
        'El modificador és 0: compara l’Atribut de bonificació amb la fitxa del personatge.',
        'No es detecten els encanteris llançats des de la fitxa: activa Mode de depuració, torna a llançar l’encanteri i llegeix la consola de l’API.',
        'Dos personatges tenen el mateix nom: la detecció fa servir la primera coincidència. Dona a cada personatge un nom únic.',
      ],
    },
    languages: {
      heading: 'Idiomes',
      body: 'Concentration està traduït als idiomes següents. Tria’n un amb el paràmetre Idioma.',
      colCode: 'Codi',
      colName: 'Idioma',
      colNative: 'Nom original',
      switch: 'Fes clic en un codi per canviar a aquest idioma.',
    },
    credits: {
      heading: 'Crèdits',
      original: 'Mod original de',
      maintainer: 'Mantingut per',
      support: 'Informa d’errors i proposa idees al fòrum de Mods de Roll20 o a GitHub.',
    },
    footer: 'Els botons de cada acció són al document «{deck}».',
  },
};

export default TRANSLATION;
