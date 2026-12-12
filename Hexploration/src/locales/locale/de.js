const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** ist bereit. Zeichne Formen über das Gebiet, das verdeckt werden soll, wähle sie aus und klicke auf Füllen. Das Handout „{deck}“ hat für jeden Befehl eine Schaltfläche.',
  },
  ready: {
    body: '**Hexploration {version}** ist bereit.',
    hint: 'Wenn du bei jedem Start der API-Sandbox eine kurze Bereit-Karte sehen willst, schalte „{setting}“ in den Einstellungen ein.',
  },
  titles: {
    ready: 'Hexploration ist bereit.',
    settings: 'Hexploration-Einstellungen',
    languages: 'Sprache wählen',
    pageSettings: 'Seitenoptionen: {page}',
    status: 'Hexploration-Status: {page}',
    help: 'Hexploration-Befehle',
    confirm: 'Bitte bestätigen',
  },
  discovery: {
    title: 'Ort entdeckt',
  },
  menu: {
    draw: 'Zeichnen',
    reveal: 'Aufdecken und Verdecken',
    locations: 'Orte',
    tools: 'Werkzeuge',
    layerInUse: 'Neue Hexfelder werden auf der {layer} gezeichnet.',
    pageSettingsHelp:
      'Diese Einstellungen gelten nur für diese Seite. Mit ★ markierte Einstellungen haben Vorrang vor den globalen Einstellungen.',
  },
  buttons: {
    fill: 'Füllen',
    fillInverse: 'Umgekehrt füllen',
    undo: 'Füllen rückgängig',
    reveal: 'Aufdecken',
    conceal: 'Verdecken',
    explore: 'Erkunden',
    revealPage: 'Seite aufdecken',
    resetPage: 'Seite zurücksetzen',
    mark: 'Ort markieren',
    unmark: 'Markierung aufheben',
    name: 'Hexfeld benennen',
    place: 'Verborgene Stelle',
    explorer: 'Erkunder',
    explorerOff: 'Kein Erkunder',
    settings: 'Einstellungen',
    pageSettings: 'Seitenoptionen',
    status: 'Status',
    rescan: 'Neu einlesen',
    calibrate: 'Kalibrieren',
    calibrateReset: 'Kalibrierung zurücksetzen',
    help: 'Hilfe',
    menu: 'Menü',
    clearOverrides: 'Abweichungen löschen',
    confirmReset: 'Ja, alle Hexfelder entfernen',
    hideReady: 'Beim Laden ausblenden',
    deck: 'Command Deck',
  },
  prompts: {
    name: 'Name des Orts (leer lassen, um ihn zu löschen)',
    place: 'Name der Stelle (leer lassen, um die Stelle zu entfernen)',
  },
  values: {
    on: 'An',
    off: 'Aus',
    none: 'Keine',
    hexLayer: {
      auto: 'Auto (Vordergrund, falls verfügbar)',
      foreground: 'Vordergrundebene',
      objects: 'Token-Ebene',
    },
    revealBy: {
      players: 'Spieler-Token',
      characters: 'Charakter-Token',
      all: 'Alle Token',
    },
    revealMode: {
      clear: 'Entfernen',
      glimpse: 'Durchscheinen',
    },
    announce: {
      all: 'Alle',
      gm: 'Nur SL',
      off: 'Aus',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Füllen',
      fillInverse: 'Umgekehrt füllen',
      conceal: 'Verdecken',
    },
  },
  settings: {
    language: {
      label: 'Sprache',
      desc: 'Sprache für Menüs, Nachrichten und Handouts.',
    },
    hexLayer: {
      label: 'Hexfeld-Ebene',
      desc: 'Auf welcher Ebene neue Hexfelder gezeichnet werden. „Auto“ nimmt die Vordergrundebene (über den Token) und weicht auf die Token-Ebene aus, wenn das Spiel sie nicht unterstützt.',
    },
    fillColor: {
      label: 'Füllfarbe',
      desc: 'Farbe neuer Hexfelder. Für durchscheinende Hexfelder nimm rgba(), zum Beispiel rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Randfarbe',
      desc: 'Farbe des Umrisses neuer Hexfelder.',
    },
    labelColor: {
      label: 'Beschriftungsfarbe',
      desc: 'Farbe der Namensschilder auf benannten Hexfeldern, die nur die SL sieht.',
    },
    glimpseColor: {
      label: 'Durchscheinfarbe',
      desc: 'Farbe, die Hexfelder im Aufdeckmodus „Durchscheinen“ annehmen. Nimm eine durchscheinende rgba()-Farbe.',
    },
    strokeWidth: {
      label: 'Randbreite',
      desc: 'Breite des Umrisses neuer Hexfelder in Pixeln (0 bis 20).',
    },
    maxDistance: {
      label: 'Aufdeckreichweite',
      desc: 'Wird beim Füllen in den Hexfeldern gespeichert, also vor dem Füllen einstellen: Spätere Änderungen wirken sich nicht auf Hexfelder aus, die schon auf der Karte liegen. Ein Token muss höchstens so viele Hexfelder entfernt sein, um sie aufzudecken, egal wie weit er sieht; bei 0 werden sie nur aufgedeckt, wenn man sie betritt. Gedacht für Gebirge oder Wälder. Leer lassen für keine Begrenzung.',
    },
    revealDistance: {
      label: 'Sichtweite',
      desc: 'Wie viele Hexfelder rund um einen bewegten Token aufgedeckt werden (0 bis 20). Bei 0 werden nur die Hexfelder aufgedeckt, die der Token durchquert.',
    },
    lineOfSight: {
      label: 'Sichtlinie',
      desc: 'Wenn an, verdecken Hexfelder, die zugedeckt bleiben (etwa Berge, die mit einer Aufdeckreichweite gefüllt wurden), die Hexfelder dahinter. Das wirkt sich erst ab einer Sichtweite von 2 aus.',
    },
    revealPath: {
      label: 'Entlang des Wegs aufdecken',
      desc: 'Wenn an, wird jedes Hexfeld aufgedeckt, das ein Token beim Ziehen durchquert (auch über Wegpunkte), nicht nur das, auf dem er stehen bleibt.',
    },
    revealBy: {
      label: 'Aufdeckende Token',
      desc: 'Welche Token auf der Token-Ebene Hexfelder aufdecken: Token, die ein Spieler steuert, Token, die irgendeinen Charakter darstellen, oder alle Token.',
    },
    revealMode: {
      label: 'Aufdeckmodus',
      desc: '„Entfernen“ entfernt Hexfelder in Sichtweite. „Durchscheinen“ macht sie stattdessen durchscheinend; entfernt werden sie erst, wenn ein Token sie betritt.',
    },
    announce: {
      label: 'Entdeckungen ankündigen',
      desc: 'Wer die Chat-Nachricht sieht, wenn ein benannter Ort entdeckt wird.',
    },
    pingDiscoveries: {
      label: 'Entdeckungen anpingen',
      desc: 'Wenn an, wird die Ansicht der Spieler per Ping zu einem benannten Ort geholt, sobald er entdeckt wird.',
    },
    showReadyMessage: {
      label: 'Bereit-Meldung beim Laden zeigen',
      desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
    },
    hideCoveredTokens: {
      label: 'Verdeckte Token ausblenden',
      desc: 'Roll20 zeichnet Namen, Leisten und Auren über die Hexfelder. Wenn an, werden bei Token unter einem verdeckten Hexfeld der für Spieler sichtbare Name, die Leisten und die Auren ausgeschaltet und wieder eingeschaltet, sobald sie aufgedeckt werden.',
    },
  },
  status: {
    engine: 'Spiel-Engine',
    grid: 'Raster',
    layer: 'Hexfeld-Ebene',
    hexes: 'Hexfelder',
    named: 'Benannte Hexfelder',
    icons: 'Orts-Token',
    areas: 'Gebietsorte',
    places: 'Verborgene Stellen',
    foundPlaces: 'Gefundene Stellen',
    explorers: 'Erkunder-Token',
    glimpsed: 'Durchscheinende Hexfelder',
    pending: 'Orte, die auf eine Füllung warten',
    calibrated: 'Kalibriert',
    overrides: 'Seitenabweichungen',
    undo: 'Rückgängig möglich',
  },
  messages: {
    filled:
      'Füllen abgeschlossen. Gezeichnete Hexfelder: {created}. Neu gestaltet: {restyled}. Versteckte Orte: {icons}.',
    revealed: 'Aufgedeckte Hexfelder: {count}.',
    revealedPage: 'Alle Hexfelder der Seite aufgedeckt ({count}).',
    confirmReset:
      'Alle Hexfelder von „{page}“ entfernen ({count})? Versteckte Orte kehren auf ihre eigene Ebene zurück. „Füllen rückgängig“ kann das nicht ungeschehen machen.',
    resetPage: 'Von der Seite entfernte Hexfelder: {count}.',
    undone:
      'Letzte Füllung rückgängig gemacht. Entfernte Hexfelder: {removed}. Wiederhergestellte Hexfelder: {restored}.',
    named: 'Hexfelder mit dem Namen „{name}“: {count}.',
    unnamed: 'Gelöschte Namen: {count}.',
    marked:
      'In vorhandenen Hexfeldern versteckte Orte: {attached}. Warten auf die nächste Füllung, die sie abdeckt: {pending}.',
    unmarked: 'Token, die keine Orte mehr sind: {count}.',
    placed:
      'Verborgene Stellen mit dem Namen „{name}“: {count}. Ihre Fadenkreuze liegen auf der SL-Ebene.',
    placesRemoved: 'Entfernte verborgene Stellen: {count}.',
    explorersSet: 'Erkunder-Token: {count}. Aufgedeckte Hexfelder: {revealed}.',
    explorersCleared: 'Token, die keine Erkunder mehr sind: {count}.',
    settingChanged: '{setting} ist jetzt {value}.',
    rescanned:
      'Neu einlesen abgeschlossen. Behalten: {kept}. Übernommen: {adopted}. Neu zugeordnet: {moved}. Fehlend und vergessen: {dropped}. Neu verknüpfte Beschriftungen: {labels}. Neu verknüpfte Orts-Token: {icons}.',
    calibrated:
      'Raster kalibriert (Spaltenschritt {colStep}px, Zeilenschritt {rowStep}px). Neu einlesen: behalten {kept}, neu zugeordnet {moved}, übernommen {adopted}.',
    calibrationReset:
      'Kalibrierung entfernt. Neu einlesen: behalten {kept}, neu zugeordnet {moved}, übernommen {adopted}.',
    journalRebuilt: 'Die Handouts „{help}“ und „{deck}“ wurden neu erstellt.',
    migrated:
      'Deine Hexkarten aus Hexploration 1.x wurden aktualisiert. Wenn dieses Spiel aus einem Legacy-Spiel kopiert wurde, führe auf jeder Hexkarten-Seite „Neu einlesen“ aus.',
    pruned:
      'Gespeicherte Hexfelder, die es nicht mehr gibt und die vergessen wurden: {dropped}. Wenn dieses Spiel oder diese Seite kopiert wurde, führe auf der Seite „Neu einlesen“ aus, damit ihre Hexfelder wieder erfasst werden.',
  },
  warnings: {
    foregroundUnavailable:
      'Dieses Spiel unterstützt das Zeichnen auf der Vordergrundebene nicht, deshalb wurden die Hexfelder auf der Token-Ebene gezeichnet.',
    someFailed:
      'Hexfelder, die nicht gezeichnet werden konnten: {count}. Einzelheiten stehen in der API-Konsole.',
  },
  errors: {
    noPage: 'Die Seite, auf der gearbeitet werden soll, wurde nicht gefunden.',
    notHex: 'Diese Seite verwendet kein Hex-Raster.',
    noPolygons: 'Wähle eine oder mehrere gezeichnete Formen zum Füllen aus.',
    emptyArea: 'Der ausgewählte Bereich enthält keine Hexfeld-Mittelpunkte.',
    tooMany: 'Das wären zu viele Hexfelder auf einmal ({count}).',
    nothingToConceal: 'Wähle gezeichnete Formen oder Token zum Verdecken aus.',
    nothingToReveal: 'Wähle Hexfelder, gezeichnete Formen oder Token zum Aufdecken aus.',
    noTokens: 'Wähle zuerst einen oder mehrere Token aus.',
    noLocations: 'Wähle zuerst einen oder mehrere Token oder Kartenpins aus.',
    noHexes: 'Wähle zuerst ein oder mehrere Hexfelder aus (oder Token, die auf Hexfeldern stehen).',
    nothingToUndo: 'Es gibt keine Füllung, die rückgängig gemacht werden kann.',
    unknownCommand: 'Unbekannter Befehl: {command}',
    unknownSetting: 'Unbekannte Einstellung: {key}',
    unknownPageSetting: 'Einstellungen, die pro Seite festgelegt werden können: {keys}',
    invalidValue: '„{value}“ ist kein gültiger Wert für {key}.',
    calibrateNeedsTokens:
      'Wähle einen oder zwei Token aus, die in Hexfeld-Mittelpunkten eingerastet sind.',
    calibrateFailed: 'Mit diesen Token lässt sich nicht kalibrieren.',
    unexpected: 'Etwas ist schiefgegangen: {message}',
  },
  hints: {
    noPage: 'Öffne die Seite, auf der du arbeiten willst, oder wähle dort etwas aus.',
    notHex: 'Stelle das Raster der Seite in den Seiteneinstellungen auf Hex (V) oder Hex (H).',
    noPolygons:
      'Zeichne ein Polygon, ein Rechteck, eine Ellipse oder eine Freihandform um den Bereich, wähle sie aus und versuche es noch einmal.',
    emptyArea: 'Zeichne eine größere Form oder prüfe die Rastereinstellungen der Seite.',
    tooMany: 'Fülle einen kleineren Bereich oder teile den Bereich auf mehrere Formen auf.',
    noHexes:
      'Hexfelder liegen auf der Vordergrund- oder der Token-Ebene; wechsle auf diese Ebene, um sie auszuwählen.',
    unknownCommand: 'Gib !hexploration help ein, um die Befehle aufzulisten.',
    unknownSetting: 'Gib !hexploration set ein, um alle Einstellungen zu sehen.',
    calibrateNeedsTokens:
      'Lass einen Token in der Mitte eines Hexfelds einrasten und wähle ihn aus. Wähle zusätzlich einen zweiten Token, der in einem benachbarten Hexfeld derselben Zeile (Hex V) oder Spalte (Hex H) eingerastet ist, um auch die Hexfeldgröße zu korrigieren.',
    calibrateFailed:
      'Die beiden Token müssen in derselben Zeile (Hex V) oder derselben Spalte (Hex H) liegen und mindestens ein Hexfeld auseinander sein.',
    unexpected: 'Einzelheiten stehen im Protokoll der API-Konsole.',
  },
  help: {
    menu: 'Menü anzeigen.',
    fill: 'Die ausgewählten gezeichneten Formen mit Hexfeldern bedecken.',
    fillInverse: 'Die ganze Seite bedecken, außer innerhalb der ausgewählten Formen.',
    undo: 'Das letzte Füllen, umgekehrte Füllen oder Verdecken rückgängig machen und die dabei verwendeten Formen wiederherstellen.',
    reveal:
      'Die ausgewählten Hexfelder aufdecken, dazu die Hexfelder unter den ausgewählten Formen und Token.',
    revealPage: 'Alle Hexfelder der Seite ohne Ankündigungen aufdecken.',
    conceal: 'Den Bereich unter den ausgewählten Formen und Token wieder mit Hexfeldern bedecken.',
    explore: 'Rund um die ausgewählten Token aufdecken, als hätten sie sich gerade dorthin bewegt.',
    resetPage: 'Alle Hexfelder der Seite entfernen (mit Rückfrage).',
    name: 'Die ausgewählten Hexfelder oder die Hexfelder unter den ausgewählten Token benennen. Lass den Namen leer, um ihn zu löschen.',
    mark: 'Die ausgewählten Token zu versteckten Orten machen.',
    unmark: 'Die ausgewählten Token sind keine versteckten Orte mehr.',
    place:
      'Die ausgewählten Hexfelder (oder die Hexfelder unter den ausgewählten Token oder Pins) zu verborgenen Stellen machen, markiert durch ein Fadenkreuz auf der SL-Ebene. Lass den Namen leer, um sie zu entfernen.',
    explorer:
      'Die ausgewählten Token decken Hexfelder auf, egal was sie darstellen – für ein Haus, einen Wagen, ein Schiff oder einen Gruppenmarker.',
    explorerOff: 'Die ausgewählten Token sind keine Erkunder mehr.',
    set: 'Eine Einstellung ändern oder alle Einstellungen anzeigen.',
    pageSet: 'Eine Aufdeck-Einstellung nur für die aktuelle Seite abweichend festlegen.',
    pageClear: 'Die Abweichungen der aktuellen Seite entfernen.',
    rescan:
      'Die Hexfeldliste der Seite neu aufbauen, zum Beispiel nach dem Kopieren einer Seite oder eines Spiels.',
    calibrate:
      'Das Hexfeldraster an einem oder zwei ausgewählten Token ausrichten, die in Hexfeld-Mittelpunkten eingerastet sind.',
    calibrateReset: 'Die Kalibrierung der aktuellen Seite entfernen.',
    status: 'Zeigen, was Hexploration über die aktuelle Seite weiß.',
    journal: 'Die Handouts „Hilfe“ und „Command Deck“ neu erstellen.',
    help: 'Diese Liste anzeigen.',
    handout: 'Die vollständige Anleitung steht im Handout „{name}“.',
  },
  deck: {
    drawDesc:
      'Zeichne Formen um ein Gebiet, wähle sie aus und fülle sie. „Füllen rückgängig“ nimmt die letzte Füllung zurück.',
    revealDesc:
      'Wähle Hexfelder, Formen oder Token aus, um sie aufzudecken oder wieder zu verdecken. „Erkunden“ deckt rund um die ausgewählten Token auf, als hätten sie sich bewegt.',
    placesDesc:
      'Wähle Token oder Pins aus, um sie als Orte zu verstecken; wähle Hexfelder für eine verborgene Stelle mit SL-Fadenkreuz; wähle einen Haus- oder Schiffs-Token, um ihn zum Erkunder zu machen.',
    toolsDesc:
      'Einstellungen, Seitenabweichungen, Status, Neu einlesen kopierter Seiten und Kalibrieren des Rasters.',
    footer: 'Die vollständige Anleitung steht im Handout „{help}“.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Hexfeld für Hexfeld erkunden in Roll20',
    footer: 'Im Handout „{deck}“ findest du alles mit einem Klick.',
    overview: {
      heading: 'Überblick',
      body: 'Hexploration deckt eine Hexkarte mit undurchsichtigen Hexfeldern ab. Während die Gruppe reist, verschwinden die Hexfelder, die sie durchquert (und auf Wunsch auch die Hexfelder rundherum), sodass die Karte Hexfeld für Hexfeld zum Vorschein kommt. Unter den Hexfeldern lassen sich versteckte Orte platzieren, die angekündigt werden, sobald man sie findet. Das Ganze funktioniert in Jumpgate- und Legacy-Spielen, auf Hex-(V)- und Hex-(H)-Rastern jeder Größe.',
      demo: 'Kurze Demo ansehen (aus Version 1)',
    },
    quickStart: {
      heading: 'Schnellstart',
      steps: [
        'Öffne eine Seite, deren Raster auf Hex (V) oder Hex (H) steht.',
        'Zeichne eine oder mehrere Formen (Polygon, Rechteck, Ellipse oder Freihand) um das Gebiet, das verdeckt werden soll.',
        'Wähle die Formen aus und klicke im Command Deck auf Füllen (oder gib !hexploration fill ein). Die Formen werden durch Hexfelder ersetzt.',
        'Optional: Wähle vor dem Füllen Token für wichtige Orte aus und klicke auf „Ort markieren“. Sie werden unter den Hexfeldern versteckt und bei ihrer Entdeckung angekündigt.',
        'Bewege einen Spieler-Token. Jedes Hexfeld, das er durchquert, und die Hexfelder innerhalb seiner Sichtweite werden aufgedeckt.',
      ],
    },
    commands: {
      heading: 'Befehle',
      intro:
        'Nur die SL kann diese Befehle verwenden. Die meisten wirken auf die ausgewählten Objekte, die übrigen auf die Seite, die du gerade ansiehst.',
      mods: 'Auch andere Mods wie ScriptCards können diese Befehle senden. Die Antworten werden der SL zugeflüstert.',
      colCommand: 'Befehl',
      colDesc: 'Wirkung',
    },
    revealing: {
      heading: 'So funktioniert das Aufdecken',
      points: [
        'Nur Token auf der Token-Ebene decken Hexfelder auf. Welche Token zählen, legt „Aufdeckende Token“ fest: standardmäßig Spieler-Token, damit die SL Monster bewegen kann, ohne die Karte aufzudecken.',
        'Ein Token deckt jedes Hexfeld auf, das er bedeckt (große Token bedecken mehrere), und bei eingeschaltetem „Entlang des Wegs aufdecken“ auch jedes Hexfeld auf dem Weg, über den er gezogen wurde, samt Wegpunkten.',
        '„Sichtweite“ deckt die Hexfelder rund um jedes dieser Hexfelder auf, die nächsten zuerst. Ist „Sichtlinie“ an, bleibt ein Hexfeld verdeckt, solange zwischen ihm und dem Token ein verdecktes Hexfeld liegt. Da nähere Hexfelder meist zuerst aufgedeckt werden, ändert „Sichtlinie“ in offenem Gelände nichts: Sie zählt erst ab einer Sichtweite von 2 und nur bei Hexfeldern, die verdeckt bleiben, etwa Gelände, das mit einer „Aufdeckreichweite“ gefüllt wurde.',
        'Die „Aufdeckreichweite“ wird beim Füllen in jedem Hexfeld gespeichert; stell sie also vor dem Füllen ein, denn spätere Änderungen wirken sich nicht auf Hexfelder aus, die schon auf der Karte liegen. Ein Token muss höchstens so viele Hexfelder entfernt sein, um sie aufzudecken, egal wie weit er sieht; bei 0 werden sie nur aufgedeckt, wenn man sie betritt. Für ein Gebirge: Stell die „Aufdeckreichweite“ auf 0, fülle die Berge, setz sie wieder auf „keine“ und fülle dann das Land dahinter. Mit Sichtweite 3 und eingeschalteter „Sichtlinie“ sieht die Gruppe das offene Gelände um sich, aber weder die Berge noch das, was dahinter liegt. Jedes Berg-Hexfeld wird erst aufgedeckt, wenn ein Token es betritt.',
        'Im Modus „Durchscheinen“ werden Hexfelder in Sichtweite durchscheinend, statt zu verschwinden, und erst entfernt, wenn ein Token sie betritt. Durchscheinende Hexfelder blockieren die „Sichtlinie“ nicht.',
        'Roll20 zeichnet Namen, Leisten und Auren von Token über die Hexfelder. Ist „Verdeckte Token ausblenden“ an, werden bei einem Token unter einem verdeckten Hexfeld der für Spieler sichtbare Name, die Leisten und die Auren ausgeschaltet, bis er aufgedeckt wird, damit sich versteckte Monster nicht verraten. Schaltest du eines davon ein, während der Token verdeckt ist, bleibt es verborgen und wird eingeschaltet, sobald der Token aufgedeckt wird.',
        'Die API meldet keine Bewegungen, die andere Mods ausführen. Bewegungen durch TokenMod werden automatisch erkannt; bei anderen Mods wähle die Token aus und klicke auf „Erkunden“ oder rufe Hexploration.revealAround(token) aus deinem eigenen Mod auf.',
      ],
    },
    locations: {
      heading: 'Benannte Hexfelder und Orte',
      points: [
        '„Ort markieren“ macht die ausgewählten Token zu versteckten Orten. Ein Token, der schon unter einem Hexfeld liegt, wird sofort versteckt; sonst versteckt ihn die nächste Füllung, die ihn bedeckt.',
        'Token mit dem Statusmarker „weißer Turm“ werden beim Füllen ebenfalls als Orte behandelt, wie in Version 1.',
        'Versteckte Orts-Token werden auf die SL-Ebene verschoben. Wird ihr Hexfeld aufgedeckt, kehren sie mit sichtbarem Namen auf ihre eigene Ebene (Token- oder Kartenebene) zurück, und ihre Entdeckung wird angekündigt.',
        '„Hexfeld benennen“ gibt einem Hexfeld einen Namen, ganz ohne Token. Die SL sieht den Namen als Beschriftung auf der SL-Ebene, und er wird angekündigt, wenn das Hexfeld aufgedeckt wird. Jumpgate zeichnet die SL-Ebene unter der Vordergrundebene, daher sind die Beschriftungen in Jumpgate nur sichtbar, wenn „Hexfeld-Ebene“ auf die Token-Ebene gestellt ist.',
        '„Entdeckungen ankündigen“ legt fest, ob alle, nur die SL oder niemand die Ankündigung sieht. „Entdeckungen anpingen“ holt außerdem die Ansicht der Spieler zum Ort.',
      ],
    },
    places: {
      heading: 'Pins, Gebiete, verborgene Stellen und Erkunder',
      points: [
        '„Ort markieren“ funktioniert auch mit Kartenpins. Solange das Hexfeld verdeckt ist, sieht nur die SL den Pin; wird das Hexfeld aufgedeckt, wird der Pin wieder gezeigt und sein Titel angekündigt.',
        'Ein Orts-Token, der mehrere Hexfelder bedeckt, ist ein Gebietsort, etwa ein Dorf oder ein Wald. Er wird unter all diesen Hexfeldern versteckt, und sobald eines davon aufgedeckt wird, kommt das ganze Gebiet zum Vorschein.',
        '„Verborgene Stelle“ benennt die ausgewählten Hexfelder und zeichnet auf der SL-Ebene ein rotes Fadenkreuz über jedes davon, damit du siehst, wo verborgene Stellen liegen. Wird eine Stelle gefunden, wird sie angekündigt; ihr Fadenkreuz wird grau und bleibt für die SL sichtbar. „Verborgene Stelle“ mit leerem Namen entfernt die Stellen, ob gefunden oder nicht. Wie Namensschilder sind die Fadenkreuze in Jumpgate über verdeckten Hexfeldern nur zu sehen, wenn „Hexfeld-Ebene“ auf die Token-Ebene gestellt ist.',
        '„Erkunder“ lässt die ausgewählten Token Hexfelder aufdecken, egal was sie darstellen und wer sie steuert. So kann ein Haus, ein Wagen, ein Schiff oder ein Gruppenmarker statt eines Charakter-Tokens erkunden. Erkunder dürfen auf der Token-Ebene oder der Kartenebene liegen.',
      ],
    },
    settings: {
      heading: 'Einstellungen',
      intro:
        'Ändere Einstellungen mit !hexploration set (oder über die Schaltfläche „Einstellungen“). „Hexfeld-Ebene“, „Aufdeckende Token“ und „Sprache“ lassen sich auch auf der Einstellungsseite des Mods festlegen.',
      colKey: 'Schlüssel',
      colName: 'Einstellung',
      colDesc: 'Beschreibung',
      perPage: '(Pro Seite einstellbar.)',
    },
    jumpgate: {
      heading: 'Jumpgate und Legacy',
      points: [
        'Hexploration erkennt, welche Engine das Spiel verwendet, und zeichnet die passende Art von Form. Formen aus beiden Editoren lassen sich füllen.',
        'Steht „Hexfeld-Ebene“ auf „Auto“, werden Hexfelder auf der Vordergrundebene über den Token gezeichnet, sodass die Spieler nicht sehen, was darunter liegt. Ist die Vordergrundebene nicht verfügbar, wird stattdessen die Token-Ebene verwendet.',
        'Jumpgate zeichnet mathematisch regelmäßige Hexfelder, deren Form leicht von Legacy-Hexfeldern abweicht. Passen die Hexfelder nicht zum Raster einer Seite, lass einen Token in der Mitte eines Hexfelds einrasten, wähle ihn aus und klicke auf „Kalibrieren“. Wähle zwei Token in benachbarten Hexfeldern derselben Zeile (Hex V) oder Spalte (Hex H) aus, um auch die Hexfeldgröße zu korrigieren.',
        'Wird eine Seite oder ein Spiel kopiert, bekommen die Hexfelder neue IDs. Führe auf der Seite „Neu einlesen“ aus, damit sie samt ihren Namensschildern und Orts-Token wieder erfasst werden.',
      ],
    },
    upgrading: {
      heading: 'Umstieg von Version 1',
      points: [
        'Version 2 braucht PathMath, MatrixMath, Vector Math und HTML Builder nicht mehr. Du kannst sie entfernen, sofern kein anderer Mod sie verwendet.',
        'Vorhandene Hexkarten, Namen, Orts-Token und Einstellungen werden beim ersten Start automatisch übernommen.',
        'Die Befehle aus Version 1, auch das Makro Hexploration_menu, funktionieren weiterhin.',
        'In Version 1 konnte jeder Token, der einen Charakter darstellt, Hexfelder aufdecken. Stell „Aufdeckende Token“ auf „Charakter-Token“, um dieses Verhalten beizubehalten.',
      ],
      colV1: 'Befehl in Version 1',
      colV2: 'Befehl in Version 2',
    },
    troubleshooting: {
      heading: 'Fehlerbehebung',
      points: [
        'Nichts passiert, wenn sich ein Token bewegt: Prüfe, ob der Token auf der Token-Ebene liegt und zu „Aufdeckende Token“ passt und ob die Seite überhaupt Hexfelder hat (!hexploration status).',
        'Die Hexfelder sind gegenüber dem Raster verschoben: Nutze „Kalibrieren“ und prüfe danach mit einem Token einige Hexfelder quer über die Karte.',
        'Nach dem Kopieren einer Seite oder eines Spiels werden keine Hexfelder mehr aufgedeckt: Führe auf der Seite „Neu einlesen“ aus.',
        '„Füllen“ meldet, dass der Bereich keine Hexfeld-Mittelpunkte enthält: Die Form muss den Mittelpunkt von mindestens einem Hexfeld enthalten.',
        'In allen anderen Fällen sieh im Protokoll der API-Konsole nach und gib dessen Meldungen an, wenn du um Hilfe bittest.',
      ],
    },
    languages: {
      heading: 'Sprachen',
      body: 'Wähle eine Sprache mit !hexploration set language. Verfügbare Sprachen:',
      switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      colLanguage: 'Sprache',
      colNative: 'Eigenname',
      colCode: 'Code',
    },
    credits: {
      heading: 'Mitwirkende',
      original: 'Ursprünglicher Mod von',
      maintainer: 'Version 2 gepflegt von',
      marketplace: 'Adas Grafikpakete im Roll20-Marketplace',
      support:
        'Wenn du einen Fehler findest oder eine Idee hast, schreib im Roll20-Mod-Forum oder eröffne ein Issue auf GitHub und füge alle Meldungen aus dem Protokoll der API-Konsole bei.',
    },
  },
};

export default TRANSLATION;
