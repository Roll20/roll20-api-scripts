// German text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-Einstellungen',
    spells: 'Zaubervorlagen',
    spell: '{name}',
    macro: 'Makro für Zaubervorlagen',
    evasion: 'Entrinnen',
    removed: 'Token mit 0 TP',
  },
  welcome: {
    body: '**SmartAoE {version}** ist bereit. Wähle das Token eines Zauberwirkers und eine Zaubervorlage oder öffne das Hilfe-Handout für alle Optionen.',
  },
  ready: {
    body: '**SmartAoE {version}** ist bereit.',
    hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
  },
  buttons: {
    menu: 'Menü',
    help: 'Hilfe',
    settings: 'Einstellungen',
    hideReady: 'Beim Laden ausblenden',
    spells: 'Zaubervorlagen',
    generator: 'Formenmenü',
    macro: 'Makro erstellen',
    clearCache: 'AoE-Links vergessen',
    allBooks: 'Alle Bücher',
    rules2014: 'Liste 2014',
    rules2024: 'Liste 2024',
    applyAll: 'Alle anwenden',
    apply: 'Anwenden',
    undo: 'Rückgängig',
    undoAll: 'Alle rückgängig',
    delete: 'Löschen',
    deleteAll: 'Alle löschen',
    bringBack: 'Zurückholen',
    bringAllBack: 'Alle zurückholen',
    evasion: 'Entrinnen',
    giveBackSlot: 'Platz zurückgeben',
    giveBack: 'Zurückgeben',
  },
  values: {
    on: 'An',
    off: 'Aus',
    none: 'Keine',
  },
  menu: {
    body: 'Wähle zuerst das Token des Zauberwirkers und dann, was gezeichnet werden soll.',
    tools: 'Werkzeuge',
    clearConfirm: 'Tippe YES, um alle AoE-Verknüpfungen zu vergessen',
  },
  shapesMenu: {
    body: 'Wähle zuerst das Token des Zauberwirkers, dann eine Form und Größe.',
    atRange: 'Auf Entfernung',
    fromCaster: 'Vom Zauberwirker aus',
    square: 'Quadrat / Würfel',
    circle: 'Kreis / Kugel',
    pfCircle: 'PF-Kreis / Kugel',
    line: 'Linie',
    cone: 'Kegel (fragt nach dem Winkel)',
    cone5e: '5e-Kegel',
    conePF: 'PF-Kegel',
    variable: 'Frei',
    size: '{size} Fuß',
  },
  settings: {
    language: {
      label: 'Sprache',
      desc: 'Sprache für Menüs, Meldungen, Chat-Karten und das Hilfe-Handout.',
    },
    spellRules: {
      label: 'Zauberregeln',
      desc: 'Welchem Spielerhandbuch die Zaubervorlagen folgen: die Zauberliste, geänderte Größen und die Rasterregel (2024: ein Feld zählt, wenn mindestens die Hälfte davon bedeckt ist; 2014: diese Regel nur bei kreisförmigen Bereichen).',
      options: {
        2014: 'Regeln 2014',
        2024: 'Regeln 2024',
      },
    },
    spellSlots: {
      label: 'Zauberplätze',
      desc: 'Fragt, welcher Zauberplatz verbraucht wird, wenn ein Zauber aus dem Vorlagenmenü gewählt wird, und streicht ihn auf dem Bogen des Zauberwirkers ab (D&D-5e-Bögen). „Kein Platz“ verbraucht nichts. Ein getippter Befehl verbraucht nur mit --slot einen Platz.',
    },
    showReadyMessage: {
      label: 'Bereit-Meldung beim Laden zeigen',
      desc: 'Flüstert dem SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
    },
    controlTokColor: {
      label: 'Farbe des Steuer-Tokens',
      desc: 'Farbe des eigenen Steuer-Tokens von SmartAoE (das Fadenkreuz), damit es sich von Karten und Bereichen abhebt. Standard behält das Bild des Charakters AoEControlToken.',
      options: {
        default: 'Standard',
        red: 'Rot',
        blue: 'Blau',
        cyan: 'Cyan',
        green: 'Grün',
        yellow: 'Gelb',
        orange: 'Orange',
        purple: 'Lila',
        pink: 'Rosa',
        white: 'Weiß',
        black: 'Schwarz',
      },
    },
    aoeLayer: {
      label: 'AoE-Ebene',
      desc: 'Ebene, auf der die Bereiche gezeichnet werden. Automatisch ist in Jumpgate-Spielen die Kartenebene, damit die Felder keine Token verdecken, und in Legacy-Spielen die Token-Ebene. Vordergrund (nur Jumpgate) liegt über den Token. Roll20 blendet sie für alle ab, die ein eigenes Token darunter haben.',
      options: {
        auto: 'Automatisch',
        map: 'Karte',
        tokens: 'Token',
        foreground: 'Vordergrund',
      },
    },
    resultsTo: {
      label: 'Ergebnisse gehen an',
      desc: 'Wer die Ergebniskarte mit Rettungswürfen, Schaden und den Schaltflächen „Anwenden“ sieht. Wähle „Nur der SL“, um alles davon vor den Spielern zu verbergen; sie können dann auch die Schaltflächen nicht benutzen. --whisperAll legt es für einen einzelnen AoE fest.',
      options: {
        everyone: 'Alle',
        caster: 'Der Spieler des Zauberwirkers',
        gm: 'Nur der SL',
      },
    },
    damageTo: {
      label: 'Schaden anwenden auf',
      desc: 'Wessen Trefferpunkte „Alle anwenden“ und --autoApply ändern, bei Schaden und Heilung. Mit „Nur NSC“ würfeln Spielercharaktere weiterhin ihre Rettungswürfe und erhalten ihre Marker, aber ihr Schaden wartet auf die eigene Schaltfläche „Anwenden“, damit die Spieler ihn selbst abziehen können. --damageTo legt es für einen einzelnen AoE fest.',
      options: {
        everyone: 'Alle',
        npcs: 'Nur NSC',
      },
    },
    useTokenMod: {
      label: 'Schaden über TokenMod',
      desc: 'Wendet Schaden, Heilung und Marker mit einem !token-mod-Befehl an, damit Mods sie sehen, die nur auf TokenMod hören, etwa ein change:graphic-Auslöser von ScriptCards. Benötigt den Mod TokenMod. Lass es aus, wenn du es nicht brauchst.',
    },
    defaultParameters: {
      label: 'Standardparameter',
      hint: 'zum Leeren none eingeben',
      desc: 'Parameter, die jeder Zaubervorlage und jeder Schaltfläche des Formenmenüs hinzugefügt werden, zum Beispiel --aoeLayer|map. Sie ersetzen die Parameter der Vorlage; Parameter, die du in einem Befehl eintippst, ersetzen wiederum sie.',
    },
  },
  spells: {
    intro:
      'Wähle das Token des Zauberwirkers und klicke dann auf einen Zauber. Mit ⟳ markierte Zauber bleiben bestehen: Löse sie mit Trigger-Target für eine Kreatur aus.',
    listFor: 'Angezeigt: {list}.',
    lists: {
      2014: 'Spielerhandbuch 2014 und Tasha’s',
      2024: 'Spielerhandbuch 2024 und Tasha’s',
      all: 'alle Bücher',
    },
    extra:
      'Füge Rettungswurf, Schaden und Marker hinzu, indem du --parameters hinter den Namen setzt, zum Beispiel: {example}',
    unknown: 'Es gibt keine Zaubervorlage namens „{name}“. Öffne das Menü der Zaubervorlagen, um die Liste zu sehen.',
    macroMade:
      'Das Makro {macro} ist bereit: Es öffnet das Menü der Zaubervorlagen. Setze beim Makro das Häkchen bei „In Bar“, um es anzuzeigen.',
    macroUpdated: 'Das Makro {macro} wurde aktualisiert.',
    shapes: {
      sphere: '{size} Fuß Radius',
      cube: '{size}-Fuß-Würfel',
      cone: '{size}-Fuß-Kegel',
      line: '{size}-Fuß-Linie',
      wideLine: '{size}-Fuß-Linie, {width} Fuß breit',
      emanation: '{size} Fuß um den Zauberwirker',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Zauberplatz für {name}',
    level: 'Grad {level}',
    slots: 'Zauberplätze Grad {level}',
    none: 'Kein Platz',
  },
  evasion: {
    evasion: 'Entrinnen',
    improved: 'Verbessertes Entrinnen',
    none: 'Keines',
    follow: 'Wie der Charakter',
    blocked: '{name} nicht verfügbar: {condition}',
    select: 'Wähle ein oder mehrere Token und führe dies erneut aus, um ihr Entrinnen festzulegen.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (dieses Token)',
    fromCharacter: '{name}: {value} (sein Charakter)',
    fromMarker: '{name}: {value} (sein Marker)',
    character: 'Alle Token des Charakters',
    token: 'Nur die gewählten Token',
    marker: 'Token-Marker',
    markerNote: 'Ein Token mit einem dieser Marker hat Entrinnen, solange der Marker darauf liegt.',
    markerQuery: 'Name des Token-Markers',
    markerClear: '{marker} vergessen',
    rules:
      'Es gilt für Geschicklichkeitsrettungswürfe (D&D 5e) und Reflexwürfe (Pathfinder 1e) gegen einen AoE, der bei einem Erfolg halben Schaden verursacht.',
    noMarker: 'In diesem Spiel gibt es keinen Token-Marker namens „{marker}“.',
    badCommand: 'Lege mit den Schaltflächen der Entrinnen-Karte fest, wer Entrinnen hat.',
  },
  removed: {
    body: 'Diese Token sind auf 0 TP gefallen. Sie liegen jetzt ganz hinten auf der Kartenebene, und nichts wird gelöscht, bis du dich entscheidest.',
    all: 'Alle zusammen',
    unnamed: 'Unbenanntes Token',
    none: 'Es warten keine Token darauf, gelöscht zu werden.',
    notWaiting: 'Diese Token warten nicht mehr: Sie wurden bereits gelöscht oder zurückgeholt.',
    deleted: 'Gelöscht: {names}',
    restored: 'Zurückgeholt: {names}',
  },
  messages: {
    noForeground:
      'Nur Jumpgate-Spiele haben eine Vordergrundebene, daher werden AoEs stattdessen auf der Kartenebene gezeichnet.',
    helpLink: 'SmartAoE-Hilfe-Handout öffnen',
    helpMissing: 'Das Hilfe-Handout konnte nicht erstellt werden; siehe API-Konsole.',
    cacheCleared:
      'Der SmartAoE-Cache wurde geleert und alle AoEs wurden entkoppelt. AoEs, die noch auf der Karte sind, müssen von Hand gelöscht werden.',
    characterMade: 'SmartAoE hat den Charakter {name} (mit Standard-Token und Fähigkeiten) als Steuer-Token erstellt.',
    macroMade:
      'SmartAoE hat das Sammelmakro {name} erstellt. Vielleicht möchtest du seine Optionen an dein Spielsystem anpassen.',
    macroFailed: 'SmartAoE konnte das Sammelmakro {name} nicht erstellen.',
    damageApplied: '{name} erleidet {amount} Schaden',
    healed: '{name} um {amount} geheilt',
    healedMax: '{name} um {amount} geheilt (Maximum erreicht)',
    undone: 'Für {name} rückgängig gemacht',
    tokenGone: '{name} ist nicht mehr auf der Karte',
    alreadyApplied: 'Das wurde bereits angewendet. Nutze zuerst „Rückgängig“, um es erneut anzuwenden.',
    nothingToUndo: 'Hier gibt es nichts mehr rückgängig zu machen.',
    damageSet: '{name}: {amount} Schaden, bereit zum Anwenden',
    heldDamage: '{name}: {amount} Schaden, nicht angewendet (Spielercharakter)',
    heldHealing: '{name}: {amount} Heilung, nicht angewendet (Spielercharakter)',
    leftOut: '{name} wird bei „Alle anwenden“ ausgelassen',
    resourceSpentUp: '{alias}: {cost} verbraucht. Jetzt {value} von {limit} verbraucht.',
    resourceSpentDown: '{alias} um {cost} verringert. Aktueller Wert = {value}',
    notTriggered: '{alias}: {cost} verbraucht für einen Bereich, der vor dem Auslösen entfernt wurde.',
    gaveBack: '{alias}: {cost} zurückgegeben.',
    nothingToGiveBack: '{alias}: nichts zurückzugeben, da nichts mehr verbraucht ist.',
    coneWidth: 'Die Kegelbreite ließ sich nicht ermitteln, daher wird ein 90°-Kegel verwendet.',
    coneFloat:
      'Ein Kegel beginnt beim Zauberwirker und kann nicht schweben, daher wird ein 90°-Kegel verwendet. Für einen D&D-5e-Kegel nimm --aoeType|5econe.',
    playerColour: 'Die Spielerfarbe für {key} konnte nicht verwendet werden, daher wird die Standardfarbe verwendet.',
    gridlessUnits:
      'Einheiten „u“ auf einer Karte ohne Raster: Der Radius wird in Pixeln berechnet und ist vermutlich viel kleiner als erwartet.',
    moveFirst: 'Bewege das Steuer-Token des AoE, um den Bereich zu zeichnen, bevor du ihn auslöst.',
  },
  errors: {
    gmOnly: 'Nur der SL kann das tun.',
    badSetting: '„{value}“ ist kein Wert für die Einstellung {key}.',
    badSettingHint: 'Öffne die Einstellungen und wähle einen Wert aus der Liste.',
    casterOnly: 'Das können nur der SL und der Spieler, der diesen AoE gewirkt hat.',
    cardGone: 'Diese Karte ist zu alt. SmartAoE speichert nur die Ergebnisse der letzten {count} Karten.',
    undoFirst: 'Der Schaden für {name} wurde bereits angewendet. Mache ihn rückgängig, bevor du ihn änderst.',
    damageNumber:
      '„{value}“ ist keine ganze Zahl. Gib den Schaden ein, eine negative Zahl zum Heilen oder x, um das Ziel auszulassen.',
    defaultRolls:
      'Standardparameter können keine Inline-Würfe enthalten, weil diese nur einmal gewürfelt würden. Schreibe den Wurf als <<8d6>> statt [[8d6]].',
    noShape: 'Das ist keine Form. Wähle eine aus dem Formenmenü.',
    imageShape: 'Nur Kreise und Quadrate können ein Bild zeigen. Lass --aoeImage bei anderen Formen weg.',
    imageSource:
      'Roll20 kann dieses Bild nicht verwenden. --aoeImage braucht die Adresse eines Bildes aus deiner Roll20-Bibliothek, die mit https://files.d20.io/images/ beginnt.',
    saveType: 'Unbekannter Wert für --saveType. Verwende dex, ref oder other.',
    selectToken: 'Wähle ein Token oder gib eine Token-ID an, um fortzufahren.',
    selectCaster: 'Wähle das Token des Zauberwirkers oder gib seine ID mit --selectedID an.',
    selectTokenToPing: 'Wähle ein Token oder gib seine Token-ID an, um es anzupingen.',
    selectTokenToRotate: 'Wähle ein Token, um fortzufahren.',
    selectControlToken:
      'Wähle ein AoE-Steuer-Token (oder seinen Zauberwirker) zum Auslösen oder gib seine Token-ID an.',
    notAnAoE: 'Dieses Token gehört zu keinem SmartAoE. Wähle ein AoE-Steuer-Token (oder seinen Zauberwirker).',
    noToken: 'Es gibt kein Token mit der ID {id}.',
    noTokenMaybeDeleted: 'Es gibt kein Token mit der ID {id}. Vielleicht wurde es gelöscht oder die ID ist falsch.',
    apiNeedsIds: 'Wenn ein anderer Mod SmartAoE aufruft, muss er sowohl --selectedID als auch --playerID übergeben.',
    apiNoPlayer:
      'Der AoE wurde nicht erstellt: Kein Spieler hat die ID „{id}“, die ein anderer Mod als --playerID übergeben hat. {sample} von CRL ist leer, wenn der Wurf von einem Mod und nicht von einem Spieler stammt.',
    alreadyPlaced: 'Diese Schaltfläche ist nicht mehr verfügbar: Der AoE aus diesem Wurf wurde bereits platziert.',
    once: '--once braucht eine ID, die für jeden Wurf neu ist, etwa {sample} aus CRL 2.4.0 oder neuer.',
    noOrigin:
      'Der Zauberwirker konnte über --selectedID nicht gefunden werden. Wenn eine Charakter-ID übergeben wurde, prüfe, auf welcher Seite das Spielerband liegt.',
    manyTokens:
      '{name}: Auf der Seite gibt es {count} Token. Wähle das Token, das den Zauber wirkt, und versuche es dann erneut.',
    saveDC:
      '--dc ist leer, 0 oder keine Zahl, daher kann der Rettungswurf nicht gewürfelt werden. Gib eine Zahl an, eine Rechnung wie 13+4 oder den Namen eines Werts auf dem Bogen des Zauberwirkers, zum Beispiel --dc|spell_save_dc.',
    saveDCSheet:
      'Für {caster} konnte kein Rettungswurf-SG gelesen werden: „{name}“ fehlt, ist leer oder ist 0 auf dem Charakterbogen. Wähle einen Zauberwirker mit diesem Wert oder gib den SG als Zahl an.',
    resourceMissing: 'Die Ressource „{name}“ wurde nicht gefunden.',
    resourceNotNumber: 'Der aktuelle Wert von {name} ist keine Zahl ({value}).',
    resourceLimit: 'Das Limit für {alias} („{limit}“) wurde nicht gefunden oder ist keine Zahl{shown}.',
    resourceWrite:
      '{alias} („{name}“) konnte auf dem Bogen nicht aktualisiert werden, daher wurde der AoE nicht erstellt. Vielleicht lässt der Bogen keine Änderungen durch Mods zu.',
    giveBackWrite:
      '{alias} ("{name}") konnte nicht zurückgegeben werden. Vielleicht lässt der Bogen keine Änderung durch Mods zu.',
    giveBackGone: 'Es gibt nichts zurückzugeben: Es wurde schon zurückgegeben, oder die Nachricht ist zu alt.',
    slotLevel: 'Schreibe für {name} --slot|{level} bis --slot|9, --slot|ask, um gefragt zu werden, oder --slot|none.',
    slotNotUsed: '{name} verbraucht hier keinen Zauberplatz. Nutze --resource für alles andere, was es kostet.',
    slotGone: 'Diese Frage ist zu alt, oder ihr Bereich wurde schon platziert. Wähle den Zauber noch einmal.',
    noTokenMod:
      '„Schaden über TokenMod“ ist an, aber TokenMod ist nicht installiert, daher wendet SmartAoE den Schaden selbst an. Installiere TokenMod oder schalte die Einstellung aus.',
    tokenModSilent:
      'TokenMod hat nicht geantwortet, daher hat SmartAoE den Schaden selbst angewendet. Prüfe, ob TokenMod läuft, oder schalte „Schaden über TokenMod“ aus.',
    tokenModLoop:
      '{name} hat sich mehr als 10-mal in einer Minute geändert; vielleicht löst sich ein Auslöser selbst aus. SmartAoE hat die letzte Änderung ohne TokenMod angewendet, um das zu stoppen.',
    notEnoughUp: 'Nicht genug {alias}! {alias} verbraucht = {current} von {limit}, Kosten = {cost}',
    notEnoughDown: 'Nicht genug {alias}! Aktuell {alias} = {current}, Kosten = {cost}',
    createFailed: 'Roll20 konnte die AoE-Zeichnung nicht erstellen, daher wurde der AoE nicht erstellt.',
    offMap: 'Mit dem angegebenen --offset läge das Steuer-Token außerhalb der Karte.',
    size: 'Gib --size als volle Breite eines Kreises oder Quadrats an, zum Beispiel --size|5ft. Nutze für andere Formen --radius.',
    selfShape:
      'Nur ein schwebender Kreis oder ein schwebendes Quadrat mit festem Radius kann --controlTokName|self verwenden (zum Beispiel --aoeType|circle, float mit --radius|15ft).',
    controlTokColor: '--controlTokColor braucht eine dieser Farben: {colours}.',
    noControlCharacter: 'Der Charakter „{name}“ muss mit einem Standard-Token im Journal stehen.',
    noDefaultToken: 'Der Charakter „{name}“ hat kein Standard-Token, daher konnte der AoE nicht erstellt werden.',
    remakeCharacter:
      'Am schnellsten geht es so: Lösche diesen Charakter oder benenne ihn um und starte dann die API-Sandbox neu. SmartAoE erstellt einen neuen mit Token und Fähigkeiten.',
    setDefaultToken:
      'Um dem Charakter selbst ein Standard-Token zu geben, lege das Token auf die Karte und wähle es aus. Bearbeite dann den Charakter und lege das ausgewählte Token als Standard-Token fest.',
    gmToldNoToken:
      'Der AoE konnte nicht erstellt werden: Der Charakter „{name}“ hat kein Standard-Token. Dem SL wurde mitgeteilt, wie sich das beheben lässt.',
    noControlSide: 'Das Steuer-Token hat keine Seite {side} (es hat {count}).',
    noImage:
      'Das Bild des Standard-Tokens von {name} wurde nicht gefunden. Das Bild muss in deine Roll20-Bibliothek hochgeladen sein.',
    unexpected: 'Etwas ist schiefgelaufen: {message}',
    rollsFailed: 'Beim Verarbeiten der Würfe ist etwas schiefgelaufen. Roll20 meldet: {message}',
    jukebox: 'In diesem Spiel gibt es keinen Jukebox-Titel namens {name}.',
    offsetNotNumber: 'Der --offset ist keine Zahl. Schreibe ihn als --offset|x,y in Feldern.',
    offsetRange: 'Der --offset ist zu weit. Schreibe ihn als --offset|x,y in Feldern (höchstens 50).',
    resourceCost: 'Die Kosten bei --resource sind keine Zahl ({value}).',
    turnValue: 'Der Wert für --turnorder ist keine Zahl, daher wird 0 verwendet.',
    turnFormula: 'Die Formel für --turnorder ist keine Zahl, daher wird sie weggelassen.',
    blockedBy: 'Unbekannter Wert für --blockedBy. Verwende walls, "walls, spread" oder none.',
    whisperAll: 'Unbekannter Wert für --whisperAll. Verwende gm, caster oder everyone.',
    damageTo: 'Unbekannter Wert für --damageTo. Verwende npcs oder everyone.',
    layer: 'Unbekannter Wert für --aoeLayer. Verwende objects, token, gm, map oder foreground.',
    ignore: 'Schreibe --ignore als --ignore|Attributname,Wert.',
    unknownParameter: 'Unbekannter Parameter: --{name}.',
    inlineRoll:
      'Der Inline-Wurf {index} hat kein Ergebnis. Vermutlich hat ein anderer Mod diesen Befehl ohne seine Würfe weitergegeben, wie es !forselected von SelectManager tut. Schreibe den Wurf als <<Formel>> statt [[Formel]], zum Beispiel --damageFormula1|<<8d6>>, damit SmartAoE selbst würfelt.',
  },
  card: {
    target: 'Ziel',
    roll: 'Wurf',
    passFail: 'E/M?',
    damage: 'Schd.',
    dmg: 'Schd.:',
    pass: 'E',
    fail: 'M',
    unnamed: 'Ziel_{n}',
    editQuery: 'Schaden für {name} (x lässt das Ziel aus)',
    held: 'Wird nicht automatisch angewendet',
    editTitle: 'Schaden ändern oder dieses Ziel auslassen',
    resistance: 'Resistenz',
    vulnerability: 'Anfälligkeit',
    immunity: 'Immunität',
    savePassed: 'Rettungswurf geschafft',
    nothingSet:
      'Für diese AoE sind weder Rettungswurf noch Schaden festgelegt, daher wurde nichts gewürfelt. Mit --dc, --saveFormula, --damageFormula1 hinzufügen.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Hilfe & Referenz',
    overview: {
      heading: 'Überblick',
      body: 'SmartAoE zeichnet Wirkungsbereiche auf Karten mit Raster und entscheidet einheitlich, welche Felder und Kreaturen darin liegen. Es kann Rettungswürfe würfeln, Schaden anwenden (mit Resistenzen, Anfälligkeiten und Immunitäten), Zustandsmarker setzen und eine Ergebniskarte in den Chat stellen. Dieses Handout ist nur für den SL und wird bei jedem Laden des Mods neu erstellt.',
    },
    quickStart: {
      heading: 'Schnellstart',
      steps: [
        'Wähle das Token des Zauberwirkers, führe `!smartaoe menu` aus und wähle eine Zaubervorlage (oder führe ein eigenes `!smartaoe`-Makro aus; das Makro `AoEGenerator` flüstert ein Menü mit einfachen Formen).',
        'Bewege das Steuer-Token (das Fadenkreuz) zum Zielen; Kegel und Linien verlaufen vom Zauberwirker aus darauf zu.',
        'Wähle das Steuer-Token und führe `!smarttrigger` aus (Token-Aktion Trigger-ALL). Die Rettungswürfe werden gewürfelt und eine Ergebniskarte erscheint im Chat.',
        'Mit `--autoApply|true` werden Schaden und Marker sofort angewendet; sonst nutze „Alle anwenden“ oder die Schaltflächen auf der Karte. Klicke auf den Schaden eines Ziels, um ihn zu ändern oder das Ziel auszulassen, und nimm ein Ergebnis mit „Rückgängig“ zurück.',
        'Lösche das Steuer-Token (oder nutze `--instant|true`), um den AoE zu entfernen.',
      ],
    },
    spells: {
      heading: 'Zaubervorlagen',
      intro:
        'Fertige Formen für gängige Flächenzauber und -angriffe aus den Spielerhandbüchern von 2014 und 2024 und aus Tasha’s Cauldron of Everything. Nur Name, Form und Größe sind vorgegeben: Füge Rettungswurf, Schaden und Marker, die dein Spiel braucht, als zusätzliche Parameter hinzu. Die Einstellung Zauberregeln wählt die Liste und die Rasterregel.',
      usage: [
        'Menü: `!smartaoe spells` (füge `2014`, `2024`, `tce` oder `all` für eine andere Liste hinzu) oder das Makro AoESpells, das `!smartaoe spells macro` erstellt.',
        'Ein Zauber: `!smartaoe spell fireball`, gefolgt von deinen eigenen Parametern, zum Beispiel `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Zauberplätze: Füge `--slot|3` hinzu, um einen Platz dieses Grades vom Bogen des Zauberwirkers zu verbrauchen, oder `--slot|ask`, um gefragt zu werden. Mit der Einstellung Zauberplätze fragt jeder Zauber im Menü. Zaubertricks, Klassenmerkmale und Dragon’s Breath fragen nie. Pact-Magic-Plätze des 2024-Bogens lassen sich weder mit `--slot` noch mit `--resource` verbrauchen: Der Bogen gibt Mods keinen Namen dafür.',
        'Ohne Zusätze zeigt die Ergebniskarte nur, wer sich im Bereich befindet, mit Strichen statt Würfen.',
        'Mit ⟳ markierte Zauber erzeugen einen anhaltenden Bereich: Löse ihn mit Trigger-Target (`!smartquery`) für eine Kreatur aus, die ihn betritt oder ihren Zug darin beginnt. Die anderen werden nach dem Auslösen entfernt.',
        'Würfel und Kugeln schweben: Bewege das Steuer-Token, um sie zu platzieren. Ausstrahlungen bewegen sich mit dem Zauberwirker.',
      ],
      colSpell: 'Zauber',
      colShape: 'Form',
      colBooks: 'Bücher',
      colCommand: 'Befehl',
    },
    commands: {
      heading: 'Befehle',
      colCommand: 'Befehl',
      colDesc: 'Beschreibung',
      create: 'Erstellt einen AoE für das gewählte Token (oder --selectedID). Siehe Parameter unten.',
      menu: 'Flüstert das Menü: Zaubervorlagen, Formen, Einstellungen und Hilfe.',
      spells:
        'Flüstert das Menü der Zaubervorlagen; füge 2014, 2024, tce oder all für eine andere Liste hinzu, oder macro, um das Makro AoESpells zu erstellen.',
      spell: 'Erstellt den AoE einer Zaubervorlage für das gewählte Token; zusätzliche Parameter folgen danach.',
      set: 'Zeigt die Einstellungen oder ändert eine davon (nur SL).',
      evasion:
        'Legt fest, welche Charaktere, Token oder Token-Marker Entrinnen oder Verbessertes Entrinnen haben (nur SL).',
      removed: 'Listet die bei 0 TP entfernten Token auf, um sie zu löschen oder zurückzuholen (nur SL).',
      help: 'Erstellt dieses Hilfe-Handout neu und flüstert einen Link dazu.',
      trigger:
        'Löst den AoE des gewählten Steuer-Tokens (oder den mit der angegebenen ID) auf alles darin aus. Man kann auch eines der AoE-Felder wählen.',
      query:
        'Löst nur die AoEs aus, die das Feld eines Tokens überlappen, z. B. `!smartquery @{target|Choose a Target|token_id}` für Effekte zu Beginn oder Ende eines Zuges.',
      rotate: 'Verschiebt den Ursprung eines Kegels zur nächsten Ecke oder Seite des Zauberwirkers.',
      remove: 'Entfernt alle AoEs und Steuer-Token, die mit dem gewählten Token verknüpft sind.',
      clearCache:
        'Vergisst jede gespeicherte AoE-Verknüpfung im Spiel (Token und Zeichnungen bleiben). Nur verwenden, wenn die Verknüpfungen beschädigt sind.',
      apply: 'Wird von den Schaltflächen der Ergebniskarte verwendet. Normalerweise nicht von Hand getippt.',
    },
    params: {
      heading: '!smartaoe-Parameter',
      intro:
        'Bei Parametern spielt Groß- und Kleinschreibung keine Rolle. Ja/Nein-Optionen akzeptieren true/yes/1 und false/no/0.',
      colParameter: 'Parameter',
      colValues: 'Werte',
      colDefault: 'Standard',
      groups: {
        shape: 'Form und Platzierung',
        control: 'Steuer-Token und Aussehen',
        saves: 'Rettungswürfe, Schaden und Marker',
        card: 'Chat-Karte',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, Winkel], PFcone, 5econe; füge ", float" bei Quadraten und Kreisen hinzu, um sie zu lösen',
          def: 'line',
        },
        radius: { values: 'Zahl mit Einheit (30ft, 6u), reine Zahl = Pixel, oder variable', def: 'variable' },
        size: {
          values:
            'volle Breite eines Kreises oder Quadrats (5ft ist ein Feld von 5 Fuß); --radius ist die halbe Breite',
          def: 'keines',
        },
        width: { values: 'Wanddicke (nur wall)', def: '1 Feld' },
        origin: { values: 'center, nearest oder "nearest, face"', def: 'center' },
        offset: { values: 'x-, y-Versatz des Ursprungs vom Zauberwirker, in Rasterfeldern', def: '0, 0' },
        forceIntersection: { values: 'Steuer-Token an Rasterschnittpunkten einrasten', def: 'auto' },
        minArea: { values: 'Anteil (0–1) eines Feldes / Tokens, der bedeckt sein muss', def: '0.01' },
        instant: { values: 'Steuer-Token nach dem Auslösen löschen', def: 'false' },
        affectsCaster: { values: 'der Zauberwirker kann betroffen sein', def: 'false' },
        blockedBy: {
          values: 'walls (stoppt an Wänden und geschlossenen Türen), "walls, spread" (fließt auch um Ecken) oder none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map oder foreground (map umgeht das Ebenenproblem in Jumpgate)',
          def: 'aus der Einstellung',
        },
        ids: {
          values: 'Token-ID des Zauberwirkers / ID des steuernden Spielers (für Aufrufe aus anderen Mods)',
          def: 'Auswahl',
        },
        once: {
          values:
            'eine ID, mit der nur ein AoE erstellt werden kann; bieten mehrere Schaltflächen denselben Effekt an, platziert ihn also nur der erste Klick; CRL liefert für jeden Wurf eine',
          def: 'keine',
        },
        controlTokName: {
          values: 'Charakter, dessen Standard-Token verwendet wird, oder self',
          def: 'AoEControlToken',
        },
        controlTokSize: { values: 'Größe in Feldern / Seite eines mehrseitigen Tokens', def: '1 / Standard' },
        controlTokColor: {
          values:
            'Farbe des Fadenkreuzes von AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'aus der Einstellung',
        },
        isDrawing: { values: 'Zeichnungs-Flag des Steuer-Tokens / Tooltip-Text', def: 'false / keiner' },
        aoeColor: { values: '#RRGGBBAA Füllung / #RRGGBB Umriss, oder player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'Farbe der Rasterlinien (Alpha 00 blendet sie aus) / Umriss ohne Füllung',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'Adresse eines Bildes aus deiner Roll20-Bibliothek, das statt der Felder unter den Kreaturen gezeigt wird (nur Kreise und Quadrate)',
          def: 'keines',
        },
        fx: { values: 'Roll20-Effekt <Typ>-<Farbe> auf jedem betroffenen Feld', def: 'keiner' },
        sounds: { values: 'Namen von Jukebox-Titeln', def: 'keine' },
        turnorder: { values: 'Name, Wert, Formel, linked', def: 'linked' },
        dc: {
          values:
            'Rettungswurf-SG: eine Zahl, eine Rechnung wie 13+4 oder ein Wert auf dem Bogen des Zauberwirkers wie spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'ein Rettungswurf nach Namen: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (Bogen „Pathfinder by Roll20“); pfcFORT, pfcREF, pfcWILL (Bogen „Pathfinder Community“); pf2FORT, pf2REF, pf2WILL (Bogen „Pathfinder Second Edition by Roll20“). Oder eine eigene Formel: <<…>> und a{…} würfeln pro Ziel, [[…]] wird dagegen nur einmal gewürfelt, sodass jedes Ziel dasselbe Ergebnis bekommt',
          def: 'keine',
        },
        noSave: {
          values:
            'kein Rettungswurf (angenommen, wenn --saveFormula fehlt) / Attributname, Wert, um Charaktere auszulassen',
          def: 'false / keiner',
        },
        evasion: {
          values:
            'dex, ref oder other: was eine eigene --saveFormula würfelt / true oder false: ob Entrinnen zählt, egal bei welchem Rettungswurf',
          def: 'aus dem Rettungswurf / auto',
        },
        damageFormula: {
          values: 'Zahl oder Wurf je Formel, bis zu 10 Formeln; negativ heilt; jede kann allein verwendet werden',
          def: 'keine',
        },
        damageType: { values: 'Schadensart jeder Formel', def: 'keine' },
        damageSaveRule: { values: 'Rechenoperation bei gelungenem Rettungswurf', def: '*0.5' },
        bar: { values: 'zu ändernde Leiste(n), z. B. 3,1 / ohne die Chat-Schaltflächen anwenden', def: '1 / false' },
        damageTo: {
          values:
            'npcs oder everyone: wessen Trefferpunkte „Alle anwenden“ und --autoApply ändern. Mit npcs wartet der Schaden eines Spielercharakters auf die eigene Schaltfläche „Anwenden“',
          def: 'aus der Einstellung',
        },
        defences: {
          values:
            'Attribute mit den Abwehrwerten des Ziels; AoEs gelten als magisch, daher werden Arten ignoriert, die nur gegen nichtmagische Angriffe widerstanden werden',
          def: 'npc_resistances …',
        },
        rules: { values: 'Rechenoperation für Resistenz / Anfälligkeit (Immunität ist *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'Attributname, Kosten, Alias, Limit: eine Ressource (z. B. ein Zauberplatz), die der Zauberwirker verbraucht. Sie zählt bis 0 herunter oder mit einem Limit (eine Zahl, max oder ein Attribut) bis dorthin hoch. Zauberplätze des 2024-Bogens (lvlN_slots_expended) zählen ohne Limit bis lvlN_slots_total hoch',
          def: 'Kosten 1',
        },
        slot: {
          values:
            'nur mit !smartaoe spell: der Grad des Zauberplatzes, der verbraucht wird (3), ask, um gefragt zu werden, oder none. Wird der Bereich vor dem Auslösen entfernt, wird dir der Platz zurück angeboten',
          def: 'keine',
        },
        globalDamage: {
          values:
            'true: rechnet die Global Damage Modifiers hinzu, die auf dem D&D-5e-Bogen (2014) des Zauberwirkers angehakt sind, z. B. Rage, jeder mit eigener Schadensart. Heilung bleibt, wie sie ist. Der 2024-Bogen hat sie nicht',
          def: 'false',
        },
        conditions: {
          values: 'Marker bei misslungenem / gelungenem Rettungswurf (@# fügt eine Zahl hinzu)',
          def: 'keine',
        },
        zeroHP: {
          values:
            'Marker, wenn die letzte Leiste 0 erreicht / Token bei 0 vom Spielfeld nehmen und den SL fragen, ob es gelöscht oder zurückgeholt werden soll',
          def: 'keiner / false',
        },
        casterCondition: { values: 'Marker auf dem Zauberwirker, oder "Marker, onFail"', def: 'keiner' },
        cardText: { values: 'Kartentitel, Untertitel und Beschreibung (%br% = Zeilenumbruch)', def: 'SmartAoE' },
        hideNames: { values: 'Ziele als Ziel_1, Ziel_2… anzeigen', def: 'false' },
        whisper: {
          values:
            'wer die ganze Karte erhält: gm (nur der SL), true oder caster (der Spieler des Zauberwirkers), false oder everyone / true flüstert nur die Ergebnisse an den SL',
          def: 'aus der Einstellung / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'siehe README',
        },
      },
    },
    examples: {
      heading: 'Beispiele',
      oneTarget: 'Ein einzelnes Ziel, etwa Inflict Wounds: ein Bereich von einem Feld',
      cube: '20-Fuß-Würfel, der frei schwebt',
      cone: '5e-Kegel, der sich um den Zauberwirker dreht',
      fireball: 'Fireball: GES-Rettungswurf, halber Schaden, Marker bei 0 TP',
      extraDamage:
        'Zusätzlicher Schaden durch Merkmale, alles in einem Wurf: eine Odemwaffe mit 1d10 plus Brutaler Schlag, Raserei und Kampfrausch',
      healing: 'Heilung ohne Rettungswurf',
      sheetRoll:
        'Einen Schadenswurf vom Charakterbogen verwenden (benötigt den Mod Customizable Roll Listener): Würfle auf dem Bogen und klicke dann auf die Schaltfläche im Chat. Wenn mehrere Token zum selben Charakter gehören, wähle zuerst den Zauberwirker',
    },
    grid: {
      heading: 'Rasterregeln nach Spielsystem',
      intro:
        'Zwei Einstellungen entscheiden, welche Felder und Kreaturen ein AoE trifft: `--minGridArea` (wie viel eines Feldes bedeckt sein muss, damit es zählt) und `--minTokArea` (wie viel eines Tokens in den gezählten Feldern liegen muss). Beide stehen standardmäßig auf `0.01`, also zählt fast jede Überlappung. Stelle sie passend zu den Regeln deines Spiels ein:',
      colRules: 'Regeln',
      colSettings: 'Einstellungen',
      rows: [
        [
          'D&D 5e 2024: Ein Bereich, der mindestens ein halbes Feld bedeckt, betrifft das ganze Feld',
          '`--minGridArea|0.5`; Kegel mit `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, Spielleiterhandbuch: Die Halbes-Feld-Regel gilt für kreisförmige Bereiche (Kugeln, Zylinder)',
          '`--minGridArea|0.5` bei Kreisen; die Standardwerte bei anderen Formen',
        ],
        [
          'D&D 5e 2014, Schablonenmethode aus Xanathars Ratgeber für alles: Ein Feld zählt, wenn irgendein Teil davon unter der Schablone liegt',
          'Die Standardwerte (`0.01` / `0.01`); Kegel mit `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: Explosionen und Kegel beginnen an einem Rasterschnittpunkt, jede zweite Diagonale zählt doppelt, und ein Feld liegt im Bereich, wenn seine ferne Kante darin liegt',
          '`--aoeType|PFcircle, float` oder `PFcone` mit `--forceIntersection|1` (prüft die fernste Ecke jedes Feldes)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: Explosionen beginnen an einer Rasterecke und werden wie Bewegung gemessen; eine Kreatur wird getroffen, wenn irgendein Feld ihres Raums im Bereich liegt',
          '`PFcircle` mit `--forceIntersection|1` für Explosionen, `PFcone` für Kegel, `line` für Linien; lass `--minTokArea` auf `0.01`. Ausstrahlungen (von den Seiten des Raums einer Kreatur) werden nicht exakt nachgebildet: Ein `PFcircle` vom Mittelpunkt einer mittelgroßen Kreatur kommt dem am nächsten',
        ],
        [
          'Schablonen, bei denen jede Kreatur betroffen ist, die die Schablone berührt',
          'Die Standardwerte (`0.01` / `0.01`)',
        ],
        [
          'Ein Feld zählt nur, wenn sein Mittelpunkt im Bereich liegt',
          'Keine exakte Einstellung; `--minGridArea|0.5` kommt dem bei Kreisen am nächsten',
        ],
      ],
      ruling:
        '**Die gezeichneten Felder entscheiden.** SmartAoE berechnet, wie viel jedes Feldes die Form bedeckt, und zeichnet nur die Felder, die zählen. So gibt es keinen Schablonenrand, den man nach Augenmaß beurteilen müsste, egal welche Regel du verwendest.',
      size: '**Kreaturengröße.** Treffer werden nach Feldern entschieden, nicht danach, wie viel einer Kreatur der Bereich bedeckt. Ein Token wird getroffen, wenn mindestens `--minTokArea` davon in gezählten Feldern liegt. Mit dem Standardwert `0.01` wird eine winzige Kreatur in einem gezählten Feld getroffen, egal wie klein ihr Token ist, und ein Token, das über mehrere Felder reicht, wird getroffen, wenn irgendein Teil davon in einem gezählten Feld liegt. Erhöhe `--minTokArea` (z. B. `0.5`) nur, wenn deine Runde möchte, dass der Großteil des Raums einer Kreatur innerhalb liegt.',
      note: 'SmartAoE braucht eine Seite mit Raster. Dies sind Richtwerte: Prüfe dein Regelbuch, denn viele Runden handhaben Wirkungsbereiche mit Hausregeln.',
    },
    integration: {
      heading: 'Andere Mods',
      body: 'Mods können mit `SmartAoE.ObserveTokenChange(fn)` auf Token-Änderungen durch SmartAoE reagieren und mit `SmartAoE.ZeroHPMarkers()` die verwendeten 0-TP-Marker auslesen. HealthColors nutzt beides. Für Mods, die nur auf TokenMod hören, schalte die Einstellung Schaden über TokenMod ein. Auslöser von ScriptCards brauchen außerdem das Attribut `listen_to_tokenmod` mit dem Wert `1` beim Charakter `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Tipps und bekannte Einschränkungen',
      rows: [
        [
          'Verringerter Schaden',
          'Fahre mit der Maus über den Schaden eines Ziels auf der Ergebniskarte, um zu sehen, was ihn geändert hat, z. B. „32 Feuer → 16 (Resistenz) → 8 (Rettungswurf geschafft)“.',
        ],
        [
          'Ebenen in Jumpgate',
          'In Jumpgate können die AoE-Felder Token verdecken (ein Roll20-Problem). Führe `!smartaoe set aoeLayer auto` aus oder füge `--aoeLayer|map` hinzu. Das Steuer-Token bleibt immer obenauf, sodass du es jederzeit bewegen kannst. Wenn ein Bereich auf „Vordergrund“ nicht zu sehen ist, läuft das Spiel in Legacy, das diese Ebene nicht zeichnen kann: Wähle „Karte“.',
        ],
        [
          'Langsames Neuzeichnen',
          'Bei jeder Bewegung des Steuer-Tokens wird jedes Feld neu gezeichnet. Wenn das auf deinem Computer langsam ist, zeichne weniger mit `--outlineOnly|true` oder `--aoeImage`. Damit es überall gilt, trage es in der Einstellung Standardparameter ein.',
        ],
        [
          'Mitgeführte Quadrate und Kreise',
          'Quadrate und Kreise mit festem Radius ohne `float` passen nur zu Zauberwirkern, die ein Feld groß sind.',
        ],
        [
          'Linienlängen',
          'Linien nutzen die echte Entfernung, daher sind Diagonalen kürzer als beim Abzählen auf dem 5e-Raster. Lass `--radius` weg und platziere das Token von Hand, um genau abzuzählen.',
        ],
        [
          'Aufruf aus anderen Mods',
          'Übergib `--selectedID` und `--playerID`, oder installiere SelectManager und führe einmal `!smconfig +playerid` aus.',
        ],
        [
          '!forselected und Inline-Würfe',
          'SelectManagers `!forselected` verwirft Inline-Würfe, also schreibe Würfe als `<<…>>` statt `[[…]]`, z. B. `--damageFormula1|<<8d6>>`.',
        ],
        [
          '2024-Bögen (Beacon)',
          'Verwende die Mod Script Sandbox v1.5. Rettungswürfe, Schadensart-Attribute, `--ignore` und `--resource` lesen den 2024-Bogen; Zauberplätze (`lvlN_slots_expended`) zählen bis `lvlN_slots_total` hoch. Magieresistenz kommt von einem gleichnamigen Merkmal. Schaden an einer Leiste, die mit den Trefferpunkten des Bogens (`hp`) verknüpft ist, ändert auch den Bogen. Wurden die Trefferpunkte noch nie auf dem Bogen geändert, ändert Roll20 nur die Leiste: Ändere sie dort einmal.',
        ],
        [
          'Spielercharakter oder NSC?',
          'Mit „Nur NSC“ richtet sich SmartAoE nach dem Bogen. Ein Charakter aus D&D oder Pathfinder ist ein NSC, wenn sein Bogen auf NSC gestellt ist, und auf dem 2024-Bogen auch, wenn er einen Herausforderungsgrad hat. Sagt der Bogen nichts dazu, ist ein Charakter, den kein Spieler steuert, ein NSC.',
        ],
        [
          'Kein Standard-Token',
          'Der Charakter `AoEControlToken` braucht ein Standard-Token. Wenn eine Meldung sagt, dass er keines hat, lösche ihn oder benenne ihn um und starte die API-Sandbox neu: SmartAoE erstellt einen neuen.',
        ],
        [
          'Veraltete Verknüpfungen',
          'Wenn AoEs nicht mehr zur Karte passen (z. B. nach dem Kopieren von Seiten), führe `!smartclearcache` aus.',
        ],
        [
          'Bilder in Chat-Schaltflächen',
          'Roll20 entfernt den Link einer Chat-Schaltfläche, wenn in ihrem Befehl ein Doppelpunkt vor dem ersten `/`, `?` oder `#` steht; ein Klick bewirkt dann nichts. Wenn eine Schaltfläche mit Bild nichts tut, lass `https://` weg: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Einstellungen',
      intro: 'Ändere sie mit `!smartaoe set` oder auf der Seite des Mods im Bildschirm API Scripts.',
      colKey: 'Einstellung',
      colName: 'Name',
      colDesc: 'Beschreibung',
    },
    languages: {
      heading: 'Sprachen',
      body: 'Die Menüs, Meldungen und Chat-Karten von SmartAoE sowie dieses Handout können in diesen Sprachen angezeigt werden. Zaubernamen und --parameters bleiben auf Englisch.',
      switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      colCode: 'Code',
      colName: 'Sprache',
      colNative: 'Eigenbezeichnung',
    },
    credits: {
      heading: 'Mitwirkende',
      original: 'Ursprünglicher Autor:',
      maintainer: 'Gepflegt von',
    },
    footer: 'Vollständige Dokumentation: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
