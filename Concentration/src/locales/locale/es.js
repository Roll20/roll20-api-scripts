const TRANSLATION = {
  titles: {
    menu: 'Ajustes de Concentration',
    help: 'Comandos de Concentration',
    status: 'Quién se está concentrando',
    advantage: 'Ventaja en las salvaciones de concentración',
    reset: 'Reiniciar Concentration',
    concentration: 'Concentración',
    save: 'Salvación de concentración',
    check: 'Prueba de concentración',
  },
  welcome: {
    body: 'Concentration {version} está listo. Para empezar, selecciona la ficha de un lanzador de conjuros y escribe {command} seguido del nombre de un conjuro. En el menú están los ajustes.',
  },
  ready: {
    body: 'Concentration {version} está listo.',
    hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
  },
  messages: {
    migrated:
      'Actualizado desde la versión 1.0. Se han conservado tus ajustes y tu lista de ventaja, y tus macros antiguas siguen funcionando.',
    reconciled:
      'Sincronizado con el mapa: fichas en concentración encontradas: {added}; entradas antiguas eliminadas: {dropped}.',
    settingChanged: '{setting} ahora es {value}.',
    confirmReset:
      '¿Devolver todos los ajustes a sus valores por defecto y vaciar la lista de ventaja? Los marcadores de concentración del mapa se mantienen.',
    reset: 'Ajustes devueltos a sus valores por defecto.',
    journal: 'Documentos reconstruidos: {help} y {deck}.',
  },
  notices: {
    started: '{name} se concentra ahora en {spell}.',
    startedNoSpell: '{name} se concentra ahora.',
    switched: '{name} deja de concentrarse en {old} y se concentra ahora en {spell}.',
    switchedNoSpell: '{name} se concentra ahora.',
    ended: '{name} ya no se concentra en {spell}.',
    endedNoSpell: '{name} ya no se concentra.',
    lost: '{name} pierde la concentración en {spell}.',
    lostNoSpell: '{name} pierde la concentración.',
    kept: '{name} mantiene la concentración en {spell}.',
    keptNoSpell: '{name} mantiene la concentración.',
    zeroHp: '{name} cae a 0 puntos de golpe y pierde la concentración en {spell}.',
    zeroHpNoSpell: '{name} cae a 0 puntos de golpe y pierde la concentración.',
    checkNeeded:
      '{name} debe hacer una tirada de salvación de Constitución para mantener la concentración: {dc}.',
  },
  save: {
    dc: 'CD',
    dcValue: 'CD {dc}',
    modifier: 'Modificador',
    roll: 'Tirada',
    advantageRoll: '{first} y {second} (ventaja)',
    success: 'Éxito',
    failure: 'Fallo',
  },
  menu: {
    concentratingCount: 'Concentrados ahora: {count}',
    settings: 'Ajustes',
    footer:
      'Escribe {command} para volver aquí. Todos los botones están también en el documento «{deck}».',
  },
  status: {
    none: 'Nadie se está concentrando.',
  },
  advantage: {
    intro:
      'Los personajes marcados como Activado hacen sus salvaciones de concentración con ventaja, como con la dote Lanzador de guerra. Esto se aplica a las salvaciones automáticas.',
    none: 'No hay personajes en esta partida.',
  },
  buttons: {
    roll: 'Tirar',
    advantage: 'Ventaja',
    status: 'Estado',
    advantageMenu: 'Menú de ventaja',
    help: 'Ayuda',
    reset: 'Reiniciar',
    confirmReset: 'Reiniciar ajustes',
    end: 'Terminar',
    menu: 'Menú',
    concentrate: 'Concentrarse en…',
    toggle: 'Alternar',
    journal: 'Reconstruir documentos',
    deck: 'Panel de comandos',
    hideReady: 'Ocultar al cargar',
  },
  prompts: {
    spell: 'Conjuro',
  },
  values: {
    on: 'Activado',
    off: 'Desactivado',
    bar: 'Barra {bar}',
    unnamed: 'Sin nombre',
    sendTo: {
      everyone: 'Todos',
      character: 'Personaje',
      gm: 'DJ',
    },
    supportMode: {
      basic: 'Básico',
      detailed: 'Detallado',
    },
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'El idioma de los mensajes del chat y de los documentos.',
    },
    command: {
      label: 'Comando',
      desc: 'El comando del chat, sin el «!». Las macros de la versión 1.0 usan concentration.',
    },
    statusmarker: {
      label: 'Marcador de estado',
      desc: 'El marcador de ficha que indica la concentración. Se pueden usar marcadores de ficha personalizados.',
    },
    bar: {
      label: 'Barra de PG',
      desc: 'La barra de la ficha que guarda los puntos de golpe. El daño que recibe provoca una salvación de concentración.',
    },
    send_reminder_to: {
      label: 'Enviar aviso a',
      desc: 'Quién ve los mensajes y las salvaciones de concentración: todos, el DJ o los jugadores del personaje (el DJ recibe una copia).',
    },
    auto_add_concentration_marker: {
      label: 'Marcador auto. de conc.',
      desc: 'Pone el marcador cuando se lanza un conjuro de concentración desde una hoja.',
      hint: 'Hojas de D&D 5e 2014 (OGL) y 2024.',
    },
    auto_roll_save: {
      label: 'Salvación automática',
      desc: 'Tira la salvación en cuanto una ficha que se está concentrando recibe daño. Si está desactivado, el aviso trae los botones Tirar y Ventaja.',
    },
    show_roll_button: {
      label: 'Botón de tirada',
      desc: 'Añade los botones Tirar y Ventaja al aviso cuando Salvación automática está desactivado.',
    },
    end_at_zero: {
      label: 'Terminar a 0 PG',
      desc: 'Termina la concentración sin salvación cuando una ficha cae a 0 puntos de golpe.',
    },
    bonus_attribute: {
      label: 'Atributo de bonificador',
      desc: 'El atributo de la hoja que se suma a las salvaciones de concentración. constitution_save_mod funciona en las hojas de D&D 5e 2014 y 2024.',
    },
    debug: {
      label: 'Modo depuración',
      desc: 'Escribe notas sobre la detección de conjuros y las salvaciones en la consola de la API, para las peticiones de soporte.',
    },
    support_mode: {
      label: 'Modo de soporte',
      desc: 'Cuánto escribe Modo depuración: Básico (breve) o Detallado.',
    },
    showReadyMessage: {
      label: 'Mostrar el mensaje de listo al cargar',
      desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Estado cada vez que se inicia el sandbox de la API.',
    },
  },
  help: {
    menu: 'Sin nada seleccionado (DJ): abre los ajustes. Con fichas seleccionadas: empieza o termina la concentración.',
    toggle:
      'Las fichas seleccionadas empiezan a concentrarse en un conjuro. Nombra otro conjuro para cambiar; vuelve a ejecutarlo para terminar.',
    end: 'Termina la concentración de las fichas seleccionadas.',
    status: 'Muestra quién se está concentrando, con botones Terminar.',
    config: 'Cambia un ajuste, por ejemplo config auto_roll_save|false.',
    advantageMenu: 'Elige qué personajes hacen las salvaciones de concentración con ventaja.',
    toggleAdvantage: 'Activa o desactiva la ventaja de un personaje.',
    roll: 'Tira una salvación desde el botón Tirar o Ventaja de un aviso.',
    journal: 'Reconstruye los documentos de ayuda y del panel de comandos.',
    reset: 'Devuelve todos los ajustes a sus valores por defecto.',
    help: 'Muestra esta lista.',
    footer:
      'Las instrucciones completas están en el documento «{help}»; los botones, en el documento «{deck}».',
    playerFooter: 'Selecciona antes tu ficha.',
  },
  errors: {
    noSelection: 'Selecciona antes una ficha.',
    notYours: 'Solo puedes cambiar la concentración de las fichas que controlas.',
    gmOnly: 'Solo el DJ puede usar ese comando.',
    notConcentrating: 'Esa ficha no se está concentrando.',
    unknownSetting: 'No hay ningún ajuste llamado «{key}».',
    badSettingValue: '«{value}» no es un valor válido para {key}.',
    rollExpired: 'Ese botón ha caducado.',
    unknownCharacter: 'Ese personaje ya no existe.',
    internal: 'Algo salió mal. La consola de la API tiene los detalles.',
  },
  hints: {
    noSelection: 'Selecciona la ficha del lanzador de conjuros y vuelve a ejecutar el comando.',
    rollExpired:
      'Los botones funcionan una sola vez y durante 10 minutos. Vuelve a hacer daño a la ficha para obtener uno nuevo.',
    unknownSetting: 'Escribe el comando sin nada seleccionado para ver los ajustes.',
  },
  warnings: {
    unknownMarker:
      'El marcador de estado «{marker}» no es uno de los marcadores de esta partida. Elige otro en los ajustes.',
  },
  deck: {
    subtitle: 'Panel de comandos',
    selected: 'Fichas seleccionadas',
    selectedDesc: 'Selecciona antes la ficha del lanzador de conjuros.',
    table: 'La mesa',
    tableDesc: 'Mira quién se está concentrando y quién tiene ventaja en sus salvaciones.',
    tools: 'Herramientas',
    toolsDesc: 'Los ajustes, la lista de comandos y los documentos.',
    footer: 'Las instrucciones completas están en el documento «{help}».',
  },
  handout: {
    versionLabel: 'Versión',
    subtitle: 'Marcadores, avisos y salvaciones de concentración para D&D 5e',
    overview: {
      heading: 'Descripción general',
      body: 'Concentration lleva la cuenta de quién se concentra en qué conjuro. Pone un marcador en la ficha del lanzador de conjuros, tira (o pide) una salvación de Constitución cuando esa ficha recibe daño y avisa a la mesa cuando termina la concentración.',
    },
    quickStart: {
      heading: 'Inicio rápido',
      steps: [
        'Selecciona la ficha del lanzador de conjuros y escribe !concentration seguido del conjuro, por ejemplo !concentration Bendición.',
        'Cambia los puntos de golpe de la ficha en la burbuja de su barra. Se tira una salvación con CD 10, o igual a la mitad del daño si esta es mayor.',
        'Vuelve a ejecutar el mismo comando, o quita el marcador, para terminar la concentración.',
        'Escribe !concentration sin nada seleccionado para abrir los ajustes.',
      ],
    },
    concentrating: {
      heading: 'Concentrarse',
      points: [
        'Nombrar otro conjuro traslada la concentración a ese conjuro, igual que al lanzar un nuevo conjuro de concentración.',
        'Poner el marcador a mano en una ficha inicia la concentración sin conjuro; quitarlo, o borrar la ficha, la termina.',
        'Una nueva ficha vinculada de un personaje que se está concentrando recibe el marcador, y una ficha pegada que lleva el marcador queda registrada.',
        'Las fichas de un mismo personaje con la barra de puntos de golpe vinculada comparten la concentración. Las fichas sin vincular, como una banda de goblins de una sola hoja, se concentran cada una por su cuenta.',
        'Todos ven un mensaje cuando la concentración empieza, cambia o termina, salvo que Enviar aviso a diga otra cosa.',
      ],
    },
    saves: {
      heading: 'Salvaciones de concentración',
      points: [
        'La CD es 10 o la mitad del daño recibido, lo que sea mayor, hasta un máximo de CD 30.',
        'El modificador sale del Atributo de bonificador de la hoja del personaje; si falta el valor, cuenta como 0.',
        'Salvación automática tira al instante. Si está desactivado, el aviso trae los botones Tirar y Ventaja para el jugador o el DJ.',
        'Una salvación fallida termina la concentración. Con Terminar a 0 PG activado, caer a 0 puntos de golpe la termina sin salvación.',
        'El Menú de ventaja da a un personaje ventaja en las salvaciones automáticas, como hace la dote Lanzador de guerra (War Caster).',
      ],
    },
    automatic: {
      heading: 'Conjuros lanzados desde una hoja',
      points: [
        'Con Marcador auto. de conc. activado, lanzar un conjuro de concentración desde una hoja de D&D 5e 2014 (OGL) o 2024 pone el marcador.',
        'Se marcan las fichas del lanzador de conjuros en la página que está viendo; si no hay ninguna, se marcan las de cualquier página.',
        'Solo cuentan las tarjetas del DJ, de otro Mod o de uno de los jugadores del personaje. Volver a lanzar el mismo conjuro no cambia nada.',
        'Una tarjeta de D&D 2024 que solo menciona la concentración en su texto, como la dote Lanzador de guerra, puede iniciar la concentración pero nunca sustituye a un conjuro.',
        'Las hojas de D&D 2024 pueden necesitar el servidor de API Experimental. Activa Modo depuración para ver por qué se detectó o no un conjuro.',
      ],
    },
    players: {
      heading: 'Jugadores',
      points: [
        'Los jugadores pueden empezar y terminar la concentración de las fichas que controlan, y usar los botones Tirar y Ventaja en sus propias salvaciones.',
        'Con Enviar aviso a en Personaje, los mensajes se susurran a los jugadores del personaje y al DJ.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro: 'Otros Mods, como ScriptCards, también pueden enviar estos comandos.',
      colCommand: 'Comando',
      colDesc: 'Qué hace',
    },
    settings: {
      heading: 'Ajustes',
      intro:
        'Cambia los ajustes con los botones de la tarjeta de ajustes, o con config <key>|<value>. Algunos también se pueden fijar en la página del Mod.',
      colKey: 'Clave',
      colName: 'Nombre',
      colDesc: 'Qué hace',
    },
    upgrading: {
      heading: 'Actualizar desde la versión 1.0',
      points: [
        'Los ajustes, la lista de ventaja y todos los comandos siguen funcionando.',
        'Los mensajes indican ahora cuándo termina la concentración, y en qué conjuro.',
        'Las fichas que ya llevan el marcador se detectan al arrancar.',
      ],
    },
    troubleshooting: {
      heading: 'Solución de problemas',
      points: [
        'No hay salvación cuando bajan los puntos de golpe: comprueba que la ficha lleva el marcador y que Barra de PG es la barra que has cambiado. El daño de otros Mods, como AlterBars, se detecta en los 2 segundos siguientes a su comando.',
        'El modificador es 0: compara el Atributo de bonificador con la hoja del personaje.',
        'No se detectan los conjuros lanzados desde la hoja: activa Modo depuración, vuelve a lanzar el conjuro y lee la consola de la API.',
        'Dos personajes tienen el mismo nombre: la detección usa la primera coincidencia. Dale a cada personaje un nombre único.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'Concentration está traducido a los idiomas siguientes. Elige uno con el ajuste Idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nombre nativo',
      switch: 'Haz clic en un código para cambiar a ese idioma.',
    },
    credits: {
      heading: 'Créditos',
      original: 'Mod original de',
      maintainer: 'Mantenido por',
      support: 'Informa de errores y propón ideas en el foro de Mods de Roll20 o en GitHub.',
    },
    footer: 'Los botones de cada acción están en el documento «{deck}».',
  },
};

export default TRANSLATION;
