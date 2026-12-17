const TRANSLATION = {
  titles: {
    error: 'Fehler',
    noTokenSelected: 'Kein Token ausgewählt',
    tokenError: 'Token-Fehler',
    missingDirection: 'Richtung fehlt',
    invalidDirection: 'Ungültige Richtung',
    missingState: 'Zustand fehlt',
    invalidState: 'Ungültiger Zustand',
    missingAction: 'Aktion fehlt',
    invalidAction: 'Ungültige Aktion',
    accessDenied: 'Zugriff verweigert',
    invalidValue: 'Ungültiger Wert',
    unknownCommand: 'Unbekannter Befehl',
    moveError: 'Bewegungsfehler',
    macroExists: 'Makro schon vorhanden',
    macroInstalled: 'Makro installiert',
    invalidUsage: 'Falsche Verwendung',
    profileAssigned: 'Profil zugewiesen',
    profileRemoved: 'Profil entfernt',
    unknownProfile: 'Unbekanntes Profil',
    configuration: 'Einstellungen',
    settingsReset: 'Einstellungen zurückgesetzt',
    scriptReady: 'Mod bereit',
    versionInfo: 'Versionsinfo',
    creditsTitle: 'Credits',
    adamsMenu: 'A.D.A.M.-Steuerpult',
    adamsHelp: 'A.D.A.M.-Hilfe',
    adamsSettings: 'A.D.A.M.-Einstellungen',
    profiles: 'Eingerichtete Profile',
    tokenProfile: 'Token-Profil',
    success: 'Erledigt',
    langSet: 'Sprache geändert',
    langInvalid: 'Ungültige Sprache',
    profileCreated: 'Profil erstellt',
    profileUpdated: 'Profil aktualisiert',
    profileDeleted: 'Profil gelöscht',
    profileRenamed: 'Profil umbenannt',
    draftSubmitted: 'Entwurf eingereicht',
    draftApproved: 'Entwurf genehmigt',
    draftRejected: 'Entwurf abgelehnt',
    pendingDrafts: 'Offene Profilentwürfe',
    profileCreationMode: 'Wer darf Profile erstellen?',
    draftNotification: 'Neuer Profilentwurf',
    welcome: 'Willkommen bei A.D.A.M.',
  },
  errors: {
    noTokenSelected:
      'Kein Token ausgewählt. Wähle zuerst einen Token aus und klicke dann auf eine Richtung.',
    noTokenSelectedStill: 'Immer noch kein Token ausgewählt.',
    noTokenSelectedPersistent: 'Ich bewundere deine Hartnäckigkeit. Wähle zuerst einen Token aus.',
    tokenNotFound: 'Der ausgewählte Token wurde nicht gefunden.',
    missingDirection:
      'Bitte gib eine Richtung an. Beispiel: <code>!adam --move n</code><br><em>Richtungen: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Unbekannte Richtung: <strong>{value}</strong><br><br>Möglich sind: n, ne, e, se, s, sw, w, nw (oder ausgeschrieben, etwa north, northeast)',
    missingState: 'Bitte gib einen Zustand an.<br>Möglich sind: {states}',
    invalidState: 'Unbekannter Zustand: <strong>{value}</strong><br><br>Möglich sind: {states}',
    missingAction:
      'Bitte gib eine Aktion an. Beispiele: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction:
      'Unbekannte Aktion: <strong>{value}</strong><br><br>Bekannte Aktionen: {actions}',
    accessDeniedConfig: 'Nur die SL kann die Einstellungen ändern.',
    accessDeniedProfileAssign: 'Nur die SL kann Profile zuweisen.',
    accessDeniedProfileRemove: 'Nur die SL kann Profile entfernen.',
    accessDeniedMacro: 'Nur die SL kann das Makro installieren.',
    accessDeniedReset: 'Nur die SL kann die Einstellungen zurücksetzen.',
    unknownCommand:
      'Unbekannter Befehl. Mit <code>!adam --help</code> bekommst du eine Liste aller Befehle.',
    moveFailed: 'Die Bewegung hat nicht geklappt.',
    gridSizeInvalid: 'Die Rastergröße muss eine ganze Zahl zwischen 10 und 1000 (Pixel) sein.',
    moveDistanceInvalid: 'Die Bewegungsweite muss eine ganze Zahl zwischen 1 und 20 (Felder) sein.',
    autoFaceInvalid: 'Für automatisches Ausrichten gilt nur on oder off.',
    humourInvalid: 'Für Humor gilt nur on oder off.',
    langInvalid: 'Ungültige Sprache. Verfügbar: {locales}',
    profileUsage:
      'Verwendung: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Verwendung: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'Das Profil <strong>{id}</strong> gibt es nicht. Mit <code>!adam --profile list</code> siehst du alle Profile.',
    profileUnknownSub:
      'Unbekannter Profil-Unterbefehl: <strong>{sub}</strong><br><br>Möglich sind: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'Ungültige Profil-ID: <strong>{id}</strong>. Erlaubt sind nur Buchstaben, Ziffern, Binde- und Unterstriche (höchstens 50 Zeichen).',
    profileAlreadyExists:
      'Das Profil <strong>{id}</strong> gibt es schon. Ändere es mit <code>!adam --profile edit-side</code> oder lösche es zuerst.',
    profileNotFound: 'Profil <strong>{id}</strong> nicht gefunden.',
    profileCreateUsage:
      'Verwendung: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Verwendung: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Verwendung: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Verwendung: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Verwendung: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Verwendung: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'Für <strong>{id}</strong> gibt es keinen offenen Entwurf. Reiche einen mit <code>!adam --profile draft</code> ein.',
    profileGmOnly: 'Nur die SL kann Profile erstellen.',
    profileEditGmOnly: 'Nur die SL kann dieses Profil ändern.',
    profileDeleteGmOnly: 'Nur die SL kann dieses Profil löschen.',
    profileGlobalReadOnly:
      'Das Profil <strong>{id}</strong> ist ein globales Profil und kann nur von der SL geändert werden.',
    profileNotOwned:
      'Das Profil <strong>{id}</strong> gehört dir nicht, daher kannst du es nicht ändern.',
    profileModeRequiresDraft:
      'In dieser Runde muss die SL neue Profile genehmigen. Reiche mit <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> einen Entwurf ein.',
    profileAssignNoControl: 'Du kannst persönliche Profile nur Tokens zuweisen, die du steuerst.',
    profileAssignNotOwned:
      'Du kannst nur deine eigenen Profile zuweisen, und nur Tokens, die du steuerst. Das Profil <strong>{id}</strong> gehört jemand anderem.',
    profileCreationModeInvalid:
      'Ungültiger Wert dafür, wer Profile erstellen darf. Möglich sind: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Nur die SL kann offene Entwürfe prüfen.',
    profileApproveGmOnly: 'Nur die SL kann Profilentwürfe genehmigen.',
    profileRejectGmOnly: 'Nur die SL kann Profilentwürfe ablehnen.',
    invalidAnimSet: 'Der Animationssatz muss north oder south sein.',
    invalidSideNumber: 'Die Seitennummer muss eine positive ganze Zahl sein (ab 1).',
    noDrafts: 'Keine offenen Profilentwürfe.',
    profileDraftConflict:
      'Für <strong>{id}</strong> gibt es schon einen offenen Entwurf, und der gehört jemand anderem.',
    profileDraftNotGmApproved:
      'Entwürfe lassen sich nur einreichen, wenn die Profilerstellung auf <code>gm-approved</code> steht.',
    profileApproveConflict:
      'Ein aktives Profil namens <strong>{id}</strong> gibt es schon. Lösche es, bevor du diesen Entwurf genehmigst.',
    macroExists: 'Ein Makro namens „<strong>{name}</strong>“ gibt es schon.',
    showReadyMessageInvalid: 'Für die Bereit-Meldung gilt nur on oder off.',
    simonUnknown:
      'Simon weiß nicht, wie das geht: <em>{command}</em><br><br>Versuch es mit: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> blickt jetzt nach <strong>{direction}</strong>.',
    stateSet: 'Zustand von <strong>{token}</strong> ist jetzt <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> – Aktion: <strong>{action}</strong> → Zustand: <strong>{state}</strong>.',
    profileAssigned: 'Profil <strong>{id}</strong> wurde <strong>{token}</strong> zugewiesen.',
    profileRemoved: 'Profil von <strong>{token}</strong> entfernt.',
    profileCreated: 'Profil <strong>{id}</strong> erstellt.',
    profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → Seite {number}.',
    profileRenamed: 'Profil <strong>{id}</strong> wurde in <strong>{name}</strong> umbenannt.',
    profileDeleted: 'Profil <strong>{id}</strong> gelöscht.',
    profileDraftSubmitted:
      'Entwurf für das Profil <strong>{id}</strong> wurde der SL zur Genehmigung geschickt.',
    profileDraftApproved:
      'Profilentwurf <strong>{id}</strong> genehmigt und zu den aktiven Profilen hinzugefügt.',
    profileDraftRejected: 'Der Profilentwurf <strong>{id}</strong> wurde abgelehnt.',
    macroInstalled:
      'Das globale Makro „<strong>{name}</strong>“ wurde erstellt und ist für alle Spieler sichtbar.',
    configUpdated: 'Einstellungen gespeichert.',
    settingsReset: '<strong>Alle Einstellungen auf die Standardwerte zurückgesetzt.</strong>',
    langSet: 'Sprache auf {locale} umgestellt.',
  },
  settings: {
    gridSize: 'Rastergröße',
    gridSizeDesc: '{size} px pro Feld',
    moveDistance: 'Bewegungsweite',
    moveDistanceDesc: '{squares} Feld(er) – {pixels} px pro Bewegung',
    autoFace: 'Beim Bewegen automatisch ausrichten',
    humour: 'Humor (Easter Eggs)',
    language: 'Sprache',
    profileCreationMode: 'Wer darf Profile erstellen?',
    on: 'An',
    off: 'Aus',
    showReadyMessage: {
      label: 'Bereit-Meldung beim Laden zeigen',
      desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Optionen.',
    },
    moreInHelp: 'Im Hilfe-Handout stehen alle Befehle und Einstellungen.',
  },
  profiles: {
    none: 'Es sind keine Profile für animierte Tokens eingerichtet.',
    noProfile: 'Dem ausgewählten Token ist kein Profil zugewiesen.',
    id: 'Profil-ID',
    displayName: 'Anzeigename',
    mappedStates: 'Zugeordnete Zustände',
    noneValue: '(keine)',
    personal: 'persönlich',
    owner: 'Besitzer',
    submittedBy: 'eingereicht von',
    approveHint:
      'Genehmige mit !adam --profile approve &lt;id&gt; oder lehne mit reject &lt;id&gt; ab.',
  },
  menu: {
    title: 'A.D.A.M.-Steuerpult',
    movement: 'Bewegung',
    facing: 'Blickrichtung',
    state: 'Zustand',
    stateLabel: 'Zustand',
    facingLabel: 'Blickrichtung',
    profileLabel: 'Profil',
    noProfile: 'Kein Profil',
    help: 'Hilfe',
    config: 'Optionen',
    states: {
      idle: 'Ruhe',
      combat: 'Kampf',
      walk: 'Gehen',
      dash: 'Spurt',
      sneak: 'Schleichen',
      rage: 'Kampfrausch',
      spellcasting: 'Zaubern',
      help: 'Helfen',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Version',
    updatedLabel: 'Aktualisiert',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Angetrieben von SIMON.<br>Heißt ganz bestimmt nicht Simon.',
    ready: 'MOD BEREIT',
  },
  buttons: {
    menu: 'Menü',
    help: 'Hilfe',
    settings: 'Optionen',
    hideReady: 'Beim Laden ausblenden',
    installMacro: 'Makro installieren',
    helpHandout: 'Hilfe-Handout öffnen',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> ist bereit.',
    hint: 'Wenn du bei jedem Start der API-Sandbox eine kurze Bereit-Karte sehen willst, schalte „{setting}“ in den Einstellungen ein.',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> ist bereit. Wähle einen Token aus und öffne das Menü, um ihn zu bewegen, auszurichten und zu animieren, oder installiere das Makro ADAM-Menu für deine Spieler.',
  },
  handout: {
    intro:
      'A.D.A.M. bewegt, dreht und animiert Tokens per Chatbefehl, über das Steuerpult oder über Schaltflächen in deinen eigenen Journaleinträgen.',
    commands: {
      heading: 'Befehle',
      note: 'Gib die Befehle genau so ein, wie sie hier stehen: Ihre Wörter bleiben in jeder Sprache Englisch.',
      colCommand: 'Befehl',
      colDescription: 'Was er macht',
    },
    settings: {
      heading: 'Einstellungen',
      body: 'Nur die SL kann Einstellungen ändern. Die meisten lassen sich auch in den One-Click-Optionen der Mod festlegen.',
      colSetting: 'Einstellung',
      colCommand: 'Befehl',
      colDefault: 'Standard',
    },
    languages: {
      heading: 'Sprachen',
      body: 'Wähle die Sprache mit !adam --config language <code>.',
      switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      colCode: 'Code',
      colName: 'Sprache',
      colNative: 'Eigenname',
    },
  },
  names: {
    token: 'Token',
    unknownToken: 'Unbekannter Token',
  },
  reference: {
    movement: {
      title: 'Bewegung',
      note: 'Richtungen: {directions} (oder ausgeschrieben: north, northeast usw.)',
      move: 'Bewegt den ausgewählten Token einen Schritt weiter.',
    },
    facing: {
      title: 'Blickrichtung',
      face: 'Dreht den Token, ohne ihn zu bewegen.',
    },
    state: {
      title: 'Zustand',
      note: 'Zustände: {states}',
      state: 'Setzt den Bewegungs- oder Aktionszustand des Tokens.',
      action: 'Anderer Name für <code>--state</code>. Versteht außerdem spellcast und mage-hand.',
    },
    menu: {
      title: 'Menü',
      menu: 'Öffnet das A.D.A.M.-Steuerpult für den ausgewählten Token.',
    },
    config: {
      title: 'Einstellungen (SL)',
      show: 'Zeigt die aktuellen Einstellungen.',
      gridSize: 'Pixel pro Rasterfeld (Standard: 70).',
      moveDistance: 'Felder pro Bewegung (Standard: 1).',
      autoFace: 'Dreht den Token beim Bewegen in die Laufrichtung (Standard: on).',
      humour: 'Antworten mit Easter Eggs (Standard: on).',
      language: 'Sprache der Meldungen (zum Beispiel fr, de, ja).',
      profileCreationMode:
        'Wer Profile erstellen darf: gm-only (Standard), gm-approved oder all-users.',
      reset: 'Setzt alle Einstellungen auf ihre Standardwerte zurück.',
    },
    profiles: {
      title: 'Profile für animierte Tokens',
      note: 'Ein Profil verknüpft Zustand und Blickrichtung eines Tokens mit den Seiten eines Rollable-Table-Tokens.',
      list: 'Listet alle Profile auf.',
      show: 'Zeigt das Profil des ausgewählten Tokens.',
      create: 'Erstellt ein neues, leeres Profil.',
      editSide: 'Legt fest, welche Seite für einen Zustand und eine Blickrichtung gezeigt wird.',
      rename: 'Benennt ein Profil um.',
      delete: 'Löscht ein Profil.',
      assign: 'Weist dem ausgewählten Token ein Profil zu.',
      remove: 'Entfernt das Profil vom ausgewählten Token.',
    },
    drafts: {
      title: 'Entwürfe zur Genehmigung durch die SL',
      draft: 'Schickt der SL einen Profilentwurf zur Prüfung.',
      draftSide:
        'Legt in einem Entwurf fest, welche Seite für einen Zustand und eine Blickrichtung gezeigt wird.',
      review: 'Listet die Entwürfe auf, die auf Prüfung warten (nur SL).',
      approve: 'Genehmigt einen Entwurf (nur SL).',
      reject: 'Lehnt einen Entwurf ab (nur SL).',
    },
    info: {
      title: 'Informationen',
      version: 'Zeigt die Version.',
      credits: 'Zeigt die Credits.',
      help: 'Zeigt diese Hilfe.',
      installMacro: 'Installiert das Makro ADAM-Menu (nur SL).',
    },
    simon: {
      title: 'Easter-Egg-Alias',
      move: 'Dasselbe wie <code>{command} --move</code>.',
      state: 'Dasselbe wie <code>{command} --state</code>.',
      face: 'Dasselbe wie <code>{command} --face</code>.',
      action: 'Dasselbe wie <code>{command} --action</code>.',
    },
    journal: {
      title: 'Steuerfelder im Journal',
      note: 'Lege Schaltflächen in deinen eigenen Journaleinträgen an und baue dir so Steuerfelder. Zum Beispiel:',
      moveN: 'Nach Norden bewegen.',
      moveNw: 'Nach Nordwesten bewegen.',
      menu: 'Steuerpult öffnen.',
    },
  },
};

export default TRANSLATION;
