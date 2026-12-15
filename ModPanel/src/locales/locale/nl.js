const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel-instellingen',
    help: 'ModPanel-commando’s',
    test: 'Mod Panel for Roll20-testkaarten',
    wizard: 'Installatiewizard',
    status: 'Groepsstatus',
    note: 'Notitie',
    publicCard: 'Openbaar bericht',
    journal: 'Handouts',
  },
  welcome: {
    body: '**ModPanel {version}** is geïnstalleerd. Het is de metgezel van de browserextensie Mod Panel for Roll20: stuur de testkaarten om te zien hoe de extensie Mod-kaarten uit de chat naar het zijpaneel verplaatst.',
  },
  ready: {
    body: '**ModPanel {version}** is klaar.',
    hint: 'Zet “{setting}” aan in Instellingen om elke keer dat de API sandbox start een korte kaart te zien.',
  },
  menu: {
    body: 'Stuur testkaarten om de Mod Panel for Roll20-extensie uit te proberen, of open de Help-handout om te lezen wat ze doet en hoe andere Mods ze kunnen gebruiken.',
  },
  test: {
    intro:
      'Elke knop stuurt een soort kaart. Met de extensie gaan gemarkeerde kaarten naar het paneel; zonder de extensie blijven ze in de chat.',
    wizardStep: 'Stap {step} van {steps}: {text}',
    wizardSize: 'kies een grootte.',
    wizardColour: 'kies een kleur.',
    wizardConfirm: 'bevestig.',
    wizardKeyNote: 'Elke stap heeft dezelfde sleutel, dus elke stap vervangt de vorige.',
    wizardDone: '**Klaar.** Alle drie de stappen zijn afgerond.',
    wizardCancelled: 'Geannuleerd.',
    status: 'Voorbeeld-hitpoints: **{value}** van {max} ({count} keer vernieuwd).',
    statusNote: 'Deze kaart heeft een sleutel, dus Vernieuwen vervangt hem in het paneel.',
    note: 'Notitie {count}: notities hebben geen sleutel, dus ze stapelen zich op.',
    plainFirst:
      'Gewone fluistering A, zonder markering. De extensie verplaatst deze als fluistering van een Mod, tenzij “{sender}” in haar lijst staat van afzenders die nooit verplaatst worden.',
    plainSecond: 'Gewone fluistering B, van dezelfde afzender, dus Roll20 laat de naam weg.',
    publicBody:
      'Een openbaar bericht, zonder markering naar iedereen gestuurd. De extensie verplaatst het nooit.',
  },
  buttons: {
    menu: 'Menu',
    test: 'Testkaarten',
    help: 'Help',
    settings: 'Instellingen',
    hideReady: 'Verbergen bij laden',
    wizard: 'Wizard',
    status: 'Status',
    note: 'Notitie',
    plain: 'Gewone fluisteringen',
    public: 'Openbaar bericht',
    small: 'Klein',
    large: 'Groot',
    red: 'Rood',
    blue: 'Blauw',
    confirm: 'Bevestigen',
    cancel: 'Annuleren',
    startAgain: 'Opnieuw beginnen',
    refresh: 'Vernieuwen',
  },
  values: {
    on: 'Aan',
    off: 'Uit',
  },
  settings: {
    language: {
      label: 'Taal',
      desc: 'Taal voor de kaarten en de Help-handout.',
    },
    allowPlayerTest: {
      label: 'Spelers mogen testkaarten sturen',
      desc: 'Laat spelers de testkaarten naar zichzelf sturen. Als dit uit staat, kan alleen de GM dat.',
    },
    showReadyMessage: {
      label: 'Startbericht tonen bij laden',
      desc: 'Fluister de GM elke keer dat de API sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
    },
  },
  help: {
    menu: 'Open het menu.',
    test: 'Open het menu met testkaarten.',
    testParts:
      'Stuur één testkaart: de wizard, de statuskaart, een notitie, twee gewone fluisteringen of een openbaar bericht.',
    set: 'Open de instellingen, of wijzig er één.',
    journal: 'Bouw de Help-handout opnieuw op.',
    help: 'Toon deze lijst met commando’s.',
    handout: 'De volledige handleiding staat in de handout {handout}.',
  },
  journal: {
    rebuilt: 'De Help-handout is opnieuw opgebouwd.',
  },
  errors: {
    gmOnly: 'Alleen de GM kan dat ModPanel-commando gebruiken.',
    playerTestOff: 'De GM heeft spelers niet toegestaan de testkaarten te sturen.',
    unknownCommand: 'Onbekend ModPanel-commando: {command}',
    badSetting: 'Kan {key} niet op “{value}” zetten.',
    badSettingHint: 'Open de instellingen met !modpanel set en gebruik de knoppen.',
    internal: 'Er ging iets mis in ModPanel. De API-console heeft de details.',
  },
  handout: {
    subtitle: 'Metgezel van de browserextensie Mod Panel for Roll20',
    versionLabel: 'Versie',
    overview: {
      heading: 'Wat het is',
      body: 'Mod Panel for Roll20 is een browserextensie die Mod-kaarten (menu’s, vragen, wizards en statuskaarten) uit de chat naar een zijpaneel verplaatst, zodat de chat vrij blijft voor de spelers. Ze verplaatst kaarten die een Mod ervoor markeert, fluisteringen van elke Mod en fluisteringen van afzenders die je opgeeft; openbare berichten en al het andere blijven in de chat.',
      unchanged:
        'Het verandert alleen wat je eigen browser toont. Er wordt niets uit het spel of het chatarchief verwijderd. Zonder de extensie, of als die uitgeschakeld is, toont de chat elke kaart precies zoals voorheen, dus aan één tafel kunnen spelers met en zonder de extensie gewoon samen spelen.',
    },
    install: {
      heading: 'De extensie installeren',
      stores:
        'Links naar de Chrome Web Store, Microsoft Edge Add-ons en Firefox Add-ons komen hier zodra de extensie gepubliceerd is. Laad haar tot dan uitgepakt:',
      steps: [
        'Open de extensiepagina van je browser (chrome://extensions in Chrome, edge://extensions in Edge).',
        'Zet de Ontwikkelaarsmodus aan.',
        'Klik op Uitgepakte extensie laden en kies de map van de extensie.',
        'Open of herlaad je Roll20-spel. Het paneel verschijnt naast de chat.',
      ],
      firefox:
        'Open in Firefox about:debugging#/runtime/this-firefox, klik op Load Temporary Add-on (tijdelijke add-on laden) en kies het bestand manifest.json in de map van de extensie. Dit blijft werken tot Firefox wordt gesloten.',
      mod: 'Deze Mod is optioneel: de extensie werkt ook zonder. Installeer hem voor de testkaarten en deze handleiding, en zodat andere Mods hun kaarten via zijn API kunnen markeren.',
    },
    using: {
      heading: 'Het paneel gebruiken',
      points: [
        'Iedereen installeert de extensie zelf: de GM en elke speler zien alleen de kaarten die naar hen gefluisterd worden.',
        'Het paneel volgt het lichte of donkere thema van Roll20, of je zet het in de instellingen (⚙) vast op een van de twee.',
        'Kies in de instellingen een zwevend venster of een zijpaneel links. Versleep het zwevende venster aan de titelbalk en wijzig de grootte vanaf de hoek. Het zijpaneel staat aan de linkerrand van het scherm en schuift de werkbalk van Roll20 naar rechts.',
        '⧉ opent het paneel in een eigen venster, bijvoorbeeld op een tweede scherm. Sluit dat venster, of klik nogmaals op ⧉, om het paneel terug te halen.',
        'De keuzelijst bovenaan toont kaarten van alle Mods, of alleen van de Mods die je aanvinkt.',
        'Knoppen in het paneel werken zoals in de chat: een klik voert het Mod-commando uit als jou.',
        '× op een kaart sluit die; × op een Mod-kop wist die Mod. – klapt het zwevende venster in tot de titelbalk; « klapt het zijpaneel links in tot een smalle strook. Nieuwe kaarten worden geteld zolang het is ingeklapt.',
        'Move whispers from any Mod staat in de instellingen (⚙) standaard aan: elke fluistering die een Mod stuurt, gaat naar het paneel, ook van Mods die hun kaarten niet markeren. Geef daaronder de afzenders op van wie de fluisteringen altijd verplaatst moeten worden, en de afzenders van wie de kaarten nooit verplaatst mogen worden.',
        'Vink Move Mod cards out of chat uit om alle kaarten in één keer terug in de chat te zetten, bijvoorbeeld als Roll20-support je vraagt extensies uit te zetten.',
        'Na herladen bouwt het paneel zich opnieuw op uit de chatgeschiedenis. Kaarten die met noarchive zijn gestuurd staan niet in die geschiedenis, dus die zijn weg, net als uit de chat.',
      ],
    },
    testing: {
      heading: 'Testkaarten',
      intro:
        'Typ !modpanel test, of klik op Testkaarten in het menu. De kaarten worden gefluisterd naar wie erom vraagt (ook spelers, als de GM dat toestaat):',
      points: [
        'Wizard: drie stappen met één gedeelde sleutel, dus het paneel toont alleen de huidige stap. Annuleren beëindigt hem.',
        'Status: een kaart met een sleutel die Vernieuwen ter plekke vervangt.',
        'Notitie: notities hebben geen sleutel, dus ze stapelen zich op.',
        'Gewone fluisteringen: twee ongemarkeerde fluisteringen van een tweede afzender, om de instelling voor fluisteringen van elke Mod en de afzenderlijsten uit te proberen.',
        'Openbaar bericht: naar iedereen gestuurd, dus het blijft altijd in de chat.',
      ],
    },
    authors: {
      heading: 'Voor Mod-auteurs',
      intro:
        'Om een kaart naar het paneel te sturen, zet je ergens in de kaart een verborgen markeer-span:',
      points: [
        'mod groepeert je kaarten in het paneel. Gebruik alleen letters, cijfers, - en _.',
        'key is optioneel. Een nieuwe kaart met dezelfde mod en key vervangt de vorige, dus een wizard toont alleen zijn huidige stap. Kaarten zonder key stapelen zich op.',
        'title is optioneel en wordt in de kop van de kaart getoond. Hij mag geen | bevatten.',
        'Zonder de extensie is de span onzichtbaar, omdat Roll20 spans met display:none behoudt, dus de chat toont de kaart zoals gewoonlijk.',
        'Zet nooit dubbele vierkante haken (een inline-worp) in kaart-HTML: Roll20 gooit ze, en een foute kan de API sandbox laten vastlopen.',
        'Een paar sterretjes maakt tekst cursief in de chat. Stuur &#42; voor een letterlijk sterretje.',
      ],
      apiIntro:
        'Met ModPanel geïnstalleerd gebruik je ModPanel.tag(mod, key, title). Die schoont mod en key op, haalt | uit de title, escapet hem en geeft de span terug:',
      fallbackIntro:
        'Kopieer deze hulpfunctie in je Mod zodat hij ook zonder ModPanel werkt. Zonder ModPanel schrijft hij de span zelf, dus houd de waarden aan de regels hierboven:',
    },
    privacy: {
      heading: 'Privacy',
      body: 'Zet geen geheimen in kaarten. Een kaart in het paneel is niet méér privé dan een fluistering in de chat.',
    },
    commands: {
      heading: 'Commando’s',
      intro:
        'Spelers kunnen alleen de testkaarten gebruiken, en alleen als de GM dat toestaat. Alle andere commando’s zijn voor de GM.',
      colCommand: 'Commando',
      colDesc: 'Wat het doet',
    },
    settings: {
      heading: 'Instellingen',
      intro: 'Wijzig ze met !modpanel set, of op de Mod-pagina in het scherm API Scripts.',
      colKey: 'Instelling',
      colName: 'Naam',
      colDesc: 'Wat het doet',
    },
    languages: {
      heading: 'Talen',
      body: 'De kaarten en deze handout zijn beschikbaar in 24 talen.',
      switch: 'Klik op een code om naar die taal over te schakelen.',
      colCode: 'Code',
      colName: 'Taal',
      colNative: 'Eigen naam',
    },
    credits: {
      heading: 'Met dank aan',
      maintainer: 'Geschreven door',
    },
    footer: 'Typ !modpanel voor het menu.',
  },
};

export default TRANSLATION;
