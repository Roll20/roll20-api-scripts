const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel-indstillinger',
    help: 'ModPanel-kommandoer',
    test: 'Mod Panel for Roll20-testkort',
    wizard: 'Opsætningsguide',
    status: 'Gruppestatus',
    note: 'Note',
    publicCard: 'Offentlig besked',
    journal: 'Handouts',
  },
  welcome: {
    body: '**ModPanel {version}** er installeret. Det er ledsageren til browserudvidelsen Mod Panel for Roll20: send testkortene for at se udvidelsen flytte Mod-kort fra chatten over i sit sidepanel.',
  },
  ready: {
    body: '**ModPanel {version}** er klar.',
    hint: 'Slå ”{setting}” til under Indstillinger for at se et kort klarkort, hver gang API sandbox starter.',
  },
  menu: {
    body: 'Send testkort for at prøve Mod Panel for Roll20-udvidelsen, eller åbn Hjælp-handoutet for at se, hvad den gør, og hvordan andre Mods kan bruge den.',
  },
  test: {
    intro:
      'Hver knap sender en slags kort. Med udvidelsen flyttes markerede kort til dens panel; uden den bliver de i chatten.',
    wizardStep: 'Trin {step} af {steps}: {text}',
    wizardSize: 'vælg en størrelse.',
    wizardColour: 'vælg en farve.',
    wizardConfirm: 'bekræft.',
    wizardKeyNote: 'Alle trin har samme nøgle, så hvert trin erstatter det forrige.',
    wizardDone: '**Færdig.** Alle tre trin er gennemført.',
    wizardCancelled: 'Annulleret.',
    status: 'Eksempel på hit points: **{value}** af {max} (opdateret {count} gange).',
    statusNote: 'Dette kort har en nøgle, så Opdater erstatter det i panelet.',
    note: 'Note {count}: noter har ingen nøgle, så de lægges oven på hinanden.',
    plainFirst:
      'Almindelig hvisken A, uden markør. Udvidelsen flytter den som hvisken fra en Mod, medmindre ”{sender}” står på dens liste over afsendere, der aldrig skal flyttes.',
    plainSecond: 'Almindelig hvisken B, fra samme afsender, så Roll20 udelader navnet.',
    publicBody: 'En offentlig besked, sendt til alle uden markør. Udvidelsen flytter den aldrig.',
  },
  buttons: {
    menu: 'Menu',
    test: 'Testkort',
    help: 'Hjælp',
    settings: 'Indstillinger',
    hideReady: 'Skjul ved start',
    wizard: 'Guide',
    status: 'Status',
    note: 'Note',
    plain: 'Almindelig hvisken',
    public: 'Offentlig besked',
    small: 'Lille',
    large: 'Stor',
    red: 'Rød',
    blue: 'Blå',
    confirm: 'Bekræft',
    cancel: 'Annuller',
    startAgain: 'Start forfra',
    refresh: 'Opdater',
  },
  values: {
    on: 'Til',
    off: 'Fra',
  },
  settings: {
    language: {
      label: 'Sprog',
      desc: 'Sprog for kortene og Hjælp-handoutet.',
    },
    allowPlayerTest: {
      label: 'Spillere må sende testkort',
      desc: 'Lad spillere sende testkortene til sig selv. Når det er slået fra, kan kun GM’en.',
    },
    showReadyMessage: {
      label: 'Vis klarbeskeden ved start',
      desc: 'Hvisk et kort kort med knapperne Menu, Hjælp og Indstillinger til GM’en, hver gang API sandbox starter.',
    },
  },
  help: {
    menu: 'Åbn menuen.',
    test: 'Åbn testkortmenuen.',
    testParts:
      'Send ét testkort: guiden, statuskortet, en note, to almindelige hviskener eller en offentlig besked.',
    set: 'Åbn indstillingerne, eller ændr én.',
    journal: 'Genopbyg Hjælp-handoutet.',
    help: 'Vis denne kommandoliste.',
    handout: 'Den fulde vejledning står i handoutet {handout}.',
  },
  journal: {
    rebuilt: 'Hjælp-handoutet er genopbygget.',
  },
  errors: {
    gmOnly: 'Kun GM’en kan bruge den ModPanel-kommando.',
    playerTestOff: 'GM’en har ikke tilladt spillere at sende testkortene.',
    unknownCommand: 'Ukendt ModPanel-kommando: {command}',
    badSetting: 'Kan ikke sætte {key} til ”{value}”.',
    badSettingHint: 'Åbn indstillingerne med !modpanel set, og brug knapperne.',
    internal: 'Noget gik galt i ModPanel. API-konsollen har detaljerne.',
  },
  handout: {
    subtitle: 'Ledsager til browserudvidelsen Mod Panel for Roll20',
    versionLabel: 'Version',
    overview: {
      heading: 'Hvad det er',
      body: 'Mod Panel for Roll20 er en browserudvidelse, der flytter Mod-kort (menuer, spørgsmål, guider og statuskort) ud af chatten og over i et sidepanel, så chatten er fri til spillerne. Den flytter kort, som en Mod markerer til den, hvisken fra enhver Mod og hvisken fra afsendere, du har på listen; offentlige beskeder og alt andet bliver i chatten.',
      unchanged:
        'Den ændrer kun, hvad din egen browser viser. Intet fjernes fra spillet eller dets chatarkiv. Uden udvidelsen, eller når den er slået fra, viser chatten hvert kort præcis som før, så ved samme bord kan spillere, der bruger den, og spillere, der ikke gør, sagtens blandes.',
    },
    install: {
      heading: 'Installation af udvidelsen',
      stores:
        'Links til Chrome Web Store, Microsoft Edge Add-ons og Firefox Add-ons tilføjes her, når udvidelsen er udgivet. Indtil da skal du indlæse den upakket:',
      steps: [
        'Åbn browserens side med udvidelser (chrome://extensions i Chrome, edge://extensions i Edge).',
        'Slå Udviklertilstand til.',
        'Klik på Indlæs upakket, og vælg udvidelsens mappe.',
        'Åbn eller genindlæs dit Roll20-spil. Panelet vises ved siden af chatten.',
      ],
      firefox:
        'I Firefox skal du åbne about:debugging#/runtime/this-firefox, klikke på Load Temporary Add-on (indlæs midlertidig tilføjelse) og vælge filen manifest.json i udvidelsens mappe. Den virker, indtil Firefox lukkes.',
      mod: 'Denne Mod er valgfri: udvidelsen virker uden den. Installer den for at få testkortene og denne vejledning, og så andre Mods kan markere deres kort via dens API.',
    },
    using: {
      heading: 'Brug af panelet',
      points: [
        'Alle installerer udvidelsen selv: GM’en og hver spiller ser kun de kort, der hviskes til dem.',
        'Panelet følger Roll20s lyse eller mørke tema, eller du kan låse det til et af dem i indstillingerne (⚙).',
        'Vælg et flydende vindue eller et sidepanel til venstre i indstillingerne. Træk det flydende vindue i titellinjen, og ændr størrelsen fra hjørnet. Sidepanelet ligger ved skærmens venstre kant og flytter Roll20s værktøjslinje mod højre.',
        '⧉ åbner panelet i sit eget vindue, for eksempel på en ekstra skærm. Luk vinduet, eller klik på ⧉ igen, for at få panelet tilbage.',
        'Rullelisten øverst viser kort fra alle Mods eller kun fra de Mods, du sætter flueben ved.',
        'Knapper i panelet virker som i chatten: et klik kører Mod-kommandoen som dig.',
        '× på et kort lukker det; × på en Mod-overskrift rydder den Mod. – klapper det flydende vindue sammen til titellinjen; « klapper sidepanelet sammen til en smal stribe. Nye kort tælles, mens det er klappet sammen.',
        'Move whispers from any Mod i indstillingerne (⚙) er slået til fra start: al hvisken, som en Mod sender, flyttes til panelet, også fra Mods, der ikke markerer deres kort. Under den kan du angive afsendere, hvis hvisken altid skal flyttes, og afsendere, hvis kort aldrig skal flyttes.',
        'Fjern fluebenet ved Move Mod cards out of chat for at sende alle kort tilbage til chatten på én gang, fx hvis Roll20-support beder dig slå udvidelser fra.',
        'Efter en genindlæsning genopbygges panelet fra chathistorikken. Kort sendt med noarchive er ikke i den historik, så de er væk, ligesom fra chatten.',
      ],
    },
    testing: {
      heading: 'Testkort',
      intro:
        'Skriv !modpanel test, eller klik på Testkort i menuen. Kortene hviskes til den, der beder om dem (også spillere, når GM’en tillader det):',
      points: [
        'Guide: tre trin, der deler én nøgle, så panelet kun viser det aktuelle trin. Annuller afslutter den.',
        'Status: et kort med en nøgle, som Opdater erstatter på stedet.',
        'Note: noter har ingen nøgle, så de lægges oven på hinanden.',
        'Almindelig hvisken: to umarkerede hviskener fra en anden afsender, til at prøve indstillingen for enhver Mod og afsenderlisterne.',
        'Offentlig besked: sendt til alle, så den bliver altid i chatten.',
      ],
    },
    authors: {
      heading: 'Til Mod-forfattere',
      intro:
        'For at sende et kort til panelet skal du sætte et skjult markør-span et vilkårligt sted i kortet:',
      points: [
        'mod grupperer dine kort i panelet. Brug kun bogstaver, cifre, - og _.',
        'key er valgfri. Et nyt kort med samme mod og key erstatter det tidligere, så en guide kun viser sit aktuelle trin. Kort uden key lægges oven på hinanden.',
        'title er valgfri og vises i kortets overskrift. Den må ikke indeholde |.',
        'Uden udvidelsen er span’et usynligt, fordi Roll20 bevarer display:none-spans, så chatten viser kortet som normalt.',
        'Sæt aldrig dobbelte firkantede parenteser (et inline-slag) i kortets HTML: Roll20 slår dem, og et forkert et kan få API sandbox til at hænge.',
        'Et par stjerner gør tekst kursiv i chatten. Send &#42; for en bogstavelig stjerne.',
      ],
      apiIntro:
        'Med ModPanel installeret skal du bruge ModPanel.tag(mod, key, title). Den renser mod og key, fjerner | fra title, escaper den og returnerer span’et:',
      fallbackIntro:
        'Så din Mod stadig virker uden ModPanel, kan du kopiere denne hjælpefunktion ind i den. Uden ModPanel skriver den selv span’et, så hold værdierne inden for reglerne ovenfor:',
    },
    privacy: {
      heading: 'Privatliv',
      body: 'Læg ikke hemmeligheder i kort. Et kort i panelet er ikke mere privat end en hvisken i chatten.',
    },
    commands: {
      heading: 'Kommandoer',
      intro:
        'Spillere kan kun bruge testkortene, og kun når GM’en tillader det. Alle andre kommandoer er til GM’en.',
      colCommand: 'Kommando',
      colDesc: 'Hvad den gør',
    },
    settings: {
      heading: 'Indstillinger',
      intro: 'Skift dem med !modpanel set, eller på Mod-siden i API Scripts-skærmen.',
      colKey: 'Indstilling',
      colName: 'Navn',
      colDesc: 'Hvad den gør',
    },
    languages: {
      heading: 'Sprog',
      body: 'Kortene og dette handout findes på 24 sprog.',
      switch: 'Klik på en kode for at skifte til det sprog.',
      colCode: 'Kode',
      colName: 'Sprog',
      colNative: 'Eget navn',
    },
    credits: {
      heading: 'Tak til',
      maintainer: 'Skrevet af',
    },
    footer: 'Skriv !modpanel for at få menuen.',
  },
};

export default TRANSLATION;
