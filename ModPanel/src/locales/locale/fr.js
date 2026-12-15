const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Paramètres de ModPanel',
    help: 'Commandes de ModPanel',
    test: 'Cartes de test de Mod Panel for Roll20',
    wizard: 'Assistant de configuration',
    status: 'État du groupe',
    note: 'Note',
    publicCard: 'Message public',
    journal: 'Documents',
  },
  welcome: {
    body: "**ModPanel {version}** est installé. Il accompagne l'extension de navigateur Mod Panel for Roll20 : envoyez les cartes de test pour voir l'extension déplacer les cartes des Mods du chat vers son panneau latéral.",
  },
  ready: {
    body: '**ModPanel {version}** est prêt.',
    hint: 'Pour voir une courte carte « prêt » à chaque démarrage du bac à sable API, activez « {setting} » dans les Paramètres.',
  },
  menu: {
    body: "Envoyez des cartes de test pour essayer l'extension Mod Panel for Roll20, ou ouvrez le document d'aide pour découvrir ce qu'elle fait et comment les autres Mods peuvent l'utiliser.",
  },
  test: {
    intro:
      "Chaque bouton envoie un type de carte. Avec l'extension, les cartes marquées passent dans son panneau ; sans elle, elles restent dans le chat.",
    wizardStep: 'Étape {step} sur {steps} : {text}',
    wizardSize: 'choisissez une taille.',
    wizardColour: 'choisissez une couleur.',
    wizardConfirm: 'confirmez.',
    wizardKeyNote: 'Chaque étape a la même clé, donc chacune remplace la précédente.',
    wizardDone: '**Terminé.** Les trois étapes sont finies.',
    wizardCancelled: 'Annulé.',
    status: "Points de vie d'exemple : **{value}** sur {max} (actualisé {count} fois).",
    statusNote: 'Cette carte a une clé, donc Actualiser la remplace dans le panneau.',
    note: "Note {count} : les notes n'ont pas de clé, donc elles s'empilent.",
    plainFirst:
      "Chuchotement simple A, sans marqueur. L'extension le déplace comme un chuchotement venant d'un Mod, sauf si « {sender} » figure dans sa liste des expéditeurs à ne jamais déplacer.",
    plainSecond: 'Chuchotement simple B, du même expéditeur, donc Roll20 omet le nom.',
    publicBody: "Un message public, envoyé à tous sans marqueur. L'extension ne le déplace jamais.",
  },
  buttons: {
    menu: 'Menu',
    test: 'Cartes de test',
    help: 'Aide',
    settings: 'Paramètres',
    hideReady: 'Masquer au chargement',
    wizard: 'Assistant',
    status: 'État',
    note: 'Note',
    plain: 'Chuchotements simples',
    public: 'Message public',
    small: 'Petit',
    large: 'Grand',
    red: 'Rouge',
    blue: 'Bleu',
    confirm: 'Confirmer',
    cancel: 'Annuler',
    startAgain: 'Recommencer',
    refresh: 'Actualiser',
  },
  values: {
    on: 'Activé',
    off: 'Désactivé',
  },
  settings: {
    language: {
      label: 'Langue',
      desc: "Langue des cartes et du document d'aide.",
    },
    allowPlayerTest: {
      label: 'Les joueurs peuvent envoyer les cartes de test',
      desc: "Permet aux joueurs de s'envoyer les cartes de test. Désactivé, seul le MJ le peut.",
    },
    showReadyMessage: {
      label: 'Afficher le message « prêt » au chargement',
      desc: 'Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque démarrage du bac à sable API.',
    },
  },
  help: {
    menu: 'Ouvrir le menu.',
    test: 'Ouvrir le menu des cartes de test.',
    testParts:
      "Envoyer une carte de test : l'assistant, la carte d'état, une note, deux chuchotements simples ou un message public.",
    set: 'Ouvrir les paramètres, ou en modifier un.',
    journal: "Reconstruire le document d'aide.",
    help: 'Afficher cette liste de commandes.',
    handout: 'Le guide complet se trouve dans le document {handout}.',
  },
  journal: {
    rebuilt: "Le document d'aide a été reconstruit.",
  },
  errors: {
    gmOnly: 'Seul le MJ peut utiliser cette commande de ModPanel.',
    playerTestOff: "Le MJ n'a pas autorisé les joueurs à envoyer les cartes de test.",
    unknownCommand: 'Commande ModPanel inconnue : {command}',
    badSetting: 'Impossible de régler {key} sur « {value} ».',
    badSettingHint: 'Ouvrez les paramètres avec !modpanel set et utilisez les boutons.',
    internal: 'Un problème est survenu dans ModPanel. La console API contient les détails.',
  },
  handout: {
    subtitle: "Compagnon de l'extension de navigateur Mod Panel for Roll20",
    versionLabel: 'Version',
    overview: {
      heading: 'Présentation',
      body: "Mod Panel for Roll20 est une extension de navigateur qui déplace les cartes des Mods (menus, invites, assistants et cartes d'état) hors du chat vers un panneau latéral, pour laisser le chat aux joueurs. Elle déplace les cartes qu'un Mod marque pour elle, les chuchotements de n'importe quel Mod et ceux des expéditeurs que vous listez ; les messages publics et tout le reste restent dans le chat.",
      unchanged:
        "Elle ne change que ce qu'affiche votre propre navigateur. Rien n'est retiré de la partie ni de l'archive de son chat. Sans l'extension, ou si elle est désactivée, le chat affiche chaque carte exactement comme avant : une table peut donc mêler des joueurs qui l'utilisent et d'autres qui ne l'utilisent pas.",
    },
    install: {
      heading: "Installer l'extension",
      stores:
        "Les liens vers le Chrome Web Store, Microsoft Edge Add-ons et Firefox Add-ons seront ajoutés ici dès la publication de l'extension. D'ici là, chargez-la non empaquetée :",
      steps: [
        'Ouvrez la page des extensions de votre navigateur (chrome://extensions dans Chrome, edge://extensions dans Edge).',
        'Activez le Mode développeur.',
        "Cliquez sur Charger l'extension non empaquetée et choisissez le dossier de l'extension.",
        'Ouvrez ou rechargez votre partie Roll20. Le panneau apparaît à côté du chat.',
      ],
      firefox:
        'Dans Firefox, ouvrez about:debugging#/runtime/this-firefox, cliquez sur Load Temporary Add-on (charger un module temporaire) et choisissez le fichier manifest.json dans le dossier de l’extension. Elle reste active jusqu’à la fermeture de Firefox.',
      mod: "Ce Mod est facultatif : l'extension fonctionne sans lui. Installez-le pour obtenir les cartes de test et ce guide, et pour que les autres Mods puissent marquer leurs cartes via son API.",
    },
    using: {
      heading: 'Utiliser le panneau',
      points: [
        "Chacun installe l'extension pour soi : le MJ et chaque joueur ne voient que les cartes qui leur sont chuchotées.",
        'Le panneau suit le thème clair ou sombre de Roll20, ou vous pouvez imposer l’un des deux dans les paramètres (⚙).',
        'Dans les paramètres, choisissez une fenêtre flottante ou un panneau latéral gauche. Faites glisser la fenêtre flottante par sa barre de titre et redimensionnez-la par son coin. Le panneau latéral gauche se place au bord gauche de l’écran et décale la barre d’outils de Roll20 vers la droite.',
        '⧉ ouvre le panneau dans sa propre fenêtre, par exemple sur un second écran. Fermez cette fenêtre, ou cliquez de nouveau sur ⧉, pour ramener le panneau.',
        'La liste déroulante en haut affiche les cartes de tous les Mods, ou seulement celles des Mods que vous cochez.',
        'Les boutons du panneau fonctionnent comme dans le chat : un clic lance la commande du Mod en votre nom.',
        '× sur une carte la ferme ; × sur un titre de Mod efface ce Mod. – réduit la fenêtre flottante à sa barre de titre ; « réduit le panneau latéral gauche à une bande étroite. Les nouvelles cartes sont comptées tant qu’il est réduit.',
        "Move whispers from any Mod, dans les paramètres (⚙), est activé au départ : chaque chuchotement envoyé par un Mod passe dans le panneau, même venant de Mods qui ne marquent pas leurs cartes. En dessous, listez les expéditeurs dont les chuchotements doivent toujours être déplacés, et ceux dont les cartes ne doivent jamais l'être.",
        "Décochez Move Mod cards out of chat pour remettre d'un coup toutes les cartes dans le chat, par exemple si le support de Roll20 vous demande de désactiver vos extensions.",
        "Après un rechargement, le panneau se reconstruit à partir de l'historique du chat. Les cartes envoyées avec noarchive ne sont pas dans cet historique : elles ont donc disparu, comme dans le chat.",
      ],
    },
    testing: {
      heading: 'Cartes de test',
      intro:
        "Tapez !modpanel test, ou cliquez sur Cartes de test dans le menu. Les cartes sont chuchotées à qui les demande (aux joueurs aussi, si le MJ l'autorise) :",
      points: [
        "Assistant : trois étapes qui partagent une clé, donc le panneau n'affiche que l'étape en cours. Annuler y met fin.",
        "État : une carte avec une clé, qu'Actualiser remplace sur place.",
        "Note : les notes n'ont pas de clé, donc elles s'empilent.",
        "Chuchotements simples : deux chuchotements non marqués d'un second expéditeur, pour essayer le réglage des chuchotements de n'importe quel Mod et les listes d'expéditeurs.",
        'Message public : envoyé à tous, il reste donc toujours dans le chat.',
      ],
    },
    authors: {
      heading: 'Pour les auteurs de Mods',
      intro:
        "Pour envoyer une carte au panneau, placez un span marqueur caché n'importe où dans la carte :",
      points: [
        "mod regroupe vos cartes dans le panneau. N'utilisez que des lettres, des chiffres, - et _.",
        "key est facultatif. Une nouvelle carte avec les mêmes mod et key remplace la précédente, donc un assistant n'affiche que son étape en cours. Les cartes sans key s'empilent.",
        "title est facultatif et s'affiche dans l'en-tête de la carte. Il ne doit pas contenir |.",
        "Sans l'extension, le span est invisible, car Roll20 conserve les spans en display:none : le chat affiche donc la carte normalement.",
        "Ne mettez jamais de doubles crochets (un jet en ligne) dans le HTML d'une carte : Roll20 les lance, et un jet incorrect peut bloquer le bac à sable API.",
        "Une paire d'astérisques met le texte en italique dans le chat. Envoyez &#42; pour un astérisque littéral.",
      ],
      apiIntro:
        "Avec ModPanel installé, utilisez ModPanel.tag(mod, key, title). Elle nettoie mod et key, retire | du titre, l'échappe et renvoie le span :",
      fallbackIntro:
        "Pour que votre Mod fonctionne aussi sans ModPanel, copiez-y cette fonction d'aide. Sans ModPanel, elle écrit le span elle-même : respectez donc les règles ci-dessus pour les valeurs :",
    },
    privacy: {
      heading: 'Confidentialité',
      body: 'Ne mettez pas de secrets dans les cartes. Une carte dans le panneau n’est pas plus privée qu’un chuchotement dans le chat.',
    },
    commands: {
      heading: 'Commandes',
      intro:
        "Les joueurs ne peuvent utiliser que les cartes de test, et seulement si le MJ l'autorise. Toutes les autres commandes sont réservées au MJ.",
      colCommand: 'Commande',
      colDesc: 'Effet',
    },
    settings: {
      heading: 'Paramètres',
      intro: "Modifiez-les avec !modpanel set, ou sur la page du Mod dans l'écran API Scripts.",
      colKey: 'Paramètre',
      colName: 'Nom',
      colDesc: 'Effet',
    },
    languages: {
      heading: 'Langues',
      body: 'Les cartes et ce document existent en 24 langues.',
      switch: 'Cliquez sur un code pour passer à cette langue.',
      colCode: 'Code',
      colName: 'Langue',
      colNative: "Nom d'origine",
    },
    credits: {
      heading: 'Crédits',
      maintainer: 'Écrit par',
    },
    footer: 'Tapez !modpanel pour le menu.',
  },
};

export default TRANSLATION;
