const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Ajustes de ModPanel',
    help: 'Comandos de ModPanel',
    test: 'Tarjetas de prueba de Mod Panel for Roll20',
    wizard: 'Asistente de configuración',
    status: 'Estado del grupo',
    note: 'Nota',
    publicCard: 'Mensaje público',
    journal: 'Folletos',
  },
  welcome: {
    body: '**ModPanel {version}** está instalado. Es el complemento de la extensión de navegador Mod Panel for Roll20: envía las tarjetas de prueba para ver cómo la extensión pasa las tarjetas de los Mods del chat a su panel lateral.',
  },
  ready: {
    body: '**ModPanel {version}** está listo.',
    hint: 'Para ver una breve tarjeta de listo cada vez que se inicie el sandbox de la API, activa "{setting}" en Ajustes.',
  },
  menu: {
    body: 'Envía tarjetas de prueba para probar la extensión Mod Panel for Roll20, o abre el folleto de Ayuda para saber qué hace y cómo pueden usarla otros Mods.',
  },
  test: {
    intro:
      'Cada botón envía un tipo de tarjeta. Con la extensión, las tarjetas marcadas pasan a su panel; sin ella, se quedan en el chat.',
    wizardStep: 'Paso {step} de {steps}: {text}',
    wizardSize: 'elige un tamaño.',
    wizardColour: 'elige un color.',
    wizardConfirm: 'confirma.',
    wizardKeyNote: 'Todos los pasos tienen la misma clave, así que cada uno sustituye al anterior.',
    wizardDone: '**Hecho.** Los tres pasos están terminados.',
    wizardCancelled: 'Cancelado.',
    status: 'Puntos de golpe de ejemplo: **{value}** de {max} (actualizado {count} veces).',
    statusNote: 'Esta tarjeta tiene clave, así que Actualizar la sustituye en el panel.',
    note: 'Nota {count}: las notas no tienen clave, así que se apilan.',
    plainFirst:
      'Susurro simple A, sin marcador. La extensión lo mueve como tarjeta de un Mod, salvo que "{sender}" esté en su lista de remitentes que nunca se mueven.',
    plainSecond: 'Susurro simple B, del mismo remitente, así que Roll20 omite el nombre.',
    publicBody: 'Un mensaje público, enviado a todos sin marcador. La extensión nunca lo mueve.',
  },
  buttons: {
    menu: 'Menú',
    test: 'Tarjetas de prueba',
    help: 'Ayuda',
    settings: 'Ajustes',
    hideReady: 'Ocultar al cargar',
    wizard: 'Asistente',
    status: 'Estado',
    note: 'Nota',
    plain: 'Susurros simples',
    public: 'Mensaje público',
    small: 'Pequeño',
    large: 'Grande',
    red: 'Rojo',
    blue: 'Azul',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    startAgain: 'Empezar de nuevo',
    refresh: 'Actualizar',
  },
  values: {
    on: 'Activado',
    off: 'Desactivado',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma de las tarjetas y del folleto de Ayuda.',
    },
    allowPlayerTest: {
      label: 'Los jugadores pueden enviar tarjetas de prueba',
      desc: 'Permite que los jugadores se envíen a sí mismos las tarjetas de prueba. Si está desactivado, solo puede el DJ.',
    },
    showReadyMessage: {
      label: 'Mostrar el mensaje de listo al cargar',
      desc: 'Susurra al DJ una breve tarjeta con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
    },
  },
  help: {
    menu: 'Abre el menú.',
    test: 'Abre el menú de tarjetas de prueba.',
    testParts:
      'Envía una tarjeta de prueba: el asistente, la tarjeta de estado, una nota, dos susurros simples o un mensaje público.',
    set: 'Abre los ajustes o cambia uno.',
    journal: 'Reconstruye el folleto de Ayuda.',
    help: 'Muestra esta lista de comandos.',
    handout: 'La guía completa está en el folleto {handout}.',
  },
  journal: {
    rebuilt: 'Se ha reconstruido el folleto de Ayuda.',
  },
  errors: {
    gmOnly: 'Solo el DJ puede usar ese comando de ModPanel.',
    playerTestOff: 'El DJ no ha permitido que los jugadores envíen las tarjetas de prueba.',
    unknownCommand: 'Comando de ModPanel desconocido: {command}',
    badSetting: 'No se puede poner {key} en "{value}".',
    badSettingHint: 'Abre los ajustes con !modpanel set y usa los botones.',
    internal: 'Algo ha fallado en ModPanel. La consola de la API tiene los detalles.',
  },
  handout: {
    subtitle: 'Complemento de la extensión de navegador Mod Panel for Roll20',
    versionLabel: 'Versión',
    overview: {
      heading: 'Qué es',
      body: 'Mod Panel for Roll20 es una extensión de navegador que saca las tarjetas de los Mods (menús, preguntas, asistentes y tarjetas de estado) del chat y las lleva a un panel lateral, así el chat queda para los jugadores. Mueve las tarjetas que un Mod marca para ella, las tarjetas que susurra cualquier Mod y las tarjetas de los remitentes que indiques; los mensajes públicos y todo lo demás se quedan en el chat.',
      unchanged:
        'Solo cambia lo que muestra tu propio navegador. No se elimina nada de la partida ni del archivo del chat. Sin la extensión, o con ella desactivada, el chat muestra todas las tarjetas exactamente igual que antes, así que en una mesa pueden convivir jugadores que la usan y jugadores que no.',
    },
    install: {
      heading: 'Instalar la extensión',
      stores:
        'Los enlaces a Chrome Web Store, Microsoft Edge Add-ons y Firefox Add-ons se añadirán aquí cuando se publique la extensión. Hasta entonces, cárgala descomprimida:',
      steps: [
        'Abre la página de extensiones de tu navegador (chrome://extensions en Chrome, edge://extensions en Edge).',
        'Activa el Modo de desarrollador.',
        'Haz clic en Cargar descomprimida y elige la carpeta de la extensión.',
        'Abre o recarga tu partida de Roll20. El panel aparece junto al chat.',
      ],
      firefox:
        'En Firefox, abre about:debugging#/runtime/this-firefox, haz clic en Load Temporary Add-on (cargar complemento temporal) y elige el archivo manifest.json de la carpeta de la extensión. Dura hasta que se cierra Firefox.',
      mod: 'Este Mod es opcional: la extensión funciona sin él. Instálalo para tener las tarjetas de prueba y esta guía, y para que otros Mods puedan marcar sus tarjetas mediante su API.',
    },
    using: {
      heading: 'Usar el panel',
      points: [
        'Cada uno instala la extensión para sí mismo: el DJ y cada jugador solo ven las tarjetas que se les susurran.',
        'El panel sigue el tema claro u oscuro de Roll20, o puedes fijar uno de ellos en los ajustes (⚙).',
        'En los ajustes, elige una ventana flotante o un panel lateral izquierdo. Arrastra la ventana flotante por su barra de título y cambia su tamaño desde la esquina. El panel lateral izquierdo se sitúa en el borde izquierdo de la pantalla y desplaza la barra de herramientas de Roll20 hacia la derecha.',
        '⧉ abre el panel en su propia ventana, por ejemplo en un segundo monitor. Cierra esa ventana o vuelve a hacer clic en ⧉ para recuperar el panel.',
        'El menú desplegable de la parte superior muestra las tarjetas de todos los Mods o solo las de los Mods que marques.',
        'Los botones del panel funcionan igual que en el chat: un clic ejecuta el comando del Mod como si fueras tú.',
        '× en una tarjeta la descarta; × en el encabezado de un Mod vacía ese Mod. – contrae la ventana flotante a su barra de título; « contrae el panel lateral izquierdo a una franja estrecha. Las tarjetas nuevas se cuentan mientras está contraído.',
        '"Move cards from any Mod", en los ajustes (⚙), está activado de inicio: todas las tarjetas que susurra un Mod pasan al panel, incluso de Mods que no marcan sus tarjetas. Debajo, indica los remitentes cuyas tarjetas deben moverse siempre y los remitentes cuyas tarjetas no deben moverse nunca.',
        'Desmarca "Move Mod cards out of chat" para devolver todas las tarjetas al chat de una vez, por ejemplo si el soporte de Roll20 te pide que desactives las extensiones.',
        'Tras recargar, el panel se reconstruye a partir del historial del chat. Las tarjetas enviadas con noarchive no están en ese historial, así que desaparecen, igual que del chat.',
      ],
    },
    testing: {
      heading: 'Tarjetas de prueba',
      intro:
        'Escribe !modpanel test o haz clic en Tarjetas de prueba en el menú. Las tarjetas se susurran a quien las pida (también a los jugadores, si el DJ lo permite):',
      points: [
        'Asistente: tres pasos que comparten una clave, así que el panel solo muestra el paso actual. Cancelar lo termina.',
        'Estado: una tarjeta con clave que Actualizar sustituye en su sitio.',
        'Nota: las notas no tienen clave, así que se apilan.',
        'Susurros simples: dos susurros sin marcador de un segundo remitente, para probar el ajuste de cualquier Mod y las listas de remitentes.',
        'Mensaje público: enviado a todos, así que siempre se queda en el chat.',
      ],
    },
    authors: {
      heading: 'Para autores de Mods',
      intro:
        'Para enviar una tarjeta al panel, pon un span marcador oculto en cualquier parte de la tarjeta:',
      points: [
        'mod agrupa tus tarjetas en el panel. Usa solo letras, dígitos, - y _.',
        'key es opcional. Una tarjeta nueva con el mismo mod y key sustituye a la anterior, así que un asistente solo muestra su paso actual. Las tarjetas sin key se apilan.',
        'title es opcional y se muestra en la cabecera de la tarjeta. No puede contener |.',
        'Sin la extensión el span es invisible, porque Roll20 conserva los spans con display:none, así que el chat muestra la tarjeta como siempre.',
        'Nunca pongas corchetes dobles (una tirada en línea) en el HTML de la tarjeta: Roll20 los tira, y uno mal formado puede bloquear el sandbox de la API.',
        'Un par de asteriscos pone el texto en cursiva en el chat. Envía &#42; para un asterisco literal.',
      ],
      apiIntro:
        'Con ModPanel instalado, usa ModPanel.tag(mod, key, title). Limpia mod y key, quita | del title, lo escapa y devuelve el span:',
      fallbackIntro:
        'Para que tu Mod funcione también sin ModPanel, copia en él esta función auxiliar. Sin ModPanel escribe el span por sí misma, así que respeta las reglas de arriba en los valores:',
    },
    privacy: {
      heading: 'Privacidad',
      body: 'No pongas secretos en las tarjetas. Una tarjeta en el panel no es más privada que un susurro en el chat.',
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Los jugadores solo pueden usar las tarjetas de prueba, y solo cuando el DJ lo permite. Todos los demás comandos son para el DJ.',
      colCommand: 'Comando',
      colDesc: 'Qué hace',
    },
    settings: {
      heading: 'Ajustes',
      intro: 'Cámbialos con !modpanel set o en la página del Mod en la pantalla API Scripts.',
      colKey: 'Ajuste',
      colName: 'Nombre',
      colDesc: 'Qué hace',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Las tarjetas y este folleto están disponibles en 24 idiomas.',
      switch: 'Haz clic en un código para cambiar a ese idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nombre nativo',
    },
    credits: {
      heading: 'Créditos',
      maintainer: 'Escrito por',
    },
    footer: 'Escribe !modpanel para abrir el menú.',
  },
};

export default TRANSLATION;
