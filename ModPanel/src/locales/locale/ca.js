const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Configuració de ModPanel',
    help: 'Ordres de ModPanel',
    test: 'Targetes de prova de Mod Panel for Roll20',
    wizard: 'Assistent de configuració',
    status: 'Estat del grup',
    note: 'Nota',
    publicCard: 'Missatge públic',
    journal: 'Documents',
  },
  welcome: {
    body: '**ModPanel {version}** està instal·lat. És el complement de l’extensió de navegador Mod Panel for Roll20: envia les targetes de prova per veure com l’extensió mou les targetes de Mod del xat al seu panell lateral.',
  },
  ready: {
    body: '**ModPanel {version}** està a punt.',
    hint: 'Per veure una targeta breu cada vegada que s’inicia l’API sandbox, activa «{setting}» a Configuració.',
  },
  menu: {
    body: 'Envia targetes de prova per provar l’extensió Mod Panel for Roll20, o obre el document d’ajuda per saber què fa i com la poden fer servir altres Mods.',
  },
  test: {
    intro:
      'Cada botó envia un tipus de targeta. Amb l’extensió, les targetes marcades es mouen al seu panell; sense ella, es queden al xat.',
    wizardStep: 'Pas {step} de {steps}: {text}',
    wizardSize: 'tria una mida.',
    wizardColour: 'tria un color.',
    wizardConfirm: 'confirma.',
    wizardKeyNote:
      'Tots els passos tenen la mateixa clau, així que cadascun substitueix l’anterior.',
    wizardDone: '**Fet.** Els tres passos s’han completat.',
    wizardCancelled: 'Cancel·lat.',
    status: 'Punts de vida d’exemple: **{value}** de {max} (actualitzat {count} vegades).',
    statusNote: 'Aquesta targeta té una clau, així que Actualitza la substitueix al panell.',
    note: 'Nota {count}: les notes no tenen clau, així que s’apilen.',
    plainFirst:
      'Xiuxiueig simple A, sense marcador. L’extensió el mou com a targeta d’un Mod, tret que «{sender}» sigui a la seva llista de remitents que no s’han de moure mai.',
    plainSecond: 'Xiuxiueig simple B, del mateix remitent, així que Roll20 omet el nom.',
    publicBody: 'Un missatge públic, enviat a tothom sense marcador. L’extensió no el mou mai.',
  },
  buttons: {
    menu: 'Menú',
    test: 'Targetes de prova',
    help: 'Ajuda',
    settings: 'Configuració',
    hideReady: 'Amaga en carregar',
    wizard: 'Assistent',
    status: 'Estat',
    note: 'Nota',
    plain: 'Xiuxiuejos simples',
    public: 'Missatge públic',
    small: 'Petita',
    large: 'Gran',
    red: 'Vermell',
    blue: 'Blau',
    confirm: 'Confirma',
    cancel: 'Cancel·la',
    startAgain: 'Torna a començar',
    refresh: 'Actualitza',
  },
  values: {
    on: 'Activat',
    off: 'Desactivat',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma de les targetes i del document d’ajuda.',
    },
    allowPlayerTest: {
      label: 'Els jugadors poden enviar targetes de prova',
      desc: 'Permet que els jugadors s’enviïn les targetes de prova a si mateixos. Si està desactivat, només ho pot fer el GM.',
    },
    showReadyMessage: {
      label: 'Mostra el missatge d’inici en carregar',
      desc: 'Xiuxiueja al GM una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s’inicia l’API sandbox.',
    },
  },
  help: {
    menu: 'Obre el menú.',
    test: 'Obre el menú de targetes de prova.',
    testParts:
      'Envia una targeta de prova: l’assistent, la targeta d’estat, una nota, dos xiuxiuejos simples o un missatge públic.',
    set: 'Obre la configuració, o canvia’n un valor.',
    journal: 'Reconstrueix el document d’ajuda.',
    help: 'Mostra aquesta llista d’ordres.',
    handout: 'La guia completa és al document {handout}.',
  },
  journal: {
    rebuilt: 'S’ha reconstruït el document d’ajuda.',
  },
  errors: {
    gmOnly: 'Només el GM pot fer servir aquesta ordre de ModPanel.',
    playerTestOff: 'El GM no ha permès que els jugadors enviïn les targetes de prova.',
    unknownCommand: 'Ordre de ModPanel desconeguda: {command}',
    badSetting: 'No es pot posar {key} a «{value}».',
    badSettingHint: 'Obre la configuració amb !modpanel set i fes servir els botons.',
    internal: 'Alguna cosa ha fallat a ModPanel. La consola de l’API té els detalls.',
  },
  handout: {
    subtitle: 'Complement de l’extensió de navegador Mod Panel for Roll20',
    versionLabel: 'Versió',
    overview: {
      heading: 'Què és',
      body: 'Mod Panel for Roll20 és una extensió de navegador que treu les targetes de Mod (menús, preguntes, assistents i targetes d’estat) del xat i les porta a un panell lateral, de manera que el xat queda per als jugadors. Mou les targetes que un Mod hi marca, les targetes que xiuxiueja qualsevol Mod i les targetes dels remitents que llistes; els missatges públics i tota la resta es queden al xat.',
      unchanged:
        'Només canvia el que mostra el teu propi navegador. No s’elimina res de la partida ni del seu arxiu de xat. Sense l’extensió, o amb ella desactivada, el xat mostra cada targeta exactament com abans, així que en una mateixa taula hi pot haver jugadors que la fan servir i jugadors que no.',
    },
    install: {
      heading: 'Instal·lar l’extensió',
      stores:
        'Els enllaços a Chrome Web Store, Microsoft Edge Add-ons i Firefox Add-ons s’afegiran aquí quan es publiqui l’extensió. Fins aleshores, carrega-la desempaquetada:',
      steps: [
        'Obre la pàgina d’extensions del navegador (chrome://extensions a Chrome, edge://extensions a Edge).',
        'Activa el Mode de desenvolupador.',
        'Fes clic a Carrega l’extensió desempaquetada i tria la carpeta de l’extensió.',
        'Obre o torna a carregar la partida de Roll20. El panell apareix al costat del xat.',
      ],
      firefox:
        'Al Firefox, obre about:debugging#/runtime/this-firefox, fes clic a Load Temporary Add-on (carrega un complement temporal) i tria el fitxer manifest.json de la carpeta de l’extensió. Dura fins que es tanca el Firefox.',
      mod: 'Aquest Mod és opcional: l’extensió funciona sense ell. Instal·la’l per tenir les targetes de prova i aquesta guia, i perquè altres Mods puguin marcar les seves targetes mitjançant la seva API.',
    },
    using: {
      heading: 'Fer servir el panell',
      points: [
        'Cadascú instal·la l’extensió per si mateix: el GM i cada jugador veuen només les targetes que se’ls xiuxiuegen.',
        'El panell segueix el tema clar o fosc de Roll20, o pots fixar-ne un a la configuració (⚙).',
        'A la configuració, tria una finestra flotant o un panell lateral esquerre. Arrossega la finestra flotant per la barra de títol i canvia’n la mida des de la cantonada. El panell lateral esquerre se situa a la vora esquerra de la pantalla i desplaça la barra d’eines de Roll20 cap a la dreta.',
        '⧉ obre el panell en una finestra pròpia, per exemple en un segon monitor. Tanca aquesta finestra, o torna a fer clic a ⧉, per recuperar el panell.',
        'El desplegable de la part superior mostra les targetes de tots els Mods, o només les dels Mods que marquis.',
        'Els botons del panell funcionen com al xat: un clic executa l’ordre del Mod en nom teu.',
        '× en una targeta la descarta; × en la capçalera d’un Mod buida aquell Mod. – plega la finestra flotant a la barra de títol; « plega el panell lateral esquerre en una franja estreta. Les targetes noves es compten mentre està plegat.',
        'Move cards from any Mod, a la configuració (⚙), està activat d’entrada: totes les targetes que xiuxiueja un Mod passen al panell, fins i tot dels Mods que no marquen les seves targetes. A sota, llista els remitents les targetes dels quals s’han de moure sempre, i els remitents les targetes dels quals no s’han de moure mai.',
        'Desmarca Move Mod cards out of chat per tornar totes les targetes al xat d’un cop, per exemple si el suport de Roll20 et demana que desactivis les extensions.',
        'Després de recarregar, el panell es reconstrueix a partir de l’historial del xat. Les targetes enviades amb noarchive no són en aquest historial, així que desapareixen, igual que del xat.',
      ],
    },
    testing: {
      heading: 'Targetes de prova',
      intro:
        'Escriu !modpanel test, o fes clic a Targetes de prova al menú. Les targetes es xiuxiuegen a qui les demana (també als jugadors, si el GM ho permet):',
      points: [
        'Assistent: tres passos que comparteixen una clau, així que el panell només mostra el pas actual. Cancel·la l’acaba.',
        'Estat: una targeta amb clau que Actualitza substitueix al seu lloc.',
        'Nota: les notes no tenen clau, així que s’apilen.',
        'Xiuxiuejos simples: dos xiuxiuejos sense marcar d’un segon remitent, per provar l’opció de qualsevol Mod i les llistes de remitents.',
        'Missatge públic: enviat a tothom, així que sempre es queda al xat.',
      ],
    },
    authors: {
      heading: 'Per als autors de Mods',
      intro:
        'Per enviar una targeta al panell, posa un span marcador ocult en qualsevol lloc dins la targeta:',
      points: [
        'mod agrupa les teves targetes al panell. Fes servir només lletres, xifres, - i _.',
        'key és opcional. Una targeta nova amb el mateix mod i key substitueix l’anterior, així que un assistent només mostra el pas actual. Les targetes sense key s’apilen.',
        'title és opcional i es mostra a la capçalera de la targeta. No pot contenir |.',
        'Sense l’extensió, l’span és invisible, perquè Roll20 conserva els span amb display:none, així que el xat mostra la targeta com sempre.',
        'No posis mai claudàtors dobles (una tirada en línia) a l’HTML de la targeta: Roll20 els tira, i un de mal format pot penjar l’API sandbox.',
        'Un parell d’asteriscs posa el text en cursiva al xat. Envia &#42; per a un asterisc literal.',
      ],
      apiIntro:
        'Amb ModPanel instal·lat, fes servir ModPanel.tag(mod, key, title). Neteja mod i key, treu | del title, l’escapa i retorna l’span:',
      fallbackIntro:
        'Perquè el teu Mod funcioni també sense ModPanel, copia-hi aquesta funció auxiliar. Sense ModPanel escriu l’span ella mateixa, així que ajusta els valors a les regles anteriors:',
    },
    privacy: {
      heading: 'Privadesa',
      body: 'No posis secrets a les targetes. Una targeta al panell no és més privada que un xiuxiueig al xat.',
    },
    commands: {
      heading: 'Ordres',
      intro:
        'Els jugadors només poden fer servir les targetes de prova, i només si el GM ho permet. Totes les altres ordres són per al GM.',
      colCommand: 'Ordre',
      colDesc: 'Què fa',
    },
    settings: {
      heading: 'Configuració',
      intro: 'Canvia-la amb !modpanel set, o a la pàgina del Mod a la pantalla API Scripts.',
      colKey: 'Opció',
      colName: 'Nom',
      colDesc: 'Què fa',
    },
    languages: {
      heading: 'Idiomes',
      body: 'Les targetes i aquest document estan disponibles en 24 idiomes.',
      switch: 'Fes clic en un codi per canviar a aquell idioma.',
      colCode: 'Codi',
      colName: 'Idioma',
      colNative: 'Nom propi',
    },
    credits: {
      heading: 'Crèdits',
      maintainer: 'Escrit per',
    },
    footer: 'Escriu !modpanel per obrir el menú.',
  },
};

export default TRANSLATION;
