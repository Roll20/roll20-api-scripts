const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** está listo. Dibuja formas sobre la zona que quieres ocultar, selecciónalas y haz clic en Rellenar. El documento "{deck}" tiene un botón para cada orden.',
  },
  ready: {
    body: '**Hexploration {version}** está listo.',
    hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Configuración.',
  },
  titles: {
    ready: 'Hexploration está listo.',
    settings: 'Configuración de Hexploration',
    languages: 'Elige un idioma',
    pageSettings: 'Configuración de página: {page}',
    status: 'Estado de Hexploration: {page}',
    help: 'Comandos de Hexploration',
    confirm: 'Por favor, confirme',
  },
  discovery: {
    title: 'Ubicación descubierta',
  },
  menu: {
    draw: 'Dibujar',
    reveal: 'Revelar y ocultar',
    locations: 'Ubicaciones',
    tools: 'Herramientas',
    layerInUse: 'Se están dibujando nuevos hexágonos en la {layer}.',
    pageSettingsHelp:
      'Esta configuración se aplica únicamente a esta página. Las configuraciones marcadas con ★ anulan la configuración global.',
  },
  buttons: {
    fill: 'Rellenar',
    fillInverse: 'Relleno inverso',
    undo: 'Deshacer relleno',
    reveal: 'Revelar',
    conceal: 'Ocultar',
    explore: 'Explorar',
    revealPage: 'Revelar página',
    resetPage: 'Restablecer página',
    mark: 'Marcar ubicación',
    unmark: 'Desmarcar',
    name: 'Nombrar hexágono',
    place: 'Lugar oculto',
    explorer: 'Explorador',
    explorerOff: 'No explorador',
    settings: 'Configuración',
    pageSettings: 'Configuración de página',
    status: 'Estado',
    rescan: 'Volver a escanear',
    calibrate: 'Calibrar',
    calibrateReset: 'Restablecer calibración',
    help: 'Ayuda',
    change: 'Cambiar',
    menu: 'Menú',
    clearOverrides: 'Borrar anulaciones',
    confirmReset: 'Sí, eliminar todos los hexágonos',
    hideReady: 'Ocultar al cargar',
    deck: 'Panel de órdenes',
  },
  prompts: {
    name: 'Nombre de la ubicación (déjelo vacío para borrarlo)',
    place: 'Nombre del lugar (déjalo vacío para eliminar el lugar)',
  },
  values: {
    on: 'Activado',
    off: 'Desactivado',
    none: 'Ninguno',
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
      glimpse: 'Vistazo',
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
      desc: 'Idioma para menús, mensajes y folletos.',
    },
    hexLayer: {
      label: 'Capa de hexágonos',
      desc: 'Donde se dibujan nuevos hexágonos. Auto prueba la capa de primer plano (sobre las fichas) y vuelve a la capa de fichas si el juego no lo admite.',
    },
    fillColor: {
      label: 'Color de relleno',
      desc: 'Color de nuevos hexágonos. Utilice rgba() para hexágonos transparentes, por ejemplo rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Color del borde',
      desc: 'Color del contorno de nuevos hexágonos.',
    },
    labelColor: {
      label: 'Color de la etiqueta',
      desc: 'Color de las etiquetas de nombre, visibles solo para el DJ, en los hexágonos con nombre.',
    },
    glimpseColor: {
      label: 'Color de vistazo',
      desc: 'Color que toman los hexágonos al vislumbrarse (modo de revelación Vistazo). Use un color rgba() transparente.',
    },
    strokeWidth: {
      label: 'Ancho del borde',
      desc: 'Ancho del contorno de nuevos hexágonos, en píxeles (0 a 20).',
    },
    maxDistance: {
      label: 'Distancia de revelación de hexágonos',
      desc: 'Se guarda en los hexágonos cuando se rellenan, así que configúrelo antes de rellenar: cambiarlo después no afecta a los hexágonos que ya están en el mapa. Una ficha debe estar a esta cantidad de hexágonos como máximo para revelarlos, por muy lejos que pueda ver; con 0, sólo se revelan al entrar en ellos. Úselo para montañas o bosques. Déjelo vacío para no tener límite.',
    },
    revealDistance: {
      label: 'Distancia de visión',
      desc: 'Cuántos hexágonos se revelan alrededor de una ficha en movimiento (0 a 20). 0 revela sólo los hexágonos por los que pasa la ficha.',
    },
    lineOfSight: {
      label: 'Línea de visión',
      desc: 'Cuando está activado, los hexágonos que siguen cubiertos, como las montañas rellenadas con una Distancia de revelación de hexágonos, ocultan los hexágonos que hay detrás de ellos. Sólo tiene efecto con una Distancia de visión de 2 o más.',
    },
    revealPath: {
      label: 'Revelar a lo largo del camino',
      desc: 'Cuando está activado, se revela cada hexágono por el que pasa una ficha mientras es arrastrada (incluidos los puntos de ruta), no solo dónde se detiene.',
    },
    revealBy: {
      label: 'Fichas que revelan',
      desc: 'Qué fichas en la capa de fichas revelan hexágonos: fichas controladas por un jugador, fichas que representan cualquier personaje o todas las fichas.',
    },
    revealMode: {
      label: 'Modo de revelación',
      desc: 'Despejar elimina los hexágonos a la vista. Vistazo, en cambio, los vuelve transparentes; se eliminan cuando una ficha entra en ellos.',
    },
    announce: {
      label: 'Anunciar descubrimientos',
      desc: 'Quién ve el mensaje de chat cuando se descubre una ubicación con nombre.',
    },
    pingDiscoveries: {
      label: 'Hacer ping a los descubrimientos',
      desc: 'Cuando está activado, los jugadores reciben un ping a una ubicación con nombre cuando se descubre.',
    },
    showReadyMessage: {
      label: 'Mostrar el mensaje de listo al cargar',
      desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Configuración cada vez que se inicia el sandbox de la API.',
    },
    hideCoveredTokens: {
      label: 'Ocultar fichas cubiertas',
      desc: 'Roll20 dibuja nombres, barras y auras sobre los hexágonos. Cuando está activado, las fichas bajo un hexágono cubierto tienen desactivados su nombre, barras y auras visibles para los jugadores, que se vuelven a activar cuando se descubren.',
    },
  },
  status: {
    engine: 'Motor de juego',
    grid: 'Cuadrícula',
    layer: 'Capa de hexágonos',
    hexes: 'Hexágonos',
    named: 'Hexágonos con nombre',
    icons: 'Fichas de ubicación',
    areas: 'Ubicaciones de área',
    places: 'Lugares ocultos',
    foundPlaces: 'Lugares encontrados',
    explorers: 'Fichas exploradoras',
    glimpsed: 'Hexágonos vislumbrados',
    pending: 'Ubicaciones pendientes de relleno',
    calibrated: 'Calibrado',
    overrides: 'Anulaciones de página',
    undo: 'Deshacer disponible',
  },
  messages: {
    filled:
      'Relleno completado. Hexágonos dibujados: {created}. Con nuevo estilo: {restyled}. Ubicaciones ocultas: {icons}.',
    revealed: 'Hexágonos revelados: {count}.',
    revealedPage: 'Cada hexágono en la página revelado ({count}).',
    confirmReset:
      '¿Eliminar todos los hexágonos de "{page}" ({count})? Las ubicaciones ocultas regresan a su propia capa. Deshacer no puede revertir esto.',
    resetPage: 'Hexágonos eliminados de la página: {count}.',
    undone:
      'Último relleno deshecho. Hexágonos eliminados: {removed}. Hexágonos rediseñados restaurados: {restored}.',
    named: 'Hexágonos denominados "{name}": {count}.',
    unnamed: 'Nombres borrados: {count}.',
    marked:
      'Ubicaciones ocultas en hexágonos existentes: {attached}. Esperando el siguiente relleno que los cubra: {pending}.',
    unmarked: 'Fichas que ya no son ubicaciones: {count}.',
    placed: 'Lugares ocultos llamados "{name}": {count}. Sus retículas están en la capa del DJ.',
    placesRemoved: 'Lugares ocultos eliminados: {count}.',
    explorersSet: 'Fichas exploradoras: {count}. Hexágonos revelados: {revealed}.',
    explorersCleared: 'Fichas que ya no son exploradoras: {count}.',
    settingChanged: '{setting} establecido en {value}.',
    rescanned:
      'Nuevo escaneo completado. Conservados: {kept}. Adoptados: {adopted}. Reubicados: {moved}. Desaparecidos y olvidados: {dropped}. Etiquetas vinculadas de nuevo: {labels}. Fichas de ubicación vinculadas de nuevo: {icons}.',
    calibrated:
      'Cuadrícula calibrada (paso de columna {colStep}px, paso de fila {rowStep}px). Nuevo escaneo: conservados {kept}, reubicados {moved}, adoptados {adopted}.',
    calibrationReset:
      'Se eliminó la calibración. Nuevo escaneo: conservados {kept}, reubicados {moved}, adoptados {adopted}.',
    journalRebuilt: 'Se han reconstruido los folletos "{help}" y "{deck}".',
    migrated:
      'Tus mapas de hexágonos de Hexploration 1.x se han actualizado. Si este juego se copió de un juego Legacy, ejecuta Volver a escanear en cada página con mapa de hexágonos.',
    pruned:
      'Hexágonos guardados que ya no existen y fueron olvidados: {dropped}. Si este juego o página fue copiado, ejecuta Volver a escanear en la página para recuperar sus hexágonos nuevamente.',
    readyHint:
      'Escriba !hexploration para ver el menú o abra el folleto "Hexploration - Command Deck".',
  },
  warnings: {
    foregroundUnavailable:
      'Este juego no admite dibujar en la capa de primer plano, por lo que los hexágonos se dibujaron en la capa de fichas.',
    someFailed:
      'Hexágonos que no se pudieron dibujar: {count}. Consulte la consola API para obtener más detalles.',
  },
  errors: {
    noPage: 'No se pudo encontrar la página para trabajar.',
    notHex: 'Esta página no utiliza una cuadrícula hexagonal.',
    noPolygons: 'Seleccione una o más formas dibujadas para rellenar.',
    emptyArea: 'El área seleccionada no contiene ningún centro de hexágono.',
    tooMany: 'Eso crearía demasiados hexágonos de una sola vez ({count}).',
    nothingToConceal: 'Seleccione formas dibujadas o fichas para ocultar.',
    nothingToReveal: 'Selecciona hexágonos, formas dibujadas o fichas para revelar.',
    noTokens: 'Seleccione una o más fichas primero.',
    noLocations: 'Seleccione primero una o más fichas o chinchetas del mapa.',
    noHexes: 'Selecciona uno o más hexágonos (o fichas que se encuentren en hexágonos) primero.',
    nothingToUndo: 'No hay ningún relleno que deshacer.',
    unknownCommand: 'Comando desconocido: {command}',
    unknownSetting: 'Configuración desconocida: {key}',
    unknownPageSetting: 'Configuraciones que se pueden establecer por página: {keys}',
    invalidValue: '"{value}" no es un valor válido para {key}.',
    calibrateNeedsTokens: 'Seleccione una o dos fichas ajustadas a centros de hexágonos.',
    calibrateFailed: 'Esas fichas no se pueden utilizar para calibrar.',
    unexpected: 'Algo salió mal: {message}',
  },
  hints: {
    noPage: 'Abra la página en la que desea trabajar o seleccione algo en ella.',
    notHex:
      'Establezca la cuadrícula de la página en Hex (V) o Hex (H) en Configuración de página.',
    noPolygons:
      'Dibuja un polígono, un rectángulo, una elipse o una forma a mano alzada alrededor del área, selecciónala y vuelve a intentarlo.',
    emptyArea:
      'Dibuja una forma más grande o verifica la configuración de la cuadrícula de la página.',
    tooMany: 'Rellene un área más pequeña o divida el área en varias formas.',
    noHexes:
      'Los hexágonos están en primer plano o en la capa de fichas; cambie a esa capa para seleccionarlas.',
    unknownCommand: 'Escriba !hexploration help para enumerar los comandos.',
    unknownSetting: 'Escriba !hexploration set para ver todas las configuraciones.',
    calibrateNeedsTokens:
      'Coloca una ficha en el centro de un hexágono y selecciónala. Seleccione una segunda ficha colocada en un hexágono vecino en la misma fila (Hex V) o columna (Hex H) para corregir también el tamaño del hexágono.',
    calibrateFailed:
      'Las dos fichas deben estar en la misma fila (Hex V) o en la misma columna (Hex H), separadas por al menos un hexágono.',
    unexpected: 'Los detalles se encuentran en el registro de la consola API.',
  },
  help: {
    menu: 'Mostrar el menú.',
    fill: 'Cubre las formas dibujadas seleccionadas con hexágonos.',
    fillInverse: 'Cubre toda la página excepto el interior de las formas seleccionadas.',
    undo: 'Deshace el último relleno, relleno inverso u ocultación, y restaura las formas que usó.',
    reveal:
      'Revela los hexágonos seleccionados y los hexágonos debajo de las formas y fichas seleccionadas.',
    revealPage: 'Revela cada hexágono de la página sin anuncios.',
    conceal: 'Cubre el área debajo de las formas y fichas seleccionadas con hexágonos nuevamente.',
    explore: 'Revela alrededor de las fichas seleccionadas como si acabaran de moverse allí.',
    resetPage: 'Elimina todos los hexágonos de la página (pregunta primero).',
    name: 'Nombra los hexágonos seleccionados, o los hexágonos debajo de las fichas seleccionadas. Deje el nombre vacío para borrarlo.',
    mark: 'Convierte las fichas seleccionadas en ubicaciones ocultas.',
    unmark: 'Hace que las fichas seleccionadas dejen de ser ubicaciones ocultas.',
    place:
      'Convierte los hexágonos seleccionados (o los hexágonos debajo de las fichas o chinchetas seleccionadas) en lugares ocultos, marcados con una retícula en la capa del DJ. Deja el nombre vacío para eliminarlos.',
    explorer:
      'Permite que las fichas seleccionadas revelen hexágonos, representen lo que representen, para una casa, un carro, un barco o un marcador del grupo.',
    explorerOff: 'Hace que las fichas seleccionadas dejen de ser exploradoras.',
    set: 'Cambie una configuración o muestre todas las configuraciones.',
    pageSet: 'Anula una configuración de revelación solo en la página actual.',
    pageClear: 'Elimine las anulaciones de la página actual.',
    rescan:
      'Reconstruye la lista de hexágonos de la página, por ejemplo, después de copiar una página o un juego.',
    calibrate:
      'Alinea la cuadrícula hexagonal con una o dos fichas seleccionadas ajustadas a los centros de los hexágonos.',
    calibrateReset: 'Elimina la calibración de la página actual.',
    status: 'Muestra lo que Hexploration sabe sobre la página actual.',
    journal: 'Reconstruye los folletos de Ayuda y del Command Deck.',
    help: 'Muestra esta lista.',
    handout: 'Las instrucciones completas se encuentran en el folleto "{name}".',
  },
  deck: {
    drawDesc:
      'Dibuja formas alrededor de un área, selecciónalas y luego rellena. Deshacer relleno revierte el último relleno.',
    revealDesc:
      'Selecciona hexágonos, formas o fichas para revelarlos o volver a cubrirlos. Explorar revela alrededor de las fichas seleccionadas como si se hubieran movido.',
    locationsDesc:
      'Selecciona fichas para ocultarlas como ubicaciones debajo de hexágonos. Selecciona hexágonos o fichas para nombrar un hexágono.',
    placesDesc:
      'Selecciona fichas o chinchetas para ocultarlas como ubicaciones; selecciona hexágonos para un lugar oculto con retícula del DJ; selecciona una ficha de casa o de barco para hacerla exploradora.',
    toolsDesc:
      'Configuraciones, anulaciones de páginas, estado, volver a escanear páginas copiadas y calibrar la cuadrícula.',
    footer: 'Consulte el folleto "{help}" para obtener instrucciones completas.',
  },
  handout: {
    versionLabel: 'Versión',
    subtitle: 'Exploración hexágono por hexágono para Roll20',
    footer: 'Utilice el folleto "{deck}" para obtener controles con un solo clic.',
    overview: {
      heading: 'Descripción general',
      body: 'Hexploration cubre un mapa hexagonal con hexágonos opacos. A medida que el grupo se mueve, los hexágonos por los que pasa (y, si lo desea, los hexágonos que los rodean) se eliminan, por lo que el mapa se descubre un hexágono a la vez. Las ubicaciones ocultas se pueden colocar debajo de hexágonos y se anuncian cuando se encuentran. Funciona en juegos Jumpgate y Legacy, en cuadrículas Hex (V) y Hex (H) de cualquier tamaño.',
      demo: 'Vea una breve demostración (de la versión 1)',
    },
    quickStart: {
      heading: 'Inicio rápido',
      steps: [
        'Abra una página cuya cuadrícula esté configurada en Hex (V) o Hex (H).',
        'Dibuja una o más formas (polígono, rectángulo, elipse o a mano alzada) alrededor del área a ocultar.',
        'Seleccione las formas y haga clic en Rellenar en el Command Deck (o escriba !hexploration fill). Las formas se sustituyen por hexágonos.',
        'Opcional: antes de rellenar, seleccione fichas para lugares importantes y haga clic en Marcar ubicación. Quedan ocultas debajo de los hexágonos y se anuncian cuando se descubren.',
        'Mueve una ficha de jugador. Se revelan cada hexágono por el que pasa y los hexágonos dentro de su distancia de visión.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Solo los DJ pueden usar estos comandos. La mayoría actúa sobre los objetos seleccionados; el resto actúa sobre la página que estás viendo.',
      mods: 'Otros mods, como ScriptCards, también pueden enviar estos comandos. Sus respuestas se susurran al GM.',
      colCommand: 'Comando',
      colDesc: 'Qué hace',
    },
    revealing: {
      heading: 'Cómo funciona la revelación',
      points: [
        'Solo las fichas de la capa de fichas revelan hexágonos. Qué fichas cuentan se define con Fichas que revelan: por defecto, las fichas de jugador, para que el DJ pueda mover monstruos sin descubrir el mapa.',
        'Una ficha revela cada hexágono que cubre (las fichas grandes cubren varios) y, con Revelar a lo largo del camino activado, cada hexágono de la ruta por la que fue arrastrada, incluidos los puntos de ruta.',
        'La Distancia de visión revela los hexágonos alrededor de cada uno de esos hexágonos, empezando por los más cercanos. Con la Línea de visión activada, un hexágono no se revela mientras haya un hexágono cubierto entre él y la ficha. Los hexágonos más cercanos suelen revelarse primero, así que en terreno abierto la Línea de visión no cambia nada: sólo importa con una Distancia de visión de 2 o más y hexágonos que siguen cubiertos, como el terreno rellenado con una Distancia de revelación de hexágonos.',
        'La Distancia de revelación de hexágonos se guarda en cada hexágono cuando se rellena, así que configúrela antes de rellenar; cambiarla después no afecta a los hexágonos que ya están en el mapa. Una ficha debe estar a esa cantidad de hexágonos como máximo para revelarlos, por muy lejos que pueda ver, y con 0 sólo se revelan al entrar en ellos. Para una cordillera: ponga la Distancia de revelación de hexágonos en 0, rellene las montañas, vuelva a dejarla sin límite y después rellene las tierras que hay más allá. Con una Distancia de visión de 3 y la Línea de visión activada, el grupo ve el terreno abierto a su alrededor, pero no las montañas ni lo que hay detrás de ellas. Cada hexágono de montaña se revela cuando una ficha entra en él.',
        'En el modo Vistazo, los hexágonos a la vista se vuelven transparentes en lugar de desaparecer, y se eliminan cuando una ficha entra en ellos. Los hexágonos transparentes del modo Vistazo no bloquean la Línea de visión.',
        'Roll20 dibuja los nombres, barras y auras de las fichas por encima de los hexágonos. Con Ocultar fichas cubiertas activado, una ficha bajo un hexágono cubierto tiene desactivados su nombre, barras y auras visibles para los jugadores hasta que se descubre, para que los monstruos ocultos no se delaten. Si activa alguno mientras la ficha está cubierta, permanece oculto y se activa cuando la ficha se descubre.',
        'La API no informa de los movimientos hechos por otros mods. Los movimientos de TokenMod se detectan automáticamente; para otros mods, seleccione las fichas y haga clic en Explorar, o llame a Hexploration.revealAround(token) desde su propio mod.',
      ],
    },
    locations: {
      heading: 'Hexágonos y ubicaciones con nombre',
      points: [
        'Marcar ubicación convierte las fichas seleccionadas en ubicaciones ocultas. Una ficha que ya está bajo un hexágono se oculta de inmediato; si no, la oculta el siguiente relleno que la cubra.',
        'Las fichas con el marcador de estado de la torre blanca también se tratan como ubicaciones cuando rellenas, como en la versión 1.',
        'Las fichas de ubicación oculta se mueven a la capa del DJ. Cuando se revela su hexágono, regresan a su propia capa (de fichas o del mapa) con su nombre mostrado y se anuncia su descubrimiento.',
        'Nombrar hexágono da un nombre a un hexágono sin usar ninguna ficha. El nombre se muestra al DJ como una etiqueta en la capa del DJ y se anuncia cuando se revela el hexágono. Jumpgate dibuja la capa del DJ por debajo de la capa de primer plano, así que en Jumpgate las etiquetas solo se ven cuando Capa de hexágonos está configurada en la capa de fichas.',
        'Anunciar descubrimientos elige si ven el anuncio todos, solo el DJ o nadie. Hacer ping a los descubrimientos también mueve la vista de los jugadores a la ubicación.',
      ],
    },
    places: {
      heading: 'Chinchetas, áreas, lugares ocultos y exploradores',
      points: [
        'Marcar ubicación también funciona con las chinchetas del mapa. Mientras su hexágono está cubierto, la chincheta solo es visible para el DJ; cuando se revela el hexágono, la chincheta se vuelve a mostrar y se anuncia su título.',
        'Una ficha de ubicación que cubre varios hexágonos es una ubicación de área, como un pueblo o un bosque. Se oculta bajo todos esos hexágonos, y revelar cualquiera de ellos descubre toda el área.',
        'Lugar oculto nombra los hexágonos seleccionados y dibuja una retícula roja sobre cada uno en la capa del DJ, para que veas dónde están los lugares ocultos. Cuando se encuentra un lugar, se anuncia, y su retícula se vuelve gris y se queda para el DJ. Lugar oculto con un nombre vacío elimina los lugares, encontrados o no. Igual que las etiquetas de nombre, en Jumpgate las retículas solo se ven sobre hexágonos cubiertos cuando la Capa de hexágonos es la capa de fichas.',
        'Explorador permite que las fichas seleccionadas revelen hexágonos, representen lo que representen y las controle quien las controle, de modo que una casa, un carro, un barco o un marcador del grupo puede explorar en lugar de una ficha de personaje. Los exploradores pueden estar en la capa de fichas o en la capa del mapa.',
      ],
    },
    settings: {
      heading: 'Ajustes',
      intro:
        'Cambie la configuración con !hexploration set (o el botón Configuración). Capa de hexágonos, Fichas que revelan e Idioma también se pueden configurar en la página de configuración del mod.',
      colKey: 'Clave',
      colName: 'Configuración',
      colDesc: 'Descripción',
      perPage: '(Se puede configurar por página).',
    },
    jumpgate: {
      heading: 'Jumpgate y Legacy',
      points: [
        'Hexploration determina qué motor utiliza el juego y dibuja el tipo de forma correspondiente. Las formas dibujadas en cualquiera de los editores se pueden rellenar.',
        'Con Capa de hexágonos en Auto, los hexágonos se dibujan en la capa de primer plano, encima de las fichas, para que los jugadores no puedan ver lo que hay debajo. Si la capa de primer plano no está disponible, se usa la capa de fichas.',
        'Jumpgate dibuja hexágonos matemáticamente regulares, cuya forma es ligeramente distinta de la de los hexágonos de Legacy. Si los hexágonos no se alinean con la cuadrícula de una página, ajuste una ficha al centro de un hexágono, selecciónela y haga clic en Calibrar. Seleccione dos fichas en hexágonos vecinos de la misma fila (Hex V) o columna (Hex H) para corregir también el tamaño del hexágono.',
        'Cuando se copia una página o un juego, sus hexágonos obtienen nuevos ID. Ejecute Volver a escanear en la página para recuperarlos, junto con sus etiquetas de nombre y fichas de ubicación.',
      ],
    },
    upgrading: {
      heading: 'Actualización desde la versión 1',
      points: [
        'La versión 2 ya no necesita PathMath, MatrixMath, Vector Math o HTML Builder. Puedes eliminarlos a menos que otro mod los use.',
        'Los mapas de hexágonos, nombres, fichas de ubicación y ajustes existentes se actualizan automáticamente la primera vez que se inicia.',
        'Los comandos de la versión 1, incluida la macro Hexploration_menu, todavía funcionan.',
        'La versión 1 permitía que cualquier ficha que representara a un personaje revelara hexágonos. Ajuste Fichas que revelan a Fichas de personaje para mantener ese comportamiento.',
      ],
      colV1: 'Comando versión 1',
      colV2: 'Comando versión 2',
    },
    troubleshooting: {
      heading: 'Solución de problemas',
      points: [
        'No pasa nada cuando una ficha se mueve: compruebe que la ficha está en la capa de fichas y coincide con Fichas que revelan, y que la página tiene hexágonos (!hexploration status).',
        'Los hexágonos están desplazados de la cuadrícula: usa Calibrar, luego verifica con una ficha en algunos hexágonos del mapa.',
        'Los hexágonos dejaron de revelarse tras copiar una página o un juego: ejecute Volver a escanear en la página.',
        'Rellenar dice que el área no tiene centros de hexágono: la forma debe contener el centro de al menos un hexágono.',
        'Para cualquier otra cosa, consulte el registro de la consola API e incluya sus mensajes cuando solicite ayuda.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'Elija un idioma con !hexploration set language. Idiomas disponibles:',
      switch: 'Haz clic en un código para cambiar a ese idioma.',
      colLanguage: 'Idioma',
      colNative: 'Nombre original',
      colCode: 'Código',
    },
    credits: {
      heading: 'Créditos',
      original: 'Mod original de',
      maintainer: 'Versión 2 mantenida por',
      marketplace: 'Paquetes de arte de Ada en Roll20 Marketplace',
      support:
        'Si encuentra un error o tiene una idea, publíquelo en el foro Roll20 Mod o abra un problema en GitHub e incluya cualquier mensaje del registro de la consola API.',
    },
  },
};

export default TRANSLATION;
