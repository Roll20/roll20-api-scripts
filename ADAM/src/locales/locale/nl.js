const TRANSLATION = {
  titles: {
    error: 'Fout',
    noTokenSelected: 'Geen token geselecteerd',
    tokenError: 'Tokenfout',
    missingDirection: 'Richting ontbreekt',
    invalidDirection: 'Ongeldige richting',
    missingState: 'Status ontbreekt',
    invalidState: 'Ongeldige status',
    missingAction: 'Actie ontbreekt',
    invalidAction: 'Ongeldige actie',
    accessDenied: 'Toegang geweigerd',
    invalidValue: 'Ongeldige waarde',
    unknownCommand: 'Onbekend commando',
    moveError: 'Verplaatsingsfout',
    macroExists: 'Macro bestaat al',
    macroInstalled: 'Macro geïnstalleerd',
    invalidUsage: 'Ongeldig gebruik',
    profileAssigned: 'Profiel toegewezen',
    profileRemoved: 'Profiel losgekoppeld',
    unknownProfile: 'Onbekend profiel',
    configuration: 'Configuratie',
    settingsReset: 'Instellingen teruggezet',
    scriptReady: 'Mod klaar',
    versionInfo: 'Versie-informatie',
    creditsTitle: 'Credits',
    adamsMenu: 'A.D.A.M. Bedieningspaneel',
    adamsHelp: 'A.D.A.M. Help',
    adamsSettings: 'A.D.A.M. Instellingen',
    profiles: 'Geconfigureerde profielen',
    tokenProfile: 'Tokenprofiel',
    success: 'Gelukt',
    langSet: 'Taal ingesteld',
    langInvalid: 'Ongeldige taal',
    profileCreated: 'Profiel aangemaakt',
    profileUpdated: 'Profiel bijgewerkt',
    profileDeleted: 'Profiel verwijderd',
    profileRenamed: 'Profiel hernoemd',
    draftSubmitted: 'Concept ingediend',
    draftApproved: 'Concept goedgekeurd',
    draftRejected: 'Concept afgewezen',
    pendingDrafts: 'Openstaande profielconcepten',
    profileCreationMode: 'Modus voor profielen aanmaken',
    draftNotification: 'Profielconcept wacht op goedkeuring',
    welcome: 'Welkom bij A.D.A.M.',
  },
  errors: {
    noTokenSelected:
      'Geen token geselecteerd. Selecteer eerst een token en klik daarna op een richtingknop.',
    noTokenSelectedStill: 'Nog steeds geen token geselecteerd.',
    noTokenSelectedPersistent: 'Ik bewonder je doorzettingsvermogen. Selecteer eerst een token.',
    tokenNotFound: 'Het geselecteerde token kan niet worden gevonden.',
    missingDirection:
      'Geef een richting op. Voorbeeld: <code>!adam --move n</code><br><em>Richtingen: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Onbekende richting: <strong>{value}</strong><br><br>Geldig: n, ne, e, se, s, sw, w, nw (of volledige namen zoals north, northeast)',
    missingState: 'Geef een status op.<br>Geldig: {states}',
    invalidState: 'Onbekende status: <strong>{value}</strong><br><br>Geldig: {states}',
    missingAction:
      'Geef een actie op. Voorbeelden: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction: 'Onbekende actie: <strong>{value}</strong><br><br>Bekende acties: {actions}',
    accessDeniedConfig: 'Alleen de GM kan de configuratie wijzigen.',
    accessDeniedProfileAssign: 'Alleen de GM kan profielen toewijzen.',
    accessDeniedProfileRemove: 'Alleen de GM kan profielen loskoppelen.',
    accessDeniedMacro: "Alleen de GM kan macro's installeren.",
    accessDeniedReset: 'Alleen de GM kan de instellingen terugzetten.',
    unknownCommand:
      'Onbekend commando. Probeer <code>!adam --help</code> voor een lijst met beschikbare commando’s.',
    moveFailed: 'Verplaatsen mislukt.',
    gridSizeInvalid: 'De rastergrootte moet een geheel getal tussen 10 en 1000 (pixels) zijn.',
    moveDistanceInvalid:
      'De verplaatsingsafstand moet een geheel getal tussen 1 en 20 (vakjes) zijn.',
    autoFaceInvalid: 'De waarde voor automatisch draaien moet on of off zijn.',
    humourInvalid: 'De waarde voor humor moet on of off zijn.',
    langInvalid: 'Ongeldige taal. Ondersteund: {locales}',
    profileUsage:
      'Gebruik: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Gebruik: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'Profiel <strong>{id}</strong> bestaat niet. Gebruik <code>!adam --profile list</code> om de beschikbare profielen te bekijken.',
    profileUnknownSub:
      'Onbekend profielsubcommando: <strong>{sub}</strong><br><br>Geldig: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'Ongeldige profiel-ID: <strong>{id}</strong>. Gebruik alleen letters, cijfers, koppeltekens en underscores (max. 50 tekens).',
    profileAlreadyExists:
      'Profiel <strong>{id}</strong> bestaat al. Gebruik <code>!adam --profile edit-side</code> om het te wijzigen, of verwijder het eerst.',
    profileNotFound: 'Profiel <strong>{id}</strong> niet gevonden.',
    profileCreateUsage:
      'Gebruik: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Gebruik: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Gebruik: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Gebruik: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Gebruik: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Gebruik: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'Geen openstaand concept gevonden voor <strong>{id}</strong>. Dien er een in met <code>!adam --profile draft</code>.',
    profileGmOnly: 'Alleen de GM kan profielen aanmaken.',
    profileEditGmOnly: 'Alleen de GM kan dit profiel wijzigen.',
    profileDeleteGmOnly: 'Alleen de GM kan dit profiel verwijderen.',
    profileGlobalReadOnly:
      'Profiel <strong>{id}</strong> is een globaal profiel en kan alleen door de GM worden gewijzigd.',
    profileNotOwned:
      'Profiel <strong>{id}</strong> is niet van jou, dus je kunt het niet wijzigen.',
    profileModeRequiresDraft:
      'In dit spel is voor het aanmaken van profielen goedkeuring van de GM nodig. Gebruik <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> om een concept in te dienen.',
    profileAssignNoControl:
      'Je kunt persoonlijke profielen alleen toewijzen aan tokens die je bestuurt.',
    profileAssignNotOwned:
      'Je kunt alleen je eigen profielen toewijzen aan tokens die je bestuurt. Profiel <strong>{id}</strong> is van een andere speler.',
    profileCreationModeInvalid:
      'Ongeldige modus voor profielen aanmaken. Geldig: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Alleen de GM kan openstaande concepten beoordelen.',
    profileApproveGmOnly: 'Alleen de GM kan profielconcepten goedkeuren.',
    profileRejectGmOnly: 'Alleen de GM kan profielconcepten afwijzen.',
    invalidAnimSet: 'De animatieset moet north of south zijn.',
    invalidSideNumber: 'Het zijdenummer moet een positief geheel getal zijn (1 of hoger).',
    noDrafts: 'Geen openstaande profielconcepten.',
    profileDraftConflict:
      'Er bestaat al een openstaand concept voor <strong>{id}</strong> en dat is van een andere speler.',
    profileDraftNotGmApproved:
      'Concepten indienen kan alleen als de modus voor profielen aanmaken <code>gm-approved</code> is.',
    profileApproveConflict:
      'Er bestaat al een actief profiel met de naam <strong>{id}</strong>. Verwijder dat eerst voordat je dit concept goedkeurt.',
    macroExists: "Er bestaat al een macro met de naam '<strong>{name}</strong>'.",
    showReadyMessageInvalid: 'De waarde voor het klaarbericht moet on of off zijn.',
    simonUnknown:
      'Simon weet niet hoe hij dit moet doen: <em>{command}</em><br><br>Probeer: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> kijkt nu naar <strong>{direction}</strong>.',
    stateSet: 'Status van <strong>{token}</strong> ingesteld op <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> actie: <strong>{action}</strong> → status: <strong>{state}</strong>.',
    profileAssigned: 'Profiel <strong>{id}</strong> toegewezen aan <strong>{token}</strong>.',
    profileRemoved: 'Profiel losgekoppeld van <strong>{token}</strong>.',
    profileCreated: 'Profiel <strong>{id}</strong> aangemaakt.',
    profileSideSet: 'Profiel <strong>{id}</strong>: {state}/{animSet} → zijde {number}.',
    profileRenamed: 'Profiel <strong>{id}</strong> hernoemd naar <strong>{name}</strong>.',
    profileDeleted: 'Profiel <strong>{id}</strong> verwijderd.',
    profileDraftSubmitted:
      'Concept voor profiel <strong>{id}</strong> ingediend ter goedkeuring door de GM.',
    profileDraftApproved:
      'Profielconcept <strong>{id}</strong> goedgekeurd en toegevoegd aan de actieve profielen.',
    profileDraftRejected: 'Profielconcept <strong>{id}</strong> is afgewezen.',
    macroInstalled:
      "De globale macro '<strong>{name}</strong>' is aangemaakt en is zichtbaar voor alle spelers.",
    configUpdated: 'Instellingen bijgewerkt.',
    settingsReset: '<strong>Instellingen teruggezet naar de fabrieksinstellingen.</strong>',
    langSet: 'Taal ingesteld op {locale}.',
  },
  settings: {
    gridSize: 'Rastergrootte',
    gridSizeDesc: '{size}px per vakje',
    moveDistance: 'Verplaatsingsafstand',
    moveDistanceDesc: '{squares} vakje(s) — {pixels}px per verplaatsing',
    autoFace: 'Automatisch draaien bij verplaatsen',
    humour: 'Humor (paaseieren)',
    language: 'Taal',
    profileCreationMode: 'Modus voor profielen aanmaken',
    on: 'Aan',
    off: 'Uit',
    showReadyMessage: {
      label: 'Klaarbericht tonen bij laden',
      desc: 'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
    },
    moreInHelp: 'De Help-handout bevat alle commando’s en instellingen.',
  },
  profiles: {
    none: 'Er zijn geen geanimeerde tokenprofielen geconfigureerd.',
    noProfile: 'Aan het geselecteerde token is geen profiel toegewezen.',
    id: 'Profiel-ID',
    displayName: 'Weergavenaam',
    mappedStates: 'Gekoppelde statussen',
    noneValue: '(geen)',
    personal: 'persoonlijk',
    owner: 'Eigenaar',
    submittedBy: 'ingediend door',
    approveHint:
      'Gebruik !adam --profile approve &lt;id&gt; om goed te keuren of reject &lt;id&gt; om af te wijzen.',
  },
  menu: {
    title: 'A.D.A.M. Bedieningspaneel',
    movement: 'Beweging',
    facing: 'Kijkrichting',
    state: 'Status',
    stateLabel: 'Status',
    facingLabel: 'Kijkrichting',
    profileLabel: 'Profiel',
    noProfile: 'Geen profiel',
    help: 'Help',
    config: 'Instellingen',
    states: {
      idle: 'Rust',
      combat: 'Gevecht',
      walk: 'Lopen',
      dash: 'Sprinten',
      sneak: 'Sluipen',
      rage: 'Razernij',
      spellcasting: 'Toveren',
      help: 'Helpen',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Versie',
    updatedLabel: 'Bijgewerkt',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Aangedreven door SIMON.<br>Heet absoluut geen Simon.',
    ready: 'MOD KLAAR',
  },
  buttons: {
    menu: 'Menu',
    help: 'Help',
    settings: 'Instellingen',
    hideReady: 'Verbergen bij laden',
    installMacro: 'Macro installeren',
    helpHandout: 'Help-handout openen',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> is klaar.',
    hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaarkaart te zien.',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> is klaar. Selecteer een token en open het menu om het te verplaatsen, te draaien en te animeren, of installeer de ADAM-Menu-macro voor je spelers.',
  },
  handout: {
    intro:
      'A.D.A.M. verplaatst, draait en animeert tokens met chatcommando’s, het menu van het bedieningspaneel of knoppen in je eigen journaalitems.',
    commands: {
      heading: 'Commando’s',
      note: 'Typ de commando’s precies zoals ze hier staan: de woorden ervan blijven in elke taal Engels.',
      colCommand: 'Commando',
      colDescription: 'Wat het doet',
    },
    settings: {
      heading: 'Instellingen',
      body: 'Alleen de GM kan instellingen wijzigen. De meeste kun je ook instellen in de One-Click-opties van de Mod.',
      colSetting: 'Instelling',
      colCommand: 'Commando',
      colDefault: 'Standaard',
    },
    languages: {
      heading: 'Talen',
      body: 'Kies de taal met !adam --config language <code>.',
      switch: 'Klik op een code om naar die taal over te schakelen.',
      colCode: 'Code',
      colName: 'Taal',
      colNative: 'Eigen naam',
    },
  },
  names: {
    token: 'Token',
    unknownToken: 'Onbekend token',
  },
  reference: {
    movement: {
      title: 'Beweging',
      note: 'Richtingen: {directions} (of voluit: north, northeast, enz.)',
      move: 'Verplaatst het geselecteerde token één vakje.',
    },
    facing: {
      title: 'Kijkrichting',
      face: 'Draait het token zonder het te verplaatsen.',
    },
    state: {
      title: 'Status',
      note: 'Statussen: {states}',
      state: 'Stelt de bewegings- of actiestatus van het token in.',
      action: 'Andere naam voor <code>--state</code>. Accepteert ook spellcast en mage-hand.',
    },
    menu: {
      title: 'Menu',
      menu: 'Opent het A.D.A.M.-bedieningspaneel voor het geselecteerde token.',
    },
    config: {
      title: 'Instellingen (GM)',
      show: 'Toont de huidige instellingen.',
      gridSize: 'Pixels per rastervakje (standaard: 70).',
      moveDistance: 'Vakjes per verplaatsing (standaard: 1).',
      autoFace: 'Draait het token mee als het beweegt (standaard: on).',
      humour: 'Antwoorden met paaseieren (standaard: on).',
      language: 'Taal van de berichten (bijvoorbeeld fr, de, ja).',
      profileCreationMode:
        'Wie profielen mag aanmaken: gm-only (standaard), gm-approved of all-users.',
      reset: 'Zet alle instellingen terug naar de standaardwaarden.',
    },
    profiles: {
      title: 'Geanimeerde tokenprofielen',
      note: 'Een profiel koppelt de status en kijkrichting van een token aan de zijden van een token uit een rollable table.',
      list: 'Toont alle profielen.',
      show: 'Toont het profiel van het geselecteerde token.',
      create: 'Maakt een nieuw, leeg profiel aan.',
      editSide: 'Kiest de zijde die bij een status en kijkrichting wordt getoond.',
      rename: 'Geeft een profiel een andere naam.',
      delete: 'Verwijdert een profiel.',
      assign: 'Geeft het geselecteerde token een profiel.',
      remove: 'Koppelt het profiel los van het geselecteerde token.',
    },
    drafts: {
      title: 'Concepten ter goedkeuring door de GM',
      draft: 'Dient een profielconcept in dat de GM beoordeelt.',
      draftSide: 'Kiest in een concept de zijde die bij een status en kijkrichting wordt getoond.',
      review: 'Toont de concepten die op beoordeling wachten (alleen GM).',
      approve: 'Keurt een concept goed (alleen GM).',
      reject: 'Wijst een concept af (alleen GM).',
    },
    info: {
      title: 'Informatie',
      version: 'Toont de versie.',
      credits: 'Toont de credits.',
      help: 'Toont deze hulp.',
      installMacro: 'Installeert de ADAM-Menu-macro (alleen GM).',
    },
    simon: {
      title: 'Paasei-alias',
      move: 'Hetzelfde als <code>{command} --move</code>.',
      state: 'Hetzelfde als <code>{command} --state</code>.',
      face: 'Hetzelfde als <code>{command} --face</code>.',
      action: 'Hetzelfde als <code>{command} --action</code>.',
    },
    journal: {
      title: 'Knoppenpanelen in het journaal',
      note: 'Zet knoppen in je eigen journaalitems om knoppenpanelen te maken. Bijvoorbeeld:',
      moveN: 'Naar het noorden.',
      moveNw: 'Naar het noordwesten.',
      menu: 'Opent het bedieningspaneel.',
    },
  },
};

export default TRANSLATION;
