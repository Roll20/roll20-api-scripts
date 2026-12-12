const TRANSLATION = {
  titles: {
    menu: 'Einstellungen für Konzentration',
    help: 'Befehle für Konzentration',
    status: 'Wer konzentriert sich?',
    advantage: 'Vorteil bei Konzentrationswürfen',
    reset: 'Konzentration zurücksetzen',
    concentration: 'Konzentration',
    save: 'Rettungswurf für Konzentration',
    check: 'Konzentrationswurf',
  },
  welcome: {
    body: 'Concentration {version} ist bereit. Wähle zum Start den Spielstein eines Zauberwirkers aus und tippe {command} mit einem beliebigen Zaubernamen. Im Menü findest du die Einstellungen.',
  },
  ready: {
    body: 'Concentration {version} ist bereit.',
    hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
  },
  messages: {
    migrated:
      'Von Version 1.0 aktualisiert. Deine Einstellungen und die Vorteilsliste bleiben erhalten, und deine alten Makros funktionieren weiter.',
    reconciled:
      'Mit der Karte abgeglichen: {added} konzentrierende Spielsteine gefunden, {dropped} alte Einträge entfernt.',
    settingChanged: '{setting} steht jetzt auf {value}.',
    confirmReset:
      'Alle Einstellungen auf die Standardwerte zurücksetzen und die Vorteilsliste leeren? Konzentrationsmarker auf der Karte bleiben erhalten.',
    reset: 'Einstellungen auf die Standardwerte zurückgesetzt.',
    journal: 'Handouts neu erstellt: {help} und {deck}.',
  },
  notices: {
    started: '{name} konzentriert sich jetzt auf {spell}.',
    startedNoSpell: '{name} konzentriert sich jetzt.',
    switched: '{name} beendet die Konzentration auf {old} und konzentriert sich jetzt auf {spell}.',
    switchedNoSpell: '{name} konzentriert sich jetzt.',
    ended: '{name} konzentriert sich nicht mehr auf {spell}.',
    endedNoSpell: '{name} konzentriert sich nicht mehr.',
    lost: '{name} verliert die Konzentration auf {spell}.',
    lostNoSpell: '{name} verliert die Konzentration.',
    kept: '{name} hält die Konzentration auf {spell}.',
    keptNoSpell: '{name} hält die Konzentration.',
    zeroHp: '{name} fällt auf 0 Trefferpunkte und verliert die Konzentration auf {spell}.',
    zeroHpNoSpell: '{name} fällt auf 0 Trefferpunkte und verliert die Konzentration.',
    checkNeeded:
      '{name} muss einen Rettungswurf auf Konstitution ablegen, um die Konzentration zu halten: {dc}.',
  },
  save: {
    dc: 'SG',
    dcValue: 'SG {dc}',
    modifier: 'Modifikator',
    roll: 'Wurf',
    advantageRoll: '{first} und {second} (Vorteil)',
    success: 'Erfolg',
    failure: 'Fehlschlag',
  },
  menu: {
    concentratingCount: 'Konzentrieren sich gerade: {count}',
    settings: 'Einstellungen',
    footer:
      'Tippe {command}, um hierher zurückzukehren. Jede Schaltfläche steht auch im Handout „{deck}“.',
  },
  status: {
    none: 'Niemand konzentriert sich.',
  },
  advantage: {
    intro:
      'Charaktere, die auf „An“ stehen, legen ihre Rettungswürfe für Konzentration mit Vorteil ab, wie mit dem Talent Kriegszauberer. Das gilt für automatisch gewürfelte Rettungswürfe.',
    none: 'In diesem Spiel gibt es keine Charaktere.',
  },
  buttons: {
    roll: 'Würfeln',
    advantage: 'Vorteil',
    status: 'Status',
    advantageMenu: 'Vorteilsmenü',
    help: 'Hilfe',
    reset: 'Zurücksetzen',
    confirmReset: 'Einstellungen zurücksetzen',
    end: 'Beenden',
    menu: 'Menü',
    concentrate: 'Konzentrieren auf…',
    toggle: 'Umschalten',
    journal: 'Handouts neu erstellen',
    deck: 'Befehlsdeck',
    hideReady: 'Beim Laden ausblenden',
  },
  prompts: {
    spell: 'Zauber',
  },
  values: {
    on: 'An',
    off: 'Aus',
    bar: 'Leiste {bar}',
    unnamed: 'Unbenannt',
    sendTo: {
      everyone: 'Alle',
      character: 'Charakter',
      gm: 'SL',
    },
    supportMode: {
      basic: 'Einfach',
      detailed: 'Ausführlich',
    },
  },
  settings: {
    language: {
      label: 'Sprache',
      desc: 'Die Sprache für Chatnachrichten und Handouts.',
    },
    command: {
      label: 'Befehl',
      desc: 'Der Chatbefehl, ohne das „!“. Makros aus Version 1.0 verwenden concentration.',
    },
    statusmarker: {
      label: 'Statusmarker',
      desc: 'Der Marker auf dem Spielstein, der Konzentration anzeigt. Eigene Statusmarker sind möglich.',
    },
    bar: {
      label: 'TP-Leiste',
      desc: 'Die Leiste des Spielsteins mit den Trefferpunkten. Schaden daran verlangt einen Rettungswurf für Konzentration.',
    },
    send_reminder_to: {
      label: 'Erinnerung senden an',
      desc: 'Wer Konzentrationsnachrichten und Rettungswürfe sieht: alle, die SL oder die Spieler des Charakters (die SL erhält eine Kopie).',
    },
    auto_add_concentration_marker: {
      label: 'Auto-Marker setzen',
      desc: 'Den Marker setzen, wenn ein Konzentrationszauber vom Bogen gewirkt wird.',
      hint: 'Bögen für D&D 5e 2014 (OGL) und 2024.',
    },
    auto_roll_save: {
      label: 'Auto-Rettungswurf',
      desc: 'Den Rettungswurf würfeln, sobald ein konzentrierender Spielstein Schaden nimmt. Wenn aus, hat die Erinnerung die Schaltflächen „Würfeln“ und „Vorteil“.',
    },
    show_roll_button: {
      label: 'Wurf-Schaltflächen',
      desc: 'Die Schaltflächen „Würfeln“ und „Vorteil“ zur Erinnerung hinzufügen, wenn „Auto-Rettungswurf“ aus ist.',
    },
    end_at_zero: {
      label: 'Ende bei 0 TP',
      desc: 'Die Konzentration ohne Rettungswurf beenden, wenn ein Spielstein auf 0 Trefferpunkte fällt.',
    },
    bonus_attribute: {
      label: 'Bonusattribut',
      desc: 'Das Attribut vom Bogen, das zu Rettungswürfen für Konzentration addiert wird. constitution_save_mod funktioniert mit den Bögen für D&D 5e 2014 und 2024.',
    },
    debug: {
      label: 'Debug-Modus',
      desc: 'Notizen zur Zaubererkennung und zu Rettungswürfen in die API-Konsole schreiben, für Support-Anfragen.',
    },
    support_mode: {
      label: 'Support-Modus',
      desc: 'Wie viel der „Debug-Modus“ schreibt: Einfach (kurz) oder Ausführlich.',
    },
    showReadyMessage: {
      label: 'Bereit-Meldung beim Laden zeigen',
      desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Status.',
    },
  },
  help: {
    menu: 'Ohne Auswahl (SL): die Einstellungen öffnen. Mit ausgewählten Spielsteinen: die Konzentration beginnen oder beenden.',
    toggle:
      'Mit den ausgewählten Spielsteinen die Konzentration auf einen Zauber beginnen. Nenne einen anderen Zauber, um zu wechseln; derselbe Befehl noch einmal beendet sie.',
    end: 'Die Konzentration der ausgewählten Spielsteine beenden.',
    status: 'Auflisten, wer sich konzentriert, mit Schaltflächen „Beenden“.',
    config: 'Eine Einstellung ändern, zum Beispiel config auto_roll_save|false.',
    advantageMenu: 'Wählen, welche Charaktere Rettungswürfe für Konzentration mit Vorteil ablegen.',
    toggleAdvantage: 'Vorteil für einen Charakter an- oder ausschalten.',
    roll: 'Einen Rettungswurf über die Schaltfläche „Würfeln“ oder „Vorteil“ einer Erinnerung würfeln.',
    journal: 'Die Handouts „Hilfe“ und „Befehlsdeck“ neu erstellen.',
    reset: 'Alle Einstellungen auf die Standardwerte zurücksetzen.',
    help: 'Diese Liste zeigen.',
    footer:
      'Die vollständige Anleitung steht im Handout „{help}“, die Schaltflächen stehen im Handout „{deck}“.',
    playerFooter: 'Wähle zuerst deinen Spielstein aus.',
  },
  errors: {
    noSelection: 'Wähle zuerst einen Spielstein aus.',
    notYours: 'Du kannst die Konzentration nur für Spielsteine ändern, die du steuerst.',
    gmOnly: 'Nur die SL kann diesen Befehl verwenden.',
    notConcentrating: 'Dieser Spielstein konzentriert sich nicht.',
    unknownSetting: 'Es gibt keine Einstellung namens „{key}“.',
    badSettingValue: '„{value}“ ist kein gültiger Wert für {key}.',
    rollExpired: 'Diese Schaltfläche ist abgelaufen.',
    unknownCharacter: 'Diesen Charakter gibt es nicht mehr.',
    internal: 'Etwas ist schiefgelaufen. Die API-Konsole zeigt die Details.',
  },
  hints: {
    noSelection: 'Wähle den Spielstein des Zauberwirkers aus und führe den Befehl dann erneut aus.',
    rollExpired:
      'Schaltflächen funktionieren einmal und 10 Minuten lang. Füge dem Spielstein erneut Schaden zu, um eine neue zu bekommen.',
    unknownSetting: 'Tippe den Befehl ohne Auswahl, um die Einstellungen zu sehen.',
  },
  warnings: {
    unknownMarker:
      'Der Statusmarker „{marker}“ gehört nicht zu den Markern dieses Spiels. Wähle in den Einstellungen einen anderen.',
  },
  deck: {
    subtitle: 'Befehlsdeck',
    selected: 'Ausgewählte Spielsteine',
    selectedDesc: 'Wähle zuerst den Spielstein des Zauberwirkers aus.',
    table: 'Am Spieltisch',
    tableDesc: 'Sieh nach, wer sich konzentriert und wer Vorteil auf seine Rettungswürfe hat.',
    tools: 'Werkzeuge',
    toolsDesc: 'Einstellungen, die Befehlsliste und die Handouts.',
    footer: 'Die vollständige Anleitung steht im Handout „{help}“.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Konzentrationsmarker, Erinnerungen und Rettungswürfe für D&D 5e',
    overview: {
      heading: 'Überblick',
      body: 'Concentration hält fest, wer sich auf welchen Zauber konzentriert. Es setzt einen Marker auf den Spielstein des Zauberwirkers, würfelt einen Rettungswurf auf Konstitution (oder fordert ihn an), wenn dieser Spielstein Schaden nimmt, und gibt der Runde Bescheid, wenn die Konzentration endet.',
    },
    quickStart: {
      heading: 'Schnellstart',
      steps: [
        'Wähle den Spielstein des Zauberwirkers aus und tippe !concentration, gefolgt vom Zauber, zum Beispiel !concentration Bless.',
        'Ändere die Trefferpunkte des Spielsteins in der Blase seiner Leiste. Gewürfelt wird gegen SG 10 oder gegen die Hälfte des Schadens, wenn das mehr ist.',
        'Führe denselben Befehl erneut aus oder entferne den Marker, um die Konzentration zu beenden.',
        'Tippe !concentration ohne Auswahl, um die Einstellungen zu öffnen.',
      ],
    },
    concentrating: {
      heading: 'Konzentration halten',
      points: [
        'Wer einen anderen Zauber nennt, wechselt die Konzentration auf diesen, genau wie beim Wirken eines neuen Konzentrationszaubers.',
        'Wer den Marker von Hand auf einen Spielstein setzt, beginnt die Konzentration ohne Zauber; den Marker zu entfernen oder den Spielstein zu löschen, beendet sie.',
        'Ein neuer verknüpfter Spielstein eines konzentrierenden Charakters bekommt den Marker, und ein eingefügter Spielstein mit Marker wird mitverfolgt.',
        'Spielsteine eines Charakters mit verknüpfter Trefferpunkteleiste teilen sich die Konzentration. Nicht verknüpfte Spielsteine, etwa eine Horde Goblins von einem Bogen, konzentrieren sich jeder für sich.',
        'Alle sehen eine Nachricht, wenn die Konzentration beginnt, wechselt oder endet, es sei denn, „Erinnerung senden an“ ist anders eingestellt.',
      ],
    },
    saves: {
      heading: 'Rettungswürfe für Konzentration',
      points: [
        'Der SG ist 10 oder die Hälfte des erlittenen Schadens, je nachdem, was höher ist, höchstens SG 30.',
        'Der Modifikator kommt aus dem „Bonusattribut“ auf dem Bogen des Charakters; ein fehlender Wert zählt als 0.',
        '„Auto-Rettungswurf“ würfelt sofort. Ist er aus, hat die Erinnerung die Schaltflächen „Würfeln“ und „Vorteil“ für den Spieler oder die SL.',
        'Ein misslungener Rettungswurf beendet die Konzentration. Mit „Ende bei 0 TP“ an endet sie bei 0 Trefferpunkten ohne Rettungswurf.',
        'Das „Vorteilsmenü“ gibt einem Charakter Vorteil auf automatische Rettungswürfe, wie es das Talent Kriegszauberer tut.',
      ],
    },
    automatic: {
      heading: 'Vom Bogen gewirkte Zauber',
      points: [
        'Mit „Auto-Marker setzen“ an setzt das Wirken eines Konzentrationszaubers von einem Bogen für D&D 5e 2014 (OGL) oder 2024 den Marker.',
        'Markiert werden die Spielsteine des Zauberwirkers auf der Seite, die er gerade ansieht; gibt es dort keine, die auf einer beliebigen Seite.',
        'Es zählen nur Karten der SL, eines anderen Mods oder eines Spielers des Charakters. Denselben Zauber erneut zu wirken, ändert nichts.',
        'Eine Karte aus D&D 2024, die Konzentration nur im Text erwähnt, etwa das Talent Kriegszauberer, kann Konzentration beginnen, ersetzt aber nie einen Zauber.',
        'Bögen für D&D 2024 brauchen eventuell den Experimental-API-Server. Schalte den „Debug-Modus“ ein, um zu sehen, warum ein Zauber erkannt wurde oder nicht.',
      ],
    },
    players: {
      heading: 'Spieler',
      points: [
        'Spieler können die Konzentration für Spielsteine, die sie steuern, beginnen und beenden und bei ihren eigenen Rettungswürfen die Schaltflächen „Würfeln“ und „Vorteil“ nutzen.',
        'Steht „Erinnerung senden an“ auf „Charakter“, werden Nachrichten den Spielern des Charakters und der SL zugeflüstert.',
      ],
    },
    commands: {
      heading: 'Befehle',
      intro: 'Auch andere Mods wie ScriptCards können diese Befehle senden.',
      colCommand: 'Befehl',
      colDesc: 'Was er tut',
    },
    settings: {
      heading: 'Einstellungen',
      intro:
        'Ändere Einstellungen mit den Schaltflächen auf der Einstellungskarte oder mit config <key>|<value>. Einige lassen sich auch auf der Seite des Mods festlegen.',
      colKey: 'Schlüssel',
      colName: 'Name',
      colDesc: 'Was sie tut',
    },
    upgrading: {
      heading: 'Upgrade von Version 1.0',
      points: [
        'Einstellungen, die Vorteilsliste und alle Befehle funktionieren weiter.',
        'Nachrichten sagen jetzt, wann die Konzentration endet und auf welchen Zauber.',
        'Spielsteine, die den Marker schon tragen, werden beim Start erkannt.',
      ],
    },
    troubleshooting: {
      heading: 'Fehlerbehebung',
      points: [
        'Kein Rettungswurf, wenn die Trefferpunkte sinken: Prüfe, ob der Spielstein den Marker hat und ob „TP-Leiste“ die Leiste ist, die du geändert hast. Schaden durch andere Mods wie AlterBars wird innerhalb von 2 Sekunden nach deren Befehl bemerkt.',
        'Der Modifikator ist 0: Vergleiche das „Bonusattribut“ mit dem Bogen des Charakters.',
        'Vom Bogen gewirkte Zauber werden nicht erkannt: Schalte den „Debug-Modus“ ein, wirke den Zauber erneut und lies die API-Konsole.',
        'Zwei Charaktere haben denselben Namen: Die Erkennung nimmt den ersten Treffer. Gib Charakteren eindeutige Namen.',
      ],
    },
    languages: {
      heading: 'Sprachen',
      body: 'Concentration ist in die folgenden Sprachen übersetzt. Wähle eine mit der Einstellung „Sprache“.',
      colCode: 'Code',
      colName: 'Sprache',
      colNative: 'Eigenbezeichnung',
      switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
    },
    credits: {
      heading: 'Mitwirkende',
      original: 'Original-Mod von',
      maintainer: 'Gepflegt von',
      support: 'Melde Fehler und Vorschläge im Roll20-Mod-Forum oder auf GitHub.',
    },
    footer: 'Schaltflächen für jede Aktion stehen im Handout „{deck}“.',
  },
};

export default TRANSLATION;
