const TRANSLATION = {
  titles: {
    error: 'Erreur',
    noTokenSelected: 'Aucun jeton sélectionné',
    tokenError: 'Erreur de jeton',
    missingDirection: 'Direction manquante',
    invalidDirection: 'Direction invalide',
    missingState: 'État manquant',
    invalidState: 'État invalide',
    missingAction: 'Action manquante',
    invalidAction: 'Action invalide',
    accessDenied: 'Accès refusé',
    invalidValue: 'Valeur invalide',
    unknownCommand: 'Commande inconnue',
    moveError: 'Erreur de déplacement',
    macroExists: 'Macro déjà existante',
    macroInstalled: 'Macro installée',
    invalidUsage: 'Syntaxe incorrecte',
    profileAssigned: 'Profil attribué',
    profileRemoved: 'Profil retiré',
    unknownProfile: 'Profil inconnu',
    configuration: 'Réglages',
    settingsReset: 'Réglages réinitialisés',
    scriptReady: 'Mod prêt',
    versionInfo: 'Informations de version',
    creditsTitle: 'Crédits',
    adamsMenu: 'Pupitre de commande A.D.A.M.',
    adamsHelp: 'Aide A.D.A.M.',
    adamsSettings: 'Réglages A.D.A.M.',
    profiles: 'Profils configurés',
    tokenProfile: 'Profil du jeton',
    success: 'C’est fait',
    langSet: 'Langue modifiée',
    langInvalid: 'Langue invalide',
    profileCreated: 'Profil créé',
    profileUpdated: 'Profil mis à jour',
    profileDeleted: 'Profil supprimé',
    profileRenamed: 'Profil renommé',
    draftSubmitted: 'Brouillon envoyé',
    draftApproved: 'Brouillon approuvé',
    draftRejected: 'Brouillon refusé',
    pendingDrafts: 'Brouillons de profil en attente',
    profileCreationMode: 'Création de profils',
    draftNotification: 'Brouillon de profil en attente',
    welcome: 'Bienvenue dans A.D.A.M.',
  },
  errors: {
    noTokenSelected:
      'Aucun jeton sélectionné. Sélectionnez d’abord un jeton, puis cliquez sur une direction.',
    noTokenSelectedStill: 'Toujours aucun jeton sélectionné.',
    noTokenSelectedPersistent: 'J’admire votre persévérance. Sélectionnez d’abord un jeton.',
    tokenNotFound: 'Le jeton sélectionné est introuvable.',
    missingDirection:
      'Indiquez une direction. Exemple : <code>!adam --move n</code><br><em>Directions : n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Direction inconnue : <strong>{value}</strong><br><br>Valeurs possibles : n, ne, e, se, s, sw, w, nw (ou en toutes lettres, comme north, northeast)',
    missingState: 'Indiquez un état.<br>Valeurs possibles : {states}',
    invalidState: 'État inconnu : <strong>{value}</strong><br><br>Valeurs possibles : {states}',
    missingAction:
      'Indiquez une action. Exemples : help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction: 'Action inconnue : <strong>{value}</strong><br><br>Actions connues : {actions}',
    accessDeniedConfig: 'Seul le MJ peut modifier les réglages.',
    accessDeniedProfileAssign: 'Seul le MJ peut attribuer des profils.',
    accessDeniedProfileRemove: 'Seul le MJ peut retirer des profils.',
    accessDeniedMacro: 'Seul le MJ peut installer la macro.',
    accessDeniedReset: 'Seul le MJ peut réinitialiser les réglages.',
    unknownCommand:
      'Commande inconnue. Tapez <code>!adam --help</code> pour voir la liste des commandes.',
    moveFailed: 'Le déplacement a échoué.',
    gridSizeInvalid:
      'La taille de la grille doit être un nombre entier compris entre 10 et 1000 (pixels).',
    moveDistanceInvalid:
      'La distance de déplacement doit être un nombre entier compris entre 1 et 20 (cases).',
    autoFaceInvalid: 'L’orientation automatique accepte seulement on ou off.',
    humourInvalid: 'L’humour accepte seulement on ou off.',
    langInvalid: 'Langue invalide. Langues disponibles : {locales}',
    profileUsage:
      'Syntaxe : <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Syntaxe : <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'Le profil <strong>{id}</strong> n’existe pas. Tapez <code>!adam --profile list</code> pour voir les profils disponibles.',
    profileUnknownSub:
      'Sous-commande de profil inconnue : <strong>{sub}</strong><br><br>Valeurs possibles : list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'ID de profil invalide : <strong>{id}</strong>. Utilisez uniquement des lettres, des chiffres, des traits d’union et des tirets bas (50 caractères maximum).',
    profileAlreadyExists:
      'Le profil <strong>{id}</strong> existe déjà. Modifiez-le avec <code>!adam --profile edit-side</code> ou supprimez-le d’abord.',
    profileNotFound: 'Profil <strong>{id}</strong> introuvable.',
    profileCreateUsage:
      'Syntaxe : <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Syntaxe : <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Syntaxe : <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Syntaxe : <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Syntaxe : <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Syntaxe : <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'Aucun brouillon en attente pour <strong>{id}</strong>. Envoyez-en un avec <code>!adam --profile draft</code>.',
    profileGmOnly: 'Seul le MJ peut créer des profils.',
    profileEditGmOnly: 'Seul le MJ peut modifier ce profil.',
    profileDeleteGmOnly: 'Seul le MJ peut supprimer ce profil.',
    profileGlobalReadOnly:
      'Le profil <strong>{id}</strong> est un profil global : seul le MJ peut le modifier.',
    profileNotOwned:
      'Le profil <strong>{id}</strong> ne vous appartient pas : vous ne pouvez pas le modifier.',
    profileModeRequiresDraft:
      'Dans cette partie, les nouveaux profils doivent être approuvés par le MJ. Envoyez un brouillon avec <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
    profileAssignNoControl:
      'Vous ne pouvez attribuer des profils personnels qu’aux jetons que vous contrôlez.',
    profileAssignNotOwned:
      'Vous ne pouvez attribuer que vos propres profils, et seulement aux jetons que vous contrôlez. Le profil <strong>{id}</strong> appartient à un autre joueur.',
    profileCreationModeInvalid:
      'Mode de création de profils invalide. Valeurs possibles : gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Seul le MJ peut examiner les brouillons en attente.',
    profileApproveGmOnly: 'Seul le MJ peut approuver les brouillons de profil.',
    profileRejectGmOnly: 'Seul le MJ peut refuser les brouillons de profil.',
    invalidAnimSet: 'Le jeu d’animation doit être north ou south.',
    invalidSideNumber: 'Le numéro de face doit être un nombre entier positif (1 ou plus).',
    noDrafts: 'Aucun brouillon de profil en attente.',
    profileDraftConflict:
      'Un brouillon en attente existe déjà pour <strong>{id}</strong> et appartient à un autre joueur.',
    profileDraftNotGmApproved:
      'On ne peut envoyer de brouillons que si le mode de création de profils est <code>gm-approved</code>.',
    profileApproveConflict:
      'Un profil actif nommé <strong>{id}</strong> existe déjà. Supprimez-le avant d’approuver ce brouillon.',
    macroExists: 'Une macro nommée « <strong>{name}</strong> » existe déjà.',
    showReadyMessageInvalid: 'Le message « prêt » accepte seulement on ou off.',
    simonUnknown:
      'Simon ne sait pas faire ça : <em>{command}</em><br><br>Essayez : <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> regarde maintenant vers <strong>{direction}</strong>.',
    stateSet: 'État de <strong>{token}</strong> : <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> – action : <strong>{action}</strong> → état : <strong>{state}</strong>.',
    profileAssigned: 'Profil <strong>{id}</strong> attribué à <strong>{token}</strong>.',
    profileRemoved: 'Profil retiré de <strong>{token}</strong>.',
    profileCreated: 'Profil <strong>{id}</strong> créé.',
    profileSideSet: 'Profil <strong>{id}</strong> : {state}/{animSet} → face {number}.',
    profileRenamed: 'Profil <strong>{id}</strong> renommé en <strong>{name}</strong>.',
    profileDeleted: 'Profil <strong>{id}</strong> supprimé.',
    profileDraftSubmitted:
      'Brouillon du profil <strong>{id}</strong> envoyé au MJ pour approbation.',
    profileDraftApproved:
      'Brouillon de profil <strong>{id}</strong> approuvé et ajouté aux profils actifs.',
    profileDraftRejected: 'Le brouillon du profil <strong>{id}</strong> a été refusé.',
    macroInstalled:
      'La macro globale « <strong>{name}</strong> » a été créée et est visible par tous les joueurs.',
    configUpdated: 'Réglages enregistrés.',
    settingsReset: '<strong>Tous les réglages ont repris leurs valeurs par défaut.</strong>',
    langSet: 'Langue réglée sur {locale}.',
  },
  settings: {
    gridSize: 'Taille de la grille',
    gridSizeDesc: '{size} px par case',
    moveDistance: 'Distance de déplacement',
    moveDistanceDesc: '{squares} case(s) — {pixels} px par déplacement',
    autoFace: 'Orientation automatique en se déplaçant',
    humour: 'Humour (easter eggs)',
    language: 'Langue',
    profileCreationMode: 'Création de profils',
    on: 'Activé',
    off: 'Désactivé',
    showReadyMessage: {
      label: 'Afficher le message « prêt » au chargement',
      desc: 'Chuchote au MJ une petite carte avec les boutons Menu, Aide et Réglages à chaque démarrage du bac à sable de l’API.',
    },
    moreInHelp: 'Le document d’aide liste toutes les commandes et tous les réglages.',
  },
  profiles: {
    none: 'Aucun profil de jeton animé n’est configuré.',
    noProfile: 'Aucun profil n’est attribué au jeton sélectionné.',
    id: 'ID du profil',
    displayName: 'Nom affiché',
    mappedStates: 'États associés',
    noneValue: '(aucun)',
    personal: 'personnel',
    owner: 'Propriétaire',
    submittedBy: 'envoyé par',
    approveHint:
      'Tapez !adam --profile approve &lt;id&gt; pour approuver ou reject &lt;id&gt; pour refuser.',
  },
  menu: {
    title: 'Pupitre de commande A.D.A.M.',
    movement: 'Déplacement',
    facing: 'Orientation',
    state: 'État',
    stateLabel: 'État',
    facingLabel: 'Orientation',
    profileLabel: 'Profil',
    noProfile: 'Aucun profil',
    help: 'Aide',
    config: 'Réglages',
    states: {
      idle: 'Repos',
      combat: 'Combat',
      walk: 'Marche',
      dash: 'Foncer',
      sneak: 'Discrétion',
      rage: 'Rage',
      spellcasting: 'Lancer un sort',
      help: 'Aider',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Version',
    updatedLabel: 'Mis à jour',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Propulsé par SIMON.<br>Qui ne s’appelle surtout pas Simon.',
    ready: 'MOD PRÊT',
  },
  buttons: {
    menu: 'Menu',
    help: 'Aide',
    settings: 'Réglages',
    hideReady: 'Masquer au chargement',
    installMacro: 'Installer la macro',
    helpHandout: 'Ouvrir le document d’aide',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> est prêt.',
    hint: 'Pour voir une petite carte « prêt » à chaque démarrage du bac à sable de l’API, activez « {setting} » dans les Réglages.',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> est prêt. Sélectionnez un jeton et ouvrez le menu pour le déplacer, l’orienter et l’animer, ou installez la macro ADAM-Menu pour vos joueurs.',
  },
  handout: {
    intro:
      'A.D.A.M. déplace, oriente et anime les jetons grâce aux commandes de chat, au pupitre de commande ou à des boutons placés dans vos propres entrées de journal.',
    commands: {
      heading: 'Commandes',
      note: 'Tapez les commandes exactement comme indiqué : leurs mots restent en anglais dans toutes les langues.',
      colCommand: 'Commande',
      colDescription: 'Effet',
    },
    settings: {
      heading: 'Réglages',
      body: 'Seul le MJ peut modifier les réglages. La plupart se règlent aussi dans les options One-Click du Mod.',
      colSetting: 'Réglage',
      colCommand: 'Commande',
      colDefault: 'Par défaut',
    },
    languages: {
      heading: 'Langues',
      body: 'Choisissez la langue avec !adam --config language <code>.',
      switch: 'Cliquez sur un code pour passer à cette langue.',
      colCode: 'Code',
      colName: 'Langue',
      colNative: 'Nom d’origine',
    },
  },
  names: {
    token: 'Jeton',
    unknownToken: 'Jeton inconnu',
  },
  reference: {
    movement: {
      title: 'Déplacement',
      note: 'Directions : {directions} (ou en toutes lettres : north, northeast, etc.)',
      move: 'Fait avancer le jeton sélectionné d’un pas.',
    },
    facing: {
      title: 'Orientation',
      face: 'Tourne le jeton sans le déplacer.',
    },
    state: {
      title: 'État',
      note: 'États : {states}',
      state: 'Règle l’état de déplacement ou d’action du jeton.',
      action: 'Autre nom de <code>--state</code>. Accepte aussi spellcast et mage-hand.',
    },
    menu: {
      title: 'Menu',
      menu: 'Ouvre le pupitre de commande A.D.A.M. pour le jeton sélectionné.',
    },
    config: {
      title: 'Réglages (MJ)',
      show: 'Affiche les réglages actuels.',
      gridSize: 'Pixels par case de la grille (par défaut : 70).',
      moveDistance: 'Cases par déplacement (par défaut : 1).',
      autoFace: 'Tourne le jeton dans le sens de son déplacement (par défaut : on).',
      humour: 'Réponses easter eggs (par défaut : on).',
      language: 'Langue des messages (par exemple fr, de, ja).',
      profileCreationMode:
        'Qui peut créer des profils : gm-only (par défaut), gm-approved ou all-users.',
      reset: 'Remet tous les réglages à leur valeur par défaut.',
    },
    profiles: {
      title: 'Profils de jetons animés',
      note: 'Un profil relie l’état et l’orientation d’un jeton aux faces d’un jeton de table aléatoire.',
      list: 'Liste tous les profils.',
      show: 'Affiche le profil du jeton sélectionné.',
      create: 'Crée un nouveau profil vide.',
      editSide: 'Choisit la face affichée pour un état et une orientation.',
      rename: 'Renomme un profil.',
      delete: 'Supprime un profil.',
      assign: 'Attribue un profil au jeton sélectionné.',
      remove: 'Retire le profil du jeton sélectionné.',
    },
    drafts: {
      title: 'Brouillons à faire approuver par le MJ',
      draft: 'Envoie un brouillon de profil au MJ pour examen.',
      draftSide: 'Choisit, dans un brouillon, la face affichée pour un état et une orientation.',
      review: 'Liste les brouillons en attente d’examen (MJ seulement).',
      approve: 'Approuve un brouillon (MJ seulement).',
      reject: 'Refuse un brouillon (MJ seulement).',
    },
    info: {
      title: 'Informations',
      version: 'Affiche la version.',
      credits: 'Affiche les crédits.',
      help: 'Affiche cette aide.',
      installMacro: 'Installe la macro ADAM-Menu (MJ seulement).',
    },
    simon: {
      title: 'Alias easter egg',
      move: 'Identique à <code>{command} --move</code>.',
      state: 'Identique à <code>{command} --state</code>.',
      face: 'Identique à <code>{command} --face</code>.',
      action: 'Identique à <code>{command} --action</code>.',
    },
    journal: {
      title: 'Panneaux de commande dans le journal',
      note: 'Placez des boutons dans vos propres entrées de journal pour vous créer des panneaux de commande. Par exemple :',
      moveN: 'Aller vers le nord.',
      moveNw: 'Aller vers le nord-ouest.',
      menu: 'Ouvrir le pupitre de commande.',
    },
  },
};

export default TRANSLATION;
