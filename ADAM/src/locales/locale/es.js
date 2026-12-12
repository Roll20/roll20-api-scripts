const TRANSLATION = {
  titles: {
    error: 'Error',
    noTokenSelected: 'Ninguna ficha seleccionada',
    tokenError: 'Error de ficha',
    missingDirection: 'Falta la dirección',
    invalidDirection: 'Dirección no válida',
    missingState: 'Falta el estado',
    invalidState: 'Estado no válido',
    missingAction: 'Falta la acción',
    invalidAction: 'Acción no válida',
    accessDenied: 'Acceso denegado',
    invalidValue: 'Valor no válido',
    unknownCommand: 'Comando desconocido',
    moveError: 'Error de movimiento',
    macroExists: 'La macro ya existe',
    macroInstalled: 'Macro instalada',
    invalidUsage: 'Uso incorrecto',
    profileAssigned: 'Perfil asignado',
    profileRemoved: 'Perfil quitado',
    unknownProfile: 'Perfil desconocido',
    configuration: 'Ajustes',
    settingsReset: 'Ajustes restablecidos',
    scriptReady: 'Mod listo',
    versionInfo: 'Información de versión',
    creditsTitle: 'Créditos',
    adamsMenu: 'A.D.A.M. – Panel de control',
    adamsHelp: 'A.D.A.M. – Ayuda',
    adamsSettings: 'A.D.A.M. – Ajustes',
    profiles: 'Perfiles configurados',
    tokenProfile: 'Perfil de la ficha',
    success: 'Hecho',
    langSet: 'Idioma cambiado',
    langInvalid: 'Idioma no válido',
    profileCreated: 'Perfil creado',
    profileUpdated: 'Perfil actualizado',
    profileDeleted: 'Perfil eliminado',
    profileRenamed: 'Perfil renombrado',
    draftSubmitted: 'Borrador enviado',
    draftApproved: 'Borrador aprobado',
    draftRejected: 'Borrador rechazado',
    pendingDrafts: 'Borradores de perfil pendientes',
    profileCreationMode: 'Creación de perfiles',
    draftNotification: 'Borrador de perfil pendiente',
    welcome: 'Te damos la bienvenida a A.D.A.M.',
  },
  errors: {
    noTokenSelected:
      'No hay ninguna ficha seleccionada. Selecciona primero una ficha y luego haz clic en una dirección.',
    noTokenSelectedStill: 'Sigue sin haber ninguna ficha seleccionada.',
    noTokenSelectedPersistent: 'Admiro tu insistencia. Selecciona primero una ficha.',
    tokenNotFound: 'No se encuentra la ficha seleccionada.',
    missingDirection:
      'Indica una dirección. Ejemplo: <code>!adam --move n</code><br><em>Direcciones: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Dirección desconocida: <strong>{value}</strong><br><br>Valores posibles: n, ne, e, se, s, sw, w, nw (o el nombre completo, como north, northeast)',
    missingState: 'Indica un estado.<br>Valores posibles: {states}',
    invalidState: 'Estado desconocido: <strong>{value}</strong><br><br>Valores posibles: {states}',
    missingAction: 'Indica una acción. Ejemplos: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction:
      'Acción desconocida: <strong>{value}</strong><br><br>Acciones conocidas: {actions}',
    accessDeniedConfig: 'Solo el DJ puede cambiar los ajustes.',
    accessDeniedProfileAssign: 'Solo el DJ puede asignar perfiles.',
    accessDeniedProfileRemove: 'Solo el DJ puede quitar perfiles.',
    accessDeniedMacro: 'Solo el DJ puede instalar la macro.',
    accessDeniedReset: 'Solo el DJ puede restablecer los ajustes.',
    unknownCommand:
      'Comando desconocido. Escribe <code>!adam --help</code> para ver la lista de comandos.',
    moveFailed: 'No se ha podido mover.',
    gridSizeInvalid:
      'El tamaño de la cuadrícula debe ser un número entero entre 10 y 1000 (píxeles).',
    moveDistanceInvalid:
      'La distancia de movimiento debe ser un número entero entre 1 y 20 (casillas).',
    autoFaceInvalid: 'La orientación automática solo admite on u off.',
    humourInvalid: 'El humor solo admite on u off.',
    langInvalid: 'Idioma no válido. Idiomas disponibles: {locales}',
    profileUsage:
      'Uso: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Uso: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'El perfil <strong>{id}</strong> no existe. Escribe <code>!adam --profile list</code> para ver los perfiles disponibles.',
    profileUnknownSub:
      'Subcomando de perfil desconocido: <strong>{sub}</strong><br><br>Valores posibles: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'ID de perfil no válido: <strong>{id}</strong>. Usa solo letras, números, guiones y guiones bajos (máximo 50 caracteres).',
    profileAlreadyExists:
      'El perfil <strong>{id}</strong> ya existe. Modifícalo con <code>!adam --profile edit-side</code> o elimínalo primero.',
    profileNotFound: 'No se encuentra el perfil <strong>{id}</strong>.',
    profileCreateUsage:
      'Uso: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Uso: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Uso: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Uso: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Uso: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Uso: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'No hay ningún borrador pendiente para <strong>{id}</strong>. Envía uno con <code>!adam --profile draft</code>.',
    profileGmOnly: 'Solo el DJ puede crear perfiles.',
    profileEditGmOnly: 'Solo el DJ puede modificar este perfil.',
    profileDeleteGmOnly: 'Solo el DJ puede eliminar este perfil.',
    profileGlobalReadOnly:
      'El perfil <strong>{id}</strong> es un perfil global y solo el DJ puede modificarlo.',
    profileNotOwned: 'El perfil <strong>{id}</strong> no es tuyo, así que no puedes modificarlo.',
    profileModeRequiresDraft:
      'En esta partida, los perfiles nuevos necesitan la aprobación del DJ. Envía un borrador con <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
    profileAssignNoControl: 'Solo puedes asignar perfiles personales a las fichas que controlas.',
    profileAssignNotOwned:
      'Solo puedes asignar tus propios perfiles, y solo a las fichas que controlas. El perfil <strong>{id}</strong> es de otro jugador.',
    profileCreationModeInvalid:
      'Modo de creación de perfiles no válido. Valores posibles: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Solo el DJ puede revisar los borradores pendientes.',
    profileApproveGmOnly: 'Solo el DJ puede aprobar borradores de perfil.',
    profileRejectGmOnly: 'Solo el DJ puede rechazar borradores de perfil.',
    invalidAnimSet: 'El conjunto de animación debe ser north o south.',
    invalidSideNumber: 'El número de cara debe ser un número entero positivo (1 o más).',
    noDrafts: 'No hay borradores de perfil pendientes.',
    profileDraftConflict:
      'Ya hay un borrador pendiente para <strong>{id}</strong> y es de otro jugador.',
    profileDraftNotGmApproved:
      'Solo se pueden enviar borradores cuando el modo de creación de perfiles es <code>gm-approved</code>.',
    profileApproveConflict:
      'Ya existe un perfil activo llamado <strong>{id}</strong>. Elimínalo antes de aprobar este borrador.',
    macroExists: 'Ya existe una macro llamada «<strong>{name}</strong>».',
    showReadyMessageInvalid: 'El mensaje de listo solo admite on u off.',
    simonUnknown:
      'Simon no sabe hacer esto: <em>{command}</em><br><br>Prueba: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> ahora mira hacia <strong>{direction}</strong>.',
    stateSet: 'Estado de <strong>{token}</strong>: <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> – acción: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
    profileAssigned: 'Perfil <strong>{id}</strong> asignado a <strong>{token}</strong>.',
    profileRemoved: 'Perfil quitado de <strong>{token}</strong>.',
    profileCreated: 'Perfil <strong>{id}</strong> creado.',
    profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → cara {number}.',
    profileRenamed: 'Perfil <strong>{id}</strong> renombrado como <strong>{name}</strong>.',
    profileDeleted: 'Perfil <strong>{id}</strong> eliminado.',
    profileDraftSubmitted:
      'Borrador del perfil <strong>{id}</strong> enviado al DJ para su aprobación.',
    profileDraftApproved:
      'Borrador de perfil <strong>{id}</strong> aprobado y añadido a los perfiles activos.',
    profileDraftRejected: 'El borrador del perfil <strong>{id}</strong> ha sido rechazado.',
    macroInstalled:
      'Se ha creado la macro global «<strong>{name}</strong>», visible para todos los jugadores.',
    configUpdated: 'Ajustes guardados.',
    settingsReset: '<strong>Todos los ajustes han vuelto a sus valores predeterminados.</strong>',
    langSet: 'Idioma cambiado a {locale}.',
  },
  settings: {
    gridSize: 'Tamaño de la cuadrícula',
    gridSizeDesc: '{size} px por casilla',
    moveDistance: 'Distancia de movimiento',
    moveDistanceDesc: '{squares} casilla(s) — {pixels} px por movimiento',
    autoFace: 'Orientación automática al moverse',
    humour: 'Humor (huevos de Pascua)',
    language: 'Idioma',
    profileCreationMode: 'Creación de perfiles',
    on: 'Activado',
    off: 'Desactivado',
    showReadyMessage: {
      label: 'Mostrar el mensaje de listo al cargar',
      desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
    },
    moreInHelp: 'El documento de ayuda recoge todos los comandos y ajustes.',
  },
  profiles: {
    none: 'No hay perfiles de ficha animada configurados.',
    noProfile: 'La ficha seleccionada no tiene ningún perfil asignado.',
    id: 'ID de perfil',
    displayName: 'Nombre visible',
    mappedStates: 'Estados asignados',
    noneValue: '(ninguno)',
    personal: 'personal',
    owner: 'Propietario',
    submittedBy: 'enviado por',
    approveHint:
      'Escribe !adam --profile approve &lt;id&gt; para aprobar o reject &lt;id&gt; para rechazar.',
  },
  menu: {
    title: 'A.D.A.M. – Panel de control',
    movement: 'Movimiento',
    facing: 'Orientación',
    state: 'Estado',
    stateLabel: 'Estado',
    facingLabel: 'Orientación',
    profileLabel: 'Perfil',
    noProfile: 'Sin perfil',
    help: 'Ayuda',
    config: 'Ajustes',
    states: {
      idle: 'Quieto',
      combat: 'Combate',
      walk: 'Caminar',
      dash: 'Correr',
      sneak: 'Sigilo',
      rage: 'Furia',
      spellcasting: 'Lanzar conjuro',
      help: 'Ayudar',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Versión',
    updatedLabel: 'Actualizado',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Funciona con SIMON.<br>Que, desde luego, no se llama Simon.',
    ready: 'MOD LISTO',
  },
  buttons: {
    menu: 'Menú',
    help: 'Ayuda',
    settings: 'Ajustes',
    hideReady: 'Ocultar al cargar',
    installMacro: 'Instalar macro',
    helpHandout: 'Abrir el documento de ayuda',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> está listo.',
    hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> está listo. Selecciona una ficha y abre el menú para moverla, orientarla y animarla, o instala la macro ADAM-Menu para tus jugadores.',
  },
  handout: {
    intro:
      'A.D.A.M. mueve, gira y anima fichas con comandos de chat, con el panel de control o con botones en tus propias entradas del diario.',
    commands: {
      heading: 'Comandos',
      note: 'Escribe los comandos tal como aparecen: sus palabras se quedan en inglés en todos los idiomas.',
      colCommand: 'Comando',
      colDescription: 'Qué hace',
    },
    settings: {
      heading: 'Ajustes',
      body: 'Solo el DJ puede cambiar los ajustes. La mayoría también se pueden configurar en las opciones One-Click del Mod.',
      colSetting: 'Ajuste',
      colCommand: 'Comando',
      colDefault: 'Predeterminado',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Elige el idioma con !adam --config language <code>.',
      switch: 'Haz clic en un código para cambiar a ese idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nombre propio',
    },
  },
  names: {
    token: 'Ficha',
    unknownToken: 'Ficha desconocida',
  },
  reference: {
    movement: {
      title: 'Movimiento',
      note: 'Direcciones: {directions} (o el nombre completo: north, northeast, etc.)',
      move: 'Mueve la ficha seleccionada un paso.',
    },
    facing: {
      title: 'Orientación',
      face: 'Gira la ficha sin moverla.',
    },
    state: {
      title: 'Estado',
      note: 'Estados: {states}',
      state: 'Fija el estado de movimiento o de acción de la ficha.',
      action: 'Otro nombre de <code>--state</code>. También admite spellcast y mage-hand.',
    },
    menu: {
      title: 'Menú',
      menu: 'Abre el panel de control de A.D.A.M. para la ficha seleccionada.',
    },
    config: {
      title: 'Ajustes (DJ)',
      show: 'Muestra los ajustes actuales.',
      gridSize: 'Píxeles por casilla de la cuadrícula (predeterminado: 70).',
      moveDistance: 'Casillas por movimiento (predeterminado: 1).',
      autoFace: 'Gira la ficha hacia donde se mueve (predeterminado: on).',
      humour: 'Respuestas con huevos de Pascua (predeterminado: on).',
      language: 'Idioma de los mensajes (por ejemplo fr, de, ja).',
      profileCreationMode:
        'Quién puede crear perfiles: gm-only (predeterminado), gm-approved o all-users.',
      reset: 'Devuelve todos los ajustes a su valor predeterminado.',
    },
    profiles: {
      title: 'Perfiles de ficha animada',
      note: 'Un perfil vincula el estado y la orientación de una ficha con las caras de una ficha de tabla aleatoria.',
      list: 'Lista todos los perfiles.',
      show: 'Muestra el perfil de la ficha seleccionada.',
      create: 'Crea un perfil nuevo y vacío.',
      editSide: 'Elige la cara que se muestra para un estado y una orientación.',
      rename: 'Cambia el nombre de un perfil.',
      delete: 'Elimina un perfil.',
      assign: 'Asigna un perfil a la ficha seleccionada.',
      remove: 'Quita el perfil de la ficha seleccionada.',
    },
    drafts: {
      title: 'Borradores para que los apruebe el DJ',
      draft: 'Envía un borrador de perfil al DJ para que lo revise.',
      draftSide: 'Elige, en un borrador, la cara que se muestra para un estado y una orientación.',
      review: 'Lista los borradores pendientes de revisión (solo el DJ).',
      approve: 'Aprueba un borrador (solo el DJ).',
      reject: 'Rechaza un borrador (solo el DJ).',
    },
    info: {
      title: 'Información',
      version: 'Muestra la versión.',
      credits: 'Muestra los créditos.',
      help: 'Muestra esta ayuda.',
      installMacro: 'Instala la macro ADAM-Menu (solo el DJ).',
    },
    simon: {
      title: 'Alias de huevo de Pascua',
      move: 'Lo mismo que <code>{command} --move</code>.',
      state: 'Lo mismo que <code>{command} --state</code>.',
      face: 'Lo mismo que <code>{command} --face</code>.',
      action: 'Lo mismo que <code>{command} --action</code>.',
    },
    journal: {
      title: 'Paneles de control en el diario',
      note: 'Pon botones en tus propias entradas del diario para crear paneles de control. Por ejemplo:',
      moveN: 'Mover al norte.',
      moveNw: 'Mover al noroeste.',
      menu: 'Abrir el panel de control.',
    },
  },
};

export default TRANSLATION;
