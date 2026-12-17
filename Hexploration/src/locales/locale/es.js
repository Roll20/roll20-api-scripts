const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** está listo. Dibuja formas sobre la zona que quieres ocultar, selecciónalas y haz clic en Rellenar. El documento «{deck}» tiene un botón para cada comando.',
  },
  ready: {
    body: '**Hexploration {version}** está listo.',
    hint: 'Para ver una tarjeta breve de «listo» cada vez que se inicie el sandbox de la API, activa «{setting}» en Configuración.',
  },
  titles: {
    ready: 'Hexploration está listo.',
    settings: 'Configuración de Hexploration',
    languages: 'Elige un idioma',
    pageSettings: 'Configuración de página: {page}',
    status: 'Estado de Hexploration: {page}',
    help: 'Comandos de Hexploration',
    confirm: 'Confirma, por favor',
  },
  discovery: {
    title: 'Lugar descubierto',
  },
  menu: {
    draw: 'Dibujar',
    reveal: 'Revelar y ocultar',
    locations: 'Lugares',
    tools: 'Herramientas',
    layerInUse: 'Los hexágonos nuevos se dibujan en la {layer}.',
    pageSettingsHelp:
      'Estos ajustes solo se aplican a esta página. Los marcados con ★ tienen prioridad sobre los ajustes generales.',
  },
  buttons: {
    fill: 'Rellenar',
    fillInverse: 'Relleno inverso',
    undo: 'Deshacer relleno',
    reveal: 'Revelar',
    conceal: 'Ocultar',
    explore: 'Explorar',
    revealPage: 'Revelar página',
    resetPage: 'Vaciar página',
    mark: 'Marcar lugar',
    unmark: 'Desmarcar',
    name: 'Nombrar hexágono',
    place: 'Sitio oculto',
    explorer: 'Explorador',
    explorerOff: 'No explorador',
    settings: 'Configuración',
    pageSettings: 'Configuración de página',
    status: 'Estado',
    rescan: 'Reescanear',
    calibrate: 'Calibrar',
    calibrateReset: 'Quitar calibración',
    help: 'Ayuda',
    menu: 'Menú',
    clearOverrides: 'Borrar excepciones',
    confirmReset: 'Sí, eliminar todos los hexágonos',
    hideReady: 'Ocultar al cargar',
    deck: 'Panel de comandos',
  },
  prompts: {
    name: 'Nombre del lugar (déjalo vacío para borrarlo)',
    place: 'Nombre del sitio (déjalo vacío para eliminar el sitio)',
  },
  values: {
    on: 'Activado',
    off: 'Desactivado',
    none: 'Ninguna',
    hexLayer: {
      auto: 'Auto (primer plano si está disponible)',
      foreground: 'capa de primer plano',
      objects: 'capa de fichas',
    },
    revealBy: {
      players: 'Fichas de jugador',
      characters: 'Fichas de personaje',
      all: 'Todas las fichas',
    },
    revealMode: {
      clear: 'Despejar',
      glimpse: 'Vislumbrar',
    },
    announce: {
      all: 'Todos',
      gm: 'Solo el DJ',
      off: 'Desactivado',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Rellenar',
      fillInverse: 'Relleno inverso',
      conceal: 'Ocultar',
    },
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma de los menús, mensajes y documentos.',
    },
    hexLayer: {
      label: 'Capa de hexágonos',
      desc: 'Capa en la que se dibujan los hexágonos nuevos. Auto intenta usar la capa de primer plano (por encima de las fichas) y, si la partida no la admite, recurre a la capa de fichas.',
    },
    fillColor: {
      label: 'Color de relleno',
      desc: 'Color de los hexágonos nuevos. Usa rgba() para hexágonos translúcidos, por ejemplo rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Color del borde',
      desc: 'Color del contorno de los hexágonos nuevos.',
    },
    labelColor: {
      label: 'Color de etiquetas',
      desc: 'Color de las etiquetas de nombre, visibles solo para el DJ, en los hexágonos con nombre.',
    },
    glimpseColor: {
      label: 'Color de vislumbre',
      desc: 'Color que toman los hexágonos en el modo de revelación Vislumbrar. Usa un color rgba() translúcido.',
    },
    strokeWidth: {
      label: 'Grosor del borde',
      desc: 'Grosor del contorno de los hexágonos nuevos, en píxeles (de 0 a 20).',
    },
    maxDistance: {
      label: 'Distancia de revelado',
      desc: 'Se guarda en los hexágonos al rellenarlos, así que ajústala antes de rellenar: cambiarla después no afecta a los hexágonos que ya están en el mapa. Una ficha tiene que estar a esa cantidad de hexágonos como mucho para revelarlos, por lejos que pueda ver; con 0, solo se revelan al entrar en ellos. Útil para montañas o bosques. Déjala vacía para no poner límite.',
    },
    revealDistance: {
      label: 'Distancia de visión',
      desc: 'Cuántos hexágonos se revelan alrededor de una ficha que se mueve (de 0 a 20). Con 0 solo se revelan los hexágonos por los que pasa la ficha.',
    },
    lineOfSight: {
      label: 'Línea de visión',
      desc: 'Si está activada, los hexágonos que siguen cubiertos (por ejemplo, montañas rellenadas con una Distancia de revelado) tapan los hexágonos que hay detrás. Solo influye con una Distancia de visión de 2 o más.',
    },
    revealPath: {
      label: 'Revelar el recorrido',
      desc: 'Si está activada, se revela cada hexágono por el que pasa una ficha mientras se arrastra (incluidos los puntos de paso), no solo el lugar donde se detiene.',
    },
    revealBy: {
      label: 'Fichas que revelan',
      desc: 'Qué fichas de la capa de fichas revelan hexágonos: las que controla un jugador, las que representan a cualquier personaje o todas.',
    },
    revealMode: {
      label: 'Modo de revelación',
      desc: 'Despejar elimina los hexágonos que están a la vista. Vislumbrar los vuelve translúcidos; se eliminan cuando una ficha entra en ellos.',
    },
    announce: {
      label: 'Anunciar descubrimientos',
      desc: 'Quién ve el mensaje en el chat cuando se descubre un lugar con nombre.',
    },
    pingDiscoveries: {
      label: 'Ping a descubrimientos',
      desc: 'Si está activada, la vista de los jugadores se lleva con un ping al lugar con nombre cuando se descubre.',
    },
    showReadyMessage: {
      label: 'Mostrar el mensaje de listo al cargar',
      desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Configuración cada vez que se inicia el sandbox de la API.',
    },
    hideCoveredTokens: {
      label: 'Ocultar fichas cubiertas',
      desc: 'Roll20 dibuja los nombres, barras y auras por encima de los hexágonos. Si está activada, a las fichas que quedan bajo un hexágono cubierto se les desactivan el nombre visible para los jugadores, las barras y las auras, y se vuelven a activar cuando quedan al descubierto.',
    },
  },
  status: {
    engine: 'Motor de juego',
    grid: 'Cuadrícula',
    layer: 'Capa de hexágonos',
    hexes: 'Hexágonos',
    named: 'Hexágonos con nombre',
    icons: 'Fichas de lugar',
    areas: 'Lugares de área',
    places: 'Sitios ocultos',
    foundPlaces: 'Sitios encontrados',
    explorers: 'Fichas exploradoras',
    glimpsed: 'Hexágonos vislumbrados',
    pending: 'Lugares a la espera de un relleno',
    calibrated: 'Calibrado',
    overrides: 'Excepciones de página',
    undo: 'Se puede deshacer',
  },
  messages: {
    filled:
      'Relleno completado. Hexágonos dibujados: {created}. Con nuevo estilo: {restyled}. Lugares ocultos: {icons}.',
    revealed: 'Hexágonos revelados: {count}.',
    revealedPage: 'Revelados todos los hexágonos de la página ({count}).',
    confirmReset:
      '¿Eliminar todos los hexágonos de «{page}» ({count})? Los lugares ocultos vuelven a su propia capa. Deshacer relleno no puede revertirlo.',
    resetPage: 'Hexágonos eliminados de la página: {count}.',
    undone:
      'Último relleno deshecho. Hexágonos eliminados: {removed}. Hexágonos con su estilo anterior restaurado: {restored}.',
    named: 'Hexágonos llamados «{name}»: {count}.',
    unnamed: 'Nombres borrados: {count}.',
    marked:
      'Lugares ocultos en hexágonos existentes: {attached}. A la espera del próximo relleno que los cubra: {pending}.',
    unmarked: 'Fichas que ya no son lugares: {count}.',
    placed: 'Sitios ocultos llamados «{name}»: {count}. Sus retículas están en la capa del DJ.',
    placesRemoved: 'Sitios ocultos eliminados: {count}.',
    explorersSet: 'Fichas exploradoras: {count}. Hexágonos revelados: {revealed}.',
    explorersCleared: 'Fichas que ya no son exploradoras: {count}.',
    settingChanged: '{setting} cambiado a {value}.',
    rescanned:
      'Reescaneo completado. Conservados: {kept}. Adoptados: {adopted}. Reubicados: {moved}. Desaparecidos y olvidados: {dropped}. Etiquetas vinculadas de nuevo: {labels}. Fichas de lugar vinculadas de nuevo: {icons}.',
    calibrated:
      'Cuadrícula calibrada (paso de columna {colStep}px, paso de fila {rowStep}px). Reescaneo: conservados {kept}, reubicados {moved}, adoptados {adopted}.',
    calibrationReset:
      'Calibración eliminada. Reescaneo: conservados {kept}, reubicados {moved}, adoptados {adopted}.',
    journalRebuilt: 'Se han vuelto a crear los documentos «{help}» y «{deck}».',
    migrated:
      'Tus mapas de hexágonos de Hexploration 1.x se han actualizado. Si esta partida se copió de una partida Legacy, usa Reescanear en cada página con mapa de hexágonos.',
    pruned:
      'Hexágonos guardados que ya no existen y se han olvidado: {dropped}. Si esta partida o página se copió, usa Reescanear en la página para recuperar sus hexágonos.',
  },
  warnings: {
    foregroundUnavailable:
      'Esta partida no permite dibujar en la capa de primer plano, así que los hexágonos se dibujaron en la capa de fichas.',
    someFailed:
      'Hexágonos que no se pudieron dibujar: {count}. Consulta la consola de la API para ver los detalles.',
  },
  errors: {
    noPage: 'No se encontró la página con la que trabajar.',
    notHex: 'Esta página no usa una cuadrícula hexagonal.',
    noPolygons: 'Selecciona una o más formas dibujadas para rellenar.',
    emptyArea: 'La zona seleccionada no contiene ningún centro de hexágono.',
    tooMany: 'Eso crearía demasiados hexágonos de una vez ({count}).',
    nothingToConceal: 'Selecciona formas dibujadas o fichas para ocultar.',
    nothingToReveal: 'Selecciona hexágonos, formas dibujadas o fichas para revelar.',
    noTokens: 'Selecciona primero una o más fichas.',
    noLocations: 'Selecciona primero una o más fichas o chinchetas del mapa.',
    noHexes: 'Selecciona primero uno o más hexágonos (o fichas que estén sobre hexágonos).',
    nothingToUndo: 'No hay ningún relleno que deshacer.',
    unknownCommand: 'Comando desconocido: {command}',
    unknownSetting: 'Ajuste desconocido: {key}',
    unknownPageSetting: 'Ajustes que se pueden fijar por página: {keys}',
    invalidValue: '«{value}» no es un valor válido para {key}.',
    calibrateNeedsTokens: 'Selecciona una o dos fichas ajustadas al centro de hexágonos.',
    calibrateFailed: 'Esas fichas no sirven para calibrar.',
    unexpected: 'Algo ha fallado: {message}',
  },
  hints: {
    noPage: 'Abre la página en la que quieres trabajar o selecciona algo en ella.',
    notHex: 'Pon la cuadrícula de la página en Hex (V) o Hex (H) en la configuración de la página.',
    noPolygons:
      'Dibuja un polígono, un rectángulo, una elipse o una forma a mano alzada alrededor de la zona, selecciónala y vuelve a intentarlo.',
    emptyArea: 'Dibuja una forma más grande o revisa la cuadrícula de la página.',
    tooMany: 'Rellena una zona más pequeña o divide la zona en varias formas.',
    noHexes:
      'Los hexágonos están en la capa de primer plano o en la de fichas; cambia a esa capa para seleccionarlos.',
    unknownCommand: 'Escribe !hexploration help para ver la lista de comandos.',
    unknownSetting: 'Escribe !hexploration set para ver todos los ajustes.',
    calibrateNeedsTokens:
      'Ajusta una ficha al centro de un hexágono y selecciónala. Para corregir también el tamaño de los hexágonos, selecciona una segunda ficha ajustada a un hexágono vecino de la misma fila (Hex V) o columna (Hex H).',
    calibrateFailed:
      'Las dos fichas deben estar en la misma fila (Hex V) o en la misma columna (Hex H), separadas al menos por un hexágono.',
    unexpected: 'Los detalles están en el registro de la consola de la API.',
  },
  help: {
    menu: 'Mostrar el menú.',
    fill: 'Cubrir de hexágonos las formas dibujadas seleccionadas.',
    fillInverse: 'Cubrir toda la página salvo el interior de las formas seleccionadas.',
    undo: 'Deshacer el último relleno, relleno inverso u ocultación, y restaurar las formas que usó.',
    reveal:
      'Revelar los hexágonos seleccionados y los hexágonos bajo las formas y fichas seleccionadas.',
    revealPage: 'Revelar todos los hexágonos de la página sin anuncios.',
    conceal: 'Volver a cubrir de hexágonos la zona bajo las formas y fichas seleccionadas.',
    explore: 'Revelar alrededor de las fichas seleccionadas como si acabaran de llegar allí.',
    resetPage: 'Eliminar todos los hexágonos de la página (pide confirmación).',
    name: 'Poner nombre a los hexágonos seleccionados o a los que están bajo las fichas seleccionadas. Deja el nombre vacío para borrarlo.',
    mark: 'Convertir las fichas seleccionadas en lugares ocultos.',
    unmark: 'Hacer que las fichas seleccionadas dejen de ser lugares ocultos.',
    place:
      'Convertir los hexágonos seleccionados (o los que están bajo las fichas o chinchetas seleccionadas) en sitios ocultos, marcados con una retícula en la capa del DJ. Deja el nombre vacío para eliminarlos.',
    explorer:
      'Permitir que las fichas seleccionadas revelen hexágonos representen lo que representen: una casa, un carro, un barco o un marcador de grupo.',
    explorerOff: 'Hacer que las fichas seleccionadas dejen de ser exploradoras.',
    set: 'Cambiar un ajuste o mostrar todos los ajustes.',
    pageSet: 'Cambiar un ajuste de revelado solo en la página actual.',
    pageClear: 'Quitar las excepciones de la página actual.',
    rescan:
      'Reconstruir la lista de hexágonos de la página, por ejemplo tras copiar una página o una partida.',
    calibrate:
      'Alinear la cuadrícula de hexágonos con una o dos fichas seleccionadas ajustadas al centro de hexágonos.',
    calibrateReset: 'Quitar la calibración de la página actual.',
    status: 'Mostrar lo que Hexploration sabe de la página actual.',
    journal: 'Volver a crear los documentos Ayuda y Panel de comandos.',
    help: 'Mostrar esta lista.',
    handout: 'Las instrucciones completas están en el documento «{name}».',
  },
  deck: {
    drawDesc:
      'Dibuja formas alrededor de una zona, selecciónalas y rellena. Deshacer relleno anula el último relleno.',
    revealDesc:
      'Selecciona hexágonos, formas o fichas para revelarlos o volver a cubrirlos. Explorar revela alrededor de las fichas seleccionadas como si se hubieran movido.',
    placesDesc:
      'Selecciona fichas o chinchetas para ocultarlas como lugares; hexágonos para un sitio oculto con retícula del DJ; o una ficha de casa o barco para convertirla en exploradora.',
    toolsDesc:
      'Configuración, excepciones de página, estado, reescaneo de páginas copiadas y calibración de la cuadrícula.',
    footer: 'Las instrucciones completas están en el documento «{help}».',
  },
  handout: {
    versionLabel: 'Versión',
    subtitle: 'Exploración hexágono a hexágono para Roll20',
    footer: 'Usa el documento «{deck}» para tener todo a un clic.',
    overview: {
      heading: 'Descripción general',
      body: 'Hexploration cubre un mapa de hexágonos con hexágonos opacos. A medida que el grupo avanza, los hexágonos por los que pasa (y, si quieres, los que lo rodean) desaparecen, y el mapa se va descubriendo hexágono a hexágono. Puedes esconder lugares bajo los hexágonos, que se anuncian cuando alguien los encuentra. Funciona en partidas de Jumpgate y Legacy, sobre cuadrículas Hex (V) y Hex (H) de cualquier tamaño.',
      demo: 'Ver una demo breve (de la versión 1)',
    },
    quickStart: {
      heading: 'Inicio rápido',
      steps: [
        'Abre una página con la cuadrícula en Hex (V) o Hex (H).',
        'Dibuja una o más formas (polígono, rectángulo, elipse o mano alzada) alrededor de la zona que quieres ocultar.',
        'Selecciona las formas y haz clic en Rellenar en el Panel de comandos (o escribe !hexploration fill). Las formas se sustituyen por hexágonos.',
        'Opcional: antes de rellenar, selecciona las fichas de los lugares importantes y haz clic en Marcar lugar. Quedan ocultas bajo los hexágonos y se anuncian cuando se descubren.',
        'Mueve una ficha de jugador. Se revela cada hexágono por el que pasa y los hexágonos dentro de su Distancia de visión.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Solo el DJ puede usar estos comandos. La mayoría actúan sobre los objetos seleccionados; el resto, sobre la página que estás viendo.',
      mods: 'Otros mods, como ScriptCards, también pueden enviar estos comandos. Sus respuestas se susurran al DJ.',
      colCommand: 'Comando',
      colDesc: 'Qué hace',
    },
    revealing: {
      heading: 'Cómo funciona el revelado',
      points: [
        'Solo las fichas de la capa de fichas revelan hexágonos. Cuáles cuentan lo decide Fichas que revelan: por defecto, las fichas de jugador, para que el DJ pueda mover monstruos sin descubrir el mapa.',
        'Una ficha revela cada hexágono que ocupa (las fichas grandes ocupan varios) y, con Revelar el recorrido activado, cada hexágono del camino por el que se arrastró, incluidos los puntos de paso.',
        'La Distancia de visión revela los hexágonos alrededor de cada uno de esos hexágonos, empezando por los más cercanos. Con Línea de visión activada, un hexágono no se revela mientras haya un hexágono cubierto entre él y la ficha. Como los hexágonos cercanos suelen revelarse primero, en campo abierto Línea de visión no cambia nada: solo importa con una Distancia de visión de 2 o más y con hexágonos que siguen cubiertos, como un terreno rellenado con una Distancia de revelado.',
        'La Distancia de revelado se guarda en cada hexágono al rellenarlo, así que ajústala antes de rellenar; cambiarla después no afecta a los hexágonos que ya están en el mapa. Una ficha tiene que estar a esa cantidad de hexágonos como mucho para revelarlos, por lejos que pueda ver, y con 0 solo se revelan al entrar en ellos. Para una cordillera: pon la Distancia de revelado en 0, rellena las montañas, vuelve a dejarla vacía y luego rellena las tierras de más allá. Con Distancia de visión 3 y Línea de visión activada, el grupo ve el terreno abierto a su alrededor, pero no las montañas ni lo que hay detrás. Cada hexágono de montaña se revela cuando una ficha entra en él.',
        'En el modo Vislumbrar, los hexágonos a la vista se vuelven translúcidos en lugar de desaparecer, y se eliminan cuando una ficha entra en ellos. Los hexágonos vislumbrados no bloquean la Línea de visión.',
        'Roll20 dibuja los nombres, barras y auras de las fichas por encima de los hexágonos. Con Ocultar fichas cubiertas activado, a una ficha bajo un hexágono cubierto se le desactivan el nombre visible para los jugadores, las barras y las auras hasta que queda al descubierto, para que los monstruos ocultos no se delaten. Si activas alguno mientras la ficha está cubierta, sigue oculto y se activa cuando la ficha queda al descubierto.',
        'La API no informa de los movimientos que hacen otros mods. Los de TokenMod se detectan automáticamente; para otros mods, selecciona las fichas y haz clic en Explorar, o llama a Hexploration.revealAround(token) desde tu propio mod.',
      ],
    },
    locations: {
      heading: 'Hexágonos con nombre y lugares',
      points: [
        'Marcar lugar convierte las fichas seleccionadas en lugares ocultos. Una ficha que ya está bajo un hexágono se oculta en el acto; si no, la ocultará el siguiente relleno que la cubra.',
        'Las fichas con el marcador de estado de torre blanca también se tratan como lugares al rellenar, como en la versión 1.',
        'Las fichas de lugar ocultas se mueven a la capa del DJ. Cuando se revela su hexágono, vuelven a su propia capa (fichas o mapa) mostrando su nombre, y se anuncia su descubrimiento.',
        'Nombrar hexágono pone nombre a un hexágono sin necesidad de ficha. El DJ ve el nombre como una etiqueta en la capa del DJ, y se anuncia cuando se revela el hexágono. Jumpgate dibuja la capa del DJ por debajo de la de primer plano, así que en Jumpgate las etiquetas solo se ven si Capa de hexágonos está en la capa de fichas.',
        'Anunciar descubrimientos decide si ven el anuncio todos, solo el DJ o nadie. Ping a descubrimientos además lleva la vista de los jugadores al lugar.',
      ],
    },
    places: {
      heading: 'Chinchetas, áreas, sitios ocultos y exploradores',
      points: [
        'Marcar lugar también funciona con las chinchetas del mapa. Mientras su hexágono está cubierto, solo el DJ ve la chincheta; cuando se revela el hexágono, la chincheta vuelve a mostrarse y se anuncia su título.',
        'Una ficha de lugar que ocupa varios hexágonos es un lugar de área, como un pueblo o un bosque. Se oculta bajo todos esos hexágonos, y al revelar cualquiera de ellos se descubre toda el área.',
        'Sitio oculto pone nombre a los hexágonos seleccionados y dibuja una retícula roja sobre cada uno en la capa del DJ, para que veas dónde están los sitios ocultos. Cuando se encuentra un sitio, se anuncia, y su retícula se vuelve gris y queda a la vista del DJ. Sitio oculto con el nombre vacío elimina los sitios, encontrados o no. Igual que las etiquetas de nombre, en Jumpgate las retículas solo se ven sobre hexágonos cubiertos si Capa de hexágonos está en la capa de fichas.',
        'Explorador permite que las fichas seleccionadas revelen hexágonos representen lo que representen y las controle quien las controle, de modo que una casa, un carro, un barco o un marcador de grupo pueda explorar en lugar de una ficha de personaje. Los exploradores pueden estar en la capa de fichas o en la capa de mapa.',
      ],
    },
    settings: {
      heading: 'Configuración',
      intro:
        'Cambia los ajustes con !hexploration set (o con el botón Configuración). Capa de hexágonos, Fichas que revelan e Idioma también se pueden fijar en la página de configuración del mod.',
      colKey: 'Clave',
      colName: 'Ajuste',
      colDesc: 'Descripción',
      perPage: '(Se puede fijar por página.)',
    },
    jumpgate: {
      heading: 'Jumpgate y Legacy',
      points: [
        'Hexploration detecta qué motor usa la partida y dibuja el tipo de forma correspondiente. Se pueden rellenar formas dibujadas en cualquiera de los dos editores.',
        'Con Capa de hexágonos en Auto, los hexágonos se dibujan en la capa de primer plano, por encima de las fichas, para que los jugadores no vean lo que hay debajo. Si la capa de primer plano no está disponible, se usa la capa de fichas.',
        'Jumpgate dibuja hexágonos matemáticamente regulares, con una forma algo distinta de los de Legacy. Si los hexágonos no encajan con la cuadrícula de una página, ajusta una ficha al centro de un hexágono, selecciónala y haz clic en Calibrar. Selecciona dos fichas en hexágonos vecinos de la misma fila (Hex V) o columna (Hex H) para corregir también el tamaño de los hexágonos.',
        'Al copiar una página o una partida, sus hexágonos reciben ID nuevos. Usa Reescanear en la página para recuperarlos, junto con sus etiquetas de nombre y fichas de lugar.',
      ],
    },
    upgrading: {
      heading: 'Actualizar desde la versión 1',
      points: [
        'La versión 2 ya no necesita PathMath, MatrixMath, Vector Math ni HTML Builder. Puedes quitarlos, salvo que otro mod los use.',
        'Los mapas de hexágonos, nombres, fichas de lugar y ajustes existentes se actualizan automáticamente en el primer inicio.',
        'Los comandos de la versión 1, incluida la macro Hexploration_menu, siguen funcionando.',
        'En la versión 1, cualquier ficha que representara a un personaje revelaba hexágonos. Pon Fichas que revelan en Fichas de personaje para mantener ese comportamiento.',
      ],
      colV1: 'Comando de la versión 1',
      colV2: 'Comando de la versión 2',
    },
    troubleshooting: {
      heading: 'Solución de problemas',
      points: [
        'No pasa nada al mover una ficha: comprueba que la ficha está en la capa de fichas y encaja con Fichas que revelan, y que la página tiene hexágonos (!hexploration status).',
        'Los hexágonos están desplazados respecto a la cuadrícula: usa Calibrar y luego compruébalo con una ficha en varios hexágonos repartidos por el mapa.',
        'Los hexágonos dejaron de revelarse tras copiar una página o una partida: usa Reescanear en la página.',
        'Rellenar dice que la zona no tiene centros de hexágono: la forma debe contener el centro de al menos un hexágono.',
        'Para cualquier otra cosa, revisa el registro de la consola de la API e incluye sus mensajes al pedir ayuda.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'Elige un idioma con !hexploration set language. Idiomas disponibles:',
      switch: 'Haz clic en un código para cambiar a ese idioma.',
      colLanguage: 'Idioma',
      colNative: 'Nombre nativo',
      colCode: 'Código',
    },
    credits: {
      heading: 'Créditos',
      original: 'Mod original de',
      maintainer: 'Versión 2 mantenida por',
      marketplace: 'Los packs de arte de Ada en el Marketplace de Roll20',
      support:
        'Si encuentras un error o tienes una idea, publica en el foro de mods de Roll20 o abre una incidencia en GitHub, e incluye los mensajes del registro de la consola de la API.',
    },
  },
};

export default TRANSLATION;
