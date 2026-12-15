const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel-Einstellungen',
    help: 'ModPanel-Befehle',
    test: 'Mod Panel for Roll20 – Testkarten',
    wizard: 'Einrichtungsassistent',
    status: 'Gruppenstatus',
    note: 'Notiz',
    publicCard: 'Öffentliche Nachricht',
    journal: 'Handouts',
  },
  welcome: {
    body: '**ModPanel {version}** ist installiert. Es ist der Begleiter der Browsererweiterung Mod Panel for Roll20: Sende die Testkarten, um zu sehen, wie die Erweiterung Mod-Karten aus dem Chat in ihr Seitenpanel verschiebt.',
  },
  ready: {
    body: '**ModPanel {version}** ist bereit.',
    hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
  },
  menu: {
    body: 'Sende Testkarten, um die Erweiterung Mod Panel for Roll20 auszuprobieren, oder öffne das Hilfe-Handout, um zu erfahren, was sie tut und wie andere Mods sie nutzen können.',
  },
  test: {
    intro:
      'Jede Schaltfläche sendet eine Kartenart. Mit der Erweiterung wandern markierte Karten in ihr Panel; ohne sie bleiben sie im Chat.',
    wizardStep: 'Schritt {step} von {steps}: {text}',
    wizardSize: 'Wähle eine Größe.',
    wizardColour: 'Wähle eine Farbe.',
    wizardConfirm: 'Bestätige.',
    wizardKeyNote: 'Jeder Schritt hat denselben Schlüssel, daher ersetzt jeder den vorherigen.',
    wizardDone: '**Fertig.** Alle drei Schritte sind abgeschlossen.',
    wizardCancelled: 'Abgebrochen.',
    status: 'Beispiel-Trefferpunkte: **{value}** von {max} ({count}-mal aktualisiert).',
    statusNote: 'Diese Karte hat einen Schlüssel, daher ersetzt Aktualisieren sie im Panel.',
    note: 'Notiz {count}: Notizen haben keinen Schlüssel, daher stapeln sie sich.',
    plainFirst:
      'Einfaches Flüstern A, ohne Markierung. Die Erweiterung verschiebt es als Flüstern von einem Mod, außer „{sender}“ steht in ihrer Liste der Absender, die nie verschoben werden.',
    plainSecond: 'Einfaches Flüstern B, vom selben Absender, daher lässt Roll20 den Namen weg.',
    publicBody:
      'Eine öffentliche Nachricht an alle, ohne Markierung. Die Erweiterung verschiebt sie nie.',
  },
  buttons: {
    menu: 'Menü',
    test: 'Testkarten',
    help: 'Hilfe',
    settings: 'Einstellungen',
    hideReady: 'Beim Laden ausblenden',
    wizard: 'Assistent',
    status: 'Status',
    note: 'Notiz',
    plain: 'Einfaches Flüstern',
    public: 'Öffentliche Nachricht',
    small: 'Klein',
    large: 'Groß',
    red: 'Rot',
    blue: 'Blau',
    confirm: 'Bestätigen',
    cancel: 'Abbrechen',
    startAgain: 'Neu beginnen',
    refresh: 'Aktualisieren',
  },
  values: {
    on: 'An',
    off: 'Aus',
  },
  settings: {
    language: {
      label: 'Sprache',
      desc: 'Sprache der Karten und des Hilfe-Handouts.',
    },
    allowPlayerTest: {
      label: 'Spieler dürfen Testkarten senden',
      desc: 'Spieler dürfen sich die Testkarten selbst senden. Wenn aus, kann das nur die SL.',
    },
    showReadyMessage: {
      label: 'Bereit-Meldung beim Laden zeigen',
      desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
    },
  },
  help: {
    menu: 'Das Menü öffnen.',
    test: 'Das Testkarten-Menü öffnen.',
    testParts:
      'Eine Testkarte senden: den Assistenten, die Statuskarte, eine Notiz, zweimal einfaches Flüstern oder eine öffentliche Nachricht.',
    set: 'Die Einstellungen öffnen oder eine ändern.',
    journal: 'Das Hilfe-Handout neu erstellen.',
    help: 'Diese Befehlsliste zeigen.',
    handout: 'Die vollständige Anleitung steht im Handout {handout}.',
  },
  journal: {
    rebuilt: 'Das Hilfe-Handout wurde neu erstellt.',
  },
  errors: {
    gmOnly: 'Nur die SL kann diesen ModPanel-Befehl verwenden.',
    playerTestOff: 'Die SL hat Spielern nicht erlaubt, die Testkarten zu senden.',
    unknownCommand: 'Unbekannter ModPanel-Befehl: {command}',
    badSetting: '{key} kann nicht auf „{value}“ gesetzt werden.',
    badSettingHint: 'Öffne die Einstellungen mit !modpanel set und nutze die Schaltflächen.',
    internal: 'In ModPanel ist etwas schiefgelaufen. Die Details stehen in der API-Konsole.',
  },
  handout: {
    subtitle: 'Begleiter der Browsererweiterung Mod Panel for Roll20',
    versionLabel: 'Version',
    overview: {
      heading: 'Was es ist',
      body: 'Mod Panel for Roll20 ist eine Browsererweiterung, die Mod-Karten (Menüs, Abfragen, Assistenten und Statuskarten) aus dem Chat in ein Seitenpanel verschiebt, damit der Chat den Spielern bleibt. Sie verschiebt Karten, die ein Mod dafür markiert, Flüsternachrichten von jedem Mod und Flüsternachrichten von Absendern, die du einträgst; öffentliche Nachrichten und alles andere bleiben im Chat.',
      unchanged:
        'Sie ändert nur, was dein eigener Browser anzeigt. Nichts wird aus dem Spiel oder seinem Chat-Archiv entfernt. Ohne die Erweiterung oder wenn sie ausgeschaltet ist, zeigt der Chat jede Karte genau wie vorher, sodass am Tisch Spieler mit und ohne Erweiterung gemischt sein können.',
    },
    install: {
      heading: 'Die Erweiterung installieren',
      stores:
        'Links zum Chrome Web Store, zu Microsoft Edge Add-ons und zu Firefox Add-ons werden hier ergänzt, sobald die Erweiterung veröffentlicht ist. Bis dahin lade sie entpackt:',
      steps: [
        'Öffne die Erweiterungsseite deines Browsers (chrome://extensions in Chrome, edge://extensions in Edge).',
        'Schalte den Entwicklermodus ein.',
        'Klicke auf Entpackte Erweiterung laden und wähle den Ordner der Erweiterung.',
        'Öffne oder lade dein Roll20-Spiel neu. Das Panel erscheint neben dem Chat.',
      ],
      firefox:
        'Öffne in Firefox about:debugging#/runtime/this-firefox, klicke auf „Load Temporary Add-on“ (Temporäres Add-on laden) und wähle die Datei manifest.json im Ordner der Erweiterung. Sie bleibt, bis Firefox geschlossen wird.',
      mod: 'Dieser Mod ist optional: Die Erweiterung funktioniert auch ohne ihn. Installiere ihn für die Testkarten und diese Anleitung, und damit andere Mods ihre Karten über seine API markieren können.',
    },
    using: {
      heading: 'Das Panel verwenden',
      points: [
        'Jeder installiert die Erweiterung für sich: Die SL und jeder Spieler sehen nur die Karten, die ihnen zugeflüstert werden.',
        'Das Panel folgt dem hellen oder dunklen Design von Roll20, oder du legst es in den Einstellungen (⚙) auf eines davon fest.',
        'Wähle in den Einstellungen ein schwebendes Fenster oder ein linkes Seitenpanel. Ziehe das schwebende Fenster an der Titelleiste und ändere seine Größe an der Ecke. Das linke Seitenpanel sitzt am linken Bildschirmrand und schiebt die Werkzeugleiste von Roll20 nach rechts.',
        '⧉ öffnet das Panel in einem eigenen Fenster, zum Beispiel auf einem zweiten Monitor. Schließe dieses Fenster oder klicke erneut auf ⧉, um das Panel zurückzuholen.',
        'Das Auswahlmenü oben zeigt die Karten aller Mods oder nur die der Mods, die du ankreuzt.',
        'Schaltflächen im Panel funktionieren wie im Chat: Ein Klick führt den Mod-Befehl als du aus.',
        '× auf einer Karte schließt sie; × auf einer Mod-Überschrift leert diesen Mod. – klappt das schwebende Fenster auf seine Titelleiste ein; « klappt das linke Seitenpanel zu einem schmalen Streifen ein. Neue Karten werden gezählt, solange es eingeklappt ist.',
        'Move whispers from any Mod in den Einstellungen (⚙) ist anfangs eingeschaltet: Jedes Flüstern, das ein Mod sendet, wandert ins Panel, auch von Mods, die ihre Karten nicht markieren. Darunter trägst du Absender ein, deren Flüstern immer verschoben werden soll, und Absender, deren Karten nie verschoben werden sollen.',
        'Entferne das Häkchen bei Move Mod cards out of chat, um alle Karten auf einmal in den Chat zurückzuholen, zum Beispiel wenn der Roll20-Support dich bittet, Erweiterungen auszuschalten.',
        'Nach einem Neuladen baut sich das Panel aus dem Chatverlauf neu auf. Karten, die mit noarchive gesendet wurden, sind nicht in diesem Verlauf und daher weg, genau wie im Chat.',
      ],
    },
    testing: {
      heading: 'Testkarten',
      intro:
        'Tippe !modpanel test oder klicke im Menü auf Testkarten. Die Karten werden dem zugeflüstert, der sie anfordert (auch Spielern, wenn die SL es erlaubt):',
      points: [
        'Assistent: drei Schritte mit einem gemeinsamen Schlüssel, daher zeigt das Panel nur den aktuellen Schritt. Abbrechen beendet ihn.',
        'Status: eine Karte mit Schlüssel, die Aktualisieren an Ort und Stelle ersetzt.',
        'Notiz: Notizen haben keinen Schlüssel, daher stapeln sie sich.',
        'Einfaches Flüstern: zwei unmarkierte Flüsternachrichten von einem zweiten Absender, um die Einstellung für jeden Mod und die Absenderlisten auszuprobieren.',
        'Öffentliche Nachricht: an alle gesendet, daher bleibt sie immer im Chat.',
      ],
    },
    authors: {
      heading: 'Für Mod-Autoren',
      intro:
        'Um eine Karte ans Panel zu senden, setze irgendwo in die Karte einen versteckten Markierungs-Span:',
      points: [
        'mod gruppiert deine Karten im Panel. Verwende nur Buchstaben, Ziffern, - und _.',
        'key ist optional. Eine neue Karte mit demselben mod und key ersetzt die frühere, sodass ein Assistent nur seinen aktuellen Schritt zeigt. Karten ohne key stapeln sich.',
        'title ist optional und erscheint in der Kopfzeile der Karte. Er darf kein | enthalten.',
        'Ohne die Erweiterung ist der Span unsichtbar, weil Roll20 Spans mit display:none beibehält, sodass der Chat die Karte wie gewohnt zeigt.',
        'Setze nie doppelte eckige Klammern (einen Inline-Wurf) in Karten-HTML: Roll20 würfelt sie, und ein fehlerhafter Wurf kann die API-Sandbox aufhängen.',
        'Ein Paar Sternchen macht Text im Chat kursiv. Sende &#42; für ein wörtliches Sternchen.',
      ],
      apiIntro:
        'Ist ModPanel installiert, verwende ModPanel.tag(mod, key, title). Es bereinigt mod und key, entfernt | aus dem Titel, maskiert ihn und gibt den Span zurück:',
      fallbackIntro:
        'Damit dein Mod auch ohne ModPanel funktioniert, kopiere diese Hilfsfunktion hinein. Ohne ModPanel schreibt sie den Span selbst, halte dich bei den Werten also an die Regeln oben:',
    },
    privacy: {
      heading: 'Datenschutz',
      body: 'Schreibe keine Geheimnisse in Karten. Eine Karte im Panel ist nicht privater als ein Flüstern im Chat.',
    },
    commands: {
      heading: 'Befehle',
      intro:
        'Spieler können nur die Testkarten verwenden, und nur wenn die SL es erlaubt. Alle anderen Befehle sind für die SL.',
      colCommand: 'Befehl',
      colDesc: 'Funktion',
    },
    settings: {
      heading: 'Einstellungen',
      intro: 'Ändere sie mit !modpanel set oder auf der Mod-Seite im Bildschirm API Scripts.',
      colKey: 'Einstellung',
      colName: 'Name',
      colDesc: 'Funktion',
    },
    languages: {
      heading: 'Sprachen',
      body: 'Die Karten und dieses Handout gibt es in 24 Sprachen.',
      switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      colCode: 'Code',
      colName: 'Sprache',
      colNative: 'Eigenbezeichnung',
    },
    credits: {
      heading: 'Mitwirkende',
      maintainer: 'Geschrieben von',
    },
    footer: 'Tippe !modpanel für das Menü.',
  },
};

export default TRANSLATION;
