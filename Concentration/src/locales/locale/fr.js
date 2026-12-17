const TRANSLATION = {
  titles: {
    menu: 'Réglages de Concentration',
    help: 'Commandes de Concentration',
    status: 'Qui se concentre',
    advantage: 'Avantage aux jets de concentration',
    reset: 'Réinitialiser Concentration',
    concentration: 'Concentration',
    save: 'Jet de sauvegarde de concentration',
    check: 'Test de concentration',
  },
  welcome: {
    body: 'Concentration {version} est prêt. Pour commencer, sélectionnez le jeton d’un lanceur de sorts et tapez {command} suivi du nom d’un sort. Le menu donne accès aux réglages.',
  },
  ready: {
    body: 'Concentration {version} est prêt.',
    hint: 'Pour voir une courte carte « prêt » à chaque démarrage du sandbox de l’API, activez « {setting} » dans les Réglages.',
  },
  messages: {
    migrated:
      'Mise à niveau depuis la version 1.0 effectuée. Vos réglages et votre liste d’avantages ont été conservés, et vos anciennes macros fonctionnent toujours.',
    reconciled:
      'Synchronisé avec la carte : jetons en concentration trouvés : {added} ; anciennes entrées supprimées : {dropped}.',
    settingChanged: '{setting} vaut désormais {value}.',
    confirmReset:
      'Remettre tous les réglages par défaut et vider la liste d’avantages ? Les marqueurs de concentration présents sur la carte restent en place.',
    reset: 'Réglages remis par défaut.',
    journal: 'Documents recréés : {help} et {deck}.',
  },
  notices: {
    started: '{name} se concentre désormais sur {spell}.',
    startedNoSpell: '{name} se concentre désormais.',
    switched: '{name} cesse de se concentrer sur {old} et se concentre désormais sur {spell}.',
    switchedNoSpell: '{name} se concentre désormais.',
    ended: '{name} ne se concentre plus sur {spell}.',
    endedNoSpell: '{name} ne se concentre plus.',
    lost: '{name} perd sa concentration sur {spell}.',
    lostNoSpell: '{name} perd sa concentration.',
    kept: '{name} maintient sa concentration sur {spell}.',
    keptNoSpell: '{name} maintient sa concentration.',
    zeroHp: '{name} tombe à 0 point de vie et perd sa concentration sur {spell}.',
    zeroHpNoSpell: '{name} tombe à 0 point de vie et perd sa concentration.',
    checkNeeded:
      '{name} doit réussir un jet de sauvegarde de Constitution pour maintenir sa concentration : {dc}.',
  },
  save: {
    dc: 'DD',
    dcValue: 'DD {dc}',
    modifier: 'Modificateur',
    roll: 'Jet',
    advantageRoll: '{first} et {second} (avantage)',
    success: 'Réussite',
    failure: 'Échec',
  },
  menu: {
    concentratingCount: 'En concentration : {count}',
    settings: 'Réglages',
    footer:
      'Tapez {command} pour revenir ici. Tous les boutons se trouvent aussi dans le document « {deck} ».',
  },
  status: {
    none: 'Personne ne se concentre.',
  },
  advantage: {
    intro:
      'Les personnages réglés sur Activé effectuent leurs jets de sauvegarde de concentration avec avantage, comme avec le don Mage de guerre. Cela vaut pour les jets automatiques.',
    none: 'Il n’y a aucun personnage dans cette partie.',
  },
  buttons: {
    roll: 'Lancer',
    advantage: 'Avantage',
    status: 'État',
    advantageMenu: 'Menu Avantage',
    help: 'Aide',
    reset: 'Réinitialiser',
    confirmReset: 'Réinitialiser les réglages',
    end: 'Fin',
    menu: 'Menu',
    concentrate: 'Se concentrer sur…',
    toggle: 'Basculer',
    journal: 'Recréer les documents',
    deck: 'Panneau de commandes',
    hideReady: 'Masquer au chargement',
  },
  prompts: {
    spell: 'Sort',
  },
  values: {
    on: 'Activé',
    off: 'Désactivé',
    bar: 'Barre {bar}',
    unnamed: 'Sans nom',
    sendTo: {
      everyone: 'Tout le monde',
      character: 'Personnage',
      gm: 'MJ',
    },
    supportMode: {
      basic: 'Basique',
      detailed: 'Détaillé',
    },
  },
  settings: {
    language: {
      label: 'Langue',
      desc: 'La langue des messages du chat et des documents.',
    },
    command: {
      label: 'Commande',
      desc: 'La commande de chat, sans le « ! ». Les macros de la version 1.0 utilisent concentration.',
    },
    statusmarker: {
      label: 'Marqueur d’état',
      desc: 'Le marqueur de jeton qui indique la concentration. Les marqueurs de jeton personnalisés sont acceptés.',
    },
    bar: {
      label: 'Barre de PV',
      desc: 'La barre du jeton qui contient les points de vie. Des dégâts sur cette barre déclenchent un jet de sauvegarde de concentration.',
    },
    send_reminder_to: {
      label: 'Envoyer le rappel à',
      desc: 'Qui voit les messages et les jets de concentration : tout le monde, le MJ ou les joueurs du personnage (le MJ en reçoit une copie).',
    },
    auto_add_concentration_marker: {
      label: 'Marqueur auto. de conc.',
      desc: 'Ajoute le marqueur quand un sort de concentration est lancé depuis une fiche.',
      hint: 'Fiches D&D 5e 2014 (OGL) et 2024.',
    },
    auto_roll_save: {
      label: 'Jet de sauvegarde auto.',
      desc: 'Lance le jet de sauvegarde dès qu’un jeton en concentration subit des dégâts. Sinon, le rappel propose les boutons Lancer et Avantage.',
    },
    show_roll_button: {
      label: 'Bouton de jet',
      desc: 'Ajoute les boutons Lancer et Avantage au rappel quand Jet de sauvegarde auto. est désactivé.',
    },
    end_at_zero: {
      label: 'Fin à 0 PV',
      desc: 'Met fin à la concentration sans jet de sauvegarde quand un jeton tombe à 0 point de vie.',
    },
    bonus_attribute: {
      label: 'Attribut de bonus',
      desc: 'L’attribut de la fiche ajouté aux jets de sauvegarde de concentration. constitution_save_mod fonctionne avec les fiches D&D 5e 2014 et 2024.',
    },
    debug: {
      label: 'Mode débogage',
      desc: 'Écrit des notes sur la détection des sorts et les jets de sauvegarde dans la console de l’API, pour les demandes d’assistance.',
    },
    support_mode: {
      label: 'Mode d’assistance',
      desc: 'Quantité d’informations écrites par Mode débogage : Basique (court) ou Détaillé.',
    },
    showReadyMessage: {
      label: 'Afficher le message « prêt » au chargement',
      desc: 'Chuchote au MJ une courte carte avec les boutons Menu, Aide et État à chaque démarrage du sandbox de l’API.',
    },
  },
  help: {
    menu: 'Sans sélection (MJ) : ouvre les réglages. Avec des jetons sélectionnés : commence ou termine la concentration.',
    toggle:
      'Les jetons sélectionnés se concentrent sur un sort. Nommez un autre sort pour changer ; relancez la commande pour terminer.',
    end: 'Termine la concentration des jetons sélectionnés.',
    status: 'Liste ceux qui se concentrent, avec des boutons Fin.',
    config: 'Modifie un réglage, par exemple config auto_roll_save|false.',
    advantageMenu:
      'Choisit les personnages qui effectuent leurs jets de sauvegarde de concentration avec avantage.',
    toggleAdvantage: 'Active ou désactive l’avantage pour un personnage.',
    roll: 'Lance un jet de sauvegarde depuis le bouton Lancer ou Avantage d’un rappel.',
    journal: 'Recrée les documents d’aide et le panneau de commandes.',
    reset: 'Remet tous les réglages par défaut.',
    help: 'Affiche cette liste.',
    footer:
      'Les instructions complètes sont dans le document « {help} » ; les boutons sont dans le document « {deck} ».',
    playerFooter: 'Sélectionnez d’abord votre jeton.',
  },
  errors: {
    noSelection: 'Sélectionnez d’abord un jeton.',
    notYours: 'Vous ne pouvez modifier la concentration que des jetons que vous contrôlez.',
    gmOnly: 'Seul le MJ peut utiliser cette commande.',
    notConcentrating: 'Ce jeton n’est pas en concentration.',
    unknownSetting: 'Il n’existe aucun réglage nommé « {key} ».',
    badSettingValue: '« {value} » n’est pas une valeur valide pour {key}.',
    rollExpired: 'Ce bouton a expiré.',
    unknownCharacter: 'Ce personnage n’existe plus.',
    internal: 'Un problème est survenu. La console de l’API donne les détails.',
  },
  hints: {
    noSelection: 'Sélectionnez le jeton du lanceur de sorts, puis relancez la commande.',
    rollExpired:
      'Les boutons ne servent qu’une fois et pendant 10 minutes. Infligez de nouveau des dégâts au jeton pour en obtenir un nouveau.',
    unknownSetting: 'Tapez la commande sans rien sélectionner pour voir les réglages.',
  },
  warnings: {
    unknownMarker:
      'Le marqueur d’état « {marker} » ne fait pas partie des marqueurs de cette partie. Choisissez-en un autre dans les réglages.',
  },
  deck: {
    subtitle: 'Panneau de commandes',
    selected: 'Jetons sélectionnés',
    selectedDesc: 'Sélectionnez d’abord le jeton du lanceur de sorts.',
    table: 'La table',
    tableDesc: 'Voir qui se concentre, et qui a l’avantage à ses jets de sauvegarde.',
    tools: 'Outils',
    toolsDesc: 'Les réglages, la liste des commandes et les documents.',
    footer: 'Les instructions complètes sont dans le document « {help} ».',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Marqueurs, rappels et jets de sauvegarde de concentration pour D&D 5e',
    overview: {
      heading: 'Présentation',
      body: 'Concentration indique qui se concentre sur quel sort. Il place un marqueur sur le jeton du lanceur de sorts, lance (ou demande) un jet de sauvegarde de Constitution quand ce jeton subit des dégâts, et prévient la table quand la concentration prend fin.',
    },
    quickStart: {
      heading: 'Démarrage rapide',
      steps: [
        'Sélectionnez le jeton du lanceur de sorts et tapez !concentration suivi du sort, par exemple !concentration Bénédiction.',
        'Modifiez les points de vie du jeton dans la bulle de sa barre. Un jet de sauvegarde est lancé contre un DD de 10, ou de la moitié des dégâts si ce nombre est plus élevé.',
        'Relancez la même commande, ou retirez le marqueur, pour mettre fin à la concentration.',
        'Tapez !concentration sans rien sélectionner pour ouvrir les réglages.',
      ],
    },
    concentrating: {
      heading: 'Se concentrer',
      points: [
        'Nommer un autre sort y transfère la concentration, comme le fait le lancement d’un nouveau sort de concentration.',
        'Poser le marqueur à la main sur un jeton démarre une concentration sans sort ; le retirer, ou supprimer le jeton, y met fin.',
        'Un nouveau jeton lié d’un personnage en concentration reçoit le marqueur, et un jeton collé qui porte le marqueur est suivi.',
        'Les jetons d’un même personnage dont la barre de points de vie est liée partagent la concentration. Les jetons non liés, comme une bande de gobelins issue d’une seule fiche, se concentrent chacun de leur côté.',
        'Tout le monde voit un message quand la concentration commence, change ou prend fin, sauf si Envoyer le rappel à en décide autrement.',
      ],
    },
    saves: {
      heading: 'Jets de sauvegarde de concentration',
      points: [
        'Le DD est égal à 10 ou à la moitié des dégâts subis, selon la valeur la plus élevée, avec un maximum de 30.',
        'Le modificateur vient de l’Attribut de bonus de la fiche du personnage ; une valeur absente compte pour 0.',
        'Jet de sauvegarde auto. lance le jet immédiatement. S’il est désactivé, le rappel propose les boutons Lancer et Avantage au joueur ou au MJ.',
        'Un jet de sauvegarde raté met fin à la concentration. Avec Fin à 0 PV activé, tomber à 0 point de vie y met fin sans jet de sauvegarde.',
        'Le Menu Avantage donne à un personnage l’avantage aux jets de sauvegarde automatiques, comme le don Mage de guerre (War Caster).',
      ],
    },
    automatic: {
      heading: 'Sorts lancés depuis une fiche',
      points: [
        'Avec Marqueur auto. de conc. activé, lancer un sort de concentration depuis une fiche D&D 5e 2014 (OGL) ou 2024 ajoute le marqueur.',
        'Les jetons du lanceur de sorts sur la page qu’il regarde sont marqués ; s’il n’y en a aucun, ceux de n’importe quelle page le sont.',
        'Seules comptent les cartes du MJ, d’un autre Mod ou d’un des joueurs du personnage. Relancer le même sort ne change rien.',
        'Une carte D&D 2024 qui mentionne seulement la concentration dans son texte, comme le don Mage de guerre, peut démarrer une concentration mais ne remplace jamais un sort.',
        'Les fiches D&D 2024 peuvent nécessiter le serveur API Experimental. Activez Mode débogage pour savoir pourquoi un sort a été détecté ou non.',
      ],
    },
    players: {
      heading: 'Joueurs',
      points: [
        'Les joueurs peuvent démarrer et terminer la concentration des jetons qu’ils contrôlent, et utiliser les boutons Lancer et Avantage pour leurs propres jets de sauvegarde.',
        'Avec Envoyer le rappel à réglé sur Personnage, les messages sont chuchotés aux joueurs du personnage et au MJ.',
      ],
    },
    commands: {
      heading: 'Commandes',
      intro: 'D’autres Mods, comme ScriptCards, peuvent aussi envoyer ces commandes.',
      colCommand: 'Commande',
      colDesc: 'Effet',
    },
    settings: {
      heading: 'Réglages',
      intro:
        'Modifiez les réglages avec les boutons de la carte des réglages, ou avec config <key>|<value>. Certains se règlent aussi sur la page du Mod.',
      colKey: 'Clé',
      colName: 'Nom',
      colDesc: 'Effet',
    },
    upgrading: {
      heading: 'Mise à niveau depuis la version 1.0',
      points: [
        'Les réglages, la liste d’avantages et toutes les commandes continuent de fonctionner.',
        'Les messages indiquent désormais quand la concentration prend fin, et sur quel sort.',
        'Les jetons qui portent déjà le marqueur sont repris au démarrage.',
      ],
    },
    troubleshooting: {
      heading: 'Dépannage',
      points: [
        'Pas de jet de sauvegarde quand les points de vie baissent : vérifiez que le jeton porte le marqueur et que Barre de PV correspond à la barre modifiée. Les dégâts infligés par d’autres Mods, comme AlterBars, sont détectés dans les 2 secondes suivant leur commande.',
        'Le modificateur vaut 0 : comparez l’Attribut de bonus avec la fiche du personnage.',
        'Les sorts lancés depuis la fiche ne sont pas détectés : activez Mode débogage, relancez le sort et lisez la console de l’API.',
        'Deux personnages portent le même nom : la détection retient le premier trouvé. Donnez des noms uniques aux personnages.',
      ],
    },
    languages: {
      heading: 'Langues',
      body: 'Concentration est traduit dans les langues ci-dessous. Choisissez-en une avec le réglage Langue.',
      colCode: 'Code',
      colName: 'Langue',
      colNative: 'Nom d’origine',
      switch: 'Cliquez sur un code pour passer à cette langue.',
    },
    credits: {
      heading: 'Crédits',
      original: 'Mod d’origine par',
      maintainer: 'Maintenu par',
      support: 'Signalez bugs et idées sur le forum Mod de Roll20 ou sur GitHub.',
    },
    footer: 'Les boutons de chaque action sont dans le document « {deck} ».',
  },
};

export default TRANSLATION;
