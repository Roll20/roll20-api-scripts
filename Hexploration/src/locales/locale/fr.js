const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** est prêt. Dessinez des formes sur la zone à cacher, sélectionnez-les et cliquez sur Remplir. Le document « {deck} » contient un bouton pour chaque commande.',
  },
  ready: {
    body: '**Hexploration {version}** est prêt.',
    hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Paramètres.",
  },
  titles: {
    ready: 'Hexploration est prêt.',
    settings: "Paramètres d'Hexploration",
    languages: 'Choisir une langue',
    pageSettings: 'Paramètres de page : {page}',
    status: "État d'Hexploration : {page}",
    help: "Commandes d'Hexploration",
    confirm: 'Veuillez confirmer',
  },
  discovery: {
    title: 'Lieu découvert',
  },
  menu: {
    draw: 'Dessiner',
    reveal: 'Révéler et cacher',
    locations: 'Lieux',
    tools: 'Outils',
    layerInUse: 'Les nouveaux hexagones sont dessinés sur le {layer}.',
    pageSettingsHelp:
      "Ces paramètres ne s'appliquent qu'à cette page. Les paramètres marqués ★ remplacent les paramètres globaux.",
  },
  buttons: {
    fill: 'Remplir',
    fillInverse: 'Remplir en inverse',
    undo: 'Annuler le remplissage',
    reveal: 'Révéler',
    conceal: 'Cacher',
    explore: 'Explorer',
    revealPage: 'Révéler la page',
    resetPage: 'Vider la page',
    mark: 'Marquer un lieu',
    unmark: 'Démarquer',
    name: "Nommer l'hexagone",
    place: 'Endroit caché',
    explorer: 'Explorateur',
    explorerOff: 'Plus explorateur',
    settings: 'Paramètres',
    pageSettings: 'Paramètres de page',
    status: 'État',
    rescan: 'Réanalyser',
    calibrate: 'Calibrer',
    calibrateReset: 'Annuler le calibrage',
    help: 'Aide',
    menu: 'Menu',
    clearOverrides: 'Effacer les exceptions',
    confirmReset: 'Oui, supprimer tous les hexagones',
    hideReady: 'Masquer au chargement',
    deck: 'Tableau de commandes',
  },
  prompts: {
    name: 'Nom du lieu (laissez vide pour effacer)',
    place: "Nom de l'endroit (laissez vide pour supprimer l'endroit)",
  },
  values: {
    on: 'Activé',
    off: 'Désactivé',
    none: 'Aucune',
    hexLayer: {
      auto: 'Auto (premier plan si disponible)',
      foreground: 'calque de premier plan',
      objects: 'calque des jetons',
    },
    revealBy: {
      players: 'Jetons de joueur',
      characters: 'Jetons de personnage',
      all: 'Tous les jetons',
    },
    revealMode: {
      clear: 'Effacer',
      glimpse: 'Aperçu',
    },
    announce: {
      all: 'Tout le monde',
      gm: 'MJ uniquement',
      off: 'Désactivé',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Remplir',
      fillInverse: 'Remplir en inverse',
      conceal: 'Cacher',
    },
  },
  settings: {
    language: {
      label: 'Langue',
      desc: 'Langue des menus, des messages et des documents.',
    },
    hexLayer: {
      label: 'Calque des hexagones',
      desc: 'Calque sur lequel les nouveaux hexagones sont dessinés. Auto essaie le calque de premier plan (au-dessus des jetons) et se rabat sur le calque des jetons si la partie ne le prend pas en charge.',
    },
    fillColor: {
      label: 'Couleur de remplissage',
      desc: 'Couleur des nouveaux hexagones. Utilisez rgba() pour des hexagones translucides, par exemple rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Couleur de bordure',
      desc: 'Couleur du contour des nouveaux hexagones.',
    },
    labelColor: {
      label: 'Couleur des étiquettes',
      desc: 'Couleur des étiquettes de nom, visibles du MJ seul, sur les hexagones nommés.',
    },
    glimpseColor: {
      label: "Couleur d'aperçu",
      desc: 'Couleur que prennent les hexagones en mode de révélation Aperçu. Utilisez une couleur rgba() translucide.',
    },
    strokeWidth: {
      label: 'Épaisseur de bordure',
      desc: 'Épaisseur du contour des nouveaux hexagones, en pixels (0 à 20).',
    },
    maxDistance: {
      label: 'Distance de révélation',
      desc: "Enregistrée dans les hexagones au moment du remplissage : réglez-la donc avant de remplir, car la modifier ensuite n'a aucun effet sur les hexagones déjà sur la carte. Un jeton doit se trouver à ce nombre d'hexagones au plus pour les révéler, quelle que soit sa portée de vue ; à 0, ils ne sont révélés que lorsqu'on y entre. Pratique pour les montagnes ou les forêts. Laissez vide pour aucune limite.",
    },
    revealDistance: {
      label: 'Distance de vue',
      desc: "Nombre d'hexagones révélés autour d'un jeton qui se déplace (0 à 20). À 0, seuls les hexagones traversés par le jeton sont révélés.",
    },
    lineOfSight: {
      label: 'Ligne de vue',
      desc: "Activée, les hexagones qui restent couverts (des montagnes remplies avec une Distance de révélation, par exemple) cachent les hexagones situés derrière eux. N'a d'effet qu'avec une Distance de vue de 2 ou plus.",
    },
    revealPath: {
      label: 'Révéler le long du trajet',
      desc: "Activée, chaque hexagone traversé par un jeton pendant qu'on le fait glisser (points de passage compris) est révélé, et pas seulement celui où il s'arrête.",
    },
    revealBy: {
      label: 'Jetons révélateurs',
      desc: 'Jetons du calque des jetons qui révèlent les hexagones : ceux contrôlés par un joueur, ceux qui représentent un personnage, ou tous les jetons.',
    },
    revealMode: {
      label: 'Mode de révélation',
      desc: 'Effacer supprime les hexagones à portée de vue. Aperçu les rend plutôt translucides ; ils sont supprimés quand un jeton y entre.',
    },
    announce: {
      label: 'Annoncer les découvertes',
      desc: "Qui voit le message dans le chat lorsqu'un lieu nommé est découvert.",
    },
    pingDiscoveries: {
      label: 'Pinger les découvertes',
      desc: "Activée, la vue des joueurs est amenée par un ping sur un lieu nommé lorsqu'il est découvert.",
    },
    showReadyMessage: {
      label: 'Afficher le message « prêt » au chargement',
      desc: "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque démarrage du bac à sable de l'API.",
    },
    hideCoveredTokens: {
      label: 'Masquer les jetons couverts',
      desc: 'Roll20 dessine les noms, barres et auras au-dessus des hexagones. Activée, les jetons sous un hexagone couvert ont leur nom visible par les joueurs, leurs barres et leurs auras désactivés, puis réactivés quand ils sont découverts.',
    },
  },
  status: {
    engine: 'Moteur de jeu',
    grid: 'Grille',
    layer: 'Calque des hexagones',
    hexes: 'Hexagones',
    named: 'Hexagones nommés',
    icons: 'Jetons de lieu',
    areas: 'Lieux étendus',
    places: 'Endroits cachés',
    foundPlaces: 'Endroits trouvés',
    explorers: 'Jetons explorateurs',
    glimpsed: 'Hexagones en aperçu',
    pending: "Lieux en attente d'un remplissage",
    calibrated: 'Calibré',
    overrides: 'Exceptions de page',
    undo: 'Annulation possible',
  },
  messages: {
    filled:
      'Remplissage terminé. Hexagones dessinés : {created}. Style mis à jour : {restyled}. Lieux cachés : {icons}.',
    revealed: 'Hexagones révélés : {count}.',
    revealedPage: 'Tous les hexagones de la page sont révélés ({count}).',
    confirmReset:
      'Supprimer tous les hexagones de « {page} » ({count}) ? Les lieux cachés retournent sur leur propre calque. Annuler le remplissage ne pourra pas revenir en arrière.',
    resetPage: 'Hexagones supprimés de la page : {count}.',
    undone:
      'Dernier remplissage annulé. Hexagones supprimés : {removed}. Hexagones remis à leur ancien style : {restored}.',
    named: 'Hexagones nommés « {name} » : {count}.',
    unnamed: 'Noms effacés : {count}.',
    marked:
      'Lieux cachés dans des hexagones existants : {attached}. En attente du prochain remplissage qui les couvrira : {pending}.',
    unmarked: 'Jetons qui ne sont plus des lieux : {count}.',
    placed:
      'Endroits cachés nommés « {name} » : {count}. Leurs réticules sont sur le calque du MJ.',
    placesRemoved: 'Endroits cachés supprimés : {count}.',
    explorersSet: 'Jetons explorateurs : {count}. Hexagones révélés : {revealed}.',
    explorersCleared: 'Jetons qui ne sont plus explorateurs : {count}.',
    settingChanged: '{setting} réglé sur {value}.',
    rescanned:
      'Réanalyse terminée. Conservés : {kept}. Adoptés : {adopted}. Reclassés : {moved}. Manquants et oubliés : {dropped}. Étiquettes reliées à nouveau : {labels}. Jetons de lieu reliés à nouveau : {icons}.',
    calibrated:
      'Grille calibrée (pas de colonne {colStep}px, pas de ligne {rowStep}px). Réanalyse : conservés {kept}, reclassés {moved}, adoptés {adopted}.',
    calibrationReset:
      'Calibrage supprimé. Réanalyse : conservés {kept}, reclassés {moved}, adoptés {adopted}.',
    journalRebuilt: 'Les documents « {help} » et « {deck} » ont été recréés.',
    migrated:
      "Vos cartes hexagonales d'Hexploration 1.x ont été mises à niveau. Si cette partie a été copiée depuis une partie Legacy, lancez Réanalyser sur chaque page de carte hexagonale.",
    pruned:
      "Hexagones enregistrés qui n'existent plus et ont été oubliés : {dropped}. Si cette partie ou cette page a été copiée, lancez Réanalyser sur la page pour retrouver ses hexagones.",
  },
  warnings: {
    foregroundUnavailable:
      'Cette partie ne permet pas de dessiner sur le calque de premier plan : les hexagones ont donc été dessinés sur le calque des jetons.',
    someFailed:
      "Hexagones qui n'ont pas pu être dessinés : {count}. Les détails sont dans la console de l'API.",
  },
  errors: {
    noPage: 'Impossible de trouver la page sur laquelle travailler.',
    notHex: "Cette page n'utilise pas de grille hexagonale.",
    noPolygons: 'Sélectionnez une ou plusieurs formes dessinées à remplir.',
    emptyArea: "La zone sélectionnée ne contient aucun centre d'hexagone.",
    tooMany: "Cela créerait trop d'hexagones d'un coup ({count}).",
    nothingToConceal: 'Sélectionnez des formes dessinées ou des jetons à cacher.',
    nothingToReveal: 'Sélectionnez des hexagones, des formes dessinées ou des jetons à révéler.',
    noTokens: "Sélectionnez d'abord un ou plusieurs jetons.",
    noLocations: "Sélectionnez d'abord un ou plusieurs jetons ou épingles de carte.",
    noHexes:
      "Sélectionnez d'abord un ou plusieurs hexagones (ou des jetons posés sur des hexagones).",
    nothingToUndo: "Il n'y a aucun remplissage à annuler.",
    unknownCommand: 'Commande inconnue : {command}',
    unknownSetting: 'Paramètre inconnu : {key}',
    unknownPageSetting: 'Paramètres réglables par page : {keys}',
    invalidValue: "« {value} » n'est pas une valeur valide pour {key}.",
    calibrateNeedsTokens: "Sélectionnez un ou deux jetons aimantés au centre d'hexagones.",
    calibrateFailed: 'Ces jetons ne permettent pas de calibrer.',
    unexpected: 'Un problème est survenu : {message}',
  },
  hints: {
    noPage: 'Ouvrez la page sur laquelle vous voulez travailler, ou sélectionnez-y quelque chose.',
    notHex: 'Réglez la grille de la page sur Hex (V) ou Hex (H) dans les paramètres de la page.',
    noPolygons:
      'Dessinez un polygone, un rectangle, une ellipse ou une forme à main levée autour de la zone, sélectionnez-la, puis réessayez.',
    emptyArea: 'Dessinez une forme plus grande, ou vérifiez les réglages de la grille de la page.',
    tooMany: 'Remplissez une zone plus petite, ou découpez la zone en plusieurs formes.',
    noHexes:
      'Les hexagones sont sur le calque de premier plan ou sur celui des jetons ; passez sur ce calque pour les sélectionner.',
    unknownCommand: 'Tapez !hexploration help pour afficher la liste des commandes.',
    unknownSetting: 'Tapez !hexploration set pour voir tous les paramètres.',
    calibrateNeedsTokens:
      "Aimantez un jeton au centre d'un hexagone et sélectionnez-le. Pour corriger aussi la taille des hexagones, sélectionnez un second jeton aimanté sur un hexagone voisin de la même ligne (Hex V) ou de la même colonne (Hex H).",
    calibrateFailed:
      "Les deux jetons doivent être sur la même ligne (Hex V) ou la même colonne (Hex H), à au moins un hexagone l'un de l'autre.",
    unexpected: "Les détails sont dans le journal de la console de l'API.",
  },
  help: {
    menu: 'Afficher le menu.',
    fill: "Recouvrir d'hexagones les formes dessinées sélectionnées.",
    fillInverse: "Recouvrir toute la page sauf l'intérieur des formes sélectionnées.",
    undo: 'Annuler le dernier remplissage, remplissage inverse ou masquage, et restaurer les formes utilisées.',
    reveal:
      'Révéler les hexagones sélectionnés, ainsi que les hexagones sous les formes et jetons sélectionnés.',
    revealPage: 'Révéler tous les hexagones de la page, sans annonce.',
    conceal: "Recouvrir à nouveau d'hexagones la zone sous les formes et jetons sélectionnés.",
    explore: "Révéler autour des jetons sélectionnés comme s'ils venaient d'y arriver.",
    resetPage: 'Supprimer tous les hexagones de la page (avec confirmation).',
    name: "Nommer les hexagones sélectionnés, ou ceux sous les jetons sélectionnés. Laissez le nom vide pour l'effacer.",
    mark: 'Transformer les jetons sélectionnés en lieux cachés.',
    unmark: 'Les jetons sélectionnés ne sont plus des lieux cachés.',
    place:
      'Faire des hexagones sélectionnés (ou de ceux sous les jetons ou épingles sélectionnés) des endroits cachés, signalés par un réticule sur le calque du MJ. Laissez le nom vide pour les supprimer.',
    explorer:
      "Permettre aux jetons sélectionnés de révéler des hexagones, quoi qu'ils représentent : maison, chariot, navire ou marqueur de groupe.",
    explorerOff: 'Les jetons sélectionnés ne sont plus explorateurs.',
    set: 'Modifier un paramètre, ou afficher tous les paramètres.',
    pageSet: 'Remplacer un paramètre de révélation sur la page actuelle uniquement.',
    pageClear: 'Supprimer les exceptions de la page actuelle.',
    rescan:
      'Reconstruire la liste des hexagones de la page, par exemple après avoir copié une page ou une partie.',
    calibrate:
      "Aligner la grille d'hexagones sur un ou deux jetons sélectionnés, aimantés au centre d'hexagones.",
    calibrateReset: 'Supprimer le calibrage de la page actuelle.',
    status: "Afficher ce qu'Hexploration sait de la page actuelle.",
    journal: 'Recréer les documents Aide et Tableau de commandes.',
    help: 'Afficher cette liste.',
    handout: 'Les instructions complètes sont dans le document « {name} ».',
  },
  deck: {
    drawDesc:
      "Dessinez des formes autour d'une zone, sélectionnez-les, puis remplissez. Annuler le remplissage défait le dernier remplissage.",
    revealDesc:
      "Sélectionnez des hexagones, des formes ou des jetons pour les révéler ou les recouvrir. Explorer révèle les alentours des jetons sélectionnés comme s'ils venaient de s'y déplacer.",
    placesDesc:
      'Sélectionnez des jetons ou des épingles pour les cacher comme lieux ; des hexagones pour un endroit caché avec un réticule du MJ ; un jeton de maison ou de navire pour en faire un explorateur.',
    toolsDesc:
      'Paramètres, exceptions de page, état, réanalyse des pages copiées et calibrage de la grille.',
    footer: 'Les instructions complètes sont dans le document « {help} ».',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Exploration hexagone par hexagone pour Roll20',
    footer: 'Le document « {deck} » offre toutes les commandes en un clic.',
    overview: {
      heading: "Vue d'ensemble",
      body: "Hexploration recouvre une carte hexagonale d'hexagones opaques. À mesure que le groupe avance, les hexagones qu'il traverse (et, si vous le voulez, ceux qui l'entourent) disparaissent : la carte se découvre ainsi hexagone par hexagone. Vous pouvez cacher des lieux sous les hexagones ; ils sont annoncés quand on les trouve. Hexploration fonctionne dans les parties Jumpgate comme Legacy, sur des grilles Hex (V) et Hex (H) de toutes tailles.",
      demo: 'Voir une courte démo (de la version 1)',
    },
    quickStart: {
      heading: 'Démarrage rapide',
      steps: [
        'Ouvrez une page dont la grille est réglée sur Hex (V) ou Hex (H).',
        'Dessinez une ou plusieurs formes (polygone, rectangle, ellipse ou main levée) autour de la zone à cacher.',
        'Sélectionnez les formes et cliquez sur Remplir dans le Tableau de commandes (ou tapez !hexploration fill). Les formes sont remplacées par des hexagones.',
        "Facultatif : avant de remplir, sélectionnez les jetons des lieux importants et cliquez sur Marquer un lieu. Ils sont cachés sous les hexagones et annoncés lorsqu'ils sont découverts.",
        "Déplacez un jeton de joueur. Chaque hexagone qu'il traverse, ainsi que les hexagones à sa Distance de vue, est révélé.",
      ],
    },
    commands: {
      heading: 'Commandes',
      intro:
        'Seuls les MJ peuvent utiliser ces commandes. La plupart agissent sur les objets sélectionnés ; les autres, sur la page que vous regardez.',
      mods: "D'autres mods, comme ScriptCards, peuvent aussi envoyer ces commandes. Leurs réponses sont chuchotées au MJ.",
      colCommand: 'Commande',
      colDesc: 'Effet',
    },
    revealing: {
      heading: 'Fonctionnement de la révélation',
      points: [
        'Seuls les jetons du calque des jetons révèlent des hexagones. Lesquels comptent dépend de Jetons révélateurs : par défaut les jetons de joueur, pour que le MJ puisse déplacer des monstres sans découvrir la carte.',
        "Un jeton révèle chaque hexagone qu'il couvre (les grands jetons en couvrent plusieurs) et, si Révéler le long du trajet est activé, chaque hexagone du trajet le long duquel on l'a fait glisser, points de passage compris.",
        "La Distance de vue révèle les hexagones autour de chacun de ces hexagones, les plus proches d'abord. Si Ligne de vue est activée, un hexagone n'est pas révélé tant qu'un hexagone couvert se trouve entre lui et le jeton. Comme les hexagones proches sont en général révélés en premier, Ligne de vue ne change rien en terrain dégagé : elle ne compte qu'avec une Distance de vue de 2 ou plus et des hexagones qui restent couverts, comme un relief rempli avec une Distance de révélation.",
        "La Distance de révélation est enregistrée dans chaque hexagone au moment du remplissage : réglez-la donc avant de remplir, car la modifier ensuite n'a aucun effet sur les hexagones déjà sur la carte. Un jeton doit se trouver à ce nombre d'hexagones au plus pour les révéler, quelle que soit sa portée de vue, et à 0 ils ne sont révélés que lorsqu'on y entre. Pour une chaîne de montagnes : réglez la Distance de révélation sur 0, remplissez les montagnes, remettez-la à vide, puis remplissez les terres au-delà. Avec une Distance de vue de 3 et Ligne de vue activée, le groupe voit le terrain dégagé autour de lui, mais ni les montagnes ni ce qui se trouve derrière. Chaque hexagone de montagne n'est révélé que lorsqu'un jeton y entre.",
        'En mode Aperçu, les hexagones à portée de vue deviennent translucides au lieu de disparaître, et sont supprimés quand un jeton y entre. Les hexagones en aperçu ne bloquent pas la Ligne de vue.',
        "Roll20 dessine les noms, barres et auras des jetons au-dessus des hexagones. Si Masquer les jetons couverts est activé, un jeton sous un hexagone couvert a son nom visible par les joueurs, ses barres et ses auras désactivés jusqu'à ce qu'il soit découvert, pour que les monstres cachés ne se trahissent pas. Si vous en réactivez un pendant que le jeton est couvert, il reste masqué et ne s'affichera qu'une fois le jeton découvert.",
        "L'API ne signale pas les déplacements faits par d'autres mods. Ceux de TokenMod sont pris en compte automatiquement ; pour les autres mods, sélectionnez les jetons et cliquez sur Explorer, ou appelez Hexploration.revealAround(token) depuis votre propre mod.",
      ],
    },
    locations: {
      heading: 'Hexagones nommés et lieux',
      points: [
        'Marquer un lieu transforme les jetons sélectionnés en lieux cachés. Un jeton déjà sous un hexagone est caché tout de suite ; sinon, il le sera par le prochain remplissage qui le recouvre.',
        "Les jetons portant le marqueur d'état tour blanche sont aussi traités comme des lieux lors du remplissage, comme dans la version 1.",
        'Les jetons de lieu cachés sont déplacés sur le calque du MJ. Quand leur hexagone est révélé, ils retournent sur leur propre calque (jetons ou carte) avec leur nom affiché, et leur découverte est annoncée.',
        "Nommer l'hexagone donne un nom à un hexagone sans passer par un jeton. Le MJ voit ce nom sous forme d'étiquette sur le calque du MJ, et il est annoncé quand l'hexagone est révélé. Jumpgate dessine le calque du MJ sous le calque de premier plan : dans Jumpgate, les étiquettes ne sont donc visibles que si Calque des hexagones est réglé sur le calque des jetons.",
        "Annoncer les découvertes détermine qui voit l'annonce : tout le monde, le MJ seul ou personne. Pinger les découvertes amène en plus la vue des joueurs sur le lieu.",
      ],
    },
    places: {
      heading: 'Épingles, lieux étendus, endroits cachés et explorateurs',
      points: [
        "Marquer un lieu fonctionne aussi avec les épingles de carte. Tant que son hexagone est couvert, l'épingle n'est visible que du MJ ; quand l'hexagone est révélé, l'épingle réapparaît et son titre est annoncé.",
        'Un jeton de lieu qui couvre plusieurs hexagones est un lieu étendu, comme un village ou une forêt. Il est caché sous tous ces hexagones, et en révéler un seul découvre toute la zone.',
        'Endroit caché nomme les hexagones sélectionnés et dessine un réticule rouge sur chacun, sur le calque du MJ, pour que vous voyiez où se trouvent les endroits cachés. Quand un endroit est trouvé, il est annoncé, et son réticule devient gris et reste visible pour le MJ. Endroit caché avec un nom vide supprime les endroits, trouvés ou non. Comme les étiquettes de nom, dans Jumpgate les réticules ne se voient au-dessus des hexagones couverts que si Calque des hexagones est réglé sur le calque des jetons.',
        "Explorateur permet aux jetons sélectionnés de révéler des hexagones, quoi qu'ils représentent et qui que soit leur contrôleur : une maison, un chariot, un navire ou un marqueur de groupe peut ainsi explorer à la place d'un jeton de personnage. Les explorateurs peuvent être sur le calque des jetons ou sur le calque de la carte.",
      ],
    },
    settings: {
      heading: 'Paramètres',
      intro:
        'Modifiez les paramètres avec !hexploration set (ou le bouton Paramètres). Calque des hexagones, Jetons révélateurs et Langue se règlent aussi sur la page des paramètres du mod.',
      colKey: 'Clé',
      colName: 'Paramètre',
      colDesc: 'Description',
      perPage: '(Réglable par page.)',
    },
    jumpgate: {
      heading: 'Jumpgate et Legacy',
      points: [
        "Hexploration détecte le moteur utilisé par la partie et dessine le type de forme correspondant. Les formes dessinées dans l'un ou l'autre éditeur peuvent être remplies.",
        "Avec Calque des hexagones réglé sur Auto, les hexagones sont dessinés sur le calque de premier plan, au-dessus des jetons, pour que les joueurs ne voient pas ce qu'il y a dessous. Si le calque de premier plan n'est pas disponible, c'est le calque des jetons qui est utilisé.",
        "Jumpgate dessine des hexagones mathématiquement réguliers, de forme légèrement différente de ceux de Legacy. Si les hexagones ne s'alignent pas sur la grille d'une page, aimantez un jeton au centre d'un hexagone, sélectionnez-le et cliquez sur Calibrer. Sélectionnez deux jetons dans des hexagones voisins d'une même ligne (Hex V) ou colonne (Hex H) pour corriger aussi la taille des hexagones.",
        'Quand une page ou une partie est copiée, ses hexagones reçoivent de nouveaux identifiants. Lancez Réanalyser sur la page pour les retrouver, avec leurs étiquettes de nom et leurs jetons de lieu.',
      ],
    },
    upgrading: {
      heading: 'Passer de la version 1',
      points: [
        "La version 2 n'a plus besoin de PathMath, MatrixMath, Vector Math ni HTML Builder. Vous pouvez les retirer, sauf si un autre mod les utilise.",
        'Les cartes hexagonales, noms, jetons de lieu et paramètres existants sont mis à niveau automatiquement au premier démarrage.',
        'Les commandes de la version 1, y compris la macro Hexploration_menu, fonctionnent toujours.',
        'En version 1, tout jeton représentant un personnage révélait des hexagones. Réglez Jetons révélateurs sur Jetons de personnage pour garder ce comportement.',
      ],
      colV1: 'Commande version 1',
      colV2: 'Commande version 2',
    },
    troubleshooting: {
      heading: 'Dépannage',
      points: [
        'Rien ne se passe quand un jeton se déplace : vérifiez que le jeton est sur le calque des jetons et correspond à Jetons révélateurs, et que la page contient des hexagones (!hexploration status).',
        'Les hexagones sont décalés par rapport à la grille : utilisez Calibrer, puis vérifiez avec un jeton sur quelques hexagones répartis sur la carte.',
        "Les hexagones ne se révèlent plus après la copie d'une page ou d'une partie : lancez Réanalyser sur la page.",
        "Remplir indique que la zone ne contient aucun centre d'hexagone : la forme doit contenir le centre d'au moins un hexagone.",
        "Pour tout le reste, consultez le journal de la console de l'API et joignez ses messages quand vous demandez de l'aide.",
      ],
    },
    languages: {
      heading: 'Langues',
      body: 'Choisissez une langue avec !hexploration set language. Langues disponibles :',
      switch: 'Cliquez sur un code pour passer à cette langue.',
      colLanguage: 'Langue',
      colNative: "Nom d'origine",
      colCode: 'Code',
    },
    credits: {
      heading: 'Crédits',
      original: 'Mod original de',
      maintainer: 'Version 2 maintenue par',
      marketplace: "Les packs graphiques d'Ada sur le Marketplace Roll20",
      support:
        "Si vous trouvez un bug ou avez une idée, écrivez sur le forum des mods Roll20 ou ouvrez un ticket sur GitHub, en joignant les messages du journal de la console de l'API.",
    },
  },
};

export default TRANSLATION;
