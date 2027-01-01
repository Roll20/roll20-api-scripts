// Spanish text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Ajustes de SmartAoE',
    spells: 'Plantillas de conjuros',
    spell: '{name}',
    macro: 'Macro de plantillas de conjuros',
    evasion: 'Evasión',
    removed: 'Fichas a 0 PG',
  },
  welcome: {
    body: '**SmartAoE {version}** está listo. Selecciona la ficha de un lanzador y elige una plantilla de conjuro, o abre el documento de ayuda para ver todas las opciones.',
  },
  ready: {
    body: '**SmartAoE {version}** está listo.',
    hint: 'Para ver una breve tarjeta de inicio cada vez que arranque el entorno de la API, activa «{setting}» en Ajustes.',
  },
  buttons: {
    menu: 'Menú',
    help: 'Ayuda',
    settings: 'Ajustes',
    hideReady: 'Ocultar al cargar',
    spells: 'Plantillas de conjuros',
    generator: 'Menú de formas',
    macro: 'Crear macro',
    clearCache: 'Olvidar vínculos de áreas',
    allBooks: 'Todos los libros',
    rules2014: 'Lista 2014',
    rules2024: 'Lista 2024',
    applyAll: 'Aplicar todo',
    apply: 'Aplicar',
    undo: 'Deshacer',
    undoAll: 'Deshacer todo',
    delete: 'Borrar',
    deleteAll: 'Borrar todas',
    bringBack: 'Recuperar',
    bringAllBack: 'Recuperar todas',
    evasion: 'Evasión',
    giveBackSlot: 'Devolver espacio',
    giveBack: 'Devolver',
  },
  values: {
    on: 'Activado',
    off: 'Desactivado',
    none: 'Ninguno',
  },
  menu: {
    body: 'Selecciona primero la ficha del lanzador y luego elige qué dibujar.',
    tools: 'Herramientas',
    clearConfirm: 'Escribe YES para olvidar todos los vínculos de áreas de efecto',
  },
  shapesMenu: {
    body: 'Primero selecciona la ficha del lanzador y después elige una forma y un tamaño.',
    atRange: 'A distancia',
    fromCaster: 'Desde el lanzador',
    square: 'Cuadrado / cubo',
    circle: 'Círculo / esfera',
    pfCircle: 'Círculo / esfera PF',
    line: 'Línea',
    cone: 'Cono (pregunta el ángulo)',
    cone5e: 'Cono 5e',
    conePF: 'Cono PF',
    variable: 'Variable',
    size: '{size} pies',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma de los menús, los mensajes, las tarjetas del chat y el documento de ayuda.',
    },
    spellRules: {
      label: 'Reglas de conjuros',
      desc: 'Qué Manual del Jugador siguen las plantillas de conjuros: la lista de conjuros, los tamaños que cambiaron y la regla de la cuadrícula (2024: una casilla cuenta si al menos la mitad está cubierta; 2014: esa regla solo en áreas circulares).',
      options: {
        2014: 'Reglas de 2014',
        2024: 'Reglas de 2024',
      },
    },
    spellSlots: {
      label: 'Espacios de conjuro',
      desc: 'Pregunta qué espacio de conjuro gastar al elegir un conjuro en el menú de plantillas y lo marca en la hoja del lanzador (hojas de D&D 5e). «Sin espacio» no gasta nada. Una orden escrita solo gasta un espacio con --slot.',
    },
    showReadyMessage: {
      label: 'Mostrar el mensaje de inicio al cargar',
      desc: 'Susurra al DJ una breve tarjeta con los botones Menú, Ayuda y Ajustes cada vez que arranca el entorno de la API.',
    },
    controlTokColor: {
      label: 'Color de la ficha de control',
      desc: 'Color de la ficha de control propia de SmartAoE (la mira), para que destaque sobre tus mapas y áreas. «Por defecto» mantiene la imagen del personaje AoEControlToken.',
      options: {
        default: 'Por defecto',
        red: 'Rojo',
        blue: 'Azul',
        cyan: 'Cian',
        green: 'Verde',
        yellow: 'Amarillo',
        orange: 'Naranja',
        purple: 'Morado',
        pink: 'Rosa',
        white: 'Blanco',
        black: 'Negro',
      },
    },
    aoeLayer: {
      label: 'Capa del área',
      desc: 'Capa en la que se dibujan las áreas. Automática es la capa del mapa en las partidas de Jumpgate, para que las casillas no tapen las fichas, y la capa de fichas en las partidas Legacy. Primer plano (solo Jumpgate) queda por encima de las fichas. Roll20 la atenúa para quien tenga una ficha propia debajo.',
      options: {
        auto: 'Automática',
        map: 'Mapa',
        tokens: 'Fichas',
        foreground: 'Primer plano',
      },
    },
    resultsTo: {
      label: 'Destino de los resultados',
      desc: 'Quién ve la tarjeta de resultados, con sus salvaciones, su daño y sus botones Aplicar. Elige «Solo el DJ» para ocultársela por completo a los jugadores; tampoco podrán usar sus botones. --whisperAll lo elige para una sola área.',
      options: {
        everyone: 'Todos',
        caster: 'El jugador del lanzador',
        gm: 'Solo el DJ',
      },
    },
    damageTo: {
      label: 'Aplicar el daño a',
      desc: 'De quién son los puntos de golpe que cambian Aplicar todo y --autoApply, tanto con daño como con curación. Con «Solo los PNJ», los personajes jugadores siguen haciendo sus tiradas de salvación y recibiendo sus marcadores, pero su daño espera a su propio botón Aplicar, para que los jugadores se lo resten ellos mismos. --damageTo lo elige para una sola área.',
      options: {
        everyone: 'Todos',
        npcs: 'Solo los PNJ',
      },
    },
    useTokenMod: {
      label: 'Daño con TokenMod',
      desc: 'Aplica el daño, la curación y los marcadores con una orden !token-mod, para que los vean los Mods que solo escuchan a TokenMod, como un activador change:graphic de ScriptCards. Necesita el Mod TokenMod. Déjalo desactivado si no lo necesitas.',
    },
    defaultParameters: {
      label: 'Parámetros por defecto',
      hint: 'escribe none para vaciarlo',
      desc: 'Parámetros que se añaden a todas las plantillas de conjuros y a todos los botones del menú de formas, como --aoeLayer|map. Sustituyen a los de la plantilla; los parámetros que escribas en un comando los sustituyen a ellos.',
    },
  },
  spells: {
    intro:
      'Selecciona la ficha del lanzador y haz clic en un conjuro. Los conjuros marcados con ⟳ duran: actívalos para una criatura con Trigger-Target.',
    listFor: 'Mostrando: {list}.',
    lists: {
      2014: 'Manual del Jugador 2014 y Tasha',
      2024: 'Manual del Jugador 2024 y Tasha',
      all: 'todos los libros',
    },
    extra:
      'Añade una tirada de salvación, daño y marcadores poniendo --parameters después del nombre, por ejemplo: {example}',
    unknown:
      'No hay ninguna plantilla de conjuro llamada «{name}». Abre el menú de plantillas de conjuros para ver la lista.',
    macroMade:
      'La macro {macro} está lista: abre el menú de plantillas de conjuros. Marca "In Bar" en la macro para mostrarla.',
    macroUpdated: 'Se ha actualizado la macro {macro}.',
    shapes: {
      sphere: 'radio de {size} pies',
      cube: 'cubo de {size} pies',
      cone: 'cono de {size} pies',
      line: 'línea de {size} pies',
      wideLine: 'línea de {size} pies, {width} pies de ancho',
      emanation: '{size} pies alrededor del lanzador',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha',
    },
  },
  slots: {
    question: 'Espacio de conjuro para {name}',
    level: 'Nivel {level}',
    slots: 'Espacios de nivel {level}',
    none: 'Sin espacio',
  },
  evasion: {
    evasion: 'Evasión',
    improved: 'Evasión mejorada',
    none: 'Ninguna',
    follow: 'Igual que el personaje',
    blocked: '{name} no disponible: {condition}',
    select: 'Selecciona una o más fichas y vuelve a ejecutar esto para configurar su Evasión.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (esta ficha)',
    fromCharacter: '{name}: {value} (su personaje)',
    fromMarker: '{name}: {value} (su marcador)',
    character: 'Todas las fichas del personaje',
    token: 'Solo las fichas seleccionadas',
    marker: 'Marcadores de ficha',
    markerNote: 'Una ficha con uno de estos marcadores tiene Evasión mientras lleve el marcador.',
    markerQuery: 'Nombre del marcador de ficha',
    markerClear: 'Olvidar {marker}',
    rules:
      'Cuenta para las salvaciones de Destreza (D&D 5e) y de Reflejos (Pathfinder 1e) contra un área de efecto que hace la mitad de daño si se superan.',
    noMarker: 'No hay ningún marcador de ficha llamado «{marker}» en esta partida.',
    badCommand: 'Usa los botones de la tarjeta de Evasión para indicar quién tiene Evasión.',
  },
  removed: {
    body: 'Estas fichas han llegado a 0 PG. Ahora están al fondo de la capa del mapa y no se borra nada hasta que tú decidas.',
    all: 'Todas',
    unnamed: 'Ficha sin nombre',
    none: 'No hay fichas pendientes de borrar.',
    notWaiting: 'Esas fichas ya no están pendientes: ya se borraron o se recuperaron.',
    deleted: 'Borradas: {names}',
    restored: 'Recuperadas: {names}',
  },
  messages: {
    noForeground:
      'Solo las partidas de Jumpgate tienen capa de primer plano, así que las áreas se dibujan en la capa del mapa.',
    helpLink: 'Abrir el documento de ayuda de SmartAoE',
    helpMissing: 'No se pudo crear el documento de ayuda; consulta la consola de la API.',
    cacheCleared:
      'Se ha vaciado la caché de SmartAoE y se han desvinculado todas las áreas de efecto. Las que sigan en el mapa hay que borrarlas a mano.',
    characterMade:
      'SmartAoE ha creado el personaje {name} (con una ficha por defecto y habilidades) para usarlo como ficha de control.',
    macroMade:
      'SmartAoE ha creado la macro de colección {name}. Quizá quieras recortar sus opciones para adaptarlas a tu sistema de juego.',
    macroFailed: 'SmartAoE no pudo crear la macro de colección {name}.',
    damageApplied: 'Se ha aplicado {amount} de daño a {name}',
    healed: 'Se ha curado {amount} a {name}',
    healedMax: 'Se ha curado {amount} a {name} (al máximo)',
    undone: 'Deshecho para {name}',
    tokenGone: '{name} ya no está en el mapa',
    alreadyApplied: 'Eso ya se ha aplicado. Usa primero Deshacer para aplicarlo otra vez.',
    nothingToUndo: 'Ahí ya no queda nada que deshacer.',
    damageSet: '{name}: {amount} de daño, listo para aplicar',
    heldDamage: '{name}: {amount} de daño, sin aplicar (personaje jugador)',
    heldHealing: '{name}: {amount} de curación, sin aplicar (personaje jugador)',
    leftOut: '{name} queda fuera de Aplicar todo',
    resourceSpentUp: '{alias}: se gasta {cost}. Ya van {value} de {limit} gastados.',
    resourceSpentDown: '{alias} reducido en {cost}. Valor actual = {value}',
    notTriggered: '{alias}: {cost} gastado en un área que se eliminó antes de activarse.',
    gaveBack: '{alias}: {cost} devuelto.',
    nothingToGiveBack: '{alias}: no hay nada que devolver, porque ya no hay ninguno gastado.',
    coneWidth: 'No se pudo calcular la anchura del cono, así que se usa un cono de 90°.',
    coneFloat:
      'Un cono empieza en el lanzador y no puede ser flotante, así que se usa un cono de 90°. Para un cono de D&D 5e, usa --aoeType|5econe.',
    playerColour: 'No se pudo usar el color del jugador para {key}, así que se usa el color por defecto.',
    gridlessUnits:
      'Unidades «u» en un mapa sin cuadrícula: el radio se calcula en píxeles y probablemente será mucho menor de lo esperado.',
    moveFirst: 'Mueve la ficha de control del área para dibujarla antes de activarla.',
  },
  errors: {
    gmOnly: 'Solo el DJ puede hacer eso.',
    badSetting: '«{value}» no es un valor para el ajuste {key}.',
    badSettingHint: 'Abre Ajustes y elige un valor de la lista.',
    casterOnly: 'Solo el DJ y el jugador que lanzó esta área de efecto pueden hacer eso.',
    cardGone:
      'Esa tarjeta es demasiado antigua para usarla. SmartAoE guarda los resultados de las últimas {count} tarjetas.',
    undoFirst: 'El daño de {name} ya se ha aplicado. Deshazlo antes de cambiarlo.',
    damageNumber:
      '«{value}» no es un número entero. Escribe el daño, un número negativo para curar o x para dejar fuera al objetivo.',
    defaultRolls:
      'Los parámetros por defecto no pueden contener tiradas en línea, porque solo se tirarían una vez. Escribe la tirada como <<8d6>> en lugar de [[8d6]].',
    noShape: 'Eso no es una forma. Elige una en el menú de formas.',
    imageShape: 'Solo los círculos y los cuadrados pueden mostrar una imagen. Omite --aoeImage en las demás formas.',
    imageSource:
      'Roll20 no puede usar esa imagen. --aoeImage necesita la dirección de una imagen de tu biblioteca de Roll20, que empieza por https://files.d20.io/images/.',
    saveType: 'Valor de --saveType desconocido. Usa dex, ref u other.',
    selectToken: 'Selecciona una ficha o indica un id de ficha para continuar.',
    selectCaster: 'Selecciona la ficha del lanzador o indica su id con --selectedID.',
    selectTokenToPing: 'Selecciona una ficha, o indica su id, para señalarla.',
    selectTokenToRotate: 'Selecciona una ficha para continuar.',
    selectControlToken: 'Selecciona una ficha de control de área (o su lanzador) para activarla, o indica su id.',
    notAnAoE:
      'Esa ficha no forma parte de ningún área de SmartAoE. Selecciona una ficha de control de área (o su lanzador).',
    noToken: 'No hay ninguna ficha con el id {id}.',
    noTokenMaybeDeleted: 'No hay ninguna ficha con el id {id}. Puede que se haya borrado o que el id esté mal.',
    apiNeedsIds: 'Cuando otro Mod llama a SmartAoE, debe pasar --selectedID y --playerID.',
    apiNoPlayer:
      'No se creó el área: ningún jugador tiene el id «{id}» que otro Mod indicó como --playerID. El {sample} de CRL está vacío cuando la tirada la hizo un Mod y no un jugador.',
    alreadyPlaced: 'Este botón ya no está disponible: el área de esta tirada ya se ha colocado.',
    once: '--once necesita un id que sea nuevo en cada tirada, como {sample} de CRL 2.4.0 o posterior.',
    noOrigin:
      'No se encontró al lanzador a partir de --selectedID. Si se pasó un id de personaje, comprueba en qué página está la cinta de jugadores.',
    manyTokens: 'Hay {count} fichas de {name} en la página. Selecciona la que lanza y vuelve a intentarlo.',
    saveDC:
      '--dc está vacío, es 0 o no es un número, así que no se puede tirar la salvación. Escribe un número, una suma como 13+4 o el nombre de un valor de la hoja del lanzador, por ejemplo --dc|spell_save_dc.',
    saveDCSheet:
      'No se pudo leer la CD de salvación de {caster}: «{name}» no existe, está vacío o es 0 en su hoja de personaje. Elige un lanzador que tenga ese valor o escribe la CD como número.',
    resourceMissing: 'No se encontró el recurso «{name}».',
    resourceNotNumber: 'El valor actual de {name} no es un número ({value}).',
    resourceLimit: 'No se encontró el límite de {alias} («{limit}») o no es un número{shown}.',
    resourceWrite:
      'No se pudo actualizar {alias} («{name}») en la hoja, así que no se creó el área. Puede que la hoja no permita que los Mods lo cambien.',
    giveBackWrite: 'No se pudo devolver {alias} ("{name}"). Puede que la hoja no deje que los Mods lo cambien.',
    giveBackGone: 'No hay nada que devolver: ya se devolvió, o el mensaje es demasiado antiguo.',
    slotLevel: 'Escribe de --slot|{level} a --slot|9 para {name}, --slot|ask para que te pregunte, o --slot|none.',
    slotNotUsed: '{name} no usa un espacio de conjuro aquí. Para cualquier otro coste, usa --resource.',
    slotGone: 'Esa pregunta es demasiado antigua, o su área ya se ha colocado. Elige el conjuro otra vez.',
    noTokenMod:
      '«Daño con TokenMod» está activado, pero TokenMod no está instalado, así que SmartAoE aplica el daño directamente. Instala TokenMod o desactiva el ajuste.',
    tokenModSilent:
      'TokenMod no respondió, así que SmartAoE aplicó el daño directamente. Comprueba que TokenMod funcione o desactiva «Daño con TokenMod».',
    tokenModLoop:
      '{name} cambió más de 10 veces en un minuto, así que puede que un activador se active a sí mismo. SmartAoE aplicó el último cambio sin TokenMod para detenerlo.',
    notEnoughUp: '¡No hay suficiente {alias}! {alias} gastado = {current} de {limit}, coste = {cost}',
    notEnoughDown: '¡No hay suficiente {alias}! {alias} actual = {current}, coste = {cost}',
    createFailed: 'Roll20 no pudo crear el dibujo del área, así que no se creó el área.',
    offMap: 'El --offset indicado dejaría la ficha de control fuera del mapa.',
    size: 'Escribe --size como el ancho total de un círculo o cuadrado, por ejemplo --size|5ft. Para otras formas, usa --radius.',
    selfShape:
      'Solo un círculo o un cuadrado flotante con un radio fijo puede usar --controlTokName|self (por ejemplo --aoeType|circle, float con --radius|15ft).',
    controlTokColor: '--controlTokColor necesita uno de estos colores: {colours}.',
    noControlCharacter: 'El personaje «{name}» debe estar en el diario con una ficha por defecto.',
    noDefaultToken: 'El personaje «{name}» no tiene ficha por defecto, así que no se pudo crear el área.',
    remakeCharacter:
      'La solución más rápida es eliminar ese personaje o cambiarle el nombre y luego reiniciar el entorno de la API: SmartAoE crea uno nuevo con su ficha y sus habilidades.',
    setDefaultToken:
      'Para asignar tú mismo una ficha por defecto al personaje, coloca la ficha en el mapa y selecciónala; después edita el personaje y establece la ficha seleccionada como su ficha por defecto.',
    gmToldNoToken:
      'No se pudo crear el área: el personaje «{name}» no tiene ficha por defecto. El DJ ya ha recibido instrucciones para solucionarlo.',
    noControlSide: 'La ficha de control no tiene cara {side} (tiene {count}).',
    noImage:
      'No se encontró la imagen de la ficha por defecto de {name}. La imagen debe estar subida a tu biblioteca de Roll20.',
    unexpected: 'Algo ha fallado: {message}',
    rollsFailed: 'Algo ha fallado al procesar las tiradas. Roll20 dijo: {message}',
    jukebox: 'No hay ninguna pista de la gramola llamada {name} en esta partida.',
    offsetNotNumber: 'El --offset no es un número. Escríbelo como --offset|x,y en casillas.',
    offsetRange: 'El --offset es demasiado grande. Escríbelo como --offset|x,y en casillas (50 como máximo).',
    resourceCost: 'El coste de --resource no es un número ({value}).',
    turnValue: 'El valor de --turnorder no es un número, así que se usa 0.',
    turnFormula: 'La fórmula de --turnorder no es un número, así que se omite.',
    blockedBy: 'Valor de --blockedBy desconocido. Usa walls, "walls, spread" o none.',
    whisperAll: 'Valor de --whisperAll desconocido. Usa gm, caster o everyone.',
    damageTo: 'Valor de --damageTo desconocido. Usa npcs o everyone.',
    layer: 'Valor de --aoeLayer desconocido. Usa objects, token, gm, map o foreground.',
    ignore: 'Escribe --ignore como --ignore|nombreAtributo,valor.',
    unknownParameter: 'Parámetro desconocido: --{name}.',
    inlineRoll:
      'La tirada en línea {index} no tiene resultado. Probablemente otro Mod reenvió este comando sin sus tiradas, como hace !forselected de SelectManager. Escribe la tirada como <<fórmula>> en lugar de [[fórmula]], por ejemplo --damageFormula1|<<8d6>>, para que SmartAoE la tire por sí mismo.',
  },
  card: {
    target: 'Objetivo',
    roll: 'Tir.',
    passFail: 'É/F',
    damage: 'Daño',
    dmg: 'Daño:',
    pass: 'É',
    fail: 'F',
    unnamed: 'Objetivo_{n}',
    editQuery: 'Daño para {name} (x para dejarlo fuera)',
    held: 'No se aplica automáticamente',
    editTitle: 'Cambiar el daño o dejar fuera a este objetivo',
    resistance: 'resistencia',
    vulnerability: 'vulnerabilidad',
    immunity: 'inmunidad',
    savePassed: 'salvación superada',
    nothingSet:
      'Esta AoE no tiene salvación ni daño definidos, así que no se ha tirado nada. Añádelos con --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Versión',
    subtitle: 'Ayuda y referencia',
    overview: {
      heading: 'Descripción general',
      body: 'SmartAoE dibuja áreas de efecto en mapas con cuadrícula y decide de forma coherente qué casillas y criaturas quedan dentro. Puede hacer las tiradas de salvación, aplicar daño (con resistencias, vulnerabilidades e inmunidades), añadir marcadores de estado y publicar una tarjeta de resultados. Este documento es solo para el DJ y se reconstruye cada vez que se carga el Mod.',
    },
    quickStart: {
      heading: 'Inicio rápido',
      steps: [
        'Selecciona la ficha del lanzador y ejecuta `!smartaoe menu`, luego elige una plantilla de conjuro (o ejecuta una macro `!smartaoe` propia; la macro `AoEGenerator` susurra un menú de formas simples).',
        'Mueve la ficha de control (la retícula) para apuntar; los conos y las líneas van desde el lanzador hacia ella.',
        'Selecciona la ficha de control y ejecuta `!smarttrigger` (acción de ficha Trigger-ALL). Se hacen las tiradas de salvación y se publica una tarjeta de resultados.',
        'Con `--autoApply|true` el daño y los marcadores se aplican al momento; si no, usa Aplicar todo o los botones de la tarjeta. Haz clic en el daño de un objetivo para cambiarlo o dejar fuera al objetivo, y usa Deshacer para revertir un resultado.',
        'Borra la ficha de control (o usa `--instant|true`) para quitar el área de efecto.',
      ],
    },
    spells: {
      heading: 'Plantillas de conjuros',
      intro:
        'Formas ya preparadas para conjuros y ataques de área habituales del Manual del Jugador de 2014 y de 2024 y del Caldero de Tasha para todo. Solo se dan el nombre, la forma y el tamaño: añade la salvación, el daño y los marcadores que necesite tu partida como parámetros adicionales. El ajuste Reglas de conjuros elige la lista y la regla de la cuadrícula.',
      usage: [
        'Menú: `!smartaoe spells` (añade `2014`, `2024`, `tce` o `all` para otra lista), o la macro AoESpells que crea `!smartaoe spells macro`.',
        'Un conjuro: `!smartaoe spell fireball`, con tus propios parámetros detrás, por ejemplo `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Espacios de conjuro: añade `--slot|3` para gastar un espacio de ese nivel de la hoja del lanzador, o `--slot|ask` para que te pregunte. Activa el ajuste Espacios de conjuro para que pregunte cada conjuro del menú. Los trucos, los rasgos de clase y Dragon’s Breath nunca preguntan. Los espacios de Pact Magic de la hoja de 2024 no se pueden gastar con `--slot` ni con `--resource`: la hoja no da a los Mods ningún nombre para ellos.',
        'Si no se añade nada, la tarjeta de resultados solo muestra quién está dentro del área, con guiones en lugar de tiradas.',
        'Los conjuros marcados con ⟳ crean un área que dura: actívala para una criatura que entre en ella o empiece su turno dentro con Trigger-Target (`!smartquery`). Los demás se quitan al activarse.',
        'Los cubos y las esferas flotan: mueve la ficha de control para colocarlos. Las emanaciones se mueven con el lanzador.',
      ],
      colSpell: 'Conjuro',
      colShape: 'Forma',
      colBooks: 'Libros',
      colCommand: 'Comando',
    },
    commands: {
      heading: 'Comandos',
      colCommand: 'Comando',
      colDesc: 'Descripción',
      create: 'Crea un área de efecto para la ficha seleccionada (o --selectedID). Consulta los parámetros más abajo.',
      menu: 'Susurra el menú: plantillas de conjuros, formas, ajustes y ayuda.',
      spells:
        'Susurra el menú de plantillas de conjuros; añade 2014, 2024, tce o all para otra lista, o macro para crear la macro AoESpells.',
      spell:
        'Crea el área de una plantilla de conjuro para la ficha seleccionada; los parámetros adicionales van detrás.',
      set: 'Muestra los ajustes o cambia uno (solo el DJ).',
      evasion: 'Configura qué personajes, fichas o marcadores de ficha tienen Evasión o Evasión mejorada (solo el DJ).',
      removed: 'Muestra las fichas retiradas a 0 PG, para borrarlas o recuperarlas (solo el DJ).',
      help: 'Reconstruye este documento de ayuda y susurra un enlace a él.',
      trigger:
        'Activa el área de la ficha de control seleccionada (o la del id indicado) sobre todo lo que haya dentro. También funciona seleccionar una de las casillas del área.',
      query:
        'Activa solo las áreas que se solapan con la casilla de una ficha, p. ej. `!smartquery @{target|Choose a Target|token_id}` para efectos al inicio o al final del turno.',
      rotate: 'Mueve el origen de un cono a la siguiente esquina o cara del lanzador.',
      remove: 'Quita todas las áreas y fichas de control vinculadas a la ficha seleccionada.',
      clearCache:
        'Olvida todos los vínculos de áreas guardados en la partida (las fichas y los dibujos se quedan). Úsalo solo si los vínculos están dañados.',
      apply: 'Lo usan los botones de la tarjeta de resultados. Normalmente no se escribe a mano.',
    },
    params: {
      heading: 'Parámetros de !smartaoe',
      intro:
        'Los parámetros no distinguen mayúsculas y minúsculas. Las opciones de sí/no aceptan true/yes/1 y false/no/0.',
      colParameter: 'Parámetro',
      colValues: 'Valores',
      colDefault: 'Por defecto',
      groups: {
        shape: 'Forma y colocación',
        control: 'Ficha de control y aspecto',
        saves: 'Salvaciones, daño y marcadores',
        card: 'Tarjeta del chat',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, ángulo], PFcone, 5econe; añade ", float" a cuadrados y círculos para separarlos',
          def: 'line',
        },
        radius: { values: 'número con unidades (30ft, 6u), número solo = píxeles, o variable', def: 'variable' },
        size: {
          values: 'ancho total de un círculo o cuadrado (5ft es una casilla de 5 pies); --radius es la mitad del ancho',
          def: 'ninguna',
        },
        width: { values: 'grosor del muro (solo wall)', def: '1 casilla' },
        origin: { values: 'center, nearest o "nearest, face"', def: 'center' },
        offset: { values: 'desplazamiento x, y del origen respecto al lanzador, en casillas', def: '0, 0' },
        forceIntersection: { values: 'ajusta la ficha de control a las intersecciones de la cuadrícula', def: 'auto' },
        minArea: { values: 'fracción (0–1) de una casilla / ficha que debe quedar cubierta', def: '0.01' },
        instant: { values: 'borra la ficha de control al activarse', def: 'false' },
        affectsCaster: { values: 'el lanzador puede verse afectado', def: 'false' },
        blockedBy: {
          values: 'walls (se detiene en muros y puertas cerradas), "walls, spread" (además rodea esquinas) o none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map o foreground (map evita el problema de capas de Jumpgate)',
          def: 'según el ajuste',
        },
        ids: {
          values: 'id de la ficha del lanzador / id del jugador que controla (para llamadas desde otros Mods)',
          def: 'selección',
        },
        once: {
          values:
            'un id con el que solo se puede crear un área, de modo que, cuando varios botones ofrecen el mismo efecto, solo el primer clic lo coloca; CRL da uno para cada tirada',
          def: 'ninguno',
        },
        controlTokName: { values: 'personaje cuya ficha por defecto se usa, o self', def: 'AoEControlToken' },
        controlTokSize: { values: 'tamaño en casillas / cara de una ficha de varias caras', def: '1 / por defecto' },
        controlTokColor: {
          values:
            'color de la mira de AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'según el ajuste',
        },
        isDrawing: {
          values: 'indicador de dibujo de la ficha de control / texto de ayuda emergente',
          def: 'false / ninguno',
        },
        aoeColor: { values: 'relleno #RRGGBBAA / contorno #RRGGBB, o player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'color de las líneas de cuadrícula (alfa 00 las oculta) / contorno sin relleno',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'dirección de una imagen de tu biblioteca de Roll20, que se muestra debajo de las criaturas en lugar de las casillas (solo círculos y cuadrados)',
          def: 'ninguna',
        },
        fx: { values: 'efecto de Roll20 <tipo>-<color> en cada casilla afectada', def: 'ninguno' },
        sounds: { values: 'nombres de pistas de la gramola', def: 'ninguno' },
        turnorder: { values: 'nombre, valor, fórmula, linked', def: 'linked' },
        dc: {
          values:
            'CD de la salvación: un número, una suma como 13+4 o un valor de la hoja del lanzador como spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'una salvación con nombre: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (hoja Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (hoja Pathfinder Community); pf2FORT, pf2REF, pf2WILL (hoja Pathfinder Second Edition by Roll20). O una fórmula propia: <<…>> y a{…} se tiran para cada objetivo, pero [[…]] se tira una sola vez, así que todos los objetivos obtienen el mismo resultado',
          def: 'ninguna',
        },
        noSave: {
          values:
            'sin salvación (se supone si no hay --saveFormula) / nombreAtributo, valor para dejar fuera personajes',
          def: 'false / ninguno',
        },
        evasion: {
          values:
            'dex, ref u other: qué tira una --saveFormula propia / true o false: si la Evasión cuenta, sea cual sea la salvación',
          def: 'según la salvación / auto',
        },
        damageFormula: {
          values: 'número o tirada para cada una, hasta 10 fórmulas; negativo cura; cualquiera puede usarse sola',
          def: 'ninguna',
        },
        damageType: { values: 'tipo de daño de cada fórmula', def: 'ninguno' },
        damageSaveRule: { values: 'operación si la salvación tiene éxito', def: '*0.5' },
        bar: { values: 'barra(s) que cambiar, p. ej. 3,1 / aplicar sin los botones del chat', def: '1 / false' },
        damageTo: {
          values:
            'npcs o everyone: de quién son los puntos de golpe que cambian Aplicar todo y --autoApply. Con npcs, el daño de un personaje jugador espera a su propio botón Aplicar',
          def: 'según el ajuste',
        },
        defences: {
          values:
            'atributos con las defensas del objetivo; las áreas de efecto cuentan como mágicas, así que se ignoran los tipos resistidos solo frente a ataques no mágicos',
          def: 'npc_resistances …',
        },
        rules: { values: 'operación para resistencia / vulnerabilidad (la inmunidad es *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'nombreAtributo, coste, alias, límite: un recurso (p. ej. un espacio de conjuro) que gasta el lanzador. Baja hasta 0 o, con un límite (un número, max o un atributo), sube hasta ese límite. Los espacios de conjuro de la hoja de 2024 (lvlN_slots_expended) suben hasta lvlN_slots_total sin límite',
          def: 'coste 1',
        },
        slot: {
          values:
            'solo con !smartaoe spell: el nivel del espacio de conjuro que se gasta (3), ask para que te pregunte, o none. Si el área se elimina antes de activarse, se te ofrece devolver el espacio',
          def: 'ninguno',
        },
        globalDamage: {
          values:
            'true: añade los Global Damage Modifiers marcados en la hoja de D&D 5e (2014) del lanzador, como Rage, cada uno con su tipo de daño. La curación no cambia. La hoja de 2024 no los tiene',
          def: 'false',
        },
        conditions: {
          values: 'marcador(es) si se falla / se supera la salvación (@# añade un número)',
          def: 'ninguno',
        },
        zeroHP: {
          values:
            'marcador cuando la última barra llega a 0 / sacar la ficha del tablero a 0 y pedir al DJ que la borre o la recupere',
          def: 'ninguno / false',
        },
        casterCondition: { values: 'marcador en el lanzador, o "marcador, onFail"', def: 'ninguno' },
        cardText: { values: 'título, subtítulos y descripción de la tarjeta (%br% = salto de línea)', def: 'SmartAoE' },
        hideNames: { values: 'muestra los objetivos como Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'quién recibe toda la tarjeta: gm (solo el DJ), true o caster (el jugador del lanzador), false o everyone / true susurra solo los resultados al DJ',
          def: 'según el ajuste / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'ver el README',
        },
      },
    },
    examples: {
      heading: 'Ejemplos',
      oneTarget: 'Un solo objetivo, como Inflict Wounds: un área de una casilla',
      cube: 'Cubo de 20 pies que flota libremente',
      cone: 'Cono de 5e que gira alrededor del lanzador',
      fireball: 'Fireball: salvación de DES, mitad de daño, marcador a 0 PG',
      extraDamage:
        'Daño adicional de rasgos, todo en una tirada: un ataque de aliento de 1d10 con Golpe brutal, Frenesí y Furia',
      healing: 'Curación sin salvación',
      sheetRoll:
        'Usar una tirada de daño hecha en la hoja de personaje (requiere el Mod Customizable Roll Listener): tira en la hoja y haz clic en el botón del chat. Si varias fichas comparten el personaje, selecciona antes la del lanzador',
    },
    grid: {
      heading: 'Reglas de cuadrícula por sistema de juego',
      intro:
        'Dos ajustes deciden qué casillas y criaturas alcanza un área: `--minGridArea` (cuánto de una casilla debe quedar cubierto para que cuente) y `--minTokArea` (cuánto de una ficha debe estar en las casillas que cuentan). Ambos valen `0.01` por defecto, así que casi cualquier solapamiento cuenta. Ajústalos según las reglas de tu juego:',
      colRules: 'Reglas',
      colSettings: 'Ajustes',
      rows: [
        [
          'D&D 5e 2024: un área que cubre al menos media casilla afecta a toda la casilla',
          '`--minGridArea|0.5`; conos con `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, Guía del Dungeon Master: la regla de media casilla se aplica a las áreas circulares (esferas, cilindros)',
          '`--minGridArea|0.5` en círculos; los valores por defecto en otras formas',
        ],
        [
          'D&D 5e 2014, método de plantillas de la Guía de Xanathar para todo: una casilla cuenta si cualquier parte de ella está bajo la plantilla',
          'Los valores por defecto (`0.01` / `0.01`); conos con `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: las explosiones y los conos empiezan en una intersección de la cuadrícula, una de cada dos diagonales cuenta doble, y una casilla está en el área si su borde más lejano lo está',
          '`--aoeType|PFcircle, float` o `PFcone` con `--forceIntersection|1` (comprueba la esquina más lejana de cada casilla)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: las explosiones empiezan en una esquina de la cuadrícula y se miden como el movimiento; una criatura es alcanzada si cualquier casilla de su espacio está en el área',
          '`PFcircle` con `--forceIntersection|1` para explosiones, `PFcone` para conos, `line` para líneas; deja `--minTokArea` en `0.01`. Las emanaciones (desde los lados del espacio de una criatura) no se modelan con exactitud: un `PFcircle` desde el centro de una criatura Mediana es lo más parecido',
        ],
        [
          'Plantillas en las que se ve afectada cualquier criatura que toque la plantilla',
          'Los valores por defecto (`0.01` / `0.01`)',
        ],
        [
          'Una casilla solo cuenta si su centro está en el área',
          'No hay un ajuste exacto; `--minGridArea|0.5` es lo más parecido para círculos',
        ],
      ],
      ruling:
        '**Las casillas dibujadas mandan.** SmartAoE calcula cuánto de cada casilla cubre la forma y dibuja solo las casillas que cuentan, así que no hay un borde de plantilla que juzgar a ojo, uses la regla que uses.',
      size: '**Tamaño de las criaturas.** Lo que decide quién resulta alcanzado son las casillas, no qué parte de la criatura cubre el área. Una ficha queda alcanzada cuando al menos una fracción `--minTokArea` de su superficie está en casillas que cuentan. Con el valor por defecto `0.01`, una criatura Diminuta en una casilla que cuenta queda alcanzada por pequeña que sea su ficha, y una ficha que ocupa varias casillas queda alcanzada si cualquier parte de ella está en una casilla que cuenta. Sube `--minTokArea` (p. ej. `0.5`) solo si tu mesa quiere que la mayor parte del espacio de una criatura quede dentro.',
      note: 'SmartAoE necesita una página con cuadrícula. Son solo orientaciones: consulta tu reglamento, ya que muchas mesas aplican reglas caseras a las áreas de efecto.',
    },
    integration: {
      heading: 'Otros Mods',
      body: 'Los Mods pueden reaccionar a los cambios de fichas de SmartAoE con `SmartAoE.ObserveTokenChange(fn)` y leer las etiquetas de marcadores de 0 PG que ha usado con `SmartAoE.ZeroHPMarkers()`. HealthColors usa ambos. Para los Mods que solo escuchan a TokenMod, activa el ajuste Daño con TokenMod. Los activadores de ScriptCards también necesitan el atributo `listen_to_tokenmod` con el valor `1` en el personaje `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Consejos y limitaciones conocidas',
      rows: [
        [
          'Daño reducido',
          'Pasa el ratón por encima del daño de un objetivo en la tarjeta de resultados para ver qué lo ha cambiado, p. ej. «32 fuego → 16 (resistencia) → 8 (salvación superada)».',
        ],
        [
          'Capas en Jumpgate',
          'En Jumpgate las casillas del área pueden tapar las fichas (un problema de Roll20). Ejecuta `!smartaoe set aoeLayer auto` o añade `--aoeLayer|map`. La ficha de control se queda siempre encima, así que siempre puedes moverla. Si un área en «Primer plano» no se ve, la partida está abierta en Legacy, que no puede dibujar esa capa: elige «Mapa».',
        ],
        [
          'Redibujado lento',
          'Todas las casillas se vuelven a dibujar cada vez que se mueve la ficha de control. Si eso va lento en tu ordenador, dibuja menos con `--outlineOnly|true` o `--aoeImage`. Para usarlo siempre, ponlo en el ajuste Parámetros por defecto.',
        ],
        [
          'Cuadrados y círculos unidos',
          'Los cuadrados y círculos de radio fijo sin `float` solo encajan con lanzadores de una casilla.',
        ],
        [
          'Longitud de las líneas',
          'Las líneas usan la distancia real, así que las diagonales son más cortas que contando casillas en 5e. Omite `--radius` y coloca la ficha a mano para una cuenta exacta.',
        ],
        [
          'Llamadas desde otros Mods',
          'Pasa `--selectedID` y `--playerID`, o instala SelectManager y ejecuta `!smconfig +playerid` una vez.',
        ],
        [
          '!forselected y tiradas en línea',
          'El `!forselected` de SelectManager descarta las tiradas en línea, así que escribe las tiradas como `<<…>>` en lugar de `[[…]]`, p. ej. `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Hojas de 2024 (Beacon)',
          'Usa el Mod Script Sandbox v1.5. Las salvaciones, los atributos de tipo de daño, `--ignore` y `--resource` leen la hoja de 2024; los espacios de conjuro (`lvlN_slots_expended`) suben hasta `lvlN_slots_total`. La Resistencia mágica viene de un rasgo con ese nombre. El daño a una barra vinculada a los puntos de golpe de la hoja (`hp`) también cambia la hoja. Si nunca se han cambiado en la hoja, Roll20 solo cambia la barra: cámbialos allí una vez.',
        ],
        [
          '¿Personaje jugador o PNJ?',
          'Con «Solo los PNJ», SmartAoE se guía por la hoja. Un personaje de D&D o Pathfinder es un PNJ cuando su hoja está configurada como PNJ y, en la hoja de 2024, también cuando tiene valor de desafío. Si la hoja no lo indica, un personaje que no controla ningún jugador es un PNJ.',
        ],
        [
          'Sin ficha por defecto',
          'El personaje `AoEControlToken` necesita una ficha por defecto. Si un mensaje dice que no la tiene, elimina el personaje o cámbiale el nombre y reinicia el entorno de la API: SmartAoE crea uno nuevo.',
        ],
        [
          'Vínculos obsoletos',
          'Si las áreas dejan de coincidir con el mapa (p. ej. tras copiar páginas), ejecuta `!smartclearcache`.',
        ],
        [
          'Imágenes en botones del chat',
          'Roll20 quita el enlace de un botón del chat cuando en su comando aparecen dos puntos antes de cualquier `/`, `?` o `#`, así que al pulsarlo no pasa nada. Si un botón con una imagen no hace nada, omite `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Ajustes',
      intro: 'Cámbialos con `!smartaoe set` o en la página del Mod en la pantalla API Scripts.',
      colKey: 'Ajuste',
      colName: 'Nombre',
      colDesc: 'Descripción',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Los menús, los mensajes, las tarjetas del chat de SmartAoE y este documento pueden mostrarse en estos idiomas. Los nombres de los conjuros y los --parameters siguen en inglés.',
      switch: 'Haz clic en un código para cambiar a ese idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nombre nativo',
    },
    credits: {
      heading: 'Créditos',
      original: 'Autor original:',
      maintainer: 'Mantenido por',
    },
    footer: 'Documentación completa: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
