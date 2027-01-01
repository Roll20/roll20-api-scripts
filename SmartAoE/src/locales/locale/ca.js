// Catalan text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Configuració de SmartAoE',
    spells: 'Plantilles d’encanteri',
    spell: '{name}',
    macro: 'Macro de plantilles d’encanteri',
    evasion: 'Evasió',
    removed: 'Fitxes a 0 PV',
  },
  welcome: {
    body: '**SmartAoE {version}** està a punt. Selecciona la fitxa del llançador i tria una plantilla d’encanteri, o obre el document d’Ajuda per veure totes les opcions.',
  },
  ready: {
    body: '**SmartAoE {version}** està a punt.',
    hint: 'Per veure una targeta breu d’inici cada vegada que s’iniciï el sandbox de l’API, activa "{setting}" a la Configuració.',
  },
  buttons: {
    menu: 'Menú',
    help: 'Ajuda',
    settings: 'Configuració',
    hideReady: 'Amaga en carregar',
    spells: 'Plantilles d’encanteri',
    generator: 'Menú de formes',
    macro: 'Crea la macro',
    clearCache: 'Oblida els vincles d’AoE',
    allBooks: 'Tots els llibres',
    rules2014: 'Llista 2014',
    rules2024: 'Llista 2024',
    applyAll: 'Aplica-ho tot',
    apply: 'Aplica',
    undo: 'Desfés',
    undoAll: 'Desfés-ho tot',
    delete: 'Esborra',
    deleteAll: 'Esborra-les totes',
    bringBack: 'Recupera',
    bringAllBack: 'Recupera-les totes',
    evasion: 'Evasió',
    giveBackSlot: 'Torna l’espai',
    giveBack: 'Torna',
  },
  values: {
    on: 'Activat',
    off: 'Desactivat',
    none: 'Cap',
  },
  menu: {
    body: 'Primer selecciona la fitxa del llançador i després tria què vols dibuixar.',
    tools: 'Eines',
    clearConfirm: 'Escriu YES per oblidar tots els vincles d’AoE',
  },
  shapesMenu: {
    body: 'Primer selecciona la fitxa del llançador i després tria una forma i una mida.',
    atRange: 'A distància',
    fromCaster: 'Des del llançador',
    square: 'Quadrat / cub',
    circle: 'Cercle / esfera',
    pfCircle: 'Cercle / esfera PF',
    line: 'Línia',
    cone: 'Con (demana l’angle)',
    cone5e: 'Con 5e',
    conePF: 'Con PF',
    variable: 'Variable',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma dels menús, missatges, targetes de xat i del document d’Ajuda.',
    },
    spellRules: {
      label: 'Regles d’encanteris',
      desc: 'Quin Player’s Handbook segueixen les plantilles d’encanteri: la llista d’encanteris, les mides que han canviat i la regla de la quadrícula (2024: una casella compta quan almenys la meitat està coberta; 2014: aquesta regla només en àrees circulars).',
      options: {
        2014: 'Regles de 2014',
        2024: 'Regles de 2024',
      },
    },
    spellSlots: {
      label: 'Espais d’encanteri',
      desc: 'Pregunta quin espai d’encanteri s’ha de gastar quan es tria un encanteri del menú de plantilles, i el marca al full del llançador (fulls de D&D 5e). «Cap espai» no gasta res. Una ordre escrita només gasta un espai amb --slot.',
    },
    showReadyMessage: {
      label: 'Mostra el missatge d’inici en carregar',
      desc: 'Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s’iniciï el sandbox de l’API.',
    },
    controlTokColor: {
      label: 'Color de la fitxa de control',
      desc: 'Color de la fitxa de control pròpia de SmartAoE (la mira), perquè destaqui sobre els mapes i les àrees. «Per defecte» manté la imatge del personatge AoEControlToken.',
      options: {
        default: 'Per defecte',
        red: 'Vermell',
        blue: 'Blau',
        cyan: 'Cian',
        green: 'Verd',
        yellow: 'Groc',
        orange: 'Taronja',
        purple: 'Lila',
        pink: 'Rosa',
        white: 'Blanc',
        black: 'Negre',
      },
    },
    aoeLayer: {
      label: 'Capa de l’AoE',
      desc: 'Capa on es dibuixen les àrees. Automàtica és la capa del mapa a les partides de Jumpgate, perquè les caselles no tapin les fitxes, i la capa de fitxes a les partides Legacy. Primer pla (només Jumpgate) queda per sobre de les fitxes. Roll20 l’atenua per a qui hi tingui una fitxa pròpia a sota.',
      options: {
        auto: 'Automàtica',
        map: 'Mapa',
        tokens: 'Fitxes',
        foreground: 'Primer pla',
      },
    },
    resultsTo: {
      label: 'Destinataris dels resultats',
      desc: 'Qui veu la targeta de resultats, amb les salvacions, el dany i els botons Aplica. Tria «Només el DJ» per amagar-la del tot als jugadors; tampoc no en podran fer servir els botons. --whisperAll ho tria per a una sola AoE.',
      options: {
        everyone: 'Tothom',
        caster: 'El jugador del llançador',
        gm: 'Només el DJ',
      },
    },
    damageTo: {
      label: 'Aplica el dany a',
      desc: 'De qui són els punts de vida que canvien Aplica-ho tot i --autoApply, tant per al dany com per a la curació. Amb «Només els PNJ», els personatges jugadors continuen fent les tirades de salvació i rebent els marcadors, però el seu dany espera el seu propi botó Aplica, i així els jugadors se’l poden restar ells mateixos. --damageTo ho tria per a una sola AoE.',
      options: {
        everyone: 'Tothom',
        npcs: 'Només els PNJ',
      },
    },
    useTokenMod: {
      label: 'Dany amb TokenMod',
      desc: 'Aplica el dany, la curació i els marcadors amb una ordre !token-mod, perquè els vegin els Mods que només escolten TokenMod, com ara un activador change:graphic de ScriptCards. Necessita el Mod TokenMod. Deixa-ho desactivat si no et cal.',
    },
    defaultParameters: {
      label: 'Paràmetres per defecte',
      hint: 'escriu none per buidar-ho',
      desc: 'Paràmetres que s’afegeixen a totes les plantilles d’encanteri i a tots els botons del menú de formes, com ara --aoeLayer|map. Substitueixen els de la plantilla; els paràmetres que escriguis en una ordre els substitueixen a ells.',
    },
  },
  spells: {
    intro:
      'Selecciona la fitxa del llançador i fes clic en un encanteri. Els encanteris marcats amb ⟳ perduren: activa’ls per a una criatura amb Trigger-Target.',
    listFor: 'Es mostra: {list}.',
    lists: {
      2014: 'Player’s Handbook de 2014 i Tasha’s',
      2024: 'Player’s Handbook de 2024 i Tasha’s',
      all: 'tots els llibres',
    },
    extra:
      'Afegeix una tirada de salvació, dany i marcadors posant --parameters després del nom, per exemple: {example}',
    unknown:
      'No hi ha cap plantilla d’encanteri anomenada "{name}". Obre el menú de plantilles d’encanteri per veure la llista.',
    macroMade:
      'La macro {macro} està a punt: obre el menú de plantilles d’encanteri. Marca "In Bar" a la macro per mostrar-la.',
    macroUpdated: 'S’ha actualitzat la macro {macro}.',
    shapes: {
      sphere: 'radi de {size} ft',
      cube: 'cub de {size} ft',
      cone: 'con de {size} ft',
      line: 'línia de {size} ft',
      wideLine: 'línia de {size} ft, {width} ft d’amplada',
      emanation: '{size} ft al voltant del llançador',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Espai d’encanteri per a {name}',
    level: 'Nivell {level}',
    slots: 'Espais de nivell {level}',
    none: 'Cap espai',
  },
  evasion: {
    evasion: 'Evasió',
    improved: 'Evasió millorada',
    none: 'Cap',
    follow: 'Igual que el personatge',
    blocked: '{name} no disponible: {condition}',
    select: 'Selecciona una o més fitxes i torna a executar això per definir-ne l’Evasió.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (aquesta fitxa)',
    fromCharacter: '{name}: {value} (el seu personatge)',
    fromMarker: '{name}: {value} (el seu marcador)',
    character: 'Totes les fitxes del personatge',
    token: 'Només les fitxes seleccionades',
    marker: 'Marcadors de fitxa',
    markerNote: 'Una fitxa amb un d’aquests marcadors té Evasió mentre porti el marcador.',
    markerQuery: 'Nom del marcador de fitxa',
    markerClear: 'Oblida {marker}',
    rules:
      'Compta per a les salvacions de Destresa (D&D 5e) i de Reflexos (Pathfinder 1e) contra una AoE que fa la meitat de dany si se superen.',
    noMarker: 'No hi ha cap marcador de fitxa anomenat "{marker}" en aquesta partida.',
    badCommand: 'Fes servir els botons de la targeta d’Evasió per definir qui té Evasió.',
  },
  removed: {
    body: 'Aquestes fitxes han arribat a 0 PV. Ara són al fons de la capa del mapa, i no s’esborra res fins que ho decideixis.',
    all: 'Totes',
    unnamed: 'Fitxa sense nom',
    none: 'No hi ha cap fitxa pendent d’esborrar.',
    notWaiting: 'Aquestes fitxes ja no estan pendents: ja s’han esborrat o recuperat.',
    deleted: 'Esborrades: {names}',
    restored: 'Recuperades: {names}',
  },
  messages: {
    noForeground:
      'Només les partides de Jumpgate tenen capa de primer pla, així que les AoE es dibuixen a la capa del mapa.',
    helpLink: 'Obre el document d’ajuda de SmartAoE',
    helpMissing: 'No s’ha pogut crear el document d’ajuda; mira la consola de l’API.',
    cacheCleared:
      'S’ha buidat la memòria cau de SmartAoE i s’han desvinculat totes les AoE. Les AoE que encara siguin al mapa s’han d’esborrar a mà.',
    characterMade:
      'SmartAoE ha creat el personatge {name} (amb una fitxa per defecte i habilitats) per fer-lo servir com a fitxa de control.',
    macroMade:
      'SmartAoE ha creat la macro de col·lecció {name}. Potser en voldràs retallar les opcions perquè s’adeqüin al teu sistema de joc.',
    macroFailed: 'SmartAoE no ha pogut crear la macro de col·lecció {name}.',
    damageApplied: 'S’han aplicat {amount} punts de dany a {name}',
    healed: 'S’han curat {amount} punts a {name}',
    healedMax: 'S’han curat {amount} punts a {name} (al màxim)',
    undone: 'S’ha desfet per a {name}',
    tokenGone: '{name} ja no és al mapa',
    alreadyApplied: 'Això ja s’ha aplicat. Fes servir primer Desfés per tornar-ho a aplicar.',
    nothingToUndo: 'Aquí ja no queda res per desfer.',
    damageSet: '{name}: {amount} punts de dany, a punt per aplicar',
    heldDamage: '{name}: {amount} punts de dany, sense aplicar (personatge jugador)',
    heldHealing: '{name}: {amount} punts de curació, sense aplicar (personatge jugador)',
    leftOut: '{name} queda fora d’Aplica-ho tot',
    resourceSpentUp: '{alias}: {cost} gastat(s). Ara {value} de {limit} gastats.',
    resourceSpentDown: '{alias} reduït en {cost}. Valor actual = {value}',
    notTriggered: '{alias}: {cost} gastat en una àrea que s’ha eliminat abans d’activar-la.',
    gaveBack: '{alias}: {cost} tornat.',
    nothingToGiveBack: '{alias}: no hi ha res a tornar, perquè ja no n’hi ha cap de gastat.',
    coneWidth: 'No s’ha pogut calcular l’amplada del con, així que es fa servir un con de 90°.',
    coneFloat:
      'Un con comença al llançador i no pot ser flotant, així que es fa servir un con de 90°. Per a un con de D&D 5e, fes servir --aoeType|5econe.',
    playerColour:
      'No s’ha pogut fer servir el color del jugador per a {key}, així que es fa servir el color per defecte.',
    gridlessUnits:
      'Unitats "u" en un mapa sense quadrícula: el radi es calcula en píxels i probablement serà molt més petit del que esperes.',
    moveFirst: 'Mou la fitxa de control de l’AoE per dibuixar l’àrea abans d’activar-la.',
  },
  errors: {
    gmOnly: 'Només el DJ pot fer això.',
    badSetting: '"{value}" no és un valor vàlid per a l’opció {key}.',
    badSettingHint: 'Obre la Configuració i tria un valor de la llista.',
    casterOnly: 'Només el DJ i el jugador que ha llançat aquesta AoE poden fer això.',
    cardGone:
      'Aquesta targeta és massa antiga per fer-la servir. SmartAoE desa els resultats de les últimes {count} targetes.',
    undoFirst: 'El dany de {name} ja s’ha aplicat. Desfés-lo abans de canviar-lo.',
    damageNumber:
      '"{value}" no és un nombre enter. Escriu el dany, un nombre negatiu per curar, o x per deixar fora l’objectiu.',
    defaultRolls:
      'Els paràmetres per defecte no poden contenir tirades en línia, perquè només es tirarien una vegada. Escriu la tirada com <<8d6>> en lloc de [[8d6]].',
    noShape: 'Això no és una forma. Tria’n una al menú de formes.',
    imageShape:
      'Només els cercles i els quadrats poden mostrar una imatge. Deixa de banda --aoeImage en les altres formes.',
    imageSource:
      'Roll20 no pot fer servir aquesta imatge. --aoeImage necessita l’adreça d’una imatge de la teva biblioteca de Roll20, que comença per https://files.d20.io/images/.',
    saveType: 'Valor de --saveType desconegut. Fes servir dex, ref o other.',
    selectToken: 'Selecciona una fitxa o indica l’id d’una fitxa per continuar.',
    selectCaster: 'Selecciona la fitxa del llançador, o indica’n l’id amb --selectedID.',
    selectTokenToPing: 'Selecciona una fitxa, o indica’n l’id, per assenyalar-la.',
    selectTokenToRotate: 'Selecciona una fitxa per continuar.',
    selectControlToken:
      'Selecciona una fitxa de control d’AoE (o el seu llançador) per activar-la, o indica l’id de la fitxa.',
    notAnAoE:
      'Aquesta fitxa no forma part de cap SmartAoE. Selecciona una fitxa de control d’AoE (o el seu llançador).',
    noToken: 'No hi ha cap fitxa amb l’id {id}.',
    noTokenMaybeDeleted: 'No hi ha cap fitxa amb l’id {id}. Potser s’ha esborrat, o l’id és incorrecte.',
    apiNeedsIds: 'Quan un altre Mod crida SmartAoE, ha de passar tant --selectedID com --playerID.',
    apiNoPlayer:
      'No s’ha creat l’AoE: cap jugador té l’id "{id}" que un altre Mod ha passat com a --playerID. El {sample} de CRL és buit quan la tirada l’ha fet un Mod i no un jugador.',
    alreadyPlaced: 'Aquest botó ja no està disponible: l’AoE d’aquesta tirada ja s’ha col·locat.',
    once: '--once necessita un id que sigui nou a cada tirada, com ara {sample} de CRL 2.4.0 o posterior.',
    noOrigin:
      'No s’ha pogut trobar el llançador a partir de --selectedID. Si s’ha passat l’id d’un personatge, comprova a quina pàgina és la cinta dels jugadors.',
    manyTokens: '{name}: hi ha {count} fitxes a la pàgina. Selecciona la que llança l’encanteri i torna-ho a provar.',
    saveDC:
      '--dc és buit, 0 o no és un nombre, així que no es pot tirar la salvació. Escriu un nombre, una suma com ara 13+4, o el nom d’un valor del full del llançador, com ara --dc|spell_save_dc.',
    saveDCSheet:
      'No s’ha pogut llegir la CD de la salvació per a {caster}: "{name}" no existeix, és buit o és 0 al seu full de personatge. Tria un llançador que tingui aquest valor, o escriu la CD com a nombre.',
    resourceMissing: 'No s’ha trobat el recurs "{name}".',
    resourceNotNumber: 'El valor actual de {name} no és un nombre ({value}).',
    resourceLimit: 'No s’ha trobat el límit de {alias} ("{limit}") o no és un nombre{shown}.',
    resourceWrite:
      'No s’ha pogut actualitzar {alias} ("{name}") al full de personatge, així que no s’ha creat l’AoE. Pot ser que el full de personatge no deixi que els Mods el canviïn.',
    giveBackWrite: 'No s’ha pogut tornar {alias} ("{name}"). Potser el full no deixa que els Mods ho canviïn.',
    giveBackGone: 'No hi ha res a tornar: ja s’ha tornat, o el missatge és massa antic.',
    slotLevel: 'Escriu de --slot|{level} a --slot|9 per a {name}, --slot|ask perquè t’ho pregunti, o --slot|none.',
    slotNotUsed: '{name} no fa servir cap espai d’encanteri aquí. Per a qualsevol altre cost, fes servir --resource.',
    slotGone: 'Aquesta pregunta és massa antiga, o la seva àrea ja s’ha col·locat. Torna a triar l’encanteri.',
    noTokenMod:
      '«Dany amb TokenMod» està activat, però TokenMod no està instal·lat, així que SmartAoE aplica el dany directament. Instal·la TokenMod o desactiva l’opció.',
    tokenModSilent:
      'TokenMod no ha respost, així que SmartAoE ha aplicat el dany directament. Comprova que TokenMod funcioni, o desactiva «Dany amb TokenMod».',
    tokenModLoop:
      '{name} ha canviat més de 10 vegades en un minut; potser un activador s’activa a si mateix. SmartAoE ha aplicat l’últim canvi sense TokenMod per aturar-ho.',
    notEnoughUp: 'No hi ha prou {alias}! {alias} gastat = {current} de {limit}, cost = {cost}',
    notEnoughDown: 'No hi ha prou {alias}! {alias} actual = {current}, cost = {cost}',
    createFailed: 'Roll20 no ha pogut crear el dibuix de l’AoE, així que no s’ha creat l’AoE.',
    offMap: 'El --offset indicat deixaria la fitxa de control fora del mapa.',
    size: 'Escriu --size com l’amplada total d’un cercle o quadrat, per exemple --size|5ft. Per a altres formes, fes servir --radius.',
    selfShape:
      'Només un cercle o quadrat flotant amb un radi fix pot fer servir --controlTokName|self (per exemple --aoeType|circle, float amb --radius|15ft).',
    controlTokColor: '--controlTokColor necessita un d’aquests colors: {colours}.',
    noControlCharacter: 'El personatge "{name}" ha de ser al diari amb una fitxa per defecte.',
    noDefaultToken: 'El personatge "{name}" no té cap fitxa per defecte, així que no s’ha pogut crear l’AoE.',
    remakeCharacter:
      'La solució més ràpida és suprimir aquest personatge o canviar-li el nom i després reiniciar el sandbox de l’API: SmartAoE en crea un de nou amb la seva fitxa i les seves habilitats.',
    setDefaultToken:
      'Per posar tu mateix una fitxa per defecte al personatge, col·loca la fitxa al mapa i selecciona-la; després edita el personatge i defineix la fitxa seleccionada com a fitxa per defecte.',
    gmToldNoToken:
      'No s’ha pogut crear l’AoE: el personatge "{name}" no té cap fitxa per defecte. El DJ ha rebut instruccions per solucionar-ho.',
    noControlSide: 'La fitxa de control no té la cara {side} (en té {count}).',
    noImage:
      'No s’ha pogut trobar la imatge de la fitxa per defecte de {name}. La imatge ha d’estar pujada a la teva biblioteca de Roll20.',
    unexpected: 'Alguna cosa ha anat malament: {message}',
    rollsFailed: 'Alguna cosa ha anat malament en processar les tirades. Roll20 ha dit: {message}',
    jukebox: 'No hi ha cap pista de la jukebox anomenada {name} en aquesta partida.',
    offsetNotNumber: 'El --offset no és un nombre. Escriu-lo com --offset|x,y en caselles.',
    offsetRange: 'El --offset és massa gran. Escriu-lo com --offset|x,y en caselles (50 com a màxim).',
    resourceCost: 'El cost de --resource no és un nombre ({value}).',
    turnValue: 'El valor de --turnorder no és un nombre, així que es fa servir 0.',
    turnFormula: 'La fórmula de --turnorder no és un nombre, així que es deixa de banda.',
    blockedBy: 'Valor de --blockedBy desconegut. Fes servir walls, "walls, spread" o none.',
    whisperAll: 'Valor de --whisperAll desconegut. Fes servir gm, caster o everyone.',
    damageTo: 'Valor de --damageTo desconegut. Fes servir npcs o everyone.',
    layer: 'Valor de --aoeLayer desconegut. Fes servir objects, token, gm, map o foreground.',
    ignore: 'Escriu --ignore com --ignore|nomAtribut,valor.',
    unknownParameter: 'Paràmetre desconegut: --{name}.',
    inlineRoll:
      'La tirada en línia {index} no té resultat. Probablement un altre Mod ha reenviat aquesta ordre sense les tirades, com fa el !forselected de SelectManager. Escriu la tirada com <<fórmula>> en lloc de [[fórmula]], per exemple --damageFormula1|<<8d6>>, perquè SmartAoE la tiri ell mateix.',
  },
  card: {
    target: 'Objectiu',
    roll: 'Tir.',
    passFail: 'E/F?',
    damage: 'Dany',
    dmg: 'Dany:',
    pass: 'E',
    fail: 'F',
    unnamed: 'Objectiu_{n}',
    editQuery: 'Dany per a {name} (x per deixar-lo fora)',
    held: 'No s’aplica automàticament',
    editTitle: 'Canvia el dany o deixa fora aquest objectiu',
    resistance: 'resistència',
    vulnerability: 'vulnerabilitat',
    immunity: 'immunitat',
    savePassed: 'salvació superada',
    nothingSet:
      'Aquesta AoE no té cap salvació ni dany definits, així que no s’ha tirat res. Afegiu-los amb --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Versió',
    subtitle: 'Ajuda i referència',
    overview: {
      heading: 'Visió general',
      body: 'SmartAoE dibuixa àrees d’efecte en mapes amb quadrícula i decideix de manera coherent quines caselles i criatures hi queden dins. Pot fer les tirades de salvació, aplicar dany (amb resistències, vulnerabilitats i immunitats), afegir marcadors d’estat i publicar una targeta de resultats. Aquest document és només per al DJ i es refà cada vegada que el Mod es carrega.',
    },
    quickStart: {
      heading: 'Inici ràpid',
      steps: [
        'Selecciona la fitxa del llançador i executa `!smartaoe menu`, després tria una plantilla d’encanteri (o executa una macro `!smartaoe` teva; la macro `AoEGenerator` xiuxiueja un menú de formes simples).',
        'Mou la fitxa de control (el punt de mira) per apuntar; els cons i les línies van del llançador cap a ella.',
        'Selecciona la fitxa de control i executa `!smarttrigger` (acció de fitxa Trigger-ALL). Es fan les tirades de salvació i es publica una targeta de resultats.',
        'Amb `--autoApply|true` el dany i els marcadors s’apliquen de seguida; si no, fes servir Aplica-ho tot o els botons de la targeta. Fes clic en el dany d’un objectiu per canviar-lo o deixar fora l’objectiu, i fes servir Desfés per revertir un resultat.',
        'Esborra la fitxa de control (o fes servir `--instant|true`) per treure l’AoE.',
      ],
    },
    spells: {
      heading: 'Plantilles d’encanteri',
      intro:
        'Formes ja fetes per a encanteris d’àrea i atacs habituals dels Player’s Handbook de 2014 i 2024 i del Tasha’s Cauldron of Everything. Només se’n donen el nom, la forma i la mida: afegeix la salvació, el dany i els marcadors que necessiti la teva partida com a paràmetres extra. L’opció Regles d’encanteris tria la llista i la regla de la quadrícula.',
      usage: [
        'Menú: `!smartaoe spells` (afegeix `2014`, `2024`, `tce` o `all` per a una altra llista), o la macro AoESpells creada amb `!smartaoe spells macro`.',
        'Un encanteri: `!smartaoe spell fireball`, amb els teus paràmetres al darrere, per exemple `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Espais d’encanteri: afegeix `--slot|3` per gastar un espai d’aquell nivell del full del llançador, o `--slot|ask` perquè t’ho pregunti. Activa l’opció Espais d’encanteri perquè ho pregunti cada encanteri del menú. Els trucs, els trets de classe i Dragon’s Breath no ho pregunten mai. Els espais de Pact Magic del full del 2024 no es poden gastar amb `--slot` ni `--resource`: el full no dona als Mods cap nom per a ells.',
        'Si no hi afegiu res, la targeta de resultats només mostra qui és dins de l’àrea, amb guions en lloc de tirades.',
        'Els encanteris marcats amb ⟳ creen una àrea que perdura: activa-la per a una criatura que hi entri o hi comenci el torn amb Trigger-Target (`!smartquery`). Els altres es treuen un cop activats.',
        'Els cubs i les esferes floten: mou la fitxa de control per col·locar-los. Les emanacions es mouen amb el llançador.',
      ],
      colSpell: 'Encanteri',
      colShape: 'Forma',
      colBooks: 'Llibres',
      colCommand: 'Ordre',
    },
    commands: {
      heading: 'Ordres',
      colCommand: 'Ordre',
      colDesc: 'Descripció',
      create: 'Crea una AoE per a la fitxa seleccionada (o --selectedID). Mira Paràmetres més avall.',
      menu: 'Xiuxiueja el menú: plantilles d’encanteri, formes, configuració i ajuda.',
      spells:
        'Xiuxiueja el menú de plantilles d’encanteri; afegeix 2014, 2024, tce o all per a una altra llista, o macro per crear la macro AoESpells.',
      spell: 'Crea l’AoE d’una plantilla d’encanteri per a la fitxa seleccionada; els paràmetres extra van al darrere.',
      set: 'Mostra la configuració, o en canvia una opció (només el DJ).',
      evasion: 'Defineix quins personatges, fitxes o marcadors de fitxa tenen Evasió o Evasió millorada (només el DJ).',
      removed: 'Mostra les fitxes retirades a 0 PV, per esborrar-les o recuperar-les (només el DJ).',
      help: 'Refà aquest document d’ajuda i xiuxiueja’n un enllaç.',
      trigger:
        'Activa l’AoE de la fitxa de control seleccionada (o la de la fitxa amb l’id indicat) sobre tot el que hi hagi a dins. També funciona seleccionar una de les caselles de l’AoE.',
      query:
        'Activa només les AoE que se superposen a la casella d’una fitxa, p. ex. `!smartquery @{target|Choose a Target|token_id}` per a efectes d’inici/final de torn.',
      rotate: 'Mou l’origen d’un con a la cantonada o cara següent del llançador.',
      remove: 'Treu totes les AoE i les fitxes de control vinculades a la fitxa seleccionada.',
      clearCache:
        'Oblida tots els vincles d’AoE desats a la partida (les fitxes i els dibuixos es queden). Fes-ho servir només si els vincles estan malmesos.',
      apply: 'La fan servir els botons de la targeta de resultats. Normalment no s’escriu a mà.',
    },
    params: {
      heading: 'Paràmetres de !smartaoe',
      intro:
        'Els paràmetres no distingeixen majúscules de minúscules. Les opcions de sí/no accepten true/yes/1 i false/no/0.',
      colParameter: 'Paràmetre',
      colValues: 'Valors',
      colDefault: 'Per defecte',
      groups: {
        shape: 'Forma i col·locació',
        control: 'Fitxa de control i aspecte',
        saves: 'Salvacions, dany i marcadors',
        card: 'Targeta de xat',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe; afegeix ", float" als quadrats i cercles per deslligar-los',
          def: 'line',
        },
        radius: { values: 'nombre amb unitats (30ft, 6u), nombre sol = píxels, o variable', def: 'variable' },
        size: {
          values:
            'amplada total d’un cercle o quadrat (5ft és una casella de 5 ft); --radius és la meitat de l’amplada',
          def: 'cap',
        },
        width: { values: 'gruix del mur (només wall)', def: '1 casella' },
        origin: { values: 'center, nearest, o "nearest, face"', def: 'center' },
        offset: {
          values: 'desplaçament x, y de l’origen respecte al llançador, en caselles de la quadrícula',
          def: '0, 0',
        },
        forceIntersection: { values: 'ajusta la fitxa de control a les interseccions de la quadrícula', def: 'auto' },
        minArea: { values: 'fracció (0–1) d’una casella / fitxa que ha d’estar coberta', def: '0.01' },
        instant: { values: 'esborra la fitxa de control un cop activada', def: 'false' },
        affectsCaster: { values: 'el llançador pot quedar afectat', def: 'false' },
        blockedBy: {
          values: 'walls (s’atura als murs i portes tancades), "walls, spread" (també gira les cantonades) o none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map o foreground (map evita el problema de capes de Jumpgate)',
          def: 'segons la configuració',
        },
        ids: {
          values: 'id de la fitxa del llançador / id del jugador que el controla (per a crides d’altres Mods)',
          def: 'selecció',
        },
        once: {
          values:
            'un id amb el qual només es pot crear una AoE, de manera que, quan diversos botons ofereixen el mateix efecte, només el primer clic el col·loca; CRL en dona un per a cada tirada',
          def: 'cap',
        },
        controlTokName: {
          values: 'personatge del qual es fa servir la fitxa per defecte, o self',
          def: 'AoEControlToken',
        },
        controlTokSize: { values: 'mida en caselles / cara d’una fitxa de diverses cares', def: '1 / per defecte' },
        controlTokColor: {
          values:
            'color de la mira d’AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'segons la configuració',
        },
        isDrawing: { values: 'indicador de dibuix de la fitxa de control / text de l’indicació', def: 'false / cap' },
        aoeColor: { values: '#RRGGBBAA farciment / #RRGGBB contorn, o player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'color de les línies de la quadrícula (alfa 00 les amaga) / contorn sense farciment',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'adreça d’una imatge de la teva biblioteca de Roll20, que es mostra sota les criatures en lloc de les caselles (només cercles i quadrats)',
          def: 'cap',
        },
        fx: { values: 'efecte de Roll20 <tipus>-<color> a cada casella afectada', def: 'cap' },
        sounds: { values: 'noms de pistes de la jukebox', def: 'cap' },
        turnorder: { values: 'nom, valor, fórmula, linked', def: 'linked' },
        dc: {
          values:
            'CD de la salvació: un nombre, una suma com ara 13+4, o un valor del full del llançador com ara spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'una salvació amb nom: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (full Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (full Pathfinder Community); pf2FORT, pf2REF, pf2WILL (full Pathfinder Second Edition by Roll20). O una fórmula teva: <<…>> i a{…} es tiren per a cada objectiu, però [[…]] es tira una sola vegada, de manera que tots els objectius tenen el mateix resultat',
          def: 'cap',
        },
        noSave: {
          values:
            'sense salvació (se suposa si no hi ha --saveFormula) / nomAtribut, valor per deixar fora personatges',
          def: 'false / cap',
        },
        evasion: {
          values:
            'dex, ref o other: què tira una --saveFormula teva / true o false: si l’Evasió compta, sigui quina sigui la salvació',
          def: 'segons la salvació / auto',
        },
        damageFormula: {
          values: 'nombre o tirada de cadascuna, fins a 10 fórmules; negatiu cura; qualsevol es pot fer servir sola',
          def: 'cap',
        },
        damageType: { values: 'tipus de dany de cada fórmula', def: 'cap' },
        damageSaveRule: { values: 'operació en una salvació superada', def: '*0.5' },
        bar: {
          values: 'barra o barres que cal canviar, p. ex. 3,1 / aplica sense els botons del xat',
          def: '1 / false',
        },
        damageTo: {
          values:
            'npcs o everyone: de qui són els punts de vida que canvien Aplica-ho tot i --autoApply. Amb npcs, el dany d’un personatge jugador espera el seu propi botó Aplica',
          def: 'segons la configuració',
        },
        defences: {
          values:
            'atributs que llisten les defenses de l’objectiu; les AoE compten com a màgiques, així que s’ignoren els tipus resistits només contra atacs no màgics',
          def: 'npc_resistances …',
        },
        rules: { values: 'operació per a resistència / vulnerabilitat (la immunitat és *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'nomAtribut, cost, àlies, límit: un recurs (p. ex. un espai d’encanteri) que gasta el llançador. Baixa fins a 0 o, amb un límit (un nombre, max o un atribut), puja fins a aquest límit. Els espais d’encanteri del full de personatge 2024 (lvlN_slots_expended) pugen fins a lvlN_slots_total sense límit',
          def: 'cost 1',
        },
        slot: {
          values:
            'només amb !smartaoe spell: el nivell de l’espai d’encanteri que es gasta (3), ask perquè t’ho pregunti, o none. Si l’àrea s’elimina abans d’activar-la, se t’ofereix tornar l’espai',
          def: 'cap',
        },
        globalDamage: {
          values:
            'true: afegeix els Global Damage Modifiers marcats al full de D&D 5e (2014) del llançador, com ara Rage, cadascun amb el seu tipus de dany. La curació no canvia. El full de 2024 no en té',
          def: 'false',
        },
        conditions: { values: 'marcador(s) en una salvació fallada / superada (@# afegeix un nombre)', def: 'cap' },
        zeroHP: {
          values:
            'marcador quan l’última barra arriba a 0 / treu la fitxa del tauler a 0 i demana al DJ que l’esborri o la recuperi',
          def: 'cap / false',
        },
        casterCondition: { values: 'marcador al llançador, o "marcador, onFail"', def: 'cap' },
        cardText: { values: 'títol, subtítols i descripció de la targeta (%br% = salt de línia)', def: 'SmartAoE' },
        hideNames: { values: 'mostra els objectius com a Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'qui rep tota la targeta: gm (només el DJ), true o caster (el jugador del llançador), false o everyone / true xiuxiueja només els resultats al DJ',
          def: 'segons la configuració / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'mira el README',
        },
      },
    },
    examples: {
      heading: 'Exemples',
      oneTarget: 'Un sol objectiu, com Inflict Wounds: una àrea d’una casella',
      cube: 'Cub de 20 ft que flota lliurement',
      cone: 'Con 5e que gira al voltant del llançador',
      fireball: 'Fireball: salvació de DES, meitat de dany, marcador de 0 PV',
      extraDamage: 'Dany extra d’aptituds, tot en una tirada: un atac d’alè d’1d10 amb Cop brutal, Frenesí i Fúria',
      healing: 'Curació sense salvació',
      sheetRoll:
        'Fes servir una tirada de dany feta al full de personatge (cal el Mod Customizable Roll Listener): tira des del full i fes clic al botó del xat. Si diverses fitxes comparteixen el personatge, selecciona primer el llançador',
    },
    grid: {
      heading: 'Regles de quadrícula per sistema de joc',
      intro:
        'Dues opcions decideixen quines caselles i criatures afecta una AoE: `--minGridArea` (quina part d’una casella ha d’estar coberta perquè compti) i `--minTokArea` (quina part d’una fitxa ha de ser a les caselles comptades). Totes dues valen `0.01` per defecte, així que gairebé qualsevol superposició compta. Ajusta-les a les regles de la teva partida:',
      colRules: 'Regles',
      colSettings: 'Opcions',
      rows: [
        [
          'D&D 5e 2024: una àrea que cobreix almenys mitja casella afecta tota la casella',
          '`--minGridArea|0.5`; cons amb `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, Dungeon Master’s Guide: la regla de mitja casella s’aplica a les àrees circulars (esferes, cilindres)',
          '`--minGridArea|0.5` en cercles; els valors per defecte en les altres formes',
        ],
        [
          'D&D 5e 2014, mètode de plantilla de Xanathar’s Guide to Everything: una casella compta si qualsevol part queda sota la plantilla',
          'Els valors per defecte (`0.01` / `0.01`); cons amb `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: les explosions i els cons comencen en una intersecció de la quadrícula, una de cada dues diagonals compta doble, i una casella és dins l’àrea si ho és la seva vora més llunyana',
          '`--aoeType|PFcircle, float` o `PFcone` amb `--forceIntersection|1` (comprova la cantonada més llunyana de cada casella)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: les explosions comencen en una cantonada de la quadrícula i es mesuren com el moviment; una criatura queda afectada si qualsevol casella del seu espai és dins l’àrea',
          '`PFcircle` amb `--forceIntersection|1` per a explosions, `PFcone` per a cons, `line` per a línies; deixa `--minTokArea` a `0.01`. Les emanacions (des dels costats de l’espai d’una criatura) no es modelen exactament: un `PFcircle` des del centre d’una criatura Mitjana és el més proper',
        ],
        [
          'Plantilles en què qualsevol criatura que toqui la plantilla queda afectada',
          'Els valors per defecte (`0.01` / `0.01`)',
        ],
        [
          'Una casella només compta si el seu centre és dins l’àrea',
          'No hi ha cap opció exacta; `--minGridArea|0.5` és el més proper per a cercles',
        ],
      ],
      ruling:
        '**Les caselles dibuixades són les que manen.** SmartAoE calcula quina part de cada casella cobreix la forma i només dibuixa les caselles que compten, així que no cal jutjar a ull la vora de cap plantilla, sigui quina sigui la regla que facis servir.',
      size: '**Mida de la criatura.** Són les caselles les que decideixen qui queda afectat, no la part de la criatura que cobreix l’àrea. Una fitxa queda afectada quan almenys una fracció `--minTokArea` de la seva superfície és en caselles comptades. Amb el valor per defecte `0.01`, una criatura Diminuta en una casella comptada queda afectada per petita que sigui la fitxa, i una fitxa que ocupa més d’una casella queda afectada si qualsevol part seva és en una casella comptada. Puja `--minTokArea` (p. ex. `0.5`) només si la teva taula vol que la major part de l’espai de la criatura sigui a dins.',
      note: 'SmartAoE necessita una pàgina amb quadrícula. Només són orientacions: consulta el teu llibre de regles, ja que les taules sovint tenen regles de la casa per a les àrees d’efecte.',
    },
    integration: {
      heading: 'Altres Mods',
      body: 'Els Mods poden reaccionar als canvis de fitxes de SmartAoE amb `SmartAoE.ObserveTokenChange(fn)`, i llegir les etiquetes de marcador de 0 PV que ha fet servir amb `SmartAoE.ZeroHPMarkers()`. HealthColors fa servir totes dues coses. Per als Mods que només escolten TokenMod, activa l’opció Dany amb TokenMod. Els activadors de ScriptCards també necessiten l’atribut `listen_to_tokenmod` amb el valor `1` al personatge `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Consells i limitacions conegudes',
      rows: [
        [
          'Dany reduït',
          'Passa el ratolí per sobre del dany d’un objectiu a la targeta de resultats per veure què l’ha canviat, p. ex. «32 foc → 16 (resistència) → 8 (salvació superada)».',
        ],
        [
          'Capes a Jumpgate',
          'A Jumpgate les caselles de l’AoE poden tapar les fitxes (un problema de Roll20). Executa `!smartaoe set aoeLayer auto`, o afegeix `--aoeLayer|map`. La fitxa de control es queda sempre a sobre, de manera que sempre la pots moure. Si una àrea a «Primer pla» no es veu, la partida està oberta en Legacy, que no pot dibuixar aquesta capa: tria «Mapa».',
        ],
        [
          'Redibuix lent',
          'Totes les caselles es tornen a dibuixar cada vegada que es mou la fitxa de control. Si això va lent al teu ordinador, dibuixa’n menys amb `--outlineOnly|true` o `--aoeImage`. Per fer-ho servir sempre, posa-ho a l’opció Paràmetres per defecte.',
        ],
        [
          'Quadrats i cercles units',
          'Els quadrats i cercles de radi fix sense `float` només encaixen amb llançadors d’una casella.',
        ],
        [
          'Llargada de les línies',
          'Les línies fan servir la distància real, així que les diagonals són més curtes que si comptes caselles com a 5e. Deixa de banda `--radius` i col·loca la fitxa a mà per a un recompte exacte.',
        ],
        [
          'Crides des d’altres Mods',
          'Passa `--selectedID` i `--playerID`, o instal·la SelectManager i executa `!smconfig +playerid` una vegada.',
        ],
        [
          '!forselected i tirades en línia',
          'El `!forselected` de SelectManager descarta les tirades en línia, així que escriu les tirades com `<<…>>` en lloc de `[[…]]`, p. ex. `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Fulls de personatge 2024 (Beacon)',
          'Fes servir el Mod Script Sandbox v1.5. Les salvacions, els atributs de tipus de dany, `--ignore` i `--resource` llegeixen el full de personatge 2024; els espais d’encanteri (`lvlN_slots_expended`) pugen fins a `lvlN_slots_total`. La Resistència a la màgia surt d’una aptitud amb aquest nom. El dany a una barra enllaçada amb els punts de vida del full (`hp`) també canvia el full. Si els punts de vida no s’han canviat mai al full, Roll20 només canvia la barra: canvia’ls-hi un cop.',
        ],
        [
          'Personatge jugador o PNJ?',
          'Amb «Només els PNJ», SmartAoE es guia pel full. Un personatge de D&D o Pathfinder és un PNJ quan el seu full està configurat com a PNJ i, al full de 2024, també quan té un valor de desafiament. Si el full no ho indica, un personatge que no controla cap jugador és un PNJ.',
        ],
        [
          'Sense fitxa per defecte',
          'El personatge `AoEControlToken` necessita una fitxa per defecte. Si un missatge diu que no en té, suprimeix el personatge o canvia-li el nom i reinicia el sandbox de l’API: SmartAoE en crea un de nou.',
        ],
        [
          'Vincles obsolets',
          'Si les AoE deixen de coincidir amb el mapa (p. ex. després de copiar pàgines), executa `!smartclearcache`.',
        ],
        [
          'Imatges als botons del xat',
          'Roll20 elimina l’enllaç d’un botó del xat quan a l’ordre hi ha dos punts abans de qualsevol `/`, `?` o `#`, i en fer-hi clic no passa res. Si un botó amb una imatge no fa res, omet `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Configuració',
      intro: 'Canvia-les amb `!smartaoe set`, o a la pàgina del Mod a la pantalla API Scripts.',
      colKey: 'Opció',
      colName: 'Nom',
      colDesc: 'Descripció',
    },
    languages: {
      heading: 'Idiomes',
      body: 'Els menús, missatges, targetes de xat i aquest document de SmartAoE es poden mostrar en aquests idiomes. Els noms dels encanteris i els --parameters es queden en anglès.',
      switch: 'Fes clic en un codi per canviar a aquell idioma.',
      colCode: 'Codi',
      colName: 'Idioma',
      colNative: 'Nom original',
    },
    credits: {
      heading: 'Crèdits',
      original: 'Autor original:',
      maintainer: 'Mantingut per',
    },
    footer: 'Documentació completa: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
