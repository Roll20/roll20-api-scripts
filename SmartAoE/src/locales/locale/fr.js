// French text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Paramètres SmartAoE',
    spells: 'Modèles de sorts',
    spell: '{name}',
    macro: 'Macro des modèles de sorts',
    evasion: 'Esquive totale',
    removed: 'Jetons à 0 PV',
  },
  welcome: {
    body: '**SmartAoE {version}** est prêt. Sélectionnez le jeton d’un lanceur de sorts et choisissez un modèle de sort, ou ouvrez le document d’aide pour voir toutes les options.',
  },
  ready: {
    body: '**SmartAoE {version}** est prêt.',
    hint: 'Pour voir une courte carte de démarrage à chaque lancement du bac à sable API, activez « {setting} » dans les paramètres.',
  },
  buttons: {
    menu: 'Menu',
    help: 'Aide',
    settings: 'Paramètres',
    hideReady: 'Masquer au chargement',
    spells: 'Modèles de sorts',
    generator: 'Menu des formes',
    macro: 'Créer la macro',
    clearCache: 'Oublier les liens de zone',
    allBooks: 'Tous les livres',
    rules2014: 'Liste 2014',
    rules2024: 'Liste 2024',
    applyAll: 'Tout appliquer',
    apply: 'Appliquer',
    undo: 'Annuler',
    undoAll: 'Tout annuler',
    delete: 'Supprimer',
    deleteAll: 'Tout supprimer',
    bringBack: 'Remettre',
    bringAllBack: 'Tout remettre',
    evasion: 'Esquive totale',
    giveBackSlot: 'Rendre l’emplacement',
    giveBack: 'Rendre',
  },
  values: {
    on: 'Activé',
    off: 'Désactivé',
    none: 'Aucun',
  },
  menu: {
    body: 'Sélectionnez d’abord le jeton du lanceur de sorts, puis choisissez quoi dessiner.',
    tools: 'Outils',
    clearConfirm: 'Tapez YES pour oublier tous les liens de zone d’effet',
  },
  shapesMenu: {
    body: 'Sélectionnez d’abord le jeton du lanceur de sorts, puis choisissez une forme et une taille.',
    atRange: 'À distance',
    fromCaster: 'Depuis le lanceur',
    square: 'Carré / cube',
    circle: 'Cercle / sphère',
    pfCircle: 'Cercle / sphère PF',
    line: 'Ligne',
    cone: 'Cône (demande l’angle)',
    cone5e: 'Cône 5e',
    conePF: 'Cône PF',
    variable: 'Variable',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: 'Langue',
      desc: 'Langue des menus, des messages, des cartes de chat et du document d’aide.',
    },
    spellRules: {
      label: 'Règles des sorts',
      desc: 'Le Manuel des joueurs suivi par les modèles de sorts : la liste des sorts, les tailles qui ont changé et la règle de la grille (2024 : une case compte si au moins la moitié est couverte ; 2014 : cette règle pour les zones circulaires seulement).',
      options: {
        2014: 'Règles 2014',
        2024: 'Règles 2024',
      },
    },
    spellSlots: {
      label: 'Emplacements de sorts',
      desc: 'Demande quel emplacement de sort dépenser quand un sort est choisi dans le menu des modèles, et le coche sur la fiche du lanceur (fiches D&D 5e). « Aucun emplacement » ne dépense rien. Une commande tapée ne dépense un emplacement qu’avec --slot.',
    },
    showReadyMessage: {
      label: 'Afficher le message de démarrage au chargement',
      desc: 'Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque lancement du bac à sable API.',
    },
    controlTokColor: {
      label: 'Couleur du jeton de contrôle',
      desc: 'Couleur du jeton de contrôle de SmartAoE (le réticule), pour qu’il ressorte sur vos cartes et vos zones. « Par défaut » garde l’image du personnage AoEControlToken.',
      options: {
        default: 'Par défaut',
        red: 'Rouge',
        blue: 'Bleu',
        cyan: 'Cyan',
        green: 'Vert',
        yellow: 'Jaune',
        orange: 'Orange',
        purple: 'Violet',
        pink: 'Rose',
        white: 'Blanc',
        black: 'Noir',
      },
    },
    aoeLayer: {
      label: 'Calque de la zone',
      desc: 'Calque sur lequel les zones sont dessinées. Automatique correspond au calque de la carte dans les parties Jumpgate, pour que les cases ne couvrent pas les jetons, et au calque des jetons dans les parties Legacy. Premier plan (Jumpgate seulement) est au-dessus des jetons. Roll20 l’estompe pour quiconque a son propre jeton en dessous.',
      options: {
        auto: 'Automatique',
        map: 'Carte',
        tokens: 'Jetons',
        foreground: 'Premier plan',
      },
    },
    resultsTo: {
      label: 'Destinataires des résultats',
      desc: 'Qui voit la carte de résultats, avec ses sauvegardes, ses dégâts et ses boutons Appliquer. Choisissez « Le MJ seulement » pour tout cacher aux joueurs ; ils ne peuvent pas non plus utiliser ses boutons. --whisperAll permet de choisir pour une seule zone.',
      options: {
        everyone: 'Tout le monde',
        caster: 'Le joueur du lanceur',
        gm: 'Le MJ seulement',
      },
    },
    damageTo: {
      label: 'Appliquer les dégâts à',
      desc: 'À qui appartiennent les points de vie que modifient Tout appliquer et --autoApply, pour les dégâts comme pour les soins. Avec « Les PNJ seulement », les personnages joueurs lancent toujours leurs jets de sauvegarde et reçoivent leurs marqueurs, mais leurs dégâts attendent leur propre bouton Appliquer, pour que les joueurs puissent les retirer eux-mêmes. --damageTo permet de choisir pour une seule zone.',
      options: {
        everyone: 'Tout le monde',
        npcs: 'Les PNJ seulement',
      },
    },
    useTokenMod: {
      label: 'Dégâts via TokenMod',
      desc: 'Applique les dégâts, les soins et les marqueurs avec une commande !token-mod, pour que les Mods qui n’écoutent que TokenMod les voient, comme un déclencheur change:graphic de ScriptCards. Nécessite le Mod TokenMod. Laissez désactivé si vous n’en avez pas besoin.',
    },
    defaultParameters: {
      label: 'Paramètres par défaut',
      hint: 'tapez none pour effacer',
      desc: 'Paramètres ajoutés à chaque modèle de sort et à chaque bouton du menu des formes, par exemple --aoeLayer|map. Ils remplacent ceux du modèle ; les paramètres que vous tapez dans une commande les remplacent.',
    },
  },
  spells: {
    intro:
      'Sélectionnez le jeton du lanceur de sorts, puis cliquez sur un sort. Les sorts marqués ⟳ durent : déclenchez-les pour une créature avec Trigger-Target.',
    listFor: 'Affichage : {list}.',
    lists: {
      2014: 'Manuel des joueurs 2014 et Tasha',
      2024: 'Manuel des joueurs 2024 et Tasha',
      all: 'tous les livres',
    },
    extra:
      'Ajoutez un jet de sauvegarde, des dégâts et des marqueurs en mettant des --parameters après le nom, par exemple : {example}',
    unknown:
      'Il n’existe aucun modèle de sort appelé « {name} ». Ouvrez le menu des modèles de sorts pour voir la liste.',
    macroMade:
      'La macro {macro} est prête : elle ouvre le menu des modèles de sorts. Cochez "In Bar" sur la macro pour l’afficher.',
    macroUpdated: 'La macro {macro} a été mise à jour.',
    shapes: {
      sphere: 'rayon de {size} ft',
      cube: 'cube de {size} ft',
      cone: 'cône de {size} ft',
      line: 'ligne de {size} ft',
      wideLine: 'ligne de {size} ft, {width} ft de large',
      emanation: '{size} ft autour du lanceur',
    },
    books: {
      2014: 'MdJ 2014',
      2024: 'MdJ 2024',
      tce: 'Tasha',
    },
  },
  slots: {
    question: 'Emplacement de sort pour {name}',
    level: 'Niveau {level}',
    slots: 'Emplacements de niveau {level}',
    none: 'Aucun emplacement',
  },
  evasion: {
    evasion: 'Esquive totale',
    improved: 'Esquive extraordinaire',
    none: 'Aucune',
    follow: 'Comme le personnage',
    blocked: '{name} indisponible : {condition}',
    select: 'Sélectionnez un ou plusieurs jetons et relancez cette commande pour régler leur Esquive totale.',
    has: '{name} : {value}',
    fromToken: '{name} : {value} (ce jeton)',
    fromCharacter: '{name} : {value} (son personnage)',
    fromMarker: '{name} : {value} (son marqueur)',
    character: 'Tous les jetons du personnage',
    token: 'Seulement les jetons sélectionnés',
    marker: 'Marqueurs de jeton',
    markerNote: 'Un jeton qui porte l’un de ces marqueurs a l’Esquive totale tant que le marqueur est présent.',
    markerQuery: 'Nom du marqueur de jeton',
    markerClear: 'Oublier {marker}',
    rules:
      'Elle compte pour les sauvegardes de Dextérité (D&D 5e) et de Réflexes (Pathfinder 1e) contre une zone d’effet qui inflige la moitié des dégâts en cas de réussite.',
    noMarker: 'Il n’y a aucun marqueur de jeton appelé « {marker} » dans cette partie.',
    badCommand: 'Utilisez les boutons de la carte Esquive totale pour choisir qui en bénéficie.',
  },
  removed: {
    body: 'Ces jetons sont tombés à 0 PV. Ils sont maintenant à l’arrière du calque de la carte, et rien n’est supprimé tant que vous n’avez pas choisi.',
    all: 'Tous',
    unnamed: 'Jeton sans nom',
    none: 'Aucun jeton n’attend d’être supprimé.',
    notWaiting: 'Ces jetons ne sont plus en attente : ils ont déjà été supprimés ou remis en place.',
    deleted: 'Supprimés : {names}',
    restored: 'Remis en place : {names}',
  },
  messages: {
    noForeground:
      'Seules les parties Jumpgate ont un calque de premier plan : les zones sont donc dessinées sur le calque de la carte.',
    helpLink: 'Ouvrir le document d’aide de SmartAoE',
    helpMissing: 'Impossible de créer le document d’aide ; voir la console API.',
    cacheCleared:
      'Le cache de SmartAoE a été vidé et toutes les zones d’effet ont été déliées. Les zones encore sur la carte doivent être supprimées à la main.',
    characterMade:
      'SmartAoE a créé le personnage {name} (un jeton par défaut et des capacités) pour servir de jeton de contrôle.',
    macroMade:
      'SmartAoE a créé la macro de collection {name}. Vous pouvez réduire ses options pour les adapter à votre système de jeu.',
    macroFailed: 'SmartAoE n’a pas pu créer la macro de collection {name}.',
    damageApplied: '{amount} dégâts appliqués à {name}',
    healed: '{name} soigné de {amount}',
    healedMax: '{name} soigné de {amount} (au maximum)',
    undone: 'Annulé pour {name}',
    tokenGone: '{name} n’est plus sur la carte',
    alreadyApplied: 'C’est déjà appliqué. Utilisez d’abord Annuler pour l’appliquer de nouveau.',
    nothingToUndo: 'Il n’y a plus rien à annuler ici.',
    damageSet: '{name} : {amount} dégâts, prêts à être appliqués',
    heldDamage: '{name} : {amount} dégâts, non appliqués (personnage joueur)',
    heldHealing: '{name} : {amount} points de soins, non appliqués (personnage joueur)',
    leftOut: '{name} est exclu de Tout appliquer',
    resourceSpentUp: '{alias} : {cost} utilisé(s). Désormais {value} sur {limit} utilisé(s).',
    resourceSpentDown: '{alias} réduit de {cost}. Valeur actuelle = {value}',
    notTriggered: '{alias} : {cost} dépensé pour une zone retirée avant d’être déclenchée.',
    gaveBack: '{alias} : {cost} rendu.',
    nothingToGiveBack: '{alias} : rien à rendre, car plus aucun n’est dépensé.',
    coneWidth: 'Impossible de déterminer la largeur du cône : un cône de 90° est utilisé.',
    coneFloat:
      'Un cône part du lanceur et ne peut pas être flottant : un cône de 90° est utilisé. Pour un cône D&D 5e, utilisez --aoeType|5econe.',
    playerColour: 'Impossible d’utiliser la couleur du joueur pour {key} : la couleur par défaut est utilisée.',
    gridlessUnits:
      'Unités « u » sur une carte sans grille : le rayon est calculé en pixels et sera sans doute bien plus petit que prévu.',
    moveFirst: 'Déplacez le jeton de contrôle pour tracer la zone avant de la déclencher.',
  },
  errors: {
    gmOnly: 'Seul le MJ peut faire cela.',
    badSetting: '« {value} » n’est pas une valeur du paramètre {key}.',
    badSettingHint: 'Ouvrez les paramètres et choisissez une valeur dans la liste.',
    casterOnly: 'Seuls le MJ et le joueur qui a lancé cette zone d’effet peuvent faire cela.',
    cardGone:
      'Cette carte est trop ancienne pour être utilisée. SmartAoE garde les résultats des {count} dernières cartes.',
    undoFirst: 'Les dégâts de {name} ont déjà été appliqués. Annulez-les avant de les modifier.',
    damageNumber:
      '« {value} » n’est pas un nombre entier. Tapez les dégâts, un nombre négatif pour soigner, ou x pour exclure la cible.',
    defaultRolls:
      'Les paramètres par défaut ne peuvent pas contenir de jets en ligne, car ceux-ci ne seraient lancés qu’une seule fois. Écrivez le jet <<8d6>> au lieu de [[8d6]].',
    noShape: 'Ce n’est pas une forme. Choisissez-en une dans le menu des formes.',
    imageShape:
      'Seuls les cercles et les carrés peuvent afficher une image. Omettez --aoeImage pour les autres formes.',
    imageSource:
      'Roll20 ne peut pas utiliser cette image. --aoeImage a besoin de l’adresse d’une image de votre bibliothèque Roll20, qui commence par https://files.d20.io/images/.',
    saveType: 'Valeur de --saveType inconnue. Utilisez dex, ref ou other.',
    selectToken: 'Sélectionnez un jeton ou donnez un id de jeton pour continuer.',
    selectCaster: 'Sélectionnez le jeton du lanceur de sorts, ou donnez son id avec --selectedID.',
    selectTokenToPing: 'Sélectionnez un jeton, ou donnez son id, pour le signaler.',
    selectTokenToRotate: 'Sélectionnez un jeton pour continuer.',
    selectControlToken: 'Sélectionnez un jeton de contrôle de zone (ou son lanceur) à déclencher, ou donnez son id.',
    notAnAoE:
      'Ce jeton ne fait partie d’aucune zone SmartAoE. Sélectionnez un jeton de contrôle de zone (ou son lanceur).',
    noToken: 'Il n’y a aucun jeton avec l’id {id}.',
    noTokenMaybeDeleted: 'Il n’y a aucun jeton avec l’id {id}. Il a peut-être été supprimé, ou l’id est erroné.',
    apiNeedsIds: 'Quand SmartAoE est appelé par un autre Mod, celui-ci doit passer --selectedID et --playerID.',
    apiNoPlayer:
      'La zone n’a pas été créée : aucun joueur n’a l’id « {id} » qu’un autre Mod a donné comme --playerID. Le {sample} de CRL est vide quand le jet a été fait par un Mod et non par un joueur.',
    alreadyPlaced: 'Ce bouton n’est plus disponible : la zone de ce jet a déjà été placée.',
    once: '--once a besoin d’un id nouveau à chaque jet, comme {sample} de CRL 2.4.0 ou version ultérieure.',
    noOrigin:
      'Impossible de trouver le lanceur à partir de --selectedID. Si un id de personnage a été passé, vérifiez sur quelle page se trouve le ruban des joueurs.',
    manyTokens: '{name} : il y a {count} jetons sur la page. Sélectionnez celui qui lance le sort, puis réessayez.',
    saveDC:
      '--dc est vide, égal à 0 ou n’est pas un nombre : impossible de lancer la sauvegarde. Écrivez un nombre, une somme comme 13+4, ou le nom d’une valeur de la fiche du lanceur, comme --dc|spell_save_dc.',
    saveDCSheet:
      'Impossible de lire un DD de sauvegarde pour {caster} : « {name} » est absent, vide ou égal à 0 sur sa fiche de personnage. Choisissez un lanceur qui a cette valeur, ou écrivez le DD sous forme de nombre.',
    resourceMissing: 'La ressource « {name} » est introuvable.',
    resourceNotNumber: 'La valeur actuelle de {name} n’est pas un nombre ({value}).',
    resourceLimit: 'La limite de {alias} (« {limit} ») est introuvable ou n’est pas un nombre{shown}.',
    resourceWrite:
      'Impossible de mettre à jour {alias} (« {name} ») sur la fiche : la zone n’a pas été créée. La fiche ne laisse peut-être pas les Mods la modifier.',
    giveBackWrite: 'Impossible de rendre {alias} ("{name}"). La fiche ne laisse peut-être pas les Mods le modifier.',
    giveBackGone: 'Il n’y a rien à rendre : c’est déjà fait, ou le message est trop ancien.',
    slotLevel: 'Écrivez --slot|{level} à --slot|9 pour {name}, --slot|ask pour qu’on vous demande, ou --slot|none.',
    slotNotUsed: '{name} n’utilise pas d’emplacement de sort ici. Pour tout autre coût, utilisez --resource.',
    slotGone: 'Cette question est trop ancienne, ou sa zone a déjà été placée. Choisissez à nouveau le sort.',
    noTokenMod:
      '« Dégâts via TokenMod » est activé, mais TokenMod n’est pas installé, donc SmartAoE applique lui-même les dégâts. Installez TokenMod ou désactivez le réglage.',
    tokenModSilent:
      'TokenMod n’a pas répondu, donc SmartAoE a appliqué lui-même les dégâts. Vérifiez que TokenMod fonctionne, ou désactivez « Dégâts via TokenMod ».',
    tokenModLoop:
      '{name} a changé plus de 10 fois en une minute ; un déclencheur se déclenche peut-être lui-même. SmartAoE a appliqué le dernier changement sans TokenMod pour l’arrêter.',
    notEnoughUp: 'Pas assez de {alias} ! {alias} utilisé = {current} sur {limit}, coût = {cost}',
    notEnoughDown: 'Pas assez de {alias} ! {alias} actuel = {current}, coût = {cost}',
    createFailed: 'Roll20 n’a pas pu créer le dessin de la zone : la zone n’a pas été créée.',
    offMap: 'Le --offset donné placerait le jeton de contrôle hors de la carte.',
    size: 'Écrivez --size comme la largeur totale d’un cercle ou d’un carré, par exemple --size|5ft. Pour les autres formes, utilisez --radius.',
    selfShape:
      'Seuls un cercle ou un carré flottant avec un rayon fixe peuvent utiliser --controlTokName|self (par exemple --aoeType|circle, float avec --radius|15ft).',
    controlTokColor: '--controlTokColor attend l’une de ces couleurs : {colours}.',
    noControlCharacter: 'Le personnage « {name} » doit être dans le journal avec un jeton par défaut.',
    noDefaultToken: 'Le personnage « {name} » n’a pas de jeton par défaut : la zone n’a pas pu être créée.',
    remakeCharacter:
      'Le plus rapide est de supprimer ou de renommer ce personnage, puis de relancer le bac à sable API : SmartAoE en crée un nouveau avec son jeton et ses capacités.',
    setDefaultToken:
      'Pour définir vous-même le jeton par défaut, placez le jeton sur la carte et sélectionnez-le, puis modifiez le personnage et choisissez le jeton sélectionné comme jeton par défaut.',
    gmToldNoToken:
      'La zone n’a pas pu être créée : le personnage « {name} » n’a pas de jeton par défaut. Le MJ a été informé de la marche à suivre.',
    noControlSide: 'Le jeton de contrôle n’a pas de face {side} (il en a {count}).',
    noImage:
      'Impossible de trouver l’image du jeton par défaut de {name}. L’image doit être importée dans votre bibliothèque Roll20.',
    unexpected: 'Un problème est survenu : {message}',
    rollsFailed: 'Un problème est survenu pendant le traitement des jets. Roll20 a répondu : {message}',
    jukebox: 'Il n’y a aucune piste de juke-box appelée {name} dans cette partie.',
    offsetNotNumber: 'Le --offset n’est pas un nombre. Écrivez-le --offset|x,y en cases.',
    offsetRange: 'Le --offset est trop grand. Écrivez-le --offset|x,y en cases (50 au maximum).',
    resourceCost: 'Le coût de --resource n’est pas un nombre ({value}).',
    turnValue: 'La valeur de --turnorder n’est pas un nombre : 0 est utilisé.',
    turnFormula: 'La formule de --turnorder n’est pas un nombre : elle est ignorée.',
    blockedBy: 'Valeur de --blockedBy inconnue. Utilisez walls, "walls, spread" ou none.',
    whisperAll: 'Valeur de --whisperAll inconnue. Utilisez gm, caster ou everyone.',
    damageTo: 'Valeur de --damageTo inconnue. Utilisez npcs ou everyone.',
    layer: 'Valeur de --aoeLayer inconnue. Utilisez objects, token, gm, map ou foreground.',
    ignore: 'Écrivez --ignore sous la forme --ignore|nomAttribut,valeur.',
    unknownParameter: 'Paramètre inconnu : --{name}.',
    inlineRoll:
      'Le jet en ligne {index} n’a pas de résultat. Un autre Mod a sans doute transmis cette commande sans ses jets, comme le fait !forselected de SelectManager. Écrivez le jet <<formule>> au lieu de [[formule]], par exemple --damageFormula1|<<8d6>>, pour que SmartAoE le lance lui-même.',
  },
  card: {
    target: 'Cible',
    roll: 'Jet',
    passFail: 'R/É ?',
    damage: 'Dég.',
    dmg: 'Dég. :',
    pass: 'R',
    fail: 'É',
    unnamed: 'Cible_{n}',
    editQuery: 'Dégâts pour {name} (x pour exclure la cible)',
    held: 'Pas appliqué automatiquement',
    editTitle: 'Modifier les dégâts ou exclure cette cible',
    resistance: 'résistance',
    vulnerability: 'vulnérabilité',
    immunity: 'immunité',
    savePassed: 'sauvegarde réussie',
    nothingSet:
      'Cette AoE n’a ni sauvegarde ni dégâts définis : rien n’a été lancé. Ajoutez-les avec --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Aide et référence',
    overview: {
      heading: 'Présentation',
      body: 'SmartAoE dessine des zones d’effet sur les cartes quadrillées et décide de façon cohérente quelles cases et quelles créatures sont dedans. Il peut lancer les jets de sauvegarde, appliquer les dégâts (avec résistances, vulnérabilités et immunités), ajouter des marqueurs d’état et publier une carte de résultats. Ce document est réservé au MJ et il est reconstruit à chaque chargement du Mod.',
    },
    quickStart: {
      heading: 'Démarrage rapide',
      steps: [
        'Sélectionnez le jeton du lanceur de sorts et lancez `!smartaoe menu`, puis choisissez un modèle de sort (ou lancez une macro `!smartaoe` de votre cru ; la macro `AoEGenerator` chuchote un menu de formes simples).',
        'Déplacez le jeton de contrôle (le réticule) pour viser ; les cônes et les lignes partent du lanceur vers lui.',
        'Sélectionnez le jeton de contrôle et lancez `!smarttrigger` (action de jeton Trigger-ALL). Les jets de sauvegarde sont lancés et une carte de résultats est publiée.',
        'Avec `--autoApply|true`, les dégâts et les marqueurs sont appliqués tout de suite ; sinon, utilisez Tout appliquer ou les boutons de la carte. Cliquez sur les dégâts d’une cible pour les modifier ou exclure la cible, et utilisez Annuler pour revenir sur un résultat.',
        'Supprimez le jeton de contrôle (ou utilisez `--instant|true`) pour retirer la zone d’effet.',
      ],
    },
    spells: {
      heading: 'Modèles de sorts',
      intro:
        'Des formes toutes prêtes pour les sorts et attaques de zone courants du Manuel des joueurs 2014 et 2024 et du Chaudron des merveilles de Tasha. Seuls le nom, la forme et la taille sont donnés : ajoutez le jet de sauvegarde, les dégâts et les marqueurs dont votre partie a besoin en paramètres supplémentaires. Le paramètre Règles des sorts choisit la liste et la règle de la grille.',
      usage: [
        'Menu : `!smartaoe spells` (ajoutez `2014`, `2024`, `tce` ou `all` pour une autre liste), ou la macro AoESpells créée par `!smartaoe spells macro`.',
        'Un sort : `!smartaoe spell fireball`, suivi de vos propres paramètres, par exemple `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Emplacements de sorts : ajoutez `--slot|3` pour dépenser un emplacement de ce niveau sur la fiche du lanceur, ou `--slot|ask` pour qu’on vous demande. Activez le réglage Emplacements de sorts pour que chaque sort du menu le demande. Les tours de magie, les aptitudes de classe et Dragon’s Breath ne demandent jamais. Les emplacements de Pact Magic de la fiche 2024 ne peuvent pas être dépensés avec `--slot` ni `--resource` : la fiche ne donne aux Mods aucun nom pour eux.',
        'Sans rien ajouter, la carte de résultats montre seulement qui se trouve dans la zone, avec des tirets à la place des jets.',
        'Les sorts marqués ⟳ créent une zone qui dure : déclenchez-la pour une créature qui y entre ou y commence son tour avec Trigger-Target (`!smartquery`). Les autres sont retirés une fois déclenchés.',
        'Les cubes et les sphères flottent : déplacez le jeton de contrôle pour les placer. Les émanations se déplacent avec le lanceur.',
      ],
      colSpell: 'Sort',
      colShape: 'Forme',
      colBooks: 'Livres',
      colCommand: 'Commande',
    },
    commands: {
      heading: 'Commandes',
      colCommand: 'Commande',
      colDesc: 'Description',
      create: 'Crée une zone d’effet pour le jeton sélectionné (ou --selectedID). Voir les paramètres plus bas.',
      menu: 'Chuchote le menu : modèles de sorts, formes, paramètres et aide.',
      spells:
        'Chuchote le menu des modèles de sorts ; ajoutez 2014, 2024, tce ou all pour une autre liste, ou macro pour créer la macro AoESpells.',
      spell:
        'Crée la zone d’un modèle de sort pour le jeton sélectionné ; les paramètres supplémentaires viennent après.',
      set: 'Affiche les paramètres, ou en modifie un (MJ seulement).',
      evasion:
        'Choisit quels personnages, jetons ou marqueurs de jeton ont l’Esquive totale ou l’Esquive extraordinaire (MJ seulement).',
      removed: 'Liste les jetons retirés à 0 PV, pour les supprimer ou les remettre en place (MJ seulement).',
      help: 'Reconstruit ce document d’aide et chuchote un lien vers lui.',
      trigger:
        'Déclenche la zone du jeton de contrôle sélectionné (ou celle dont l’id est donné) sur tout ce qu’elle contient. Sélectionner une des cases de la zone fonctionne aussi.',
      query:
        'Déclenche seulement les zones qui recouvrent la case d’un jeton, par ex. `!smartquery @{target|Choose a Target|token_id}` pour les effets de début ou de fin de tour.',
      rotate: 'Déplace l’origine d’un cône vers le coin ou la face suivante du lanceur.',
      remove: 'Retire toutes les zones et tous les jetons de contrôle liés au jeton sélectionné.',
      clearCache:
        'Oublie tous les liens de zone enregistrés dans la partie (les jetons et les dessins restent). À n’utiliser que si les liens sont corrompus.',
      apply: 'Utilisée par les boutons de la carte de résultats. On ne la tape normalement pas à la main.',
    },
    params: {
      heading: 'Paramètres de !smartaoe',
      intro:
        'Les paramètres ne tiennent pas compte de la casse. Les options oui/non acceptent true/yes/1 et false/no/0.',
      colParameter: 'Paramètre',
      colValues: 'Valeurs',
      colDefault: 'Par défaut',
      groups: {
        shape: 'Forme et placement',
        control: 'Jeton de contrôle et apparence',
        saves: 'Jets de sauvegarde, dégâts et marqueurs',
        card: 'Carte de chat',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe ; ajoutez ", float" aux carrés et aux cercles pour les détacher',
          def: 'line',
        },
        radius: { values: 'nombre avec unités (30ft, 6u), nombre seul = pixels, ou variable', def: 'variable' },
        size: {
          values:
            'largeur totale d’un cercle ou d’un carré (5ft correspond à une case de 5 ft) ; --radius est la moitié de la largeur',
          def: 'aucune',
        },
        width: { values: 'épaisseur du mur (wall seulement)', def: '1 case' },
        origin: { values: 'center, nearest, ou "nearest, face"', def: 'center' },
        offset: { values: 'décalage x, y de l’origine par rapport au lanceur, en cases', def: '0, 0' },
        forceIntersection: { values: 'aligne le jeton de contrôle sur les intersections de la grille', def: 'auto' },
        minArea: { values: 'fraction (0–1) d’une case / d’un jeton qui doit être couverte', def: '0.01' },
        instant: { values: 'supprime le jeton de contrôle une fois déclenché', def: 'false' },
        affectsCaster: { values: 'le lanceur peut être affecté', def: 'false' },
        blockedBy: {
          values:
            'walls (s’arrête aux murs et aux portes fermées), "walls, spread" (contourne aussi les angles) ou none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map ou foreground (map évite le problème de calques de Jumpgate)',
          def: 'selon le réglage',
        },
        ids: {
          values: 'id du jeton du lanceur / id du joueur qui contrôle (pour les appels depuis d’autres Mods)',
          def: 'sélection',
        },
        once: {
          values:
            'id avec lequel une seule zone peut être créée : quand plusieurs boutons proposent le même effet, seul le premier clic le place ; CRL en donne un pour chaque jet',
          def: 'aucun',
        },
        controlTokName: { values: 'personnage dont le jeton par défaut est utilisé, ou self', def: 'AoEControlToken' },
        controlTokSize: { values: 'taille en cases / face d’un jeton à plusieurs faces', def: '1 / par défaut' },
        controlTokColor: {
          values:
            'couleur du réticule d’AoEControlToken : default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'selon le réglage',
        },
        isDrawing: { values: 'indicateur de dessin du jeton de contrôle / texte d’infobulle', def: 'false / aucun' },
        aoeColor: { values: 'remplissage #RRGGBBAA / contour #RRGGBB, ou player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'couleur des lignes de grille (alpha 00 les masque) / contour sans remplissage',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'adresse d’une image de votre bibliothèque Roll20, affichée sous les créatures à la place des cases (cercles et carrés seulement)',
          def: 'aucune',
        },
        fx: { values: 'effet Roll20 <type>-<couleur> sur chaque case affectée', def: 'aucun' },
        sounds: { values: 'noms de pistes du juke-box', def: 'aucun' },
        turnorder: { values: 'nom, valeur, formule, linked', def: 'linked' },
        dc: {
          values:
            'DD de sauvegarde : un nombre, une somme comme 13+4, ou une valeur de la fiche du lanceur comme spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'une sauvegarde prédéfinie : 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e) ; pf1FORT, pf1REF, pf1WILL (fiche Pathfinder by Roll20) ; pfcFORT, pfcREF, pfcWILL (fiche Pathfinder Community) ; pf2FORT, pf2REF, pf2WILL (fiche Pathfinder Second Edition by Roll20). Ou votre propre formule : <<…>> et a{…} sont lancés pour chaque cible, mais [[…]] n’est lancé qu’une seule fois, donc toutes les cibles ont le même résultat',
          def: 'aucun',
        },
        noSave: {
          values: 'pas de sauvegarde (supposé sans --saveFormula) / nomAttribut, valeur pour exclure des personnages',
          def: 'false / aucun',
        },
        evasion: {
          values:
            'dex, ref ou other : ce que lance votre propre --saveFormula / true ou false : si l’Esquive totale compte, quelle que soit la sauvegarde',
          def: 'selon la sauvegarde / auto',
        },
        damageFormula: {
          values: 'nombre ou jet pour chacune, jusqu’à 10 formules ; négatif soigne ; chacune peut être utilisée seule',
          def: 'aucun',
        },
        damageType: { values: 'type de dégâts de chaque formule', def: 'aucun' },
        damageSaveRule: { values: 'opération en cas de sauvegarde réussie', def: '*0.5' },
        bar: { values: 'barre(s) à modifier, par ex. 3,1 / appliquer sans les boutons du chat', def: '1 / false' },
        damageTo: {
          values:
            'npcs ou everyone : à qui appartiennent les points de vie que modifient Tout appliquer et --autoApply. Avec npcs, les dégâts d’un personnage joueur attendent leur propre bouton Appliquer',
          def: 'selon le paramètre',
        },
        defences: {
          values:
            'attributs listant les défenses de la cible ; les zones d’effet comptent comme magiques, donc les types résistés seulement contre les attaques non magiques sont ignorés',
          def: 'npc_resistances …',
        },
        rules: { values: 'opération pour la résistance / la vulnérabilité (l’immunité est *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'nomAttribut, coût, alias, limite : une ressource (par ex. un emplacement de sort) que le lanceur dépense. Elle descend jusqu’à 0 ou, avec une limite (un nombre, max ou un attribut), monte jusqu’à cette limite. Les emplacements de sorts de la fiche 2024 (lvlN_slots_expended) montent jusqu’à lvlN_slots_total sans limite',
          def: 'coût 1',
        },
        slot: {
          values:
            'seulement avec !smartaoe spell : le niveau de l’emplacement de sort à dépenser (3), ask pour qu’on vous demande, ou none. Si la zone est retirée avant d’être déclenchée, on vous propose de rendre l’emplacement',
          def: 'aucun',
        },
        globalDamage: {
          values:
            'true : ajoute les Global Damage Modifiers cochés sur la fiche D&D 5e (2014) du lanceur, comme Rage, chacun avec son type de dégâts. Les soins ne changent pas. La fiche 2024 n’en a pas',
          def: 'false',
        },
        conditions: { values: 'marqueur(s) sur une sauvegarde ratée / réussie (@# ajoute un nombre)', def: 'aucun' },
        zeroHP: {
          values:
            'marqueur quand la dernière barre atteint 0 / retirer le jeton du plateau à 0 et demander au MJ de le supprimer ou de le remettre',
          def: 'aucun / false',
        },
        casterCondition: { values: 'marqueur sur le lanceur, ou "marqueur, onFail"', def: 'aucun' },
        cardText: { values: 'titre, sous-titres et description de la carte (%br% = saut de ligne)', def: 'SmartAoE' },
        hideNames: { values: 'affiche les cibles comme Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'qui reçoit toute la carte : gm (le MJ seulement), true ou caster (le joueur du lanceur), false ou everyone / true chuchote seulement les résultats au MJ',
          def: 'selon le paramètre / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'voir le README',
        },
      },
    },
    examples: {
      heading: 'Exemples',
      oneTarget: 'Une seule cible, comme Inflict Wounds : une zone d’une case',
      cube: 'Cube de 20 ft qui flotte librement',
      cone: 'Cône 5e qui tourne autour du lanceur',
      fireball: 'Fireball : sauvegarde de DEX, moitié des dégâts, marqueur à 0 PV',
      extraDamage:
        'Dégâts supplémentaires d’aptitudes, en un seul jet : un souffle à 1d10 avec Frappe brutale, Frénésie et Rage',
      healing: 'Soins sans sauvegarde',
      sheetRoll:
        'Utiliser un jet de dégâts fait sur la fiche de personnage (nécessite le Mod Customizable Roll Listener) : lancez les dés sur la fiche, puis cliquez sur le bouton dans le chat. Si plusieurs jetons partagent le personnage, sélectionnez d’abord le lanceur',
    },
    grid: {
      heading: 'Règles de grille par système de jeu',
      intro:
        'Deux paramètres décident quelles cases et quelles créatures une zone touche : `--minGridArea` (quelle part d’une case doit être couverte pour qu’elle compte) et `--minTokArea` (quelle part d’un jeton doit être dans les cases comptées). Les deux valent `0.01` par défaut, donc presque tout chevauchement compte. Réglez-les selon les règles de votre jeu :',
      colRules: 'Règles',
      colSettings: 'Paramètres',
      rows: [
        [
          'D&D 5e 2024 : une zone qui couvre au moins la moitié d’une case affecte toute la case',
          '`--minGridArea|0.5` ; les cônes avec `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, Guide du Maître : la règle de la demi-case est donnée pour les zones circulaires (sphères, cylindres)',
          '`--minGridArea|0.5` sur les cercles ; les valeurs par défaut sur les autres formes',
        ],
        [
          'D&D 5e 2014, méthode des gabarits du Guide complet de Xanathar : une case compte si une partie quelconque est sous le gabarit',
          'Les valeurs par défaut (`0.01` / `0.01`) ; les cônes avec `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e : les explosions et les cônes partent d’une intersection de la grille, une diagonale sur deux compte double, et une case est dans la zone si son bord le plus éloigné l’est',
          '`--aoeType|PFcircle, float` ou `PFcone` avec `--forceIntersection|1` (teste le coin le plus éloigné de chaque case)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e : les explosions partent d’un coin de la grille et se mesurent comme le déplacement ; une créature est touchée si une case de son espace est dans la zone',
          '`PFcircle` avec `--forceIntersection|1` pour les explosions, `PFcone` pour les cônes, `line` pour les lignes ; laissez `--minTokArea` à `0.01`. Les émanations (depuis les côtés de l’espace d’une créature) ne sont pas modélisées exactement : un `PFcircle` depuis le centre d’une créature de taille Moyenne est ce qui s’en rapproche le plus',
        ],
        ['Gabarits où toute créature touchée par le gabarit est affectée', 'Les valeurs par défaut (`0.01` / `0.01`)'],
        [
          'Une case ne compte que si son centre est dans la zone',
          'Pas de paramètre exact ; `--minGridArea|0.5` est le plus proche pour les cercles',
        ],
      ],
      ruling:
        '**Les cases dessinées font foi.** SmartAoE calcule quelle part de chaque case la forme couvre et ne dessine que les cases qui comptent : il n’y a donc pas de bord de gabarit à juger à l’œil, quelle que soit la règle utilisée.',
      size: '**Taille des créatures.** Ce sont les cases qui décident qui est touché, pas la part de la créature que couvre la zone. Un jeton est touché quand une part d’au moins `--minTokArea` de sa surface se trouve dans des cases comptées. Avec la valeur par défaut `0.01`, une créature de taille Très petite dans une case comptée est touchée quelle que soit la taille de son jeton, et un jeton à cheval sur plusieurs cases est touché dès qu’une partie se trouve dans une case comptée. N’augmentez `--minTokArea` (par ex. `0.5`) que si votre table veut que la plus grande partie de l’espace d’une créature soit dedans.',
      note: 'SmartAoE a besoin d’une page quadrillée. Ce sont des repères : vérifiez votre livre de règles, car les tables adaptent souvent les zones d’effet à leur façon.',
    },
    integration: {
      heading: 'Autres Mods',
      body: 'Les Mods peuvent réagir aux changements de jetons faits par SmartAoE avec `SmartAoE.ObserveTokenChange(fn)`, et lire les marqueurs de 0 PV qu’il a utilisés avec `SmartAoE.ZeroHPMarkers()`. HealthColors utilise les deux. Pour les Mods qui n’écoutent que TokenMod, activez le réglage Dégâts via TokenMod. Les déclencheurs de ScriptCards ont aussi besoin de l’attribut `listen_to_tokenmod` à `1` sur le personnage `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Conseils et limites connues',
      rows: [
        [
          'Dégâts réduits',
          'Passez la souris sur les dégâts d’une cible sur la carte de résultats pour voir ce qui les a modifiés, par ex. « 32 feu → 16 (résistance) → 8 (sauvegarde réussie) ».',
        ],
        [
          'Calques dans Jumpgate',
          'Dans Jumpgate, les cases de la zone peuvent couvrir les jetons (un problème de Roll20). Lancez `!smartaoe set aoeLayer auto`, ou ajoutez `--aoeLayer|map`. Le jeton de contrôle reste au-dessus : vous pouvez toujours le déplacer. Si une zone sur « Premier plan » ne s’affiche pas, la partie est ouverte en Legacy, qui ne peut pas dessiner ce calque : choisissez « Carte ».',
        ],
        [
          'Affichage lent',
          'Toutes les cases sont redessinées à chaque déplacement du jeton de contrôle. Si c’est lent sur votre ordinateur, dessinez-en moins avec `--outlineOnly|true` ou `--aoeImage`. Pour l’utiliser partout, mettez-le dans Paramètres par défaut.',
        ],
        [
          'Carrés et cercles attachés',
          'Les carrés et les cercles à rayon fixe sans `float` ne conviennent qu’aux lanceurs d’une seule case.',
        ],
        [
          'Longueur des lignes',
          'Les lignes utilisent la distance réelle, donc les diagonales sont plus courtes que le décompte de la grille en 5e. Omettez `--radius` et placez le jeton à la main pour un décompte exact.',
        ],
        [
          'Appel depuis d’autres Mods',
          'Passez `--selectedID` et `--playerID`, ou installez SelectManager et lancez `!smconfig +playerid` une fois.',
        ],
        [
          '!forselected et jets en ligne',
          'Le `!forselected` de SelectManager supprime les jets en ligne : écrivez donc les jets `<<…>>` au lieu de `[[…]]`, par ex. `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Fiches 2024 (Beacon)',
          'Utilisez le Mod Script Sandbox v1.5. Les sauvegardes, les attributs de types de dégâts, `--ignore` et `--resource` lisent la fiche 2024 ; les emplacements de sorts (`lvlN_slots_expended`) montent jusqu’à `lvlN_slots_total`. La Résistance à la magie vient d’une aptitude de ce nom. Les dégâts sur une barre liée aux points de vie de la fiche (`hp`) changent aussi la fiche. Si les points de vie n’ont jamais été modifiés sur la fiche, Roll20 ne change que la barre : modifiez-les-y une fois.',
        ],
        [
          'Personnage joueur ou PNJ ?',
          'Avec « Les PNJ seulement », SmartAoE se fie à la fiche. Un personnage de D&D ou de Pathfinder est un PNJ quand sa fiche est réglée sur PNJ et, sur la fiche 2024, aussi quand il a un facteur de puissance. Si la fiche ne le dit pas, un personnage qu’aucun joueur ne contrôle est un PNJ.',
        ],
        [
          'Pas de jeton par défaut',
          'Le personnage `AoEControlToken` a besoin d’un jeton par défaut. Si un message indique qu’il n’en a pas, supprimez ou renommez le personnage et relancez le bac à sable API : SmartAoE en crée un nouveau.',
        ],
        [
          'Liens périmés',
          'Si les zones ne correspondent plus à la carte (par ex. après avoir copié des pages), lancez `!smartclearcache`.',
        ],
        [
          'Images dans les boutons du chat',
          'Roll20 supprime le lien d’un bouton du chat quand un deux-points précède tout `/`, `?` ou `#` dans sa commande : cliquer dessus ne fait rien. Si un bouton avec une image ne fait rien, omettez `https://` : `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Paramètres',
      intro: 'Modifiez-les avec `!smartaoe set`, ou sur la page du Mod dans l’écran API Scripts.',
      colKey: 'Paramètre',
      colName: 'Nom',
      colDesc: 'Description',
    },
    languages: {
      heading: 'Langues',
      body: 'Les menus, les messages, les cartes de chat de SmartAoE et ce document peuvent être affichés dans ces langues. Les noms des sorts et les --parameters restent en anglais.',
      switch: 'Cliquez sur un code pour passer à cette langue.',
      colCode: 'Code',
      colName: 'Langue',
      colNative: 'Nom natif',
    },
    credits: {
      heading: 'Crédits',
      original: 'Auteur d’origine :',
      maintainer: 'Maintenu par',
    },
    footer: 'Documentation complète : wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
