const TRANSLATION = {
  titles: {
    menu: 'Instellingen voor concentratie',
    help: 'Commando’s voor concentratie',
    status: 'Wie concentreert zich?',
    advantage: 'Voordeel op concentratieworpen',
    reset: 'Concentratie resetten',
    concentration: 'Concentratie',
    save: 'Reddingsworp voor concentratie',
    check: 'Concentratieworp',
  },
  welcome: {
    body: 'Concentration {version} is klaar. Selecteer om te beginnen het token van een spreukwerper en typ {command} met de naam van een spreuk. In het menu vind je de instellingen.',
  },
  ready: {
    body: 'Concentration {version} is klaar.',
    hint: 'Wil je elke keer dat de API-sandbox start een kort klaar-bericht zien? Zet dan “{setting}” aan bij Instellingen.',
  },
  messages: {
    migrated:
      'Bijgewerkt vanaf versie 1.0. Je instellingen en de voordeellijst zijn bewaard, en je oude macro’s werken nog steeds.',
    reconciled:
      'Gelijkgetrokken met de kaart: {added} concentrerende tokens gevonden, {dropped} oude vermeldingen verwijderd.',
    settingChanged: '{setting} staat nu op {value}.',
    confirmReset:
      'Alle instellingen terugzetten naar de standaardwaarden en de voordeellijst leegmaken? Concentratiemarkers op de kaart blijven staan.',
    reset: 'Instellingen teruggezet naar de standaardwaarden.',
    journal: 'Handouts opnieuw gemaakt: {help} en {deck}.',
  },
  notices: {
    started: '{name} concentreert zich nu op {spell}.',
    startedNoSpell: '{name} concentreert zich nu.',
    switched: '{name} stopt de concentratie op {old} en concentreert zich nu op {spell}.',
    switchedNoSpell: '{name} concentreert zich nu.',
    ended: '{name} concentreert zich niet meer op {spell}.',
    endedNoSpell: '{name} concentreert zich niet meer.',
    lost: '{name} verliest de concentratie op {spell}.',
    lostNoSpell: '{name} verliest de concentratie.',
    kept: '{name} houdt de concentratie op {spell} vast.',
    keptNoSpell: '{name} houdt de concentratie vast.',
    zeroHp: '{name} zakt naar 0 hitpoints en verliest de concentratie op {spell}.',
    zeroHpNoSpell: '{name} zakt naar 0 hitpoints en verliest de concentratie.',
    checkNeeded:
      '{name} moet een Constitutie-reddingsworp doen om geconcentreerd te blijven: {dc}.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: 'Modifier',
    roll: 'Worp',
    advantageRoll: '{first} en {second} (voordeel)',
    success: 'Gelukt',
    failure: 'Mislukt',
  },
  menu: {
    concentratingCount: 'Nu geconcentreerd: {count}',
    settings: 'Instellingen',
    footer: 'Typ {command} om hier terug te komen. Elke knop staat ook in de handout “{deck}”.',
  },
  status: {
    none: 'Niemand concentreert zich.',
  },
  advantage: {
    intro:
      'Personages die op Aan staan, doen hun concentratieworpen met voordeel, zoals met de feat War Caster. Dit geldt voor automatisch gegooide reddingsworpen.',
    none: 'Er zijn geen personages in dit spel.',
  },
  buttons: {
    roll: 'Gooien',
    advantage: 'Voordeel',
    status: 'Status',
    advantageMenu: 'Voordeelmenu',
    help: 'Help',
    reset: 'Resetten',
    confirmReset: 'Instellingen resetten',
    end: 'Stoppen',
    menu: 'Menu',
    concentrate: 'Concentreren op…',
    toggle: 'Aan/uit',
    journal: 'Handouts opnieuw maken',
    deck: 'Commandopaneel',
    hideReady: 'Verbergen bij laden',
  },
  prompts: {
    spell: 'Spreuk',
  },
  values: {
    on: 'Aan',
    off: 'Uit',
    bar: 'Balk {bar}',
    unnamed: 'Naamloos',
    sendTo: {
      everyone: 'Iedereen',
      character: 'Personage',
      gm: 'SL',
    },
    supportMode: {
      basic: 'Basis',
      detailed: 'Uitgebreid',
    },
  },
  settings: {
    language: {
      label: 'Taal',
      desc: 'De taal van chatberichten en handouts.',
    },
    command: {
      label: 'Commando',
      desc: 'Het chatcommando, zonder de “!”. Macro’s uit versie 1.0 gebruiken concentration.',
    },
    statusmarker: {
      label: 'Statusmarker',
      desc: 'De tokenmarker die concentratie aangeeft. Eigen tokenmarkers kunnen ook.',
    },
    bar: {
      label: 'HP-balk',
      desc: 'De tokenbalk met de hitpoints. Schade daarop vraagt om een concentratieworp.',
    },
    send_reminder_to: {
      label: 'Herinnering naar',
      desc: 'Wie concentratieberichten en reddingsworpen ziet: iedereen, de SL of de spelers van het personage (de SL krijgt een kopie).',
    },
    auto_add_concentration_marker: {
      label: 'Marker automatisch',
      desc: 'Zet de marker neer als een concentratiespreuk vanaf een sheet wordt gecast.',
      hint: 'Sheets voor D&D 5e 2014 (OGL) en 2024.',
    },
    auto_roll_save: {
      label: 'Worp automatisch',
      desc: 'Gooi de reddingsworp zodra een concentrerend token schade krijgt. Staat dit uit, dan heeft de herinnering de knoppen Gooien en Voordeel.',
    },
    show_roll_button: {
      label: 'Worpknoppen',
      desc: 'Zet de knoppen Gooien en Voordeel in de herinnering als Worp automatisch uit staat.',
    },
    end_at_zero: {
      label: 'Stoppen bij 0 HP',
      desc: 'Stop de concentratie zonder reddingsworp als een token naar 0 hitpoints zakt.',
    },
    bonus_attribute: {
      label: 'Bonusattribuut',
      desc: 'Het sheetattribuut dat bij concentratieworpen wordt opgeteld. constitution_save_mod werkt op sheets voor D&D 5e 2014 en 2024.',
    },
    debug: {
      label: 'Debugmodus',
      desc: 'Schrijf notities over spreukherkenning en reddingsworpen naar de API-console, voor supportvragen.',
    },
    support_mode: {
      label: 'Supportmodus',
      desc: 'Hoeveel Debugmodus schrijft: Basis (kort) of Uitgebreid.',
    },
    showReadyMessage: {
      label: 'Klaar-bericht tonen bij laden',
      desc: 'Fluistert de SL elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Status.',
    },
  },
  help: {
    menu: 'Zonder selectie (SL): de instellingen openen. Met geselecteerde tokens: concentratie starten of stoppen.',
    toggle:
      'De geselecteerde tokens laten concentreren op een spreuk. Noem een andere spreuk om te wisselen; voer het opnieuw uit om te stoppen.',
    end: 'De concentratie van de geselecteerde tokens stoppen.',
    status: 'Tonen wie zich concentreert, met knoppen Stoppen.',
    config: 'Een instelling wijzigen, bijvoorbeeld config auto_roll_save|false.',
    advantageMenu: 'Kiezen welke personages concentratieworpen met voordeel doen.',
    toggleAdvantage: 'Voordeel voor één personage aan- of uitzetten.',
    roll: 'Een reddingsworp doen via de knop Gooien of Voordeel van een herinnering.',
    journal: 'De handouts Help en Commandopaneel opnieuw maken.',
    reset: 'Alle instellingen terugzetten naar de standaardwaarden.',
    help: 'Deze lijst tonen.',
    footer:
      'De volledige uitleg staat in de handout “{help}”; de knoppen staan in de handout “{deck}”.',
    playerFooter: 'Selecteer eerst je token.',
  },
  errors: {
    noSelection: 'Selecteer eerst een token.',
    notYours: 'Je kunt de concentratie alleen wijzigen voor tokens die je bestuurt.',
    gmOnly: 'Alleen de SL kan dat commando gebruiken.',
    notConcentrating: 'Dat token concentreert zich niet.',
    unknownSetting: 'Er is geen instelling met de naam “{key}”.',
    badSettingValue: '“{value}” is geen geldige waarde voor {key}.',
    rollExpired: 'Die knop is verlopen.',
    unknownCharacter: 'Dat personage bestaat niet meer.',
    internal: 'Er ging iets mis. De details staan in de API-console.',
  },
  hints: {
    noSelection: 'Selecteer het token van de spreukwerper en voer het commando opnieuw uit.',
    rollExpired:
      'Knoppen werken één keer en 10 minuten lang. Breng het token opnieuw schade toe voor een nieuwe knop.',
    unknownSetting: 'Typ het commando zonder selectie om de instellingen te zien.',
  },
  warnings: {
    unknownMarker:
      'De statusmarker “{marker}” is geen marker van dit spel. Kies een andere bij de instellingen.',
  },
  deck: {
    subtitle: 'Commandopaneel',
    selected: 'Geselecteerde tokens',
    selectedDesc: 'Selecteer eerst het token van de spreukwerper.',
    table: 'Aan tafel',
    tableDesc: 'Zie wie zich concentreert en wie voordeel heeft op de reddingsworpen.',
    tools: 'Hulpmiddelen',
    toolsDesc: 'Instellingen, de lijst met commando’s en de handouts.',
    footer: 'De volledige uitleg staat in de handout “{help}”.',
  },
  handout: {
    versionLabel: 'Versie',
    subtitle: 'Concentratiemarkers, herinneringen en reddingsworpen voor D&D 5e',
    overview: {
      heading: 'Overzicht',
      body: 'Concentration houdt bij wie zich op welke spreuk concentreert. Het zet een marker op het token van de spreukwerper, gooit een Constitutie-reddingsworp (of vraagt erom) als dat token schade krijgt, en laat de groep weten wanneer de concentratie eindigt.',
    },
    quickStart: {
      heading: 'Snel aan de slag',
      steps: [
        'Selecteer het token van de spreukwerper en typ !concentration gevolgd door de spreuk, bijvoorbeeld !concentration Bless.',
        'Verander de hitpoints van het token in de bel van zijn balk. Er wordt een reddingsworp gegooid tegen DC 10, of de helft van de schade als dat hoger is.',
        'Voer hetzelfde commando opnieuw uit, of haal de marker weg, om de concentratie te stoppen.',
        'Typ !concentration zonder selectie om de instellingen te openen.',
      ],
    },
    concentrating: {
      heading: 'Concentreren',
      points: [
        'Noem je een andere spreuk, dan gaat de concentratie naar die spreuk over, net als wanneer je een nieuwe concentratiespreuk cast.',
        'Zet je de marker met de hand op een token, dan begint de concentratie zonder spreuk; haal je de marker weg of verwijder je het token, dan stopt ze.',
        'Een nieuw gekoppeld token van een concentrerend personage krijgt de marker, en een geplakt token met de marker wordt gevolgd.',
        'Tokens van één personage met een gekoppelde hitpointbalk delen de concentratie. Niet-gekoppelde tokens, zoals een groep goblins van één sheet, concentreren zich elk apart.',
        'Iedereen ziet een bericht als de concentratie begint, wisselt of eindigt, tenzij Herinnering naar iets anders zegt.',
      ],
    },
    saves: {
      heading: 'Concentratieworpen',
      points: [
        'De DC is 10 of de helft van de opgelopen schade, welke van de twee hoger is, tot maximaal DC 30.',
        'De modifier komt uit het Bonusattribuut op de sheet van het personage; een ontbrekende waarde telt als 0.',
        'Worp automatisch gooit meteen. Staat dit uit, dan heeft de herinnering de knoppen Gooien en Voordeel voor de speler of de SL.',
        'Een mislukte reddingsworp stopt de concentratie. Staat Stoppen bij 0 HP aan, dan stopt de concentratie zonder reddingsworp zodra het token op 0 hitpoints komt.',
        'Het Voordeelmenu geeft een personage voordeel op automatische reddingsworpen, zoals de feat War Caster doet.',
      ],
    },
    automatic: {
      heading: 'Spreuken vanaf een sheet',
      points: [
        'Met Marker automatisch aan zet het casten van een concentratiespreuk vanaf een sheet voor D&D 5e 2014 (OGL) of 2024 de marker neer.',
        'De tokens van de spreukwerper op de pagina die hij bekijkt krijgen de marker; zijn daar geen, dan de tokens op een willekeurige pagina.',
        'Alleen kaarten van de SL, een andere Mod of een van de spelers van het personage tellen mee. Dezelfde spreuk opnieuw casten verandert niets.',
        'Een kaart uit D&D 2024 die concentratie alleen in de tekst noemt, zoals de feat War Caster, kan concentratie starten maar vervangt nooit een spreuk.',
        'Sheets voor D&D 2024 hebben mogelijk de Experimental API-server nodig. Zet Debugmodus aan om te zien waarom een spreuk wel of niet werd herkend.',
      ],
    },
    players: {
      heading: 'Spelers',
      points: [
        'Spelers kunnen concentratie starten en stoppen voor tokens die ze besturen, en de knoppen Gooien en Voordeel gebruiken bij hun eigen reddingsworpen.',
        'Staat Herinnering naar op Personage, dan worden berichten gefluisterd naar de spelers van het personage en naar de SL.',
      ],
    },
    commands: {
      heading: 'Commando’s',
      intro: 'Andere Mods, zoals ScriptCards, kunnen deze commando’s ook sturen.',
      colCommand: 'Commando',
      colDesc: 'Wat het doet',
    },
    settings: {
      heading: 'Instellingen',
      intro:
        'Wijzig instellingen met de knoppen op de instellingenkaart, of met config <key>|<value>. Sommige kun je ook op de pagina van de Mod instellen.',
      colKey: 'Sleutel',
      colName: 'Naam',
      colDesc: 'Wat het doet',
    },
    upgrading: {
      heading: 'Bijwerken vanaf versie 1.0',
      points: [
        'Instellingen, de voordeellijst en alle commando’s blijven werken.',
        'Berichten zeggen nu wanneer de concentratie eindigt, en op welke spreuk.',
        'Tokens die de marker al hebben, worden bij het starten opgepikt.',
      ],
    },
    troubleshooting: {
      heading: 'Problemen oplossen',
      points: [
        'Geen reddingsworp als de hitpoints dalen: controleer of het token de marker heeft en of HP-balk de balk is die je hebt veranderd. Schade van andere Mods, zoals AlterBars, wordt binnen 2 seconden na hun commando opgemerkt.',
        'De modifier is 0: controleer het Bonusattribuut aan de hand van de sheet van het personage.',
        'Spreuken vanaf de sheet worden niet herkend: zet Debugmodus aan, cast de spreuk opnieuw en lees de API-console.',
        'Twee personages hebben dezelfde naam: de herkenning gebruikt de eerste treffer. Geef personages unieke namen.',
      ],
    },
    languages: {
      heading: 'Talen',
      body: 'Concentration is vertaald in de talen hieronder. Kies er een met de instelling Taal.',
      colCode: 'Code',
      colName: 'Taal',
      colNative: 'Naam in eigen taal',
      switch: 'Klik op een code om naar die taal over te schakelen.',
    },
    credits: {
      heading: 'Met dank aan',
      original: 'Oorspronkelijke Mod door',
      maintainer: 'Onderhouden door',
      support: 'Meld bugs en ideeën op het Roll20 Mod-forum of op GitHub.',
    },
    footer: 'Knoppen voor elke actie staan in de handout “{deck}”.',
  },
};

export default TRANSLATION;
